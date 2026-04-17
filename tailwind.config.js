/**
 * Frost & Clarity — tokeny zgodne z imagesAI/DESIGN.md (The Digital Permafrost).
 * Fonty ładuje `FontsProvider` — nazwy RN muszą być identyczne z @expo-google-fonts (np. Manrope_700Bold).
 */
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#006973',
          container: '#4DD0E1',
          fixed: '#006973',
        },
        secondary: {
          container: '#D8E4E8',
          'on-container': '#0D3D45',
        },
        surface: {
          DEFAULT: '#F6FAFE',
          'container-low': '#F0F4F8',
          'container-lowest': '#FFFFFF',
          'container-high': '#E4E9ED',
          variant: '#E8EEF2',
        },
        'on-surface': '#171C1F',
        'outline-variant': '#BCC9CB',
        tertiary: {
          container: '#FFAE55',
        },
      },
      fontFamily: {
        /** Hero / liczby — Manrope Bold */
        display: ['Manrope_700Bold'],
        'display-normal': ['Manrope_400Regular'],
        headline: ['Manrope_600SemiBold'],
        /** Body / UI — Inter */
        body: ['Inter_400Regular'],
        'body-medium': ['Inter_500Medium'],
        'body-semibold': ['Inter_600SemiBold'],
        'body-bold': ['Inter_700Bold'],
        sans: ['Inter_400Regular'],
      },
      fontSize: {
        'display-lg': ['3.5rem', { lineHeight: '1.05', fontWeight: '700' }],
        'headline-md': ['1.75rem', { lineHeight: '1.3', fontWeight: '600' }],
        'body-md': ['0.875rem', { lineHeight: '1.5', fontWeight: '400' }],
        'label-sm': ['0.6875rem', { lineHeight: '1.25', fontWeight: '500' }],
        'label-md': ['0.75rem', { lineHeight: '1.25', fontWeight: '500' }],
      },
      letterSpacing: {
        label: '0.08em',
        editorial: '0.12em',
      },
      spacing: {
        /** DESIGN.md: token „10” = 3.5rem — dodatkowy padding sekcji */
        'frost-10': '3.5rem',
      },
      borderRadius: {
        /** XL — główne karty */
        card: '1.5rem',
        /** LG — zagnieżdżenia */
        nested: '1rem',
        /** pola (md) */
        input: '0.75rem',
      },
      boxShadow: {
        /** Ambient: ~32px blur, ~6% opacity, tint primary */
        ambient: '0 12px 32px -6px rgba(0, 105, 115, 0.06)',
      },
      backdropBlur: {
        glass: '20px',
      },
    },
  },
  plugins: [],
};
