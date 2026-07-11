'use client';

import { motion } from 'framer-motion';
import { FileText, Hash } from 'lucide-react';

interface Line {
  line: number;
  text: string;
}

interface OutputCardProps {
  lines: Line[];
  processingTime: string;
  totalLines: number;
}

export default function OutputCard({ lines, processingTime, totalLines }: OutputCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="glass rounded-2xl overflow-hidden"
    >
      {/* Header */}
      <div className="px-5 py-4 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-success/15 flex items-center justify-center">
            <FileText className="w-4 h-4 text-success" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-textPrimary">Detected Text</h3>
            <p className="text-xs text-textMuted">{processingTime} processing time</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 glass px-3 py-1 rounded-full">
          <Hash className="w-3 h-3 text-accent" />
          <span className="text-xs font-semibold text-accent">{totalLines} lines</span>
        </div>
      </div>

      {/* Lines */}
      <div className="p-5 space-y-3 max-h-[420px] overflow-y-auto">
        {lines.map((item, idx) => (
          <motion.div
            key={item.line}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.07, duration: 0.3 }}
            className="line-card"
            id={`result-line-${item.line}`}
          >
            <div className="flex items-start gap-3">
              {/* Line number badge */}
              <span className="flex-shrink-0 w-6 h-6 rounded-md bg-primary/15 text-primary text-xs font-bold flex items-center justify-center mt-0.5">
                {item.line}
              </span>
              {/* Text */}
              <p className="text-textPrimary text-sm leading-relaxed font-medium flex-1">
                {item.text}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
