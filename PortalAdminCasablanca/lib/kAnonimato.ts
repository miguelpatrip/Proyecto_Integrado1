/**
 * K-anonimato para el observatorio turístico (Ley N° 21.719).
 *
 * Regla: ningún grupo con menos de K_MIN personas se muestra con su cifra exacta
 * ni con su detalle. En vez de ocultarlo, se informa como "menos de 5", para que
 * la municipalidad igual vea la tendencia (por ejemplo, que empiezan a llegar
 * visitantes de un país nuevo) sin que nadie pueda ser reconocido.
 *
 * Todo se calcula en el servidor: el navegador nunca recibe fichas individuales.
 */

export const K_MIN = 5;
export const ETIQUETA_PROTEGIDA = `menos de ${K_MIN}`;

export interface FichaAnonima {
  procedencia: string | null;
  rango_etario: string | null;
  motivo_visita: string | null;
  dias_estadia: number | string | null;
  gasto_diario: string | null;
  primera_visita: boolean | null;
  intencion_regreso: string | null;
}

/** Una barra del dashboard. Si `protegido` es true, cantidad y porcentaje van en null. */
export interface DatoBarraSeguro {
  etiqueta: string;
  cantidad: number | null;
  porcentaje: number | null;
  protegido: boolean;
}

export interface ResumenSeguro {
  /** Total del grupo consultado. null si es menor que K_MIN. */
  total: number | null;
  protegido: boolean;
  estadiaPromedio: number | null;
  porcentajePorElDia: number | null;
  porcentajePrimeraVisita: number | null;
  porcentajeRetornoAlto: number | null;
  motivacion: DatoBarraSeguro[];
  gasto: DatoBarraSeguro[];
  edad: DatoBarraSeguro[];
  procedencia: DatoBarraSeguro[];
}

const NO_INFORMADO = 'No informado';

export function normalizarPais(valor: string | null | undefined): string {
  const limpio = (valor ?? '').trim();
  return limpio === '' ? NO_INFORMADO : limpio;
}

/** Agrupa por un campo y protege los grupos con menos de K_MIN personas. */
export function agruparSeguro(
  fichas: FichaAnonima[],
  campo: keyof FichaAnonima,
  k: number = K_MIN
): DatoBarraSeguro[] {
  const conteo = new Map<string, number>();
  for (const f of fichas) {
    const valor = campo === 'procedencia' ? normalizarPais(f.procedencia) : String(f[campo] ?? '').trim() || NO_INFORMADO;
    conteo.set(valor, (conteo.get(valor) ?? 0) + 1);
  }
  const total = fichas.length;
  return [...conteo.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([etiqueta, cantidad]) => {
      const protegido = cantidad < k;
      return {
        etiqueta,
        cantidad: protegido ? null : cantidad,
        porcentaje: protegido || total === 0 ? null : Math.round((cantidad / total) * 100),
        protegido,
      };
    });
}

const porcentaje = (parte: number, total: number) => Math.round((parte / total) * 100);

/**
 * Resume un grupo de fichas. Si el grupo tiene menos de K_MIN personas, no entrega
 * ninguna cifra ni detalle: solo avisa que son "menos de 5".
 */
export function resumirSeguro(fichas: FichaAnonima[], k: number = K_MIN): ResumenSeguro {
  const n = fichas.length;
  if (n < k) {
    return {
      total: null,
      protegido: n > 0,
      estadiaPromedio: null,
      porcentajePorElDia: null,
      porcentajePrimeraVisita: null,
      porcentajeRetornoAlto: null,
      motivacion: [],
      gasto: [],
      edad: [],
      procedencia: [],
    };
  }
  const dias = fichas.map((f) => Number(f.dias_estadia ?? 0) || 0);
  return {
    total: n,
    protegido: false,
    estadiaPromedio: Number((dias.reduce((a, b) => a + b, 0) / n).toFixed(1)),
    porcentajePorElDia: porcentaje(dias.filter((d) => d === 0).length, n),
    porcentajePrimeraVisita: porcentaje(fichas.filter((f) => Boolean(f.primera_visita)).length, n),
    porcentajeRetornoAlto: porcentaje(fichas.filter((f) => (f.intencion_regreso ?? '').startsWith('Alta')).length, n),
    motivacion: agruparSeguro(fichas, 'motivo_visita', k),
    gasto: agruparSeguro(fichas, 'gasto_diario', k),
    edad: agruparSeguro(fichas, 'rango_etario', k),
    procedencia: agruparSeguro(fichas, 'procedencia', k),
  };
}

/** Lista de países para el filtro: los que tienen menos de K_MIN se muestran como "menos de 5". */
export function paisesParaFiltro(fichas: FichaAnonima[], k: number = K_MIN) {
  return agruparSeguro(fichas, 'procedencia', k).map((d) => ({
    pais: d.etiqueta,
    cantidad: d.cantidad,
    protegido: d.protegido,
  }));
}
