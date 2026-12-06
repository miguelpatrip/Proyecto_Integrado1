const ID_HITO = /^[A-Za-z0-9_-]{1,64}$/;

/** El QR del tótem es https://<dominio>/hitos/{id}. Solo se acepta el mismo dominio de la PWA. */
export function extraerIdHito(texto: string, host: string): string | null {
  try {
    const url = new URL(texto);
    if (url.host !== host) return null;
    const m = url.pathname.match(/^\/hitos\/([^/]+)\/?$/);
    return m && ID_HITO.test(m[1]) ? m[1] : null;
  } catch {
    return null;
  }
}
