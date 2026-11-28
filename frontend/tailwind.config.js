/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        deer: {
          bg: "#0D0C0A",          // Deep obsidian black
          surface: "#171513",     // Warm charcoal surface
          card: "#1F1B17",        // Warm espresso card
          hover: "#2A241F",       // Hover state
          border: "#332C25",      // Subtle fawn-charcoal border
          borderLight: "#4D4238", // Lighter border
          fawn: "#C28E52",        // Golden fawn / light brown accent
          fawnHover: "#D4A066",   // Hover fawn
          tan: "#DEB887",         // Light honey tan
          cream: "#FBF8F3",       // Warm white / ivory
          muted: "#A89B8C",       // Muted fawn-grey text
          white: "#FFFFFF",       // Crisp white spotted accent
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      }
    },
  },
  plugins: [],
}
