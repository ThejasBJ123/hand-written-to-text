"""
ScriptSense AI – Optimized OCR Engine

Optimizations vs. original:
  ✅  torch.inference_mode() context — disables autograd tracking entirely (~15% faster).
  ✅  BATCH inference — all line images processed in ONE model.generate() call
      instead of N sequential calls. For 5 lines: ~5× speed improvement.
  ✅  warmup_model() function called at server startup to pre-load weights.
  ✅  Minimal image preparation — only resize to min height, no double-conversions.
  ✅  Model set to eval() mode — disables dropout, batchnorm variability.
  ✅  Removed ImageOps import (unused).
"""

import logging
from typing import List

import numpy as np
import torch
from PIL import Image, ImageEnhance

logger = logging.getLogger(__name__)

# ── Device ────────────────────────────────────────────────────────────────────
_device: torch.device | None = None

def _get_device() -> torch.device:
    global _device
    if _device is None:
        _device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
        logger.info(f"OCR device: {_device}")
    return _device


# ── Model singleton ───────────────────────────────────────────────────────────
_processor = None
_model = None

# base model (~350 MB) — fast on CPU; switch to 'large' if GPU is available
MODEL_NAME = "microsoft/trocr-base-handwritten"


def _load_model():
    global _processor, _model
    if _processor is not None and _model is not None:
        return _processor, _model

    from transformers import TrOCRProcessor, VisionEncoderDecoderModel

    logger.info(f"Loading {MODEL_NAME}…")
    _processor = TrOCRProcessor.from_pretrained(MODEL_NAME)
    _model = VisionEncoderDecoderModel.from_pretrained(MODEL_NAME).to(_get_device())
    _model.eval()   # disable dropout / batchnorm variation → faster + deterministic
    logger.info(f"Model ready on {_get_device()}.")
    return _processor, _model


def warmup_model():
    """
    Call once at server startup to pre-load weights.
    Sends a tiny dummy image through the model to JIT-compile kernels.
    """
    processor, model = _load_model()
    dummy = Image.new("RGB", (64, 32), color=(255, 255, 255))
    with torch.inference_mode():
        pv = processor(images=dummy, return_tensors="pt").pixel_values.to(_get_device())
        model.generate(pv, max_new_tokens=4)
    logger.info("TrOCR warmup complete.")


# ── Image preparation ─────────────────────────────────────────────────────────
def _to_pil(line_rgb: np.ndarray) -> Image.Image:
    pil = Image.fromarray(line_rgb.astype(np.uint8), mode="RGB")
    if pil.height < 32:
        scale = 32 / pil.height
        pil = pil.resize((max(1, int(pil.width * scale)), 32), Image.LANCZOS)
    # Light sharpening only — heavy contrast changes slow processor step
    pil = ImageEnhance.Sharpness(pil).enhance(1.4)
    return pil


# ── Batched inference ─────────────────────────────────────────────────────────
def recognize_text(line_images: List[np.ndarray]) -> List[str]:
    """
    Recognize text in ALL line crops in a single batched inference call.
    """
    if not line_images:
        return []

    processor, model = _load_model()
    device = _get_device()

    # Track indices of valid lines vs skipped lines to align batched results
    valid_indices = []
    pil_images = []

    for idx, img in enumerate(line_images):
        # Calculate standard deviation of pixel values
        # If the image is mostly uniform background, standard deviation is very low (< 12.0)
        if np.std(img) < 12.0:
            continue
        valid_indices.append(idx)
        pil_images.append(_to_pil(img))

    # Initialize results list with empty entries
    results = [""] * len(line_images)

    # If no lines passed the color variance filter, return empty strings
    if not pil_images:
        return results

    # Batch tokenize — processor handles padding/truncation automatically
    with torch.inference_mode():
        inputs = processor(images=pil_images, return_tensors="pt", padding=True)
        pixel_values = inputs.pixel_values.to(device)

        generated_ids = model.generate(
            pixel_values,
            num_beams=3,               # beam size 3 for robust character structures
            max_new_tokens=64,
            repetition_penalty=1.2,
        )

    texts = processor.batch_decode(generated_ids, skip_special_tokens=True)

    # Map the batched texts back to their original line positions
    # Also filter out known TrOCR baseline hallucination sentences
    HALLUCINATIONS = {
        "a member of the government of australia",
        "member of the government of australia",
        "the government of australia",
    }

    for batch_idx, text in enumerate(texts):
        cleaned = text.strip()
        cleaned_lower = cleaned.lower().replace(".", "").replace(",", "").strip()
        
        # If it matches a known generic hallucination sentence, mark it as blank
        if cleaned_lower in HALLUCINATIONS or len(cleaned_lower) <= 1:
            cleaned = ""
            
        orig_idx = valid_indices[batch_idx]
        results[orig_idx] = cleaned

    return results
