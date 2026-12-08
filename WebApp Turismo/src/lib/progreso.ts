// Progreso del turista: vive solo en localStorage del dispositivo y nunca se envía al servidor (HU-06).
const CLAVE = "ct:progreso:v1";

type Estado = { completados: Record<string, { rutaId: string; fecha: string }>; canjes: string[] };

function leer(): Estado {
  try {
    const crudo = localStorage.getItem(CLAVE);
    const e = crudo ? (JSON.parse(crudo) as Partial<Estado>) : {};
    return { completados: e.completados ?? {}, canjes: e.canjes ?? [] };
  } catch {
    return { completados: {}, canjes: [] };
  }
}

function guardar(e: Estado) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(e));
  } catch {
    /* almacenamiento lleno o bloqueado */
  }
}

/** Un hito ya registrado no suma avance («Este hito ya fue registrado»). */
export function marcarCompletado(hitoId: string, rutaId: string): "nuevo" | "duplicado" {
  const e = leer();
  if (e.completados[hitoId]) return "duplicado";
  e.completados[hitoId] = { rutaId, fecha: new Date().toISOString() };
  guardar(e);
  return "nuevo";
}

export function completadosEn(hitoIds: string[]): number {
  const e = leer();
  return hitoIds.filter((id) => e.completados[id]).length;
}

export function canjear(rutaId: string) {
  const e = leer();
  if (!e.canjes.includes(rutaId)) {
    e.canjes.push(rutaId);
    guardar(e);
  }
}

export function estaCanjeado(rutaId: string): boolean {
  return leer().canjes.includes(rutaId);
}

export function borrarProgreso() {
  try {
    localStorage.removeItem(CLAVE);
  } catch {
    /* nada que borrar */
  }
}
