'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Pen, Sparkles, Shield, Zap } from 'lucide-react';

import Header from '@/components/Header';
import UploadCard from '@/components/UploadCard';
import CameraCapture from '@/components/CameraCapture';
import DragDrop from '@/components/DragDrop';
import ImagePreview from '@/components/ImagePreview';
import AnalyzeButton from '@/components/AnalyzeButton';

const FEATURES = [
  { icon: Zap, label: 'Instant Recognition', desc: 'TrOCR AI processes in seconds' },
  { icon: Shield, label: 'Privacy First', desc: 'Images processed locally, never stored' },
  { icon: Pen, label: 'Line by Line', desc: 'Precise per-line text extraction' },
];

export default function HomePage() {
  const router = useRouter();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = useCallback((file: File) => {
    setSelectedFile(file);
    setError(null);
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
  }, []);

  const handleReset = () => {
    setSelectedFile(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setError(null);
  };

  /** Compress large images client-side before upload to reduce transfer time. */
  const compressImage = (file: File): Promise<Blob> =>
    new Promise((resolve) => {
      const MAX_PX = 1280;
      const MAX_BYTES = 1.5 * 1024 * 1024;

      // Skip compression for small images
      if (file.size <= MAX_BYTES) { resolve(file); return; }

      const img = new window.Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(url);
        const { width: w, height: h } = img;
        const scale = w > h ? Math.min(1, MAX_PX / w) : Math.min(1, MAX_PX / h);
        const canvas = document.createElement('canvas');
        canvas.width  = Math.round(w * scale);
        canvas.height = Math.round(h * scale);
        canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((blob) => resolve(blob ?? file), 'image/jpeg', 0.88);
      };
      img.onerror = () => { URL.revokeObjectURL(url); resolve(file); };
      img.src = url;
    });

  const handleAnalyze = async () => {
    if (!selectedFile) return;
    setIsAnalyzing(true);
    setError(null);

    try {
      // Compress before upload — reduces payload from ~5MB to ~200-400KB
      const compressed = await compressImage(selectedFile);
      const formData = new FormData();
      formData.append('file', compressed, selectedFile.name.replace(/\.[^.]+$/, '.jpg'));

      const res = await fetch('http://127.0.0.1:8000/api/analyze', {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        const text = await res.text().catch(() => '');
        let detail = `Server error: ${res.status}`;
        try {
          const data = JSON.parse(text);
          if (data?.detail) detail = data.detail;
        } catch {
          if (text) {
            const cleanText = text.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
            detail = cleanText.slice(0, 200) || detail;
          }
        }
        throw new Error(detail);
      }

      const data = await res.json();
      sessionStorage.setItem('analysisResult', JSON.stringify(data));
      sessionStorage.setItem('analysisImageUrl', previewUrl || '');
      router.push('/results');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
      setIsAnalyzing(false);
    }
  };

  return (
    <main className="min-h-screen flex flex-col">
      <Header />

      <div className="flex-1 flex flex-col items-center justify-start px-4 pb-16">
        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="text-center max-w-2xl mx-auto mt-8 mb-12"
        >
          <div className="inline-flex items-center gap-2 glass px-4 py-1.5 rounded-full mb-6">
            <Sparkles className="w-3.5 h-3.5 text-accent" />
            <span className="text-xs font-medium text-textSecondary">
              AI-Powered · TrOCR · OpenCV
            </span>
          </div>

          <h2 className="text-4xl sm:text-5xl font-black mb-4 leading-tight tracking-tight">
            <span className="text-textPrimary">Convert Handwritten </span>
            <br />
            <span className="gradient-text">Notes into Digital Text</span>
          </h2>

          <p className="text-textSecondary text-lg leading-relaxed max-w-xl mx-auto">
            Upload your handwritten image and our AI pipeline recognizes every line with precision.
            Fast, private, and beautifully accurate.
          </p>
        </motion.div>

        {/* Upload Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="w-full max-w-lg"
        >
          <AnimatePresence mode="wait">
            {!selectedFile ? (
              <motion.div
                key="upload-ui"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="glass rounded-2xl p-6 space-y-4"
              >
                <div className="text-center mb-2">
                  <h3 className="text-sm font-semibold text-textSecondary uppercase tracking-wider">
                    Choose Input Method
                  </h3>
                </div>

                {/* Camera */}
                <CameraCapture onCapture={handleFile} />

                {/* Divider */}
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-px bg-border" />
                  <span className="text-xs text-textMuted font-medium">OR</span>
                  <div className="flex-1 h-px bg-border" />
                </div>

                {/* Upload */}
                <UploadCard onFile={handleFile} />

                {/* Divider */}
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-px bg-border" />
                  <span className="text-xs text-textMuted font-medium">OR</span>
                  <div className="flex-1 h-px bg-border" />
                </div>

                {/* Drag & Drop */}
                <DragDrop onFile={handleFile} />
              </motion.div>
            ) : (
              <motion.div
                key="preview-ui"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="space-y-4"
              >
                <ImagePreview
                  src={previewUrl!}
                  filename={selectedFile.name}
                  onReset={handleReset}
                />

                <AnalyzeButton
                  onClick={handleAnalyze}
                  isLoading={isAnalyzing}
                  disabled={!selectedFile}
                />

                {/* Error */}
                <AnimatePresence>
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="glass rounded-xl p-4 border border-error/30 bg-error/5"
                    >
                      <p className="text-sm text-error">{error}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Feature Pills */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.6 }}
          className="flex flex-wrap justify-center gap-4 mt-14 max-w-2xl"
        >
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 + i * 0.1 }}
              className="glass rounded-xl px-4 py-3 flex items-center gap-3 min-w-[180px]"
            >
              <div className="w-8 h-8 rounded-lg bg-primary/15 flex items-center justify-center flex-shrink-0">
                <f.icon className="w-4 h-4 text-primary" />
              </div>
              <div>
                <p className="text-xs font-semibold text-textPrimary">{f.label}</p>
                <p className="text-xs text-textMuted">{f.desc}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </main>
  );
}
