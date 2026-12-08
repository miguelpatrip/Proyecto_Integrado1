import type { FilaPerfil } from "@/repositories/EstadisticaRepository";
import { RANGOS_ETARIOS, MOTIVACIONES } from "@/lib/catalogos";

/**
 * Patrón Factory Method: el controlador pide "un exportador" para un formato
 * y la fábrica entrega la clase correcta. Para agregar otro formato (por
 * ejemplo PDF) se crea una clase nueva sin tocar el resto del código.
 */
export interface Exportador {
  tipoContenido: string;
  extension: string;
  generar(filas: FilaPerfil[]): string;
}

const columnas = ["Mes", "País de origen", "Rango etario", "Motivación", "Total visitantes", "Estadía promedio (días)"];
const aFila = (f: FilaPerfil) => [
  f.mes.slice(0, 7),
  f.pais_origen,
  RANGOS_ETARIOS[f.rango_etario as keyof typeof RANGOS_ETARIOS] ?? f.rango_etario,
  MOTIVACIONES[f.motivacion as keyof typeof MOTIVACIONES] ?? f.motivacion,
  String(f.total_visitantes),
  String(f.estadia_promedio).replace(".", ","),
];

/** Evita la "inyección de fórmulas" en Excel: un texto que empieza con = + - @ se neutraliza. */
const celdaSegura = (v: string) => {
  const t = /^[=+\-@]/.test(v) ? `'${v}` : v;
  return `"${t.replace(/"/g, '""')}"`;
};

export class ExportadorCSV implements Exportador {
  tipoContenido = "text/csv; charset=utf-8";
  extension = "csv";
  generar(filas: FilaPerfil[]): string {
    const lineas = [columnas, ...filas.map(aFila)].map((l) => l.map(celdaSegura).join(";"));
    return "﻿" + lineas.join("\r\n"); // BOM para que Excel lea bien los tildes
  }
}

export class ExportadorJSON implements Exportador {
  tipoContenido = "application/json; charset=utf-8";
  extension = "json";
  generar(filas: FilaPerfil[]): string {
    return JSON.stringify(filas, null, 2);
  }
}

export class ExportadorFactory {
  static crear(formato: string): Exportador | null {
    switch (formato) {
      case "csv":
        return new ExportadorCSV();
      case "json":
        return new ExportadorJSON();
      default:
        return null;
    }
  }
}
