'use client';

import { motion } from 'framer-motion';
import { Zap, Loader2 } from 'lucide-react';

interface AnalyzeButtonProps {
  onClick: () => void;
  isLoading: boolean;
  disabled?: boolean;
}

export default function AnalyzeButton({ onClick, isLoading, disabled }: AnalyzeButtonProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
      className="w-full"
    >
      <button
        id="analyze-button"
        onClick={onClick}
        disabled={disabled || isLoading}
        className="btn-primary w-full py-4 text-base disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none"
      >
        <span className="flex items-center gap-3">
          {isLoading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Analyzing Handwriting...
            </>
          ) : (
            <>
              <Zap className="w-5 h-5" />
              Analyze Handwriting
            </>
          )}
        </span>
      </button>
    </motion.div>
  );
}
