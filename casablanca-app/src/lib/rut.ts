/** Quita puntos y espacios y deja la K en mayúscula: "76.123.456-k" → "76123456-K" */
export function limpiarRut(rut: string): string {
  return rut.replace(/[.\s]/g, "").toUpperCase();
}

/** Calcula el dígito verificador con el algoritmo módulo 11. */
export function calcularDv(cuerpo: string): string {
  let suma = 0;
  let multiplicador = 2;
  for (let i = cuerpo.length - 1; i >= 0; i--) {
    suma += Number(cuerpo[i]) * multiplicador;
    multiplicador = multiplicador === 7 ? 2 : multiplicador + 1;
  }
  const resto = 11 - (suma % 11);
  if (resto === 11) return "0";
  if (resto === 10) return "K";
  return String(resto);
}

/** true si el RUT tiene formato válido y su dígito verificador es correcto. */
export function validarRut(rut: string): boolean {
  const limpio = limpiarRut(rut);
  const partes = /^(\d{7,8})-([\dK])$/.exec(limpio);
  if (!partes) return false;
  return calcularDv(partes[1]) === partes[2];
}
