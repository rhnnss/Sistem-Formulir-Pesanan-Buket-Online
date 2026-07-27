import { heroui } from "@heroui/theme";

/** @type {import('tailwindcss').Config} */
const config = {
  content: [
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./node_modules/@heroui/theme/dist/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)"],
        mono: ["var(--font-mono)"],
      },
      backgroundImage: {
        "linear-green": "linear-gradient(180deg, #62B192 0%, #47826B 100%)",
      },
      fontSize: {
        DEFAULT: "14px",
      },
      boxShadow: {
        strong: "0 6px 0 0 #27272A",
      },
      colors: {
        // Custom color scales
        primary: {
          DEFAULT: "#E24120",
          dark: "#E24120",
          50: "#FEF4F2",
          100: "#FFE6E1",
          200: "#FFD1C8",
          300: "#FFBBAD",
          400: "#FD856C",
          500: "#F55D3E",
          600: "#E24120",
          700: "#BE3417",
          800: "#9D2E17",
        },
        secondary: {
          DEFAULT: "#47826B",
          50: "#F2F7F5",
          100: "#DEEDE4",
          200: "#C0DACC",
          300: "#95C0AC",
          400: "#689F87",
          500: "#47826B",
          600: "#305F4D",
          700: "#2A5244",
          800: "#234237",
        },
        info: {
          DEFAULT: "#2563EB",
          50: "#EFF6FF",
          100: "#DBEAFE",
          200: "#BFDBFE",
          300: "#93C5FD",
          400: "#60A5FA",
          500: "#3B82F6",
          600: "#2563EB",
          700: "#1E40AF",
          800: "#1E3A8A",
        },
        danger: {
          DEFAULT: "#DC2626",
          50: "#FEF2F2",
          100: "#FEE2E2",
          200: "#FECACA",
          300: "#FCA5A5",
          400: "#F87171",
          500: "#EF4444",
          600: "#DC2626",
          700: "#B91C1C",
          800: "#991B1B",
        },
        grey: {
          DEFAULT: "#27272A",
          50: "#FAFAFA",
          100: "#F4F4F5",
          200: "#E4E4E7",
          300: "#D4D4D8",
          400: "#A1A1AA",
          500: "#71717A",
          600: "#52525B",
          700: "#3F3F46",
          800: "#27272A",
        },
      },
    },
  },
  darkMode: "class",
  plugins: [heroui()],
};

export default config;
