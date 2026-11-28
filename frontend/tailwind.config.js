/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        twilight: {
          deep: "#0E0917",        // Deepest twilight night sky
          bg: "#130E20",          // Main page background
          surface: "#1A132C",     // Navigation & surface containers
          card: "#221938",        // Card & component background
          hover: "#2D204A",       // Hover state
          border: "#352654",      // Card border
          borderLight: "#4B3673", // Elevated border
        },
        sunset: {
          gold: "#F5B35C",        // Golden mountain sunlight
          amber: "#ECA054",       // Warm mountain peak
          peach: "#E87459",       // Sunset coral glow
          rose: "#D95866",        // Deep rose twilight
          sky: "#89A6D2",         // Evening sky blue
          lake: "#1A2640",        // Serene mountain lake
          cream: "#FDF8F0",       // Crisp warm white text
          muted: "#9D8FA8",       // Muted evening mist text
          white: "#FFFFFF",       // Crisp pure white
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
        display: ['Playfair Display', 'serif'],
        cinzel: ['Cinzel', 'serif'],
      }
    },
  },
  plugins: [],
}
