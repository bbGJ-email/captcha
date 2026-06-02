/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#1a73e8',
        success: '#34a853',
        warning: '#fbbc05',
        error: '#ea4335',
      },
    },
  },
  plugins: [],
}
