
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eef2ff",
          100: "#e0e7ff",
          500: "#635bff",
          600: "#5145e5",
          700: "#4338ca",
        },
        navy: "#151b35",
      },
    },
  },
  plugins: [],
};
