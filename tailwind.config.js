/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      fontFamily: {
        sans: ["Poppins", "ui-sans-serif", "system-ui", "sans-serif"],
        poppins: ["Poppins", "sans-serif"],
        jetbrains: ["JetBrains Mono", "monospace"],
      },
      colors: {
        // Ink ramp-untuk dunia malam/sky (dari tokens unslop), primer tunggal.
        ink: {
          50: "#f5f7fa",
          100: "#eceff4",
          200: "#d7dbe3",
          300: "#a3a9b8",
          400: "#7a8296",
          500: "#4b5565",
          600: "#111827",
          800: "#0b0d14",
          900: "#07080d",
          950: "#05060a",
        },
        // Brand emas dari cahaya fajar — satu-satunya aksen
        gold: {
          100: "#f7ead0",
          200: "#edd3a3",
          300: "#e0b978",
          400: "#d3a356",
          500: "#c09143",
          600: "#9e752f",
          700: "#7a5a24",
          800: "#5c441c",
          900: "#3e2f14",
        },
        primary: "#1C0A00",
        secondary: "#CC9544",
      },
    },
  },
  plugins: [],
};
