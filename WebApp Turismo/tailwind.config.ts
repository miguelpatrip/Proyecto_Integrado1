import type { Config } from "tailwindcss";

// Tokens tomados del archivo de Figma (página «2. Design System Tailwind» y «Guia de colores usados en proyecto»)
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        casablanca: {
          blue: "#0F2C59",        // Azul institucional: encabezados, bordes, elementos activos
          red: "#D3372E",         // Rojo gules: alertas y «Cierra a las…» (la guía lo propone también para el CTA)
          gold: "#F8B853",        // Oro: botones secundarios, gamificación
          green: "#22A24D",       // Verde sinople: botón principal en los wireframes, barras de progreso
          "green-dark": "#1B7F3D",// Verde accesible para texto sobre fondo claro
          bg: "#F4F7FA",          // Fondo de la PWA
          card: "#FFFFFF",        // Tarjetas y modales
          txt1: "#334155",        // Texto principal (slate-700)
          txt2: "#475569",        // Texto secundario (slate-600)
        },
        ink: "#020618",           // slate-950 del diseño (fondo de overlays)
        muted: "#62748e",         // theme/muted-foreground
      },
      fontFamily: { sans: ["var(--font-inter)", "system-ui", "sans-serif"] },
    },
  },
  plugins: [],
};

export default config;
