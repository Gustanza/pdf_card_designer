/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,js,ts}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"DM Serif Display"', 'serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
        sans: ['"DM Sans"', 'sans-serif'],
      },
      colors: {
        ink: {
          950: '#0a0a0f',
          900: '#111118',
          800: '#1a1a24',
          700: '#242433',
          600: '#2e2e42',
          500: '#3d3d55',
        },
        accent: {
          DEFAULT: '#e8ff5a',
          dim: '#c8dd3a',
        },
        muted: '#6b6b8a',
        border: '#2a2a3d',
      }
    }
  },
  plugins: []
}
