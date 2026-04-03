/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Custom dark theme palette
        bg:      '#0a0d14',
        bg2:     '#111620',
        bg3:     '#1a2030',
        border:  '#2a3448',
        accent:  '#4f8cff',
        accent2: '#7c3aed',
        success: '#22c55e',
        warning: '#f59e0b',
        danger:  '#ef4444',
      },
      fontFamily: {
        sans: ['Space Grotesk', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      borderRadius: {
        DEFAULT: '0.5rem',
        card: '0.75rem',
      },
      boxShadow: {
        card: '0 4px 24px rgba(0,0,0,0.4)',
      },
      animation: {
        pulse2: 'pulse 1s ease-in-out infinite',
      }
    },
  },
  plugins: [],
}
