'use client';

import { useRef } from 'react';
import { motion } from 'framer-motion';
import { Upload, FileImage } from 'lucide-react';

interface UploadCardProps {
  onFile: (file: File) => void;
}

export default function UploadCard({ onFile }: UploadCardProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onFile(file);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
    >
      <input
        ref={inputRef}
        id="file-upload-input"
        type="file"
        accept="image/jpeg,image/png,image/jpg,image/webp"
        className="hidden"
        onChange={handleChange}
      />
      <button
        id="upload-button"
        onClick={() => inputRef.current?.click()}
        className="w-full glass glass-hover rounded-2xl p-5 flex items-center gap-4 text-left group cursor-pointer border-transparent"
      >
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center flex-shrink-0 group-hover:from-primary/30 group-hover:to-accent/30 transition-all duration-300">
          <FileImage className="w-6 h-6 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-textPrimary font-semibold text-sm group-hover:text-white transition-colors">
            Upload Image
          </p>
          <p className="text-textMuted text-xs mt-0.5">Choose from your device</p>
        </div>
        <div className="w-8 h-8 rounded-lg bg-surface flex items-center justify-center group-hover:bg-primary/20 transition-all duration-300">
          <Upload className="w-4 h-4 text-textMuted group-hover:text-primary transition-colors" />
        </div>
      </button>
    </motion.div>
  );
}
