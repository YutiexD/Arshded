import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}", "../../packages/shared/src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#050507",
        panel: "#0d0d12",
        line: "rgba(255,255,255,0.12)",
        flare: "#a855f7",
        mint: "#2dd4bf",
        amber: "#f59e0b"
      },
      boxShadow: {
        glow: "0 24px 80px rgba(168, 85, 247, 0.22)",
        soft: "0 18px 50px rgba(0,0,0,0.35)"
      }
    }
  },
  plugins: []
};

export default config;
