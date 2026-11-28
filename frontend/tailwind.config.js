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
          black: "#0D0C0A",        // Deep obsidian espresso coat
          espresso: "#14120E",     // Background surface
          charcoal: "#1A1713",     // Card surface
          card: "#201B15",         // Elevated card surface
          border: "#2E2721",       // Subtle border
          borderLight: "#42372E",  // Highlight border
          fawn: "#C28E52",         // Rich golden fawn light brown
          fawnLight: "#DEB887",    // Soft light brown / tan
          caramel: "#D4A373",      // Warm caramel
          cream: "#FAF7F2",        // Warm white
          white: "#FFFFFF",        // Crisp white spotted markings
          muted: "#A89B8C",        // Muted fawn gray text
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
