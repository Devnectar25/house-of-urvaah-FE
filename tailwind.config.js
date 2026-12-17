/**
 * COLOURS: every colour value lives in src/styles/brand-theme.css as a HEX
 * CSS variable. This file only maps Tailwind class names to those variables.
 * Do NOT add HEX values here. Add the token to brand-theme.css, then map it below.
 */

// Maps a CSS variable (HEX value) to a Tailwind colour that still supports
// opacity modifiers such as bg-black/50 or ring-opacity-*.
const v = (name) => `color-mix(in srgb, var(--hou-${name}) calc(<alpha-value> * 100%), transparent)`;

const SHADES = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'];
const scale = (family) => Object.fromEntries(SHADES.map((s) => [s, v(`${family}-${s}`)]));
const group = (prefix, keys) =>
  Object.fromEntries(keys.map((k) => [k, v(k === 'DEFAULT' ? prefix : `${prefix}-${k}`)]));

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // A. Core brand palette
        brand: group('brand', [
          'dark', 'charcoal', 'light', 'sand', 'accent', 'gold', 'gray', 'border', 'navy',
          'ivory', 'carpet-red', 'deep-maroon', 'powder-blue',
          'powder-blue-hover', 'powder-blue-steel', 'powder-blue-ink', 'powder-blue-tint', 'powder-blue-soft',
        ]),
        // B. Editorial surfaces, lines and gilt tones
        surface: group('surface', [
          'snow', 'cream', 'chalk', 'shell', 'paper', 'linen', 'cotton', 'pearl', 'ivory', 'parchment',
          'bisque', 'mist', 'bone', 'alabaster', 'oat', 'dune', 'wheat', 'almond', 'blush', 'fog', 'biscuit', 'latte',
        ]),
        line: group('line', [
          'DEFAULT', 'faint', 'soft', 'light', 'neutral', 'warm', 'strong', 'tan', 'taupe', 'stone', 'silver', 'gray',
        ]),
        gilt: group('gilt', ['DEFAULT', 'light', 'pale', 'sand', 'muted', 'antique', 'bronze', 'umber']),
        // C. Base + UI scales (same class names as Tailwind, values from brand-theme.css)
        white: v('white'),
        black: v('black'),
        gray: scale('gray'),
        neutral: scale('neutral'),
        stone: scale('stone'),
        red: scale('red'),
        rose: scale('rose'),
        orange: scale('orange'),
        amber: scale('amber'),
        yellow: scale('yellow'),
        emerald: scale('emerald'),
        teal: scale('teal'),
        sky: scale('sky'),
        blue: scale('blue'),
        indigo: scale('indigo'),
        purple: scale('purple'),
        // D. Semantic aliases for new code (bg-ui-page, text-ui-heading, ...)
        ui: Object.fromEntries([
          'primary', 'secondary', 'accent', 'accent-gold', 'page-bg', 'section-bg', 'section-bg-alt', 'section-bg-sand',
          'header-bg', 'header-text', 'footer-bg', 'footer-text', 'footer-muted', 'heading', 'text', 'text-body',
          'text-muted', 'text-subtle', 'text-inverse', 'card-bg', 'card-bg-cream', 'card-border', 'inner-border', 'accent-border', 'border', 'border-warm',
          'border-strong', 'divider', 'icon', 'icon-muted', 'link', 'link-accent', 'input-bg', 'input-bg-cream',
          'input-border', 'input-focus', 'price', 'price-compare', 'price-sale', 'badge-bg', 'badge-text',
          'badge-gold', 'cart-bg', 'cart-panel', 'wishlist-active', 'modal-bg', 'dropdown-bg',
          'cta', 'cta-hover', 'cta-text', 'cta-hover-text', 'selected', 'selected-bg', 'selected-control', 'selected-highlight', 'nav-active', 'nav-active-bg', 'link-hover', 'focus', 'rating-card-bg', 'rating-bar', 'shop-link', 'promo',
          'summary-bg', 'bag-header-bg', 'delivery-bg', 'fabric-section-bg', 'rating', 'premium', 'success',
          'success-bg', 'error', 'error-bg', 'warning', 'warning-bg', 'info', 'info-bg',
        ].map((k) => [k, v(`color-${k}`)])),
      },
      fontFamily: {
        admin: ['Roboto', 'ui-sans-serif', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        serif: ['Roboto', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Arial', 'sans-serif'],
        script: ['"Parfumerie Script Text"', '"Parfumerie Script"', 'Pinyon Script', 'Alex Brush', 'cursive'],
        sans: ['Roboto', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Arial', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      },
      letterSpacing: {
        'super-wide': '0.25em',
        'ultra-wide': '0.35em',
      },
      aspectRatio: {
        'portrait': '3 / 4',
        'editorial': '4 / 5',
        'tall': '9 / 16',
      },
      boxShadow: {
        'editorial': '0 20px 40px -15px rgba(0, 0, 0, 0.08)',
        'dropdown': '0 10px 30px rgba(0, 0, 0, 0.06)',
      }
    },
  },
  plugins: [],
}
