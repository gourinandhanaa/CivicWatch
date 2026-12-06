/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif']
      },
      colors: {
        // Civic blue
        brand: {
          50: '#eef4ff',
          100: '#dfe9ff',
          200: '#c4d6ff',
          300: '#9bb8ff',
          400: '#6b91fb',
          500: '#4a6df3',
          600: '#2f5bea',
          700: '#2547c9',
          800: '#233ba1',
          900: '#223880',
          950: '#17234f'
        }
      },
      boxShadow: {
        card: '0 1px 2px rgba(16,24,40,0.04), 0 1px 3px rgba(16,24,40,0.06)',
        pop: '0 12px 32px -8px rgba(16,24,40,0.18)'
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: 0, transform: 'translateY(8px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' }
        }
      },
      animation: { 'fade-up': 'fade-up .35s ease-out both' }
    }
  },
  plugins: []
};
