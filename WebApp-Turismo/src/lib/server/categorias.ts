/** Códigos de rutas_turisticas.categoria → texto que muestra la tarjeta de la ruta. */
const NOMBRES: Record<string, string> = {
  PATRIMONIO: "Patrimonio",
  ENOTURISMO: "Viñedos",
  GASTRONOMIA: "Gastronomía",
  NATURALEZA: "Naturaleza",
  PLAYAS: "Playas",
  TURISMO_RURAL: "Turismo rural",
  RELIGIOSO: "Religioso",
};

const NOMBRES_EN: Record<string, string> = {
  PATRIMONIO: "Heritage",
  ENOTURISMO: "Wineries",
  GASTRONOMIA: "Gastronomy",
  NATURALEZA: "Nature",
  PLAYAS: "Beaches",
  TURISMO_RURAL: "Rural tourism",
  RELIGIOSO: "Religious",
  Patrimonio: "Heritage",
  Viñedos: "Wineries",
  Gastronomía: "Gastronomy",
  Naturaleza: "Nature",
  Playas: "Beaches",
  "Turismo rural": "Rural tourism",
  Religioso: "Religious",
};

export const nombreCategoria = (codigo: string, idioma: "es" | "en" = "es") =>
  (idioma === "en" ? NOMBRES_EN[codigo] : NOMBRES[codigo])
  ?? codigo.charAt(0) + codigo.slice(1).toLowerCase().replace(/_/g, " ");

/** "09:00:00" (TIME de PostgreSQL) → "09:00" */
export const horaCorta = (t: string | null) => (t ? t.slice(0, 5) : null);
