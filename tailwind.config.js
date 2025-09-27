/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,ts,jsx,tsx}', './components/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        'org-blue': '#0b62d6', // replace with your org blue
        'org-white': '#ffffff'
      }
    }
  },
  plugins: []
}
