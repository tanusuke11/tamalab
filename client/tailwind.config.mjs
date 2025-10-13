/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  theme: {
    extend: {
      colors: {
        // Shoelace design tokens integration
        'sl-primary': 'var(--sl-color-primary-600)',
        'sl-success': 'var(--sl-color-success-600)',
        'sl-warning': 'var(--sl-color-warning-600)',
        'sl-danger': 'var(--sl-color-danger-600)',
        'sl-neutral': 'var(--sl-color-neutral-600)',
      },
      spacing: {
        'sl-xs': 'var(--sl-spacing-x-small)',
        'sl-sm': 'var(--sl-spacing-small)',
        'sl-md': 'var(--sl-spacing-medium)',
        'sl-lg': 'var(--sl-spacing-large)',
        'sl-xl': 'var(--sl-spacing-x-large)',
      },
      borderRadius: {
        'sl-sm': 'var(--sl-border-radius-small)',
        'sl-md': 'var(--sl-border-radius-medium)',
        'sl-lg': 'var(--sl-border-radius-large)',
      }
    },
  },
  plugins: [],
}