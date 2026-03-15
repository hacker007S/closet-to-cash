/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: "#6C47FF",
        "primary-light": "#EDE8FF",
        sell: "#10B981",
        "sell-light": "#D1FAE5",
        keep: "#3B82F6",
        "keep-light": "#DBEAFE",
        donate: "#F59E0B",
        "donate-light": "#FEF3C7",
        ink: "#1A1A2E",
        muted: "#555555",
        bg: "#FAFAFA",
        card: "#FFFFFF",
        border: "#E5E7EB",
      },
    },
  },
  plugins: [],
};
