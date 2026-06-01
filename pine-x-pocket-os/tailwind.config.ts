import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#101512",
        forest: "#163D2A",
        leaf: "#2E6F4E",
        mist: "#F6F7F4",
        line: "#DFE4DA",
        gold: "#C8A95A",
        sky: "#DCEBFF"
      },
      boxShadow: {
        soft: "0 18px 50px rgba(16, 21, 18, 0.09)",
        phone: "0 26px 80px rgba(16, 21, 18, 0.24)"
      }
    }
  },
  plugins: []
};

export default config;
