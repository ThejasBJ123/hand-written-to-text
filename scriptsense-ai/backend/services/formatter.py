"""
ScriptSense AI – Formatter Service

Builds the final JSON-serialisable response, grouping lines into paragraphs
and embedding per-line bounding boxes for frontend annotation overlays.

Key change: empty strings (from blank/noise regions) are stripped BEFORE
numbering, so Line 6 is never shown if there is no text there.
"""

from typing import List, Tuple, Optional
import numpy as np


def build_response(
    lines: List[str],
    processing_time: float,
    line_bounds: List[Tuple[int, int, int, int]] = None,
    img_width: int = 0,
    img_height: int = 0,
) -> dict:
    """
    Build the standard API response object.

    Empty/blank recognized lines are stripped entirely so they never
    appear as numbered output lines in the UI.

    Args:
        lines          : Ordered list of recognised text strings (may include "").
        processing_time: Total elapsed seconds for the pipeline.
        line_bounds    : (y1, y2, x1, x2) pixel rectangles per line.
        img_width      : Width  of the processed image in pixels.
        img_height     : Height of the processed image in pixels.

    Returns:
        Dict ready to be serialised as JSON.
    """

    # ── Strip blank / hallucinated lines before building output ──────────────
    # Pair each line with its bound so they stay aligned after filtering
    paired: List[Tuple[str, Optional[Tuple[int, int, int, int]]]] = []
    for idx, text in enumerate(lines):
        bound = line_bounds[idx] if (line_bounds and idx < len(line_bounds)) else None
        # Drop empty strings and "[unreadable]" singleton entries
        if text.strip() and text.strip() != "[unreadable]":
            paired.append((text.strip(), bound))

    # ── Re-number filtered lines consecutively (1, 2, 3 …) ─────────────────
    lines_out = []
    valid_bounds: List[Tuple[int, int, int, int]] = []

    for new_idx, (text, bound) in enumerate(paired):
        entry: dict = {"line": new_idx + 1, "text": text}
        if bound is not None:
            y1, y2, x1, x2 = bound
            entry["bbox"] = {"x1": x1, "y1": y1, "x2": x2, "y2": y2}
            valid_bounds.append(bound)
        lines_out.append(entry)

    clean_texts = [p[0] for p in paired]

    # ── Paragraph segmentation via vertical gap analysis ─────────────────────
    paragraphs: List[str] = []
    current_para: List[str] = []

    if valid_bounds and len(valid_bounds) == len(clean_texts):
        gaps = [
            max(0, valid_bounds[i][0] - valid_bounds[i - 1][1])
            for i in range(1, len(valid_bounds))
        ]

        if gaps:
            avg_gap = float(np.mean(gaps))
            threshold = max(25.0, avg_gap * 1.6)

            for idx, text in enumerate(clean_texts):
                if idx == 0:
                    current_para.append(text)
                else:
                    gap = valid_bounds[idx][0] - valid_bounds[idx - 1][1]
                    if gap > threshold:
                        paragraphs.append(" ".join(current_para))
                        current_para = [text]
                    else:
                        current_para.append(text)

            if current_para:
                paragraphs.append(" ".join(current_para))
        else:
            paragraphs = [" ".join(clean_texts)]
    else:
        paragraphs = [" ".join(clean_texts)] if clean_texts else []

    paragraphs = [p.strip() for p in paragraphs if p.strip()]

    return {
        "status": "success",
        "processing_time": f"{processing_time} sec",
        "total_lines": len(lines_out),          # only real detected lines
        "img_width": img_width,
        "img_height": img_height,
        "lines": lines_out,
        "paragraphs": paragraphs,
        "full_text": "\n\n".join(paragraphs) if paragraphs else "",
    }
