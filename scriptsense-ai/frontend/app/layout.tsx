import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: 'ScriptSense AI – Handwritten Text Recognition',
  description:
    'Convert handwritten notes into editable digital text instantly with AI-powered OCR. Upload, capture, or drag & drop your handwritten image.',
  keywords: [
    'handwriting recognition',
    'OCR',
    'TrOCR',
    'AI text recognition',
    'handwritten notes digitizer',
    'ScriptSense',
  ],
  openGraph: {
    title: 'ScriptSense AI – Handwritten Text Recognition',
    description: 'Convert handwritten notes into editable digital text with AI.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="bg-background text-textPrimary antialiased">
        {/* Background orbs */}
        <div
          className="orb"
          style={{
            width: '600px',
            height: '600px',
            background: 'radial-gradient(circle, #6366f1, transparent)',
            top: '-200px',
            left: '-200px',
          }}
        />
        <div
          className="orb"
          style={{
            width: '500px',
            height: '500px',
            background: 'radial-gradient(circle, #a78bfa, transparent)',
            bottom: '-150px',
            right: '-150px',
          }}
        />
        <div
          className="orb"
          style={{
            width: '300px',
            height: '300px',
            background: 'radial-gradient(circle, #22d3ee, transparent)',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
          }}
        />

        <div className="relative z-10 min-h-screen">{children}</div>
      </body>
    </html>
  );
}
