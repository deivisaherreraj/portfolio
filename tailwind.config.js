const colors = require('tailwindcss/colors');

/**
 * Brand palette taken from Magic Patterns design A.
 * `extend` keeps every default Tailwind color (zinc, gray, green, amber, ...)
 * so the colors already used across the templates keep rendering the same.
 */
const brandColors = {
  // Accent: buttons, links, active states and focus rings.
  primary: colors.blue,
  // Gradient partner of primary (logo, headings, error code).
  secondary: colors.purple,
};

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: brandColors,
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out forwards',
        'slide-up': 'slideUp 0.5s ease-in-out forwards',
        'slide-in-right': 'slideInRight 0.5s ease-in-out forwards',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(50px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideInRight: {
          '0%': { transform: 'translateX(-50px)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}

