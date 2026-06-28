import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        lumen: {
          50: "#fdf8f0",
          100: "#faeddb",
          200: "#f4d7b0",
          300: "#edbc7c",
          400: "#e59a45",
          500: "#df8220",
          600: "#d06a16",
          700: "#ad5014",
          800: "#8a4018",
          900: "#703616",
          950: "#3c1a0a",
        },
      },
    },
  },
  plugins: [],
};

export default config;
