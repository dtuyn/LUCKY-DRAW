import type { Config } from "tailwindcss"

const config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
    "*.{js,ts,jsx,tsx,mdx}",
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        // Custom colors for the theme
        "dark-blue": {
          DEFAULT: "#0A192F", // A deep, dark blue
          "50": "#E0E6ED",
          "100": "#B3C0D1",
          "200": "#879BB5",
          "300": "#5A7699",
          "400": "#2E517D",
          "500": "#0A192F",
          "600": "#081426",
          "700": "#060F1D",
          "800": "#040A14",
          "900": "#02050B",
        },
        "gold-accent": {
          DEFAULT: "#FFD700", // Standard gold
          "50": "#FFFBE0",
          "100": "#FFF3B3",
          "200": "#FFE980",
          "300": "#FFDF4D",
          "400": "#FFD700",
          "500": "#E6C200",
          "600": "#B39700",
          "700": "#806B00",
          "800": "#4D4000",
          "900": "#1A1500",
        },
        // Wheel segment colors (approximated from image)
        "wheel-red": "#FF6347",
        "wheel-orange": "#FF4500",
        "wheel-dark-orange": "#FF8C00",
        "wheel-gold-segment": "#FFD700", // Renamed to avoid conflict with gold-accent
        "wheel-purple": "#8A2BE2",
        "wheel-orchid": "#DA70D6",
        "wheel-pink": "#FF1493",
        "wheel-hot-pink": "#FF69B4",
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        // Keyframes for subtle background animation
        "background-pan": {
          "0%": { "background-position": "0% 50%" },
          "50%": { "background-position": "100% 50%" },
          "100%": { "background-position": "0% 50%" },
        },
        "spin-wheel": {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
        "spin-wheel-continuous": {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(-360deg)" }, // Counter-clockwise
        },
        "spin-wheel-fast": {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(5760deg)" }, // 16 full rotations
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "background-pan": "background-pan 20s ease-in-out infinite",
        "spin-wheel": "spin-wheel 5s linear infinite", // Example for continuous spin
        "spin-wheel-continuous": "spin-wheel-continuous 20s linear infinite",
        "spin-wheel-fast": "spin-wheel-fast 10s cubic-bezier(0.17, 0.67, 0.12, 0.99) forwards",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config

export default config
