import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        marino: { DEFAULT: "#0F2C59", claro: "#1E4A8A" },
        vino: "#7A1F3D",
        accion: { DEFAULT: "#1A7F3C", oscuro: "#14632F" },
        fondo: "#F4F7FA",
        texto: "#334155",
      },
    },
  },
  plugins: [],
};
export default config;
