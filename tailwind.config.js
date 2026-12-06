/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        serif: ['var(--font-serif)', 'Georgia', 'serif'],
      },
      colors: {
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        gtm: {
          white: '#F8F9FB',
          card: '#F8F9FB',
          surface: '#EEF0F3',
          purple: '#4B3663',
          'purple-soft': '#5D4775',
          'purple-deep': '#3B2950',
          red: '#A93B3E',
          'red-hover': '#8E2F32',
          green: '#386B46',
          'green-hover': '#2C5638',
          charcoal: '#26282B',
          'charcoal-soft': '#45484D',
          muted: '#686D73',
        },
      },
    },
  },
  plugins: [],
}