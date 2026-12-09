/**
 * Límite de peticiones por minuto (protección básica contra abuso y bots).
 * La IP se usa SOLO en memoria para contar, nunca se guarda en la base de datos.
 * En Vercel cada instancia lleva su propio conteo: es una barrera simple, no perfecta.
 */
const MAX_POR_MINUTO = 60;
const ventanas = new Map<string, { inicio: number; cuenta: number }>();

export function excedeLimite(req: Request): boolean {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const ahora = Date.now();
  const v = ventanas.get(ip);
  if (!v || ahora - v.inicio > 60_000) {
    ventanas.set(ip, { inicio: ahora, cuenta: 1 });
    if (ventanas.size > 5000) ventanas.clear(); // evita que la memoria crezca sin control
    return false;
  }
  v.cuenta += 1;
  return v.cuenta > MAX_POR_MINUTO;
}
