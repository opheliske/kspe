import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: false,
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./features/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        kspe: {
          primary:   "#3D2416",
          brown:     "#5A3A1F",
          ink:       "#2A1A0E",
          cream:     "#F5F0E1",
          "cream-2": "#FBF6E9",
          band:      "#E8E0CB",
          sand:      "#D9CEB0",
          border:    "#C9BC99",
          muted:     "#7A6951",
          caramel:   "#8C6748",
          free:      "#6B8E5A",
          busy:      "#A6845E",
        },
      },
      fontFamily: {
        italiana:  ["Italiana", "serif"],
        playfair:  ["Playfair Display", "serif"],
        lora:      ["Lora", "serif"],
      },
      borderRadius: {
        card: "10px",
        chip: "6px",
      },
    },
  },
  plugins: [],
};

export default config;
