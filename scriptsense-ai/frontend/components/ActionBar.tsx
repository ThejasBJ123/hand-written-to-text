'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Copy, Download, RefreshCw, Check } from 'lucide-react';

interface Line {
  line: number;
  text: string;
}

interface ActionBarProps {
  lines: Line[];
  fullText?: string;   // Paragraph-formatted output from backend
  onReset: () => void;
}

export default function ActionBar({ lines, fullText, onReset }: ActionBarProps) {
  const [copied, setCopied] = useState(false);

  // Prefer the backend's paragraph-grouped full text; fall back to line-by-line
  const textToCopy = fullText
    ? fullText
    : lines.map((l) => l.text).join('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback for non-secure contexts
      const el = document.createElement('textarea');
      el.value = textToCopy;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([textToCopy], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `scriptsense-output-${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="flex flex-col sm:flex-row gap-3"
    >
      {/* Copy */}
      <button
        id="copy-button"
        onClick={handleCopy}
        className="btn-primary flex-1 !py-3"
      >
        <span className="flex items-center gap-2">
          {copied ? (
            <>
              <Check className="w-4 h-4" />
              Copied!
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" />
              Copy All Text
            </>
          )}
        </span>
      </button>

      {/* Download */}
      <button
        id="download-button"
        onClick={handleDownload}
        className="btn-secondary flex-1 !py-3"
      >
        <Download className="w-4 h-4" />
        Download TXT
      </button>

      {/* Analyze Again */}
      <button
        id="analyze-again-button"
        onClick={onReset}
        className="btn-secondary !py-3 !px-4"
        title="Analyze another image"
      >
        <RefreshCw className="w-4 h-4" />
        <span className="sm:hidden">New</span>
      </button>
    </motion.div>
  );
}
