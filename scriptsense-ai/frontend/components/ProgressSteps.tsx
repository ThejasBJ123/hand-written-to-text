'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Loader2, Upload, Wand2, Eye, Type, AlignJustify } from 'lucide-react';

const STEPS = [
  { id: 1, label: 'Upload Complete', icon: Upload, durationMs: 800 },
  { id: 2, label: 'Enhancing Image', icon: Wand2, durationMs: 1200 },
  { id: 3, label: 'Detecting Handwriting', icon: Eye, durationMs: 1400 },
  { id: 4, label: 'Reading Text', icon: Type, durationMs: 1000 },
  { id: 5, label: 'Formatting Output', icon: AlignJustify, durationMs: 800 },
];

interface ProgressStepsProps {
  isActive: boolean;
}

export default function ProgressSteps({ isActive }: ProgressStepsProps) {
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    if (!isActive) {
      setCurrentStep(0);
      return;
    }

    let elapsed = 0;
    const timers: NodeJS.Timeout[] = [];

    // Step 1 starts immediately
    setCurrentStep(1);

    STEPS.forEach((step, idx) => {
      const t = setTimeout(() => {
        setCurrentStep(idx + 2); // advance to next
      }, elapsed + step.durationMs);
      timers.push(t);
      elapsed += step.durationMs;
    });

    return () => timers.forEach(clearTimeout);
  }, [isActive]);

  const completedSteps = Math.min(currentStep - 1, STEPS.length);
  const progressPct = (completedSteps / STEPS.length) * 100;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass rounded-2xl p-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <Loader2 className="w-4 h-4 text-primary animate-spin" />
          <h3 className="text-sm font-semibold text-textPrimary">Analyzing...</h3>
        </div>
        <span className="text-xs font-mono text-primary">
          {Math.round(progressPct)}%
        </span>
      </div>

      {/* Progress bar */}
      <div className="h-1.5 bg-surface rounded-full overflow-hidden mb-6">
        <motion.div
          className="h-full bg-gradient-primary rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${progressPct}%` }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        />
      </div>

      {/* Steps */}
      <div className="space-y-3">
        {STEPS.map((step, idx) => {
          const StepIcon = step.icon;
          const isDone = currentStep > idx + 1;
          const isActive = currentStep === idx + 1;

          return (
            <motion.div
              key={step.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.08 }}
              className="flex items-center gap-3"
            >
              {/* Indicator */}
              <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 transition-all duration-300 ${
                isDone
                  ? 'bg-success/20 border border-success/30'
                  : isActive
                  ? 'bg-primary/20 border border-primary/30'
                  : 'bg-surface border border-border'
              }`}>
                {isDone ? (
                  <Check className="w-3.5 h-3.5 text-success" />
                ) : isActive ? (
                  <Loader2 className="w-3.5 h-3.5 text-primary animate-spin" />
                ) : (
                  <StepIcon className="w-3.5 h-3.5 text-textMuted" />
                )}
              </div>

              {/* Label */}
              <span className={`text-sm font-medium transition-colors duration-300 ${
                isDone
                  ? 'text-success'
                  : isActive
                  ? 'text-textPrimary'
                  : 'text-textMuted'
              }`}>
                {step.label}
              </span>

              {/* Checkmark animation */}
              <AnimatePresence>
                {isDone && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="ml-auto"
                  >
                    <Check className="w-3.5 h-3.5 text-success" />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>

      {/* Almost done text */}
      <AnimatePresence>
        {progressPct >= 80 && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center text-xs text-accent mt-4 font-medium"
          >
            Almost done...
          </motion.p>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
