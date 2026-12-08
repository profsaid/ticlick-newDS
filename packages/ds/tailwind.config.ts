/** Tailwind theme = prototype v1.0.0 tailwind.config, as CSS variables (src/styles/tokens.css). */
import type { Config } from 'tailwindcss';

export default {
  content: ['./src/**/*.{ts,tsx,mdx}', './.storybook/**/*.{ts,tsx}', '../../apps/crm/src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        white: 'rgb(var(--c-white-rgb) / <alpha-value>)',
        black: 'rgb(var(--c-black-rgb) / <alpha-value>)',
    primary: {
      '50': 'rgb(var(--c-primary-50-rgb) / <alpha-value>)',
      '100': 'rgb(var(--c-primary-100-rgb) / <alpha-value>)',
      '200': 'rgb(var(--c-primary-200-rgb) / <alpha-value>)',
      '300': 'rgb(var(--c-primary-300-rgb) / <alpha-value>)',
      '400': 'rgb(var(--c-primary-400-rgb) / <alpha-value>)',
      '500': 'rgb(var(--c-primary-500-rgb) / <alpha-value>)',
      '600': 'rgb(var(--c-primary-600-rgb) / <alpha-value>)',
      '700': 'rgb(var(--c-primary-700-rgb) / <alpha-value>)',
      '800': 'rgb(var(--c-primary-800-rgb) / <alpha-value>)',
      '900': 'rgb(var(--c-primary-900-rgb) / <alpha-value>)',
      '1000': 'rgb(var(--c-primary-1000-rgb) / <alpha-value>)',
      'DEFAULT': 'rgb(var(--c-primary-1000-rgb) / <alpha-value>)'
    },
    secondary: {
      '50': 'rgb(var(--c-secondary-50-rgb) / <alpha-value>)',
      '100': 'rgb(var(--c-secondary-100-rgb) / <alpha-value>)',
      '200': 'rgb(var(--c-secondary-200-rgb) / <alpha-value>)',
      '300': 'rgb(var(--c-secondary-300-rgb) / <alpha-value>)',
      '400': 'rgb(var(--c-secondary-400-rgb) / <alpha-value>)',
      '500': 'rgb(var(--c-secondary-500-rgb) / <alpha-value>)',
      '600': 'rgb(var(--c-secondary-600-rgb) / <alpha-value>)',
      '700': 'rgb(var(--c-secondary-700-rgb) / <alpha-value>)',
      '800': 'rgb(var(--c-secondary-800-rgb) / <alpha-value>)',
      '900': 'rgb(var(--c-secondary-900-rgb) / <alpha-value>)',
      '1000': 'rgb(var(--c-secondary-1000-rgb) / <alpha-value>)',
      '1100': 'rgb(var(--c-secondary-1100-rgb) / <alpha-value>)',
      'DEFAULT': 'rgb(var(--c-secondary-1000-rgb) / <alpha-value>)'
    },
    grey: {
      '50': 'rgb(var(--c-grey-50-rgb) / <alpha-value>)',
      '100': 'rgb(var(--c-grey-100-rgb) / <alpha-value>)',
      '200': 'rgb(var(--c-grey-200-rgb) / <alpha-value>)',
      '300': 'rgb(var(--c-grey-300-rgb) / <alpha-value>)',
      '400': 'rgb(var(--c-grey-400-rgb) / <alpha-value>)',
      '500': 'rgb(var(--c-grey-500-rgb) / <alpha-value>)',
      '600': 'rgb(var(--c-grey-600-rgb) / <alpha-value>)',
      '700': 'rgb(var(--c-grey-700-rgb) / <alpha-value>)',
      '800': 'rgb(var(--c-grey-800-rgb) / <alpha-value>)',
      '900': 'rgb(var(--c-grey-900-rgb) / <alpha-value>)',
      '1000': 'rgb(var(--c-grey-1000-rgb) / <alpha-value>)'
    },
    sidemenu: {
      'bg': 'rgb(var(--c-sidemenu-bg-rgb) / <alpha-value>)',
      'body': 'rgb(var(--c-sidemenu-body-rgb) / <alpha-value>)',
      'active': 'rgb(var(--c-sidemenu-active-rgb) / <alpha-value>)'
    },
    app: {
      'bg': 'rgb(var(--c-app-bg-rgb) / <alpha-value>)',
      'input': 'rgb(var(--c-app-input-rgb) / <alpha-value>)'
    },
    green: {
      '100': 'rgb(var(--c-green-100-rgb) / <alpha-value>)',
      '500': 'rgb(var(--c-green-500-rgb) / <alpha-value>)',
      '800': 'rgb(var(--c-green-800-rgb) / <alpha-value>)'
    },
    red: {
      '100': 'rgb(var(--c-red-100-rgb) / <alpha-value>)',
      '500': 'rgb(var(--c-red-500-rgb) / <alpha-value>)',
      '600': 'rgb(var(--c-red-600-rgb) / <alpha-value>)',
      '800': 'rgb(var(--c-red-800-rgb) / <alpha-value>)'
    },
    yellow: {
      '100': 'rgb(var(--c-yellow-100-rgb) / <alpha-value>)',
      '600': 'rgb(var(--c-yellow-600-rgb) / <alpha-value>)',
      '800': 'rgb(var(--c-yellow-800-rgb) / <alpha-value>)'
    },
    blue: {
      '100': 'rgb(var(--c-blue-100-rgb) / <alpha-value>)',
      '500': 'rgb(var(--c-blue-500-rgb) / <alpha-value>)',
      '700': 'rgb(var(--c-blue-700-rgb) / <alpha-value>)'
    },
    pink: {
      '100': 'rgb(var(--c-pink-100-rgb) / <alpha-value>)',
      '700': 'rgb(var(--c-pink-700-rgb) / <alpha-value>)'
    },
    teal: {
      '100': 'rgb(var(--c-teal-100-rgb) / <alpha-value>)',
      '200': 'rgb(var(--c-teal-200-rgb) / <alpha-value>)',
      '700': 'rgb(var(--c-teal-700-rgb) / <alpha-value>)'
    },
    orange: {
      '300': 'rgb(var(--c-orange-300-rgb) / <alpha-value>)'
    }
      },
      fontFamily: { sans: ['Poppins', 'sans-serif'] },
    },
  },
  plugins: [],
} satisfies Config;
