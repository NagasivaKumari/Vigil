/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        vigil: {
          dark: '#08090C',
          card: '#12141A',
          border: '#1F2430',
          cyan: '#00F0FF',
          purple: '#9945FF',
          green: '#14F195',
          danger: '#FF3366',
          warning: '#FFAA00',
        }
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        pulseGlow: {
          '0%, 100%': { opacity: '0.4' },
          '50%': { opacity: '0.9' },
        },
        alarm: {
          '0%, 100%': { borderColor: '#FF3366', boxShadow: '0 0 25px rgba(255, 51, 102, 0.4)' },
          '50%': { borderColor: '#FFAA00', boxShadow: '0 0 40px rgba(255, 170, 0, 0.7)' },
        }
      },
      animation: {
        'pulse-glow': 'pulseGlow 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'alarm-pulse': 'alarm 1.2s ease-in-out infinite',
      }
    },
  },
  plugins: [],
}
