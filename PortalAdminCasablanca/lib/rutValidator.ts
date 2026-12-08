/**
 * Valida un RUT chileno mediante el algoritmo matemático Módulo 11.
 * Se aplica sobre el RUT del establecimiento turístico (tabla establecimientos).
 */
export function validarRutChileno(rutCompleto: string): boolean {
  if (!rutCompleto || typeof rutCompleto !== 'string') return false;

  const rutLimpio = rutCompleto.replace(/\./g, '').replace(/-/g, '').trim().toUpperCase();
  if (rutLimpio.length < 8 || rutLimpio.length > 9) return false;

  const cuerpo = rutLimpio.slice(0, -1);
  const dvIngresado = rutLimpio.slice(-1);

  if (!/^\d+$/.test(cuerpo)) return false;

  let suma = 0;
  let multiplicador = 2;

  for (let i = cuerpo.length - 1; i >= 0; i--) {
    suma += parseInt(cuerpo[i], 10) * multiplicador;
    multiplicador = multiplicador === 7 ? 2 : multiplicador + 1;
  }

  const resto = 11 - (suma % 11);
  const dvCalculado = resto === 11 ? '0' : resto === 10 ? 'K' : resto.toString();

  return dvIngresado === dvCalculado;
}

export function formatearRut(rut: string): string {
  const limpio = rut.replace(/[^0-9kK]/g, '').toUpperCase();
  if (limpio.length <= 1) return limpio;
  const cuerpo = limpio.slice(0, -1);
  const dv = limpio.slice(-1);
  return `${cuerpo.replace(/\B(?=(\d{3})+(?!\d))/g, '.')}-${dv}`;
}