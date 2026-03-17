import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        gea: {
          cream: "#F5F0EB",
          sand: "#E8DDD3",
          warm: "#D4C5B5",
          taupe: "#9C8B7A",
          charcoal: "#2C2824",
          ink: "#1A1714",
          accent: "#8B7355",
          error: "#A04040",
          success: "#4A7A4A",
          warning: "#B08A3E",
        },
      },
      fontFamily: {
        serif: ["Georgia", "Times New Roman", "serif"],
        sans: ["Helvetica Neue", "Arial", "sans-serif"],
      },
      borderRadius: {
        none: "0",
      },
    },
  },
  plugins: [],
};
export default config;
