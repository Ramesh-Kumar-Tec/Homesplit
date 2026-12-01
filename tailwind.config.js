/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx}", "./components/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-primary)", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["var(--font-secondary)", "var(--font-primary)", "sans-serif"],
      },
      colors: {
        brand: {
          DEFAULT: "#937aff",
          deep: "#4d36d0",
          50: "rgba(147, 122, 255, 0.10)",
          100: "rgba(147, 122, 255, 0.18)",
          200: "rgba(147, 122, 255, 0.30)",
        },
        automark: {
          body: "#03010e",
          surface: "#0b0c17",
          elevated: "#121324",
          border: "#202128",
          text: "#dad4de",
          "text-light": "#e5e5e5",
          "text-muted": "#817e84",
          danger: "#ff5353",
        },
      },
      keyframes: {
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        "fade-out": {
          from: { opacity: "1" },
          to: { opacity: "0" },
        },
        "dialog-in": {
          from: { opacity: "0", transform: "translate(-50%, -48%) scale(0.97)" },
          to: { opacity: "1", transform: "translate(-50%, -50%) scale(1)" },
        },
        "dialog-out": {
          from: { opacity: "1", transform: "translate(-50%, -50%) scale(1)" },
          to: { opacity: "0", transform: "translate(-50%, -48%) scale(0.97)" },
        },
        "sheet-in": {
          from: { opacity: "0", transform: "translateY(100%)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "sheet-out": {
          from: { opacity: "1", transform: "translateY(0)" },
          to: { opacity: "0", transform: "translateY(100%)" },
        },
        "panel-in": {
          from: { opacity: "0", transform: "translateY(6px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-in": "fade-in 180ms cubic-bezier(0.22, 1, 0.36, 1)",
        "fade-out": "fade-out 140ms ease-in",
        "dialog-in": "dialog-in 200ms cubic-bezier(0.22, 1, 0.36, 1)",
        "dialog-out": "dialog-out 150ms ease-in",
        "sheet-in": "sheet-in 240ms cubic-bezier(0.22, 1, 0.36, 1)",
        "sheet-out": "sheet-out 180ms ease-in",
        "panel-in": "panel-in 200ms cubic-bezier(0.22, 1, 0.36, 1)",
      },
    },
  },
  plugins: [],
};
