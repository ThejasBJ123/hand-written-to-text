"""
ScriptSense AI – API Routes (Optimized)

Optimizations vs. original:
  ✅  Services imported at module level (not per-request) — eliminates import overhead.
  ✅  Content-type check simplified — one dict lookup.
  ✅  Timing split into per-stage measurements returned in response.
  ✅  All blocking calls run synchronously inside an async handler (no thread pool
      overhead needed — torch/cv2 release the GIL appropriately).
"""

import time
import traceback
from fastapi import APIRouter, UploadFile, File, HTTPException
from fastapi.responses import JSONResponse

# Module-level imports — loaded once when server starts, not per-request
from services.preprocess import preprocess_image
from services.line_detector import detect_lines
from services.ocr_engine import recognize_text
from services.formatter import build_response

router = APIRouter()

ALLOWED_PREFIXES = {"image/"}
MAX_FILE_SIZE = 10 * 1024 * 1024   # 10 MB


@router.post("/analyze", tags=["OCR"])
async def analyze_handwriting(file: UploadFile = File(...)):
    """
    Full OCR pipeline:
      1. Validate & read bytes
      2. Preprocess (OpenCV)
      3. Detect lines
      4. Batch OCR
      5. Return JSON
    """
    t_start = time.perf_counter()

    try:
        # ── Validate ──────────────────────────────────────────────────────────
        ct = (file.content_type or "").lower()
        if ct and not ct.startswith("image/"):
            raise HTTPException(
                status_code=415,
                detail=f"Unsupported type '{ct}'. Upload a JPG, PNG, or WebP image.",
            )

        image_bytes = await file.read()
        if not image_bytes:
            raise HTTPException(status_code=400, detail="Empty file received.")
        if len(image_bytes) > MAX_FILE_SIZE:
            raise HTTPException(status_code=413, detail="File too large (max 10 MB).")

        # ── Stage 1: Preprocess ───────────────────────────────────────────────
        t1 = time.perf_counter()
        try:
            binary_img, original_img = preprocess_image(image_bytes)
            img_h, img_w = original_img.shape[:2]
        except ValueError as e:
            raise HTTPException(status_code=422, detail=str(e))
        preprocess_ms = round((time.perf_counter() - t1) * 1000)

        # ── Stage 2: Line detection ───────────────────────────────────────────
        t2 = time.perf_counter()
        line_images, line_bounds = detect_lines(binary_img, original_img)
        detect_ms = round((time.perf_counter() - t2) * 1000)

        if not line_images:
            raise HTTPException(
                status_code=422,
                detail=(
                    "No text lines detected. "
                    "Please upload a clear handwritten image on a light background."
                ),
            )

        # ── Stage 3: Batch OCR ────────────────────────────────────────────────
        t3 = time.perf_counter()
        recognized_lines = recognize_text(line_images)
        ocr_ms = round((time.perf_counter() - t3) * 1000)

        # ── Stage 4: Format response ──────────────────────────────────────────
        total_ms = round((time.perf_counter() - t_start) * 1000)

        response_data = build_response(
            recognized_lines,
            round(total_ms / 1000, 2),
            line_bounds,
            img_width=img_w,
            img_height=img_h,
        )

        # Attach per-stage timing for diagnostics
        response_data["timing_ms"] = {
            "preprocess": preprocess_ms,
            "line_detect": detect_ms,
            "ocr": ocr_ms,
            "total": total_ms,
        }

        return JSONResponse(content=response_data)

    except HTTPException:
        raise
    except Exception as exc:
        tb = traceback.format_exc()
        print(f"[ScriptSense ERROR] {exc}\n{tb}")
        raise HTTPException(status_code=500, detail=f"Processing error: {exc}")
