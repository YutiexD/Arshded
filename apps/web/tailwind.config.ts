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
      },
      borderColor: {
        DEFAULT: "rgba(255,255,255,0.12)"
      },
      keyframes: {
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" }
        },
        "slide-up": {
          from: { opacity: "0", transform: "translateY(12px)" },
          to: { opacity: "1", transform: "translateY(0)" }
        }
      },
      animation: {
        "fade-in": "fade-in 0.3s ease-out both",
        "slide-up": "slide-up 0.35s cubic-bezier(0.16, 1, 0.3, 1) both"
      }
    }
  },
  plugins: []
};

export default config;
