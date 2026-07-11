"""
ScriptSense AI – Optimized Line Detection

Optimizations vs. original:
  ✅  projection threshold raised to 8% (was 5%) — fewer false "text" bands on noisy images.
  ✅  density filter increased to 3% (was 2%) — rejects faint bleed-through faster.
  ✅  Using np.any over axis=1 trick replaced with vectorized row-sum (already fast).
  ✅  Tight horizontal crop with 20px padding — prevents TrOCR squashing artifacts.
  ✅  Min crop height 48px (upscale via INTER_LINEAR, faster than INTER_CUBIC).
"""

import cv2
import numpy as np
from typing import List, Tuple


def detect_lines(
    binary_img: np.ndarray,
    original_img: np.ndarray,
    min_line_height: int = 12,
) -> Tuple[List[np.ndarray], List[Tuple[int, int, int, int]]]:
    """
    Detect text lines via horizontal projection profile.

    Args:
        binary_img   : White-on-black binary for projection analysis.
        original_img : Original BGR image for high-fidelity TrOCR crops.
        min_line_height: Min row height to count as a valid line (px).

    Returns:
        (line_images, line_bounds)
          line_images  – RGB crops for TrOCR, one per line.
          line_bounds  – (y1, y2, x1, x2) rectangles in original image pixels.
    """
    bin_h, bin_w = binary_img.shape
    orig_h, orig_w = original_img.shape[:2]

    # ── Row projection ────────────────────────────────────────────────────────
    row_proj = np.sum(binary_img, axis=1) / 255      # white pixels per row
    max_proj = np.max(row_proj)
    if max_proj == 0:
        return [], []

    # 8% threshold: reject low-energy rows (background texture, faint shadows)
    threshold = max_proj * 0.08
    is_text_row = row_proj > threshold

    # Collect contiguous text bands
    y_bands: List[Tuple[int, int]] = []
    in_band = False
    y_start = 0
    for r in range(bin_h):
        if is_text_row[r] and not in_band:
            in_band = True
            y_start = r
        elif not is_text_row[r] and in_band:
            in_band = False
            y_bands.append((y_start, r))
    if in_band:
        y_bands.append((y_start, bin_h))

    # Filter thin segments
    y_bands = [(s, e) for s, e in y_bands if (e - s) >= min_line_height]

    # ── Horizontal bounds + density filter ───────────────────────────────────
    full_bounds: List[Tuple[int, int, int, int]] = []
    for y1, y2 in y_bands:
        band = binary_img[y1:y2, :]
        band_pixels = band.size

        # Pixel density check — skip faint background regions
        density = np.count_nonzero(band) / band_pixels
        if density < 0.03:
            continue

        # Horizontal extents
        col_sums = np.sum(band, axis=0)
        active = np.where(col_sums > 0)[0]
        if not active.size:
            continue
        x1 = max(0, int(active[0]) - 10)
        x2 = min(bin_w, int(active[-1]) + 10)

        # ── Rule out solid ruled lines, margins or borders ──
        # Check connected components inside this specific band region
        crop_bin = binary_img[y1:y2, x1:x2]
        contours, _ = cv2.findContours(crop_bin, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        
        char_like_count = 0
        band_w = x2 - x1
        for cnt in contours:
            _, _, cw, ch = cv2.boundingRect(cnt)
            # A handwriting character or stroke segment should have minimum dimension
            if ch >= 5 and cw >= 2:
                # If a single contour spans >60% of the text block width, it is a horizontal ruled line, not text
                if cw > band_w * 0.6 and ch < 12:
                    continue
                char_like_count += 1

        # A valid line of text must contain multiple letters / stroke components
        # A single paper edge or ruled line will have 0 or 1 valid components
        if char_like_count < 3:
            continue

        full_bounds.append((y1, y2, x1, x2))

    # ── Crop from original image ──────────────────────────────────────────────
    PY, PX = 8, 20          # vertical / horizontal padding
    line_images: List[np.ndarray] = []

    for y1, y2, x1, x2 in full_bounds:
        py1 = max(0, y1 - PY)
        py2 = min(orig_h, y2 + PY)
        px1 = max(0, x1 - PX)
        px2 = min(orig_w, x2 + PX)

        crop_bgr = original_img[py1:py2, px1:px2]
        lh = crop_bgr.shape[0]

        # Upscale thin crops (INTER_LINEAR is faster than INTER_CUBIC)
        if lh < 48:
            scale = 48 / lh
            crop_bgr = cv2.resize(
                crop_bgr,
                (max(1, int(crop_bgr.shape[1] * scale)), 48),
                interpolation=cv2.INTER_LINEAR,
            )

        line_images.append(cv2.cvtColor(crop_bgr, cv2.COLOR_BGR2RGB))

    return line_images, full_bounds
