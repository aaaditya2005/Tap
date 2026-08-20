import daisyui from "daisyui";

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        tapOrange: "#FF5500",
      },
    },
  },
  plugins: [daisyui],
  daisyui: {
    themes: [
      {
        tap: {
          "primary": "#FF5500",
          "primary-content": "#FFFFFF",
          "secondary": "#FF7733",
          "accent": "#FF9966",
          "neutral": "#1C1C22",
          "base-100": "#0A0A0C",
          "base-200": "#141418",
          "base-300": "#22222A",
          "base-content": "#EDEDF0",
          "info": "#38bdf8",
          "success": "#22c55e",
          "warning": "#f59e0b",
          "error": "#ef4444",
        },
      },
    ],
    darkTheme: "tap",
  },
};
