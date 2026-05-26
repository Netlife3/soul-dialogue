import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        cosmos: '#080816',
        night: '#0f0f1e',
        twilight: '#141228',
        warm: 'rgba(238, 232, 218, 0.92)',
        soft: 'rgba(200, 192, 178, 0.65)',
        faint: 'rgba(160, 152, 140, 0.40)',
        amber: {
          DEFAULT: '#d29b41',
          light: '#ddb36a',
          glow: 'rgba(210, 155, 65, 0.55)',
        },
        lavender: {
          DEFAULT: '#8c6edc',
          glow: 'rgba(140, 110, 220, 0.35)',
        },
        glass: {
          fill: 'rgba(16, 14, 28, 0.50)',
          'fill-hover': 'rgba(22, 20, 36, 0.70)',
          border: 'rgba(255, 255, 255, 0.05)',
          'border-hover': 'rgba(255, 255, 255, 0.08)',
          input: 'rgba(10, 8, 18, 0.65)',
          inset: 'rgba(10, 8, 18, 0.40)',
        },
      },
      fontFamily: {
        content: [
          'Noto Serif SC',
          'Source Han Serif SC',
          'Songti SC',
          'STSong',
          'SimSun',
          'serif',
        ],
        ui: [
          '-apple-system',
          'BlinkMacSystemFont',
          'PingFang SC',
          'Microsoft YaHei',
          'sans-serif',
        ],
      },
      fontSize: {
        diary: ['1.25rem', { lineHeight: '1.85' }],
      },
      lineHeight: {
        diary: '1.85',
      },
      borderRadius: {
        glass: '12px',
        orb: '50%',
      },
      boxShadow: {
        'glow-sm': '0 0 12px rgba(210, 155, 65, 0.15)',
        'glow-md': '0 0 24px rgba(210, 155, 65, 0.20)',
        'glow-lg':
          '0 0 40px rgba(210, 155, 65, 0.25), 0 0 80px rgba(140, 110, 220, 0.10)',
        'glow-amber': '0 0 16px rgba(210, 155, 65, 0.40)',
        'glow-input': '0 0 0 3px rgba(210, 155, 65, 0.10)',
        glass:
          '0 8px 32px rgba(0, 0, 0, 0.30), 0 0 1px rgba(255, 255, 255, 0.03)',
      },
      transitionTimingFunction: {
        soft: 'cubic-bezier(0.4, 0, 0.2, 1)',
        'out-soft': 'cubic-bezier(0.16, 1, 0.3, 1)',
        'in-soft': 'cubic-bezier(0.4, 0, 1, 1)',
      },
      animation: {
        'bg-drift': 'bgDrift 30s linear infinite',
        'dot-pulse': 'dotPulse 1.4s ease-in-out infinite',
      },
      keyframes: {
        bgDrift: {
          '0%, 100%': { backgroundPosition: '0% 0%' },
          '50%': { backgroundPosition: '2% 3%' },
        },
        dotPulse: {
          '0%, 60%, 100%': { opacity: '0.3', transform: 'scale(0.8)' },
          '30%': { opacity: '1', transform: 'scale(1.2)' },
        },
      },
    },
  },
  plugins: [],
};

export default config;
