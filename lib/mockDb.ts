import { PuntoInteres } from '@/types/database';

export interface FichaGuardada {
  id: string;
  rut_establecimiento: string;
  procedencia: string;
  rango_edad: string;
  sexo_voluntario: string;
  motivacion_visita: string;
  dias_estadia: number;
  gasto_diario: string;
  primera_visita: boolean;
  intencion_regreso: string;
  fecha_registro: string;
}

const KEY_FICHAS = 'casablanca_fichas_v2';
const KEY_HITOS = 'casablanca_hitos_v8';

export const ESTABLECIMIENTOS_VALIDOS = [
  { rut: '76.543.210-3', nombre: 'Viña Casas del Bosque' },
  { rut: '77.111.222-8', nombre: 'Hotel Boutique Casablanca' },
  { rut: '78.222.333-4', nombre: 'Restaurante Tanino' },
];

const FICHAS_INICIALES: FichaGuardada[] = [
  { id: '1', rut_establecimiento: '76.543.210-3', procedencia: 'Chile (Región Metropolitana)', rango_edad: 'Entre 31 y 45 años', sexo_voluntario: 'Femenino', motivacion_visita: 'Enoturismo y Cata en Viñas', dias_estadia: 1, gasto_diario: 'Entre $45.000 y $85.000 CLP', primera_visita: true, intencion_regreso: 'Alta (Volvería pronto)', fecha_registro: '2026-03-10' },
  { id: '2', rut_establecimiento: '76.543.210-3', procedencia: 'Brasil (Extranjero)', rango_edad: 'Entre 31 y 45 años', sexo_voluntario: 'Masculino', motivacion_visita: 'Enoturismo y Cata en Viñas', dias_estadia: 2, gasto_diario: 'Más de $85.000 CLP', primera_visita: true, intencion_regreso: 'Alta (Volvería pronto)', fecha_registro: '2026-03-12' },
  { id: '3', rut_establecimiento: '77.111.222-8', procedencia: 'Chile (Región de Valparaíso)', rango_edad: '46 a 60 años', sexo_voluntario: 'Prefiere no responder', motivacion_visita: 'Turismo Costero (Quintay / Tunquén)', dias_estadia: 0, gasto_diario: 'Entre $25.000 y $45.000 CLP', primera_visita: false, intencion_regreso: 'Alta (Volvería pronto)', fecha_registro: '2026-03-15' },
  { id: '4', rut_establecimiento: '78.222.333-4', procedencia: 'Argentina (Extranjero)', rango_edad: '18 a 30 años', sexo_voluntario: 'Femenino', motivacion_visita: 'Gastronomía Local', dias_estadia: 1, gasto_diario: 'Entre $45.000 y $85.000 CLP', primera_visita: true, intencion_regreso: 'Media (Depende de oferta/eventos)', fecha_registro: '2026-03-18' },
  { id: '5', rut_establecimiento: '76.543.210-3', procedencia: 'Chile (Región Metropolitana)', rango_edad: 'Más de 60 años (Adulto Mayor)', sexo_voluntario: 'Masculino', motivacion_visita: 'Patrimonio Histórico y Cultural', dias_estadia: 0, gasto_diario: 'Entre $25.000 y $45.000 CLP', primera_visita: false, intencion_regreso: 'Alta (Volvería pronto)', fecha_registro: '2026-03-20' },
  { id: '6', rut_establecimiento: '77.111.222-8', procedencia: 'Europa (Extranjero)', rango_edad: 'Entre 31 y 45 años', sexo_voluntario: 'Femenino', motivacion_visita: 'Enoturismo y Cata en Viñas', dias_estadia: 2, gasto_diario: 'Más de $85.000 CLP', primera_visita: true, intencion_regreso: 'Alta (Volvería pronto)', fecha_registro: '2026-03-22' },
  { id: '7', rut_establecimiento: '76.543.210-3', procedencia: 'Chile (Región Metropolitana)', rango_edad: 'Entre 31 y 45 años', sexo_voluntario: 'Masculino', motivacion_visita: 'Enoturismo y Cata en Viñas', dias_estadia: 1, gasto_diario: 'Más de $85.000 CLP', primera_visita: false, intencion_regreso: 'Alta (Volvería pronto)', fecha_registro: '2026-03-24' },
  { id: '8', rut_establecimiento: '78.222.333-4', procedencia: 'Chile (Región de Valparaíso)', rango_edad: '18 a 30 años', sexo_voluntario: 'Femenino', motivacion_visita: 'Gastronomía Local', dias_estadia: 0, gasto_diario: 'Entre $25.000 y $45.000 CLP', primera_visita: false, intencion_regreso: 'Alta (Volvería pronto)', fecha_registro: '2026-03-25' },
  { id: '9', rut_establecimiento: '77.111.222-8', procedencia: 'Brasil (Extranjero)', rango_edad: '46 a 60 años', sexo_voluntario: 'Femenino', motivacion_visita: 'Enoturismo y Cata en Viñas', dias_estadia: 3, gasto_diario: 'Más de $85.000 CLP', primera_visita: true, intencion_regreso: 'Alta (Volvería pronto)', fecha_registro: '2026-03-26' },
  { id: '10', rut_establecimiento: '76.543.210-3', procedencia: 'Chile (Región Metropolitana)', rango_edad: '46 a 60 años', sexo_voluntario: 'Masculino', motivacion_visita: 'Turismo Costero (Quintay / Tunquén)', dias_estadia: 2, gasto_diario: 'Entre $45.000 y $85.000 CLP', primera_visita: true, intencion_regreso: 'Media (Depende de oferta/eventos)', fecha_registro: '2026-03-27' },
  { id: '11', rut_establecimiento: '78.222.333-4', procedencia: 'Chile (Región Metropolitana)', rango_edad: '18 a 30 años', sexo_voluntario: 'Femenino', motivacion_visita: 'Enoturismo y Cata en Viñas', dias_estadia: 0, gasto_diario: 'Entre $45.000 y $85.000 CLP', primera_visita: true, intencion_regreso: 'Alta (Volvería pronto)', fecha_registro: '2026-03-28' },
  { id: '12', rut_establecimiento: '77.111.222-8', procedencia: 'Chile (Región de Valparaíso)', rango_edad: 'Más de 60 años (Adulto Mayor)', sexo_voluntario: 'Femenino', motivacion_visita: 'Turismo Religioso (Lo Vásquez)', dias_estadia: 0, gasto_diario: 'Menos de $25.000 CLP', primera_visita: false, intencion_regreso: 'Alta (Volvería pronto)', fecha_registro: '2026-03-29' },
  { id: '13', rut_establecimiento: '76.543.210-3', procedencia: 'Europa (Extranjero)', rango_edad: 'Entre 31 y 45 años', sexo_voluntario: 'Masculino', motivacion_visita: 'Enoturismo y Cata en Viñas', dias_estadia: 2, gasto_diario: 'Más de $85.000 CLP', primera_visita: true, intencion_regreso: 'Alta (Volvería pronto)', fecha_registro: '2026-03-30' },
  { id: '14', rut_establecimiento: '78.222.333-4', procedencia: 'Chile (Región Metropolitana)', rango_edad: 'Entre 31 y 45 años', sexo_voluntario: 'Femenino', motivacion_visita: 'Gastronomía Local', dias_estadia: 1, gasto_diario: 'Entre $45.000 y $85.000 CLP', primera_visita: false, intencion_regreso: 'Alta (Volvería pronto)', fecha_registro: '2026-04-01' },
  { id: '15', rut_establecimiento: '77.111.222-8', procedencia: 'Argentina (Extranjero)', rango_edad: '46 a 60 años', sexo_voluntario: 'Masculino', motivacion_visita: 'Turismo Costero (Quintay / Tunquén)', dias_estadia: 2, gasto_diario: 'Entre $45.000 y $85.000 CLP', primera_visita: true, intencion_regreso: 'Media (Depende de oferta/eventos)', fecha_registro: '2026-04-02' },
  { id: '16', rut_establecimiento: '76.543.210-3', procedencia: 'Chile (Región Metropolitana)', rango_edad: '18 a 30 años', sexo_voluntario: 'Prefiere no responder', motivacion_visita: 'Turismo Costero (Quintay / Tunquén)', dias_estadia: 1, gasto_diario: 'Entre $25.000 y $45.000 CLP', primera_visita: true, intencion_regreso: 'Baja (Solo visita de paso)', fecha_registro: '2026-04-03' },
  { id: '17', rut_establecimiento: '78.222.333-4', procedencia: 'Chile (Región de Valparaíso)', rango_edad: 'Entre 31 y 45 años', sexo_voluntario: 'Masculino', motivacion_visita: 'Patrimonio Histórico y Cultural', dias_estadia: 0, gasto_diario: 'Menos de $25.000 CLP', primera_visita: false, intencion_regreso: 'Alta (Volvería pronto)', fecha_registro: '2026-04-04' },
  { id: '18', rut_establecimiento: '76.543.210-3', procedencia: 'Brasil (Extranjero)', rango_edad: 'Entre 31 y 45 años', sexo_voluntario: 'Femenino', motivacion_visita: 'Enoturismo y Cata en Viñas', dias_estadia: 2, gasto_diario: 'Más de $85.000 CLP', primera_visita: true, intencion_regreso: 'Alta (Volvería pronto)', fecha_registro: '2026-04-05' },
];

export const HITOS_INICIALES: PuntoInteres[] = [
  {
    id: 'h1',
    nombre: 'Plaza de Armas de Casablanca',
    ruta_turistica: 'Casco Histórico',
    google_maps_url: 'https://www.google.com/maps/search/?api=1&query=-33.3167,-71.4000',
    latitud: -33.3167,
    longitud: -71.4000,
    imagen_url: 'https://images.unsplash.com/photo-1589308078059-be1415eab4c3?auto=format&fit=crop&w=800&q=80',
    transcripcion_relato: 'Bienvenidos a la Plaza de Armas de Casablanca, corazón cívico y patrimonial de la comuna fundada en 1753 bajo el gobierno de Domingo Ortiz de Rozas. Rodeada de árboles centenarios, es el punto de encuentro tradicional de los habitantes del valle.',
    audio_nombre: 'plaza_de_armas.mp3',
    audio_url: '/audios_Casa_blanca/plaza_de_armas.mp3',
    estado: 'Abierto',
    lecturas_qr: 1840,
  },
  {
    id: 'h2',
    nombre: 'Ex Estación de Ferrocarriles',
    ruta_turistica: 'Ruta Patrimonial',
    google_maps_url: 'https://www.google.com/maps/search/?api=1&query=-33.3214,-71.4085',
    latitud: -33.3214,
    longitud: -71.4085,
    imagen_url: 'https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=800&q=80',
    transcripcion_relato: 'Antigua estación ferroviaria que conectó el valle agrícola de Casablanca con el puerto de Valparaíso y Santiago, impulsando el transporte vitivinícola y el desarrollo comercial durante el siglo XX.',
    audio_nombre: 'ex_estacion_ferrocarriles.mp3',
    audio_url: '/audios_Casa_blanca/ex_estacion_ferrocarriles.mp3',
    estado: 'Abierto',
    lecturas_qr: 1320,
  },
  {
    id: 'h3',
    nombre: 'Centro Cultural de Casablanca',
    ruta_turistica: 'Casco Histórico',
    google_maps_url: 'https://www.google.com/maps/search/?api=1&query=-33.3182,-71.4021',
    latitud: -33.3182,
    longitud: -71.4021,
    imagen_url: 'https://images.unsplash.com/photo-1518998053901-5348d3961a04?auto=format&fit=crop&w=800&q=80',
    transcripcion_relato: 'Espacio municipal dedicado a la difusión artística, exposiciones locales, música y rescate de la identidad campesina y enoturística del Valle de Casablanca.',
    audio_nombre: 'centro_cultural.mp3',
    audio_url: '/audios_Casa_blanca/centro_cultural.mp3',
    estado: 'Abierto',
    lecturas_qr: 1150,
  },
  {
    id: 'h4',
    nombre: 'Parroquia Santa Bárbara',
    ruta_turistica: 'Ruta Patrimonial y Religiosa',
    google_maps_url: 'https://www.google.com/maps/search/?api=1&query=-33.3171,-71.4012',
    latitud: -33.3171,
    longitud: -71.4012,
    imagen_url: 'https://images.unsplash.com/photo-1548625149-fc4a29cf7092?auto=format&fit=crop&w=800&q=80',
    transcripcion_relato: 'Templo histórico ubicado frente a la Plaza de Armas, consagrado a Santa Bárbara, patrona de la comuna. Su arquitectura tradicional refleja la historia religiosa y comunitaria del valle.',
    audio_nombre: 'parroquia_santa_barbara.mp3',
    audio_url: '/audios_Casa_blanca/parroquia_santa_barbara.mp3',
    estado: 'Abierto',
    lecturas_qr: 1590,
  },
  {
    id: 'h5',
    nombre: 'Mirador del Valle de Casablanca',
    ruta_turistica: 'Ruta del Vino y Paisaje',
    google_maps_url: 'https://www.google.com/maps/search/?api=1&query=-33.3045,-71.3910',
    latitud: -33.3045,
    longitud: -71.3910,
    imagen_url: 'https://images.unsplash.com/photo-1506377247377-2a5b3b417ebb?auto=format&fit=crop&w=800&q=80',
    transcripcion_relato: 'Punto panorámico privilegiado desde donde se aprecia la extensión de los viñedos de clima frío, los cordones montañosos de la Cordillera de la Costa y la neblina matinal característica del valle.',
    audio_nombre: 'mirador_del_valle.mp3',
    audio_url: '/audios_Casa_blanca/mirador_del_valle.mp3',
    estado: 'Abierto',
    lecturas_qr: 1710,
  },
  {
    id: 'h6',
    nombre: 'Ruta Ecoturismo y Viñedos',
    ruta_turistica: 'Ruta del Vino y Paisaje',
    google_maps_url: 'https://www.google.com/maps/search/?api=1&query=-33.3102,-71.4125',
    latitud: -33.3102,
    longitud: -71.4125,
    imagen_url: 'https://images.unsplash.com/photo-1560493676-04071c5f467b?auto=format&fit=crop&w=800&q=80',
    transcripcion_relato: 'Circuito sustentable entre viñedos de clima frío y bosque esclerófilo del Valle de Casablanca, orientado al enoturismo responsable y la conservación de la biodiversidad local.',
    audio_nombre: 'ruta_ecoturismo_vinedos.mp3',
    audio_url: '/audios_Casa_blanca/ruta_ecoturismo_vinedos.mp3',
    estado: 'Abierto',
    lecturas_qr: 1480,
  },
];

export function extraerCoordenadasDesdeUrl(url: string): { lat: number; lng: number } | null {
  const matchArroba = url.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
  if (matchArroba) {
    return { lat: parseFloat(matchArroba[1]), lng: parseFloat(matchArroba[2]) };
  }

  const matchData = url.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/);
  if (matchData) {
    return { lat: parseFloat(matchData[1]), lng: parseFloat(matchData[2]) };
  }

  const matchQuery = url.match(/[?&]query=(-?\d+\.\d+),(-?\d+\.\d+)/);
  if (matchQuery) {
    return { lat: parseFloat(matchQuery[1]), lng: parseFloat(matchQuery[2]) };
  }

  return null;
}

export function obtenerFichasLocal(): FichaGuardada[] {
  if (typeof window === 'undefined') return FICHAS_INICIALES;
  const raw = localStorage.getItem(KEY_FICHAS);
  if (!raw) {
    localStorage.setItem(KEY_FICHAS, JSON.stringify(FICHAS_INICIALES));
    return FICHAS_INICIALES;
  }
  return JSON.parse(raw);
}

export function guardarFichaLocal(nueva: Omit<FichaGuardada, 'id' | 'fecha_registro'>) {
  const actuales = obtenerFichasLocal();
  const registro: FichaGuardada = {
    ...nueva,
    id: Date.now().toString(),
    fecha_registro: new Date().toISOString().split('T')[0],
  };
  localStorage.setItem(KEY_FICHAS, JSON.stringify([registro, ...actuales]));
}

export function obtenerHitosLocal(): PuntoInteres[] {
  if (typeof window === 'undefined') return HITOS_INICIALES;
  const raw = localStorage.getItem(KEY_HITOS);
  if (!raw) {
    localStorage.setItem(KEY_HITOS, JSON.stringify(HITOS_INICIALES));
    return HITOS_INICIALES;
  }
  return JSON.parse(raw);
}

export function guardarHitoLocal(nuevo: Omit<PuntoInteres, 'id' | 'lecturas_qr'>) {
  const actuales = obtenerHitosLocal();
  const hito: PuntoInteres = { ...nuevo, id: Date.now().toString(), lecturas_qr: 0 };
  localStorage.setItem(KEY_HITOS, JSON.stringify([...actuales, hito]));
}

export function actualizarHitoLocal(
  id: string,
  datosActualizados: Omit<PuntoInteres, 'id' | 'lecturas_qr' | 'estado'>
) {
  const actualizados = obtenerHitosLocal().map((h) =>
    h.id === id ? { ...h, ...datosActualizados } : h
  );
  localStorage.setItem(KEY_HITOS, JSON.stringify(actualizados));
}

export function toggleEstadoHitoLocal(id: string) {
  const actualizados = obtenerHitosLocal().map((h) =>
    h.id === id ? { ...h, estado: h.estado === 'Abierto' ? 'Oculto' : 'Abierto' } : h
  );
  localStorage.setItem(KEY_HITOS, JSON.stringify(actualizados));
}