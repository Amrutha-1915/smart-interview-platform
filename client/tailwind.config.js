/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",  // ← scan all these files for Tailwind classes
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}