/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // litepurple: "#877EFF",
        litepurple: "#9992ff",
        // litepurple: "#aba6ff",
        liteblack: "#090909",
        blackover: "#1A1A1A",
      },
    },
  },
  plugins: [],
};
