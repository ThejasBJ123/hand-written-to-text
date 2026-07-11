/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-inter)', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'JetBrains Mono', 'monospace'],
      },
      colors: {
        background: '#080c14',
        surface: '#0e1420',
        surfaceHigh: '#141c2e',
        border: '#1e2a42',
        borderHigh: '#2a3a5c',
        primary: '#6366f1',
        primaryHover: '#4f46e5',
        primaryGlow: 'rgba(99, 102, 241, 0.25)',
        accent: '#a78bfa',
        accentPink: '#e879f9',
        textPrimary: '#f0f4ff',
        textSecondary: '#8b9cc8',
        textMuted: '#4a5a80',
        success: '#22d3ee',
        successGlow: 'rgba(34, 211, 238, 0.2)',
        warning: '#fb923c',
        error: '#f87171',
      },
      backgroundImage: {
        'gradient-primary': 'linear-gradient(135deg, #6366f1 0%, #a78bfa 50%, #e879f9 100%)',
        'gradient-surface': 'linear-gradient(180deg, #0e1420 0%, #080c14 100%)',
        'gradient-card': 'linear-gradient(135deg, rgba(99,102,241,0.08) 0%, rgba(167,139,250,0.05) 100%)',
        'gradient-glow': 'radial-gradient(ellipse at center, rgba(99,102,241,0.15) 0%, transparent 70%)',
      },
      boxShadow: {
        glass: '0 8px 32px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.05)',
        glow: '0 0 40px rgba(99, 102, 241, 0.3)',
        'glow-sm': '0 0 20px rgba(99, 102, 241, 0.2)',
        card: '0 4px 24px rgba(0, 0, 0, 0.3)',
      },
      animation: {
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'float': 'float 6s ease-in-out infinite',
        'shimmer': 'shimmer 2s linear infinite',
        'spin-slow': 'spin 3s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
    },
  },
  plugins: [],
};
