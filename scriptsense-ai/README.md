# ScriptSense AI 🖊️

> Convert handwritten notes and images into editable digital text using AI.

Powered by **Microsoft TrOCR** · **OpenCV** · **FastAPI** · **Next.js 14**

---

## ✨ Features

| Feature | Details |
|---|---|
| 📷 Camera Capture | Take a photo directly in the browser |
| 📁 File Upload | JPG, PNG, JPEG, WebP supported |
| 📂 Drag & Drop | Drop images directly onto the page |
| 🔍 Annotated View | See recognized text highlighted on the original image |
| 📄 Paragraph View | Full text grouped into natural paragraphs |
| 📝 Line by Line | See each detected line separately |
| 📋 Copy / Download | Copy to clipboard or save as `.txt` |
| ⚡ Fast Pipeline | Batched OCR inference, no temp files, client-side compression |

---

## 🖥️ Requirements

Before you begin, make sure you have:

| Tool | Version | Download |
|---|---|---|
| **Python** | 3.10 – 3.11 | https://python.org/downloads |
| **Node.js** | 18+ | https://nodejs.org |
| **pip** | latest | (bundled with Python) |
| **npm** | 9+ | (bundled with Node.js) |
| **Internet** | Required | First run downloads the TrOCR model (~350 MB) |

---

## 🚀 How to Run

### Step 1 — Clone / Open the project

Open a terminal and navigate into the project:

```bash
cd "c:\hand-written- text\scriptsense-ai"
```

---

### Step 2 — Start the Backend (FastAPI)

Open **Terminal 1** and run:

```bash
cd "c:\hand-written- text\scriptsense-ai\backend"
```

Install Python dependencies (first time only):

```bash
pip install -r requirements.txt
```

Start the backend server:

```bash
python app.py
```

**Expected output:**
```
⚡ ScriptSense AI starting — pre-loading TrOCR model…
✅ TrOCR model ready. Server accepting requests.
INFO:     Uvicorn running on http://0.0.0.0:8000
```

> ⚠️ **First run only:** The TrOCR model (~350 MB) will be downloaded from HuggingFace.  
> Subsequent starts are instant — the model is cached locally.

The API will be available at: **http://localhost:8000**

---

### Step 3 — Start the Frontend (Next.js)

Open **Terminal 2** (keep Terminal 1 running) and run:

```bash
cd "c:\hand-written- text\scriptsense-ai\frontend"
```

Install Node dependencies (first time only):

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

**Expected output:**
```
▲ Next.js 14.x.x
- Local:        http://localhost:3000
- Ready in Xs
```

The app will be available at: **http://localhost:3000**

---

### Step 4 — Use the App

1. Open **http://localhost:3000** in your browser
2. Upload a handwritten image (drag & drop, file picker, or camera)
3. Click **Analyze Handwriting**
4. View results in **Annotated**, **Paragraph**, or **Line by Line** view
5. Copy or download the recognized text

---

## 🔌 API Reference

### `POST /api/analyze`

Analyzes a handwritten image and returns extracted text.

**Request:** `multipart/form-data`

| Field | Type | Description |
|---|---|---|
| `file` | image | JPG, PNG, or WebP (max 10 MB) |

**Response:**

```json
{
  "status": "success",
  "processing_time": "1.8 sec",
  "total_lines": 5,
  "img_width": 1280,
  "img_height": 960,
  "lines": [
    {
      "line": 1,
      "text": "They will sleep in afternoon.",
      "bbox": { "x1": 12, "y1": 44, "x2": 410, "y2": 89 }
    },
    {
      "line": 2,
      "text": "Will they sleep in afternoon?",
      "bbox": { "x1": 10, "y1": 100, "x2": 415, "y2": 142 }
    }
  ],
  "paragraphs": [
    "They will sleep in afternoon. Will they sleep in afternoon?"
  ],
  "full_text": "They will sleep in afternoon. Will they sleep in afternoon?",
  "timing_ms": {
    "preprocess": 28,
    "line_detect": 12,
    "ocr": 1540,
    "total": 1580
  }
}
```

### `GET /health`

```json
{ "status": "ok", "service": "ScriptSense AI v2" }
```

---

## 🗂️ Project Structure

```
scriptsense-ai/
│
├── backend/                        # Python / FastAPI
│   ├── app.py                      # Entry point + model pre-load at startup
│   ├── routes.py                   # POST /api/analyze endpoint
│   ├── requirements.txt            # Python dependencies
│   └── services/
│       ├── preprocess.py           # OpenCV: decode → resize → binary threshold
│       ├── line_detector.py        # Horizontal projection line detection + bboxes
│       ├── ocr_engine.py           # TrOCR batched inference (warmup + inference_mode)
│       └── formatter.py            # JSON builder (filters blank/hallucinated lines)
│
└── frontend/                       # Next.js 14 / TypeScript
    ├── app/
    │   ├── layout.tsx              # Root layout + fonts
    │   ├── globals.css             # Design system tokens
    │   ├── page.tsx                # Home / upload page (with client-side compression)
    │   └── results/
    │       └── page.tsx            # Results: Annotated · Paragraph · Line-by-Line
    └── components/
        ├── Header.tsx
        ├── UploadCard.tsx
        ├── DragDrop.tsx
        ├── CameraCapture.tsx
        ├── ImagePreview.tsx
        ├── AnalyzeButton.tsx
        ├── ProgressSteps.tsx
        ├── OutputCard.tsx
        └── ActionBar.tsx
```

---

## ⚙️ Architecture

```
Browser (Next.js 14)
    │
    │  1. Client-side image compression (Canvas API, ≤1280px, ≤1.5MB)
    │  2. POST /api/analyze  (multipart/form-data)
    ▼
Backend (FastAPI + Uvicorn)
    │
    ├── 1. Validate & read bytes (no disk writes)          ~5 ms
    │
    ├── 2. Preprocess (OpenCV)                             ~30 ms
    │        • Decode from bytes (cv2.imdecode)
    │        • Resize if > 1280px
    │        • Adaptive threshold → binary for line detection
    │        • Return original BGR for TrOCR crops
    │
    ├── 3. Line Detection (projection profile + contours)  ~15 ms
    │        • Horizontal row projection to find text bands
    │        • Density filter (rejects ruled lines / noise)
    │        • Character contour count (requires ≥3 strokes)
    │        • Returns tight (x1,y1,x2,y2) bounding boxes
    │
    ├── 4. Batch OCR (TrOCR — ONE inference call)          ~1-3 s
    │        • Skip low-variance crops (blank regions)
    │        • Prepare all PIL images
    │        • Single model.generate() for all lines
    │        • torch.inference_mode() — no gradient tracking
    │        • Filter known hallucination phrases
    │
    └── 5. Format & return JSON                            ~5 ms
             • Strip empty / unreadable lines
             • Re-number lines consecutively
             • Group into paragraphs via gap analysis
             • Embed bboxes for frontend overlay
```

---

## 🛠️ Troubleshooting

| Problem | Solution |
|---|---|
| `python: command not found` | Use `python3 app.py` instead |
| Port 8000 already in use | Run `taskkill /f /im python.exe` (Windows) then restart |
| Port 3000 already in use | Run `npx kill-port 3000` then `npm run dev` |
| Model download fails | Check internet connection; model is cached in `~/.cache/huggingface/` |
| `No text lines detected` | Use a clear image with dark ink on a white/light background |
| Slow first request | Normal — model loads on first request if warmup failed at startup |
| Frontend can't reach backend | Ensure both servers are running; backend must be on port 8000 |

---

## 📦 Dependencies

### Backend (`requirements.txt`)

| Package | Purpose |
|---|---|
| `fastapi` | Web framework |
| `uvicorn` | ASGI server |
| `python-multipart` | File upload parsing |
| `opencv-python` | Image preprocessing |
| `Pillow` | PIL image handling for TrOCR |
| `transformers` | HuggingFace TrOCR model |
| `torch` | PyTorch inference engine |
| `torchvision` | Vision transforms |
| `numpy` | Array processing |

### Frontend

| Package | Purpose |
|---|---|
| `next` | React framework |
| `react` | UI library |
| `framer-motion` | Animations |
| `lucide-react` | Icons |
| `typescript` | Type safety |

---

## 📄 License

MIT License — free to use, modify, and distribute.
