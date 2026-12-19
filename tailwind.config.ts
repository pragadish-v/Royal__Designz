import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        beige: "#efe6d6",
        ivory: "#faf6ee",
        ink: "#0c0a08",
        gold: {
          DEFAULT: "#b8924a",
          light: "#d9b873",
          deep: "#8f6e32",
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', "Georgia", "serif"],
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(184,146,74,.55), 0 18px 50px -12px rgba(184,146,74,.55)",
      },
    },
  },
  plugins: [],
};

export default config;
