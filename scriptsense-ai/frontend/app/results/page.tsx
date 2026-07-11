'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Clock, CheckCircle2, AlignLeft, List, Eye } from 'lucide-react';

import Header from '@/components/Header';
import ProgressSteps from '@/components/ProgressSteps';
import OutputCard from '@/components/OutputCard';
import ActionBar from '@/components/ActionBar';

interface BBox { x1: number; y1: number; x2: number; y2: number; }

interface AnalysisLine {
  line: number;
  text: string;
  bbox?: BBox;
}

interface AnalysisResult {
  status: string;
  processing_time: string;
  total_lines: number;
  img_width?: number;
  img_height?: number;
  lines: AnalysisLine[];
  paragraphs?: string[];
  full_text?: string;
}

type PageState = 'loading' | 'results' | 'error';
type ViewMode = 'annotated' | 'paragraph' | 'lines';

/* Distinct accent colours per line */
const LINE_COLORS = [
  { bg: 'rgba(139,92,246,0.18)', border: '#8b5cf6', text: '#c4b5fd' },
  { bg: 'rgba(236,72,153,0.15)', border: '#ec4899', text: '#f9a8d4' },
  { bg: 'rgba(59,130,246,0.18)', border: '#3b82f6', text: '#93c5fd' },
  { bg: 'rgba(16,185,129,0.18)', border: '#10b981', text: '#6ee7b7' },
  { bg: 'rgba(245,158,11,0.18)', border: '#f59e0b', text: '#fcd34d' },
  { bg: 'rgba(239,68,68,0.15)',  border: '#ef4444', text: '#fca5a5' },
];

export default function ResultsPage() {
  const router = useRouter();
  const [pageState, setPageState] = useState<PageState>('loading');
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('annotated');
  const [hoveredLine, setHoveredLine] = useState<number | null>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const [imgRendered, setImgRendered] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const raw = sessionStorage.getItem('analysisResult');
    const img = sessionStorage.getItem('analysisImageUrl');
    if (!raw) { router.replace('/'); return; }
    setImageUrl(img || null);
    try {
      const parsed: AnalysisResult = JSON.parse(raw);
      const delay = Math.max(0, 5200 - (parseFloat(parsed.processing_time) * 1000 || 0));
      setTimeout(() => { setResult(parsed); setPageState('results'); }, delay);
    } catch {
      setErrorMsg('Could not parse analysis result.');
      setPageState('error');
    }
  }, [router]);

  /* Track rendered image size for bbox scaling */
  const onImgLoad = () => {
    if (imgRef.current) {
      setImgRendered({ w: imgRef.current.clientWidth, h: imgRef.current.clientHeight });
    }
  };

  /* Scale a backend pixel coordinate to rendered image pixels */
  const scaleX = (x: number) =>
    result?.img_width ? (x / result.img_width) * imgRendered.w : x;
  const scaleY = (y: number) =>
    result?.img_height ? (y / result.img_height) * imgRendered.h : y;

  const handleReset = () => {
    sessionStorage.removeItem('analysisResult');
    sessionStorage.removeItem('analysisImageUrl');
    router.push('/');
  };

  const tabs: { id: ViewMode; label: string; icon: React.ElementType }[] = [
    { id: 'annotated',  label: 'Annotated',  icon: Eye },
    { id: 'paragraph',  label: 'Paragraph',  icon: AlignLeft },
    { id: 'lines',      label: 'Line by Line', icon: List },
  ];

  return (
    <main className="min-h-screen flex flex-col">
      <Header />
      <div className="flex-1 px-4 pb-16">
        <div className="max-w-6xl mx-auto mb-6">
          <button id="back-button" onClick={handleReset} className="btn-secondary !py-2 !px-3 !text-xs">
            <ArrowLeft className="w-3.5 h-3.5" /> New Analysis
          </button>
        </div>

        <div className="max-w-6xl mx-auto">
          <AnimatePresence mode="wait">
            {/* ── Loading ── */}
            {pageState === 'loading' && (
              <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="glass rounded-2xl p-5">
                  <h3 className="text-sm font-semibold text-textSecondary mb-4 uppercase tracking-wider">Uploaded Image</h3>
                  {imageUrl
                    ? <div className="rounded-xl overflow-hidden"><img src={imageUrl} alt="preview" className="w-full object-contain max-h-[400px]" /></div>
                    : <div className="h-48 rounded-xl shimmer" />}
                </div>
                <div><ProgressSteps isActive /></div>
              </motion.div>
            )}

            {/* ── Results ── */}
            {pageState === 'results' && result && (
              <motion.div key="results" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
                {/* Banner */}
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                  className="glass rounded-2xl p-4 mb-6 flex items-center gap-3 border border-success/20 bg-success/5">
                  <CheckCircle2 className="w-5 h-5 text-success flex-shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-textPrimary">Analysis Complete!</p>
                    <p className="text-xs text-textMuted">
                      {result.total_lines} line{result.total_lines !== 1 ? 's' : ''} detected in {result.processing_time}
                    </p>
                  </div>
                  <span className="flex items-center gap-1 text-xs text-textMuted"><Clock className="w-3.5 h-3.5" />{result.processing_time}</span>
                </motion.div>

                {/* Tab bar */}
                <div className="flex items-center gap-2 glass rounded-xl p-1 mb-6 max-w-sm">
                  {tabs.map(({ id, label, icon: Icon }) => (
                    <button key={id} id={`tab-${id}`} onClick={() => setViewMode(id)}
                      className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-semibold transition-all duration-200 ${
                        viewMode === id ? 'bg-primary text-white shadow-glow-sm' : 'text-textMuted hover:text-textPrimary'}`}>
                      <Icon className="w-3.5 h-3.5" />{label}
                    </button>
                  ))}
                </div>

                {/* ── Annotated view (default) ── */}
                {viewMode === 'annotated' && (
                  <motion.div key="annotated" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    className="grid grid-cols-1 lg:grid-cols-5 gap-6">

                    {/* Image + overlays — takes 3/5 of width on desktop */}
                    <div className="lg:col-span-3 glass rounded-2xl p-5">
                      <h3 className="text-xs font-semibold text-textSecondary mb-3 uppercase tracking-wider">
                        Annotated Image
                      </h3>
                      <div className="relative inline-block w-full">
                        <img
                          ref={imgRef}
                          src={imageUrl ?? ''}
                          alt="Original handwritten"
                          id="annotated-image"
                          onLoad={onImgLoad}
                          className="w-full rounded-xl object-contain block"
                        />

                        {/* Per-line highlight boxes */}
                        {imgRendered.w > 0 && result.lines
                          .filter(ln => ln.text?.trim())  // skip blank entries defensively
                          .map((ln, idx) => {
                          if (!ln.bbox) return null;
                          const col = LINE_COLORS[idx % LINE_COLORS.length];
                          const left   = scaleX(ln.bbox.x1);
                          const top    = scaleY(ln.bbox.y1);
                          const width  = scaleX(ln.bbox.x2) - left;
                          const height = scaleY(ln.bbox.y2) - top;
                          const isHovered = hoveredLine === idx;

                          return (
                            <div
                              key={ln.line}
                              onMouseEnter={() => setHoveredLine(idx)}
                              onMouseLeave={() => setHoveredLine(null)}
                              style={{
                                position: 'absolute',
                                left, top, width, height,
                                background: isHovered ? col.bg.replace('0.18', '0.35').replace('0.15', '0.30') : col.bg,
                                border: `1.5px solid ${col.border}`,
                                borderRadius: 4,
                                transition: 'background 0.2s',
                                cursor: 'default',
                              }}
                            >
                              {/* Line number badge — use server line number, not array index */}
                              <span style={{
                                position: 'absolute', top: -10, left: 0,
                                background: col.border, color: '#fff',
                                fontSize: 9, fontWeight: 700, padding: '1px 5px',
                                borderRadius: 3, lineHeight: 1.6,
                              }}>
                                {ln.line}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Recognised text panel — 2/5 */}
                    <div className="lg:col-span-2 space-y-3">
                      <div className="glass rounded-2xl overflow-hidden">
                        <div className="px-4 py-3 border-b border-border">
                          <h3 className="text-xs font-semibold text-textSecondary uppercase tracking-wider">Recognized Lines</h3>
                        </div>
                        <div className="p-3 space-y-2 max-h-[460px] overflow-y-auto">
                          {result.lines.filter(ln => ln.text?.trim()).map((ln, idx) => {
                            const col = LINE_COLORS[idx % LINE_COLORS.length];
                            const isHovered = hoveredLine === idx;
                            return (
                              <motion.div
                                key={idx}
                                id={`line-result-${idx + 1}`}
                                initial={{ opacity: 0, x: 10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: idx * 0.07 }}
                                onMouseEnter={() => setHoveredLine(idx)}
                                onMouseLeave={() => setHoveredLine(null)}
                                style={{
                                  background: isHovered ? col.bg.replace('0.18','0.30').replace('0.15','0.25') : 'transparent',
                                  border: `1px solid ${isHovered ? col.border : 'rgba(255,255,255,0.05)'}`,
                                  borderRadius: 10,
                                  padding: '8px 12px',
                                  transition: 'all 0.2s',
                                  cursor: 'default',
                                  borderLeft: `3px solid ${col.border}`,
                                }}
                              >
                                <span style={{ fontSize: 10, color: col.text, fontWeight: 700, marginRight: 8 }}>
                                  Line {ln.line}
                                </span>
                                <span className="text-sm text-textPrimary font-mono">{ln.text}</span>
                              </motion.div>
                            );
                          })}
                        </div>
                      </div>

                      <ActionBar lines={result.lines} fullText={result.full_text} onReset={handleReset} />
                    </div>
                  </motion.div>
                )}

                {/* ── Paragraph view ── */}
                {viewMode === 'paragraph' && (
                  <motion.div key="paragraph" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="glass rounded-2xl p-5">
                      <h3 className="text-xs font-semibold text-textSecondary mb-3 uppercase tracking-wider">Original Image</h3>
                      {imageUrl && <img src={imageUrl} alt="original" className="w-full rounded-xl object-contain max-h-[450px]" />}
                    </div>
                    <div className="space-y-4">
                      <div className="glass rounded-2xl overflow-hidden">
                        <div className="px-5 py-4 border-b border-border flex items-center gap-2.5">
                          <AlignLeft className="w-4 h-4 text-primary" />
                          <div>
                            <h3 className="text-sm font-semibold text-textPrimary">Paragraph Output</h3>
                            <p className="text-xs text-textMuted">{result.paragraphs?.length ?? 1} paragraph{(result.paragraphs?.length ?? 1) !== 1 ? 's' : ''}</p>
                          </div>
                        </div>
                        <div className="p-5 space-y-4 max-h-[420px] overflow-y-auto">
                          {(result.paragraphs?.length
                            ? result.paragraphs
                            : [result.full_text || result.lines.map(l => l.text).join(' ')]
                          ).map((para, i) => (
                            <motion.p key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: i * 0.08 }}
                              id={`paragraph-${i + 1}`}
                              className="text-textPrimary text-sm leading-7 tracking-wide border-l-2 border-primary/40 pl-4">
                              {para}
                            </motion.p>
                          ))}
                        </div>
                      </div>
                      <ActionBar lines={result.lines} fullText={result.full_text} onReset={handleReset} />
                    </div>
                  </motion.div>
                )}

                {/* ── Line by Line view ── */}
                {viewMode === 'lines' && (
                  <motion.div key="lines" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="glass rounded-2xl p-5">
                      <h3 className="text-xs font-semibold text-textSecondary mb-3 uppercase tracking-wider">Original Image</h3>
                      {imageUrl && <img src={imageUrl} alt="original" className="w-full rounded-xl object-contain max-h-[450px]" />}
                    </div>
                    <div className="space-y-4">
                      <OutputCard lines={result.lines} processingTime={result.processing_time} totalLines={result.total_lines} />
                      <ActionBar lines={result.lines} fullText={result.full_text} onReset={handleReset} />
                    </div>
                  </motion.div>
                )}
              </motion.div>
            )}

            {/* ── Error ── */}
            {pageState === 'error' && (
              <motion.div key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center min-h-[400px] text-center">
                <div className="w-16 h-16 rounded-2xl bg-error/15 flex items-center justify-center mb-4">
                  <span className="text-3xl">⚠️</span>
                </div>
                <h2 className="text-xl font-bold text-textPrimary mb-2">Something went wrong</h2>
                <p className="text-textMuted text-sm mb-6 max-w-sm">{errorMsg}</p>
                <button onClick={handleReset} className="btn-primary"><span>Try Again</span></button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </main>
  );
}
