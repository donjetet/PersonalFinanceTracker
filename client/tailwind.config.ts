import type { Config } from 'tailwindcss';

/**
 * Design tokens for the app. Everything visual should come from here so the UI
 * stays consistent: one neutral ramp, one accent, three semantic colors,
 * a small radius scale and two shadows.
 */
const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        // Neutral ramp — used for text, borders, surfaces.
        ink: {
          50: '#f7f8fa',
          100: '#eef0f4',
          200: '#e2e5eb',
          300: '#cbd0d9',
          400: '#9aa2b1',
          500: '#6b7382',
          600: '#4d5462',
          700: '#3a404c',
          800: '#262b34',
          900: '#15181e',
        },
        // Accent — active nav, links, focus rings, primary chart series.
        accent: {
          50: '#f1f5fd',
          100: '#e0e9fa',
          200: '#c3d4f4',
          300: '#97b4e9',
          400: '#648edb',
          500: '#3f6dc9',
          600: '#2f56ab',
          700: '#28468a',
          800: '#253c72',
          900: '#23355f',
        },
        // Money in.
        positive: {
          50: '#eef8f3',
          100: '#d6efe3',
          200: '#a9dcc4',
          500: '#17945f',
          600: '#0f7a4d',
          700: '#0b6340',
        },
        // Money out.
        negative: {
          50: '#fdf1f0',
          100: '#fadfdc',
          200: '#f2bdb7',
          500: '#cc4436',
          600: '#b23a2d',
          700: '#932f25',
        },
        // Approaching a limit.
        caution: {
          50: '#fdf6e9',
          100: '#f9ebcb',
          200: '#f0d795',
          500: '#b8811a',
          600: '#9a6b12',
          700: '#7c550e',
        },
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        '2xs': ['0.6875rem', { lineHeight: '1rem', letterSpacing: '0.02em' }],
        xs: ['0.75rem', { lineHeight: '1.125rem' }],
        sm: ['0.8125rem', { lineHeight: '1.25rem' }],
        base: ['0.875rem', { lineHeight: '1.375rem' }],
        md: ['0.9375rem', { lineHeight: '1.5rem' }],
        lg: ['1.0625rem', { lineHeight: '1.5rem' }],
        xl: ['1.25rem', { lineHeight: '1.75rem' }],
        '2xl': ['1.5rem', { lineHeight: '2rem', letterSpacing: '-0.01em' }],
        '3xl': ['1.875rem', { lineHeight: '2.25rem', letterSpacing: '-0.02em' }],
        '4xl': ['2.25rem', { lineHeight: '2.5rem', letterSpacing: '-0.02em' }],
      },
      spacing: {
        4.5: '1.125rem',
        18: '4.5rem',
      },
      borderRadius: {
        DEFAULT: '0.375rem',
        md: '0.5rem',
        lg: '0.625rem',
        xl: '0.75rem',
      },
      boxShadow: {
        xs: '0 1px 2px 0 rgb(21 24 30 / 0.04)',
        sm: '0 1px 3px 0 rgb(21 24 30 / 0.06), 0 1px 2px -1px rgb(21 24 30 / 0.04)',
        md: '0 4px 12px -2px rgb(21 24 30 / 0.10), 0 2px 4px -2px rgb(21 24 30 / 0.06)',
        lg: '0 16px 40px -8px rgb(21 24 30 / 0.18)',
        none: 'none',
      },
      keyframes: {
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'scale-in': {
          from: { opacity: '0', transform: 'translateY(4px) scale(0.985)' },
          to: { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        'slide-in-left': {
          from: { transform: 'translateX(-100%)' },
          to: { transform: 'translateX(0)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 150ms ease-out',
        'scale-in': 'scale-in 150ms cubic-bezier(0.16, 1, 0.3, 1)',
        'slide-in-left': 'slide-in-left 220ms cubic-bezier(0.16, 1, 0.3, 1)',
      },
    },
  },
  plugins: [],
};

export default config;
