'use client';

import { motion } from 'framer-motion';
import { ZoomIn, RotateCcw, X } from 'lucide-react';

interface ImagePreviewProps {
  src: string;
  filename?: string;
  onReset: () => void;
}

export default function ImagePreview({ src, filename, onReset }: ImagePreviewProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
      className="glass rounded-2xl overflow-hidden"
    >
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <div className="flex items-center gap-2">
          <ZoomIn className="w-4 h-4 text-textMuted" />
          <p className="text-sm font-medium text-textPrimary truncate max-w-[200px]">
            {filename || 'Uploaded Image'}
          </p>
        </div>
        <button
          id="reset-image-button"
          onClick={onReset}
          className="flex items-center gap-1.5 text-xs text-textMuted hover:text-error transition-colors px-2 py-1 rounded-lg hover:bg-error/10"
        >
          <X className="w-3.5 h-3.5" />
          Remove
        </button>
      </div>

      {/* Image */}
      <div className="relative bg-surface/50 flex items-center justify-center min-h-[240px] max-h-[420px] overflow-hidden">
        <img
          src={src}
          alt="Uploaded handwritten image preview"
          id="image-preview"
          className="max-w-full max-h-[420px] object-contain"
        />
        {/* Corner gradient overlay */}
        <div className="absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-surface/50 to-transparent pointer-events-none" />
      </div>

      {/* Footer */}
      <div className="px-4 py-2.5 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
          <span className="text-xs text-textMuted">Ready to analyze</span>
        </div>
        <button
          onClick={onReset}
          className="flex items-center gap-1.5 text-xs text-textMuted hover:text-accent transition-colors"
        >
          <RotateCcw className="w-3 h-3" />
          Change
        </button>
      </div>
    </motion.div>
  );
}
