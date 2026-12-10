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

export const nombreCategoria = (codigo: string) =>
  NOMBRES[codigo] ?? codigo.charAt(0) + codigo.slice(1).toLowerCase().replace(/_/g, " ");

/** "09:00:00" (TIME de PostgreSQL) → "09:00" */
export const horaCorta = (t: string | null) => (t ? t.slice(0, 5) : null);
