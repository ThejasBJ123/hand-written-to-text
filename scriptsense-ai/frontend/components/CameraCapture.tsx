'use client';

import { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, Video, VideoOff, RefreshCw } from 'lucide-react';

interface CameraCaptureProps {
  onCapture: (file: File) => void;
}

export default function CameraCapture({ onCapture }: CameraCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [captured, setCaptured] = useState(false);

  const openCamera = async () => {
    setError(null);
    setCaptured(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setIsOpen(true);
    } catch {
      setError('Camera access denied. Please allow camera permission and try again.');
    }
  };

  const closeCamera = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setIsOpen(false);
    setError(null);
    setCaptured(false);
  };

  const capture = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0);

    canvas.toBlob((blob) => {
      if (blob) {
        const file = new File([blob], 'camera-capture.jpg', { type: 'image/jpeg' });
        setCaptured(true);
        closeCamera();
        onCapture(file);
      }
    }, 'image/jpeg', 0.95);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.2 }}
    >
      <button
        id="camera-button"
        onClick={openCamera}
        className="w-full glass glass-hover rounded-2xl p-5 flex items-center gap-4 text-left group cursor-pointer border-transparent"
      >
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-success/20 to-primary/20 flex items-center justify-center flex-shrink-0 group-hover:from-success/30 group-hover:to-primary/30 transition-all duration-300">
          <Camera className="w-6 h-6 text-success" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-textPrimary font-semibold text-sm group-hover:text-white transition-colors">
            Capture Photo
          </p>
          <p className="text-textMuted text-xs mt-0.5">Use your device camera</p>
        </div>
        <div className="w-8 h-8 rounded-lg bg-surface flex items-center justify-center group-hover:bg-success/20 transition-all duration-300">
          <Video className="w-4 h-4 text-textMuted group-hover:text-success transition-colors" />
        </div>
      </button>

      {/* Camera Modal */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="glass rounded-2xl overflow-hidden w-full max-w-2xl"
            >
              <div className="p-4 border-b border-border flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-error animate-pulse" />
                  <span className="text-sm font-medium text-textPrimary">Live Camera</span>
                </div>
                <button onClick={closeCamera} className="btn-secondary !py-1.5 !px-3 !text-xs">
                  <VideoOff className="w-3.5 h-3.5" />
                  Close
                </button>
              </div>
              <video
                ref={videoRef}
                className="w-full aspect-video bg-black object-cover"
                playsInline
                muted
              />
              <div className="p-4 flex justify-center gap-3">
                <button onClick={capture} className="btn-primary !px-8">
                  <span className="flex items-center gap-2">
                    <Camera className="w-4 h-4" />
                    Capture
                  </span>
                </button>
                <button onClick={openCamera} className="btn-secondary !py-2.5 !px-4">
                  <RefreshCw className="w-4 h-4" />
                  Retry
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {error && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-xs text-error mt-2 text-center"
        >
          {error}
        </motion.p>
      )}
      <canvas ref={canvasRef} className="hidden" />
    </motion.div>
  );
}
