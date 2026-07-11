'use client';

import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { CloudUpload, ImageIcon } from 'lucide-react';
import clsx from 'clsx';

interface DragDropProps {
  onFile: (file: File) => void;
}

export default function DragDrop({ onFile }: DragDropProps) {
  const onDrop = useCallback(
    (accepted: File[]) => {
      if (accepted.length > 0) onFile(accepted[0]);
    },
    [onFile]
  );

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.jpg', '.jpeg', '.png', '.webp'] },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024,
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div
        {...getRootProps()}
        id="drag-drop-zone"
        className={clsx(
          'dropzone relative cursor-pointer p-10 text-center transition-all duration-300 select-none',
          isDragActive && !isDragReject && 'active border-primary',
          isDragReject && 'border-error bg-red-500/5'
        )}
      >
        <input {...getInputProps()} id="dropzone-input" />

        {/* Animated Icon */}
        <div className="flex justify-center mb-4">
          <AnimatePresence mode="wait">
            {isDragActive ? (
              <motion.div
                key="active"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center"
              >
                <CloudUpload className="w-8 h-8 text-primary animate-bounce" />
              </motion.div>
            ) : (
              <motion.div
                key="idle"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                className="w-16 h-16 rounded-2xl bg-surfaceHigh flex items-center justify-center border border-border"
              >
                <ImageIcon className="w-8 h-8 text-textMuted" />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Text */}
        {isDragActive && !isDragReject ? (
          <p className="text-primary font-semibold text-base">Drop your image here!</p>
        ) : isDragReject ? (
          <p className="text-error font-semibold text-base">File type not supported</p>
        ) : (
          <>
            <p className="text-textPrimary font-semibold text-base mb-1">
              Drag &amp; Drop Image Here
            </p>
            <p className="text-textMuted text-sm">or click to browse</p>
          </>
        )}

        {/* Format badges */}
        <div className="flex justify-center gap-2 mt-4">
          {['JPG', 'PNG', 'JPEG', 'WebP'].map((fmt) => (
            <span
              key={fmt}
              className="px-2.5 py-0.5 text-xs font-medium bg-surfaceHigh border border-border rounded-full text-textMuted"
            >
              {fmt}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
