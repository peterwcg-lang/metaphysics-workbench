import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Noto Sans TC"', "system-ui", "-apple-system", "sans-serif"],
        serif: ['"Noto Serif TC"', "Georgia", "serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "SFMono-Regular", "monospace"],
      },
      colors: {
        canvas: "#F6F7F9",
        surface: "#FFFFFF",
        ink: "#141E30",
        slateInk: "#4E5D78",
        prussian: "#1D4E89",
        jade: "#0F766E",
        cinnabar: "#B42318",
        ochre: "#B45309",
      },
    },
  },
  plugins: [],
};

export default config;
