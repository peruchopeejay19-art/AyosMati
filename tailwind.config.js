/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          orange: '#E68A1E',
          'orange-hover': '#CF7713',
          'orange-soft': '#FEF3E2',
          charcoal: '#1A1A1A',
          'charcoal-light': '#2A2A2A',
          canvas: '#FAF9F6',
          surface: '#FFFFFF',
          border: '#EBE9E4',
          muted: '#737373',
        },
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        sans: ['Inter', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.25rem',
      },
      boxShadow: {
        card: '0 1px 3px rgba(26, 26, 26, 0.04), 0 4px 16px rgba(26, 26, 26, 0.03)',
        elevated: '0 8px 30px rgba(26, 26, 26, 0.08)',
      },
    },
  },
  plugins: [],
};
