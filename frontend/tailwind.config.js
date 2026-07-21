/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#15171C",
        panel: "#1D2027",
        panelLine: "#2A2E37",
        amber: "#E8A33D",
        amberDim: "#8A6226",
        signal: "#4FB3A9",
        alert: "#E2685A",
        mist: "#C9CCD3",
        paper: "#F4F2EC",
      },
      fontFamily: {
        display: ["'Fraunces'", "serif"],
        body: ["'Inter'", "sans-serif"],
        mono: ["'IBM Plex Mono'", "monospace"],
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(232,163,61,0.25), 0 8px 24px rgba(0,0,0,0.35)",
      },
    },
  },
  plugins: [],
};
