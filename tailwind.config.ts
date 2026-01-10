import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        haricode: {
          bg0: "#080D1D",
          bg1: "#0F003E",
          red: "#FF3A1F",
          blue: "#134FFF",
          ink: "#EDEFF6"
        },
        luvan: {
          green: "#1A9F4F"
        }
      },
      boxShadow: {
        soft: "0 10px 40px rgba(0,0,0,0.35)"
      }
    }
  },
  plugins: []
} satisfies Config;
