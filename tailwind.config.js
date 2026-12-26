/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{html,js,svelte,ts}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#100f0d',
          900: '#161513',
          850: '#1c1a18',
          800: '#262421',
          700: '#33302c',
        },
        fg: {
          DEFAULT: '#efe9de',
          2: '#aaa398',
          3: '#8a847a',
        },
        amber: {
          DEFAULT: '#e2a54a',
          soft: '#e2a54a26',
          ink: '#1f1608',
        },
        ok: '#4cc38a',
        bad: '#e5484d',
      },
      borderColor: {
        line: 'rgb(239 233 222 / 0.08)',
        'line-2': 'rgb(239 233 222 / 0.14)',
      },
      fontFamily: {
        sans: ['system-ui', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', 'sans-serif'],
        serif: ['"New York"', 'ui-serif', 'Georgia', '"Times New Roman"', 'serif'],
        mono: ['ui-monospace', '"SF Mono"', 'Menlo', 'Consolas', 'monospace'],
      },
      transitionTimingFunction: {
        out: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
};
