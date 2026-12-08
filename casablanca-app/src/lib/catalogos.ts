/** Listas cerradas del formulario (deben coincidir con los CHECK de la base de datos). */
export const RANGOS_ETARIOS = {
  MENOR_18: "Menor de 18",
  DE_18_A_29: "18 a 29 años",
  DE_30_A_44: "30 a 44 años",
  DE_45_A_59: "45 a 59 años",
  MAYOR_60: "60 años o más",
} as const;

export const SEXOS = {
  FEMENINO: "Femenino",
  MASCULINO: "Masculino",
  OTRO: "Otro",
  NO_INFORMA: "Prefiere no informar",
} as const;

export const MOTIVACIONES = {
  ENOTURISMO: "Enoturismo",
  GASTRONOMIA: "Gastronomía",
  NATURALEZA: "Naturaleza",
  PLAYAS: "Playas",
  PATRIMONIO: "Patrimonio",
  TURISMO_RURAL: "Turismo rural",
  DESCANSO: "Descanso",
  EVENTOS: "Eventos",
  VISITA_FAMILIAR: "Visita familiar",
} as const;

export const TRAMOS_GASTO = {
  HASTA_20000: "Hasta $20.000",
  DE_20001_A_50000: "$20.001 a $50.000",
  DE_50001_A_100000: "$50.001 a $100.000",
  MAS_DE_100000: "Más de $100.000",
} as const;

export const TIPOS_ESTABLECIMIENTO = {
  VINA: "Viña",
  HOTEL: "Hotel",
  HOSTAL: "Hostal",
  RESTAURANTE: "Restaurante",
  CAFETERIA: "Cafetería",
  OTRO: "Otro",
} as const;

export const PAISES = [
  "Chile", "Argentina", "Brasil", "Perú", "Bolivia", "Colombia", "Uruguay", "México",
  "Estados Unidos", "Canadá", "España", "Francia", "Alemania", "Reino Unido", "China", "Otro",
] as const;

export const REGIONES_CHILE = [
  "Región de Arica y Parinacota", "Región de Tarapacá", "Región de Antofagasta", "Región de Atacama",
  "Región de Coquimbo", "Región de Valparaíso", "Región Metropolitana", "Región de O'Higgins",
  "Región del Maule", "Región de Ñuble", "Región del Biobío", "Región de La Araucanía",
  "Región de Los Ríos", "Región de Los Lagos", "Región de Aysén", "Región de Magallanes",
] as const;

type Claves<T> = [keyof T & string, ...(keyof T & string)[]];
export const claves = <T extends object>(o: T) => Object.keys(o) as Claves<T>;
