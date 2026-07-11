"""
ScriptSense AI – FastAPI Entry Point (Optimized)

Key changes:
  - Model is pre-loaded at SERVER STARTUP via lifespan event (not lazily per request).
  - This eliminates the 15-30s first-request delay completely.
  - uvicorn reload=False for production-like startup speed.
"""

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import uvicorn

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Pre-warm the OCR model at startup so the first request is instant."""
    logger.info("⚡ ScriptSense AI starting — pre-loading TrOCR model…")
    try:
        # Import and trigger the lazy singleton load NOW (at startup, not per-request)
        from services.ocr_engine import warmup_model
        warmup_model()
        logger.info("✅ TrOCR model ready. Server accepting requests.")
    except Exception as exc:
        logger.error(f"⚠️  Model pre-load failed (will retry on first request): {exc}")
    yield
    logger.info("ScriptSense AI shutting down.")


app = FastAPI(
    title="ScriptSense AI",
    description="Handwritten Text Recognition API — optimized pipeline",
    version="2.0.0",
    lifespan=lifespan,
)

# CORS — allow Next.js dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from routes import router          # noqa: E402  (imported after app creation to avoid circular)
app.include_router(router, prefix="/api")


@app.get("/health", tags=["Health"])
async def health_check():
    """Liveness probe."""
    return {"status": "ok", "service": "ScriptSense AI v2"}


if __name__ == "__main__":
    # reload=False → no double-startup overhead; workers=1 keeps the model singleton safe
    uvicorn.run("app:app", host="0.0.0.0", port=8000, reload=False, workers=1)
