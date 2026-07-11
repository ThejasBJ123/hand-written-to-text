'use client';

import { motion } from 'framer-motion';
import { Brain, Sparkles } from 'lucide-react';

export default function Header() {
  return (
    <header className="relative w-full px-6 py-6 flex items-center justify-between">
      {/* Logo + Name */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
        className="flex items-center gap-3"
      >
        <div className="relative">
          <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center shadow-glow">
            <Brain className="w-5 h-5 text-white" />
          </div>
          <div className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-success rounded-full border-2 border-background animate-pulse" />
        </div>
        <div>
          <h1 className="text-lg font-bold gradient-text leading-none">ScriptSense AI</h1>
          <p className="text-xs text-textMuted mt-0.5">Handwriting Recognition</p>
        </div>
      </motion.div>

      {/* Badge */}
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="hidden sm:flex items-center gap-2 glass px-3 py-1.5 rounded-full"
      >
        <Sparkles className="w-3.5 h-3.5 text-accent" />
        <span className="text-xs text-textSecondary font-medium">Powered by TrOCR</span>
      </motion.div>
    </header>
  );
}
