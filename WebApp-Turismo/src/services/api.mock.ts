import type { TuristaApi } from "./contrato";
import type { FichaHito, Lugar, RutaResumen } from "@/types/turista";

// ───────────────────────────────────────────────────────────────────────────────
// DATOS DE EJEMPLO para desarrollar sin backend. Los nombres de las rutas y del
// primer hito vienen de los wireframes de Figma; coordenadas y el resto son ilustrativos.
// ───────────────────────────────────────────────────────────────────────────────

type HitoMock = Omit<FichaHito, "ruta" | "siguienteHitoId" | "orden"> & { horario: Lugar["horario"] };

const RUTAS: (Omit<RutaResumen, "hitoIds"> & { hitos: HitoMock[] })[] = [
  {
    id: "ruta-casco-historico",
    nombre: "Casco histórico",
    descripcion: "Recorre el centro de Casablanca",
    categoria: "Patrimonio",
    distanciaKm: 1.2,
    imagenUrl: "/images/rutas/casco-historico.svg",
    premio: {
      titulo: "Descuento en restaurantes",
      descripcion: "Completa la ruta de “Casco histórico” y gana un descuento para comer en nuestros locales adheridos",
    },
    hitos: [
      {
        id: "hito-museo",
        nombre: "Museo Arqueológico y Antropológico de Casablanca",
        descripcion:
          "Conforma un espacio de aprendizaje, diálogo y entretención abierto a toda la comunidad. La creación de este museo contribuye al conocimiento, preservación y difusión del patrimonio arqueológico e histórico de la comuna fortaleciendo la identidad local y el desarrollo cultural de sus habitantes.",
        imagenUrl: "/images/hitos/museo-casablanca.svg",
        latitud: -33.3172,
        longitud: -71.4091,
        horario: { abre: "09:00", cierra: "18:00" },
        relato: {
          titulo: "Relato del payador local",
          narrador: "Juan Contreras",
          audioUrl: "/audio/relato-ejemplo.wav",
          transcripcion: "Transcripción de ejemplo del relato del payador local. Aquí irá el texto completo del audio.",
        },
      },
      {
        id: "hito-centro-cultural",
        nombre: "Centro Cultural de Casablanca",
        descripcion: "Texto de ejemplo para el segundo hito del casco histórico.",
        imagenUrl: "/images/hitos/centro-cultural.svg",
        latitud: -33.3166,
        longitud: -71.4083,
        horario: { abre: "10:00", cierra: "20:00" },
        relato: {
          titulo: "Relato del centro cultural",
          narrador: null,
          audioUrl: "/audio/relato-ejemplo.wav",
          transcripcion: "Transcripción de ejemplo del segundo hito.",
        },
      },
      {
        id: "hito-parroquia",
        nombre: "Parroquia Santa Bárbara de Casablanca",
        descripcion: "Texto de ejemplo para el tercer hito del casco histórico.",
        imagenUrl: "/images/hitos/parroquia.svg",
        latitud: -33.3161,
        longitud: -71.4079,
        horario: null,
        relato: null,
      },
    ],
  },
  {
    id: "ruta-vinedos",
    nombre: "Viñedos del valle",
    descripcion: "El refugio vitivinícola con mayor proyección del país",
    categoria: "Viñedos",
    distanciaKm: 8.1,
    imagenUrl: "/images/rutas/vinedos-del-valle.svg",
    premio: null,
    hitos: Array.from({ length: 5 }, (_, i) => ({
      id: `hito-vinedo-${i + 1}`,
      nombre: `Viñedo de ejemplo ${i + 1}`,
      descripcion: "Texto de ejemplo de un hito de la ruta de viñedos.",
      imagenUrl: "/images/hitos/generico.svg",
      latitud: -33.33 - i * 0.004,
      longitud: -71.37 + i * 0.006,
      horario: { abre: "10:00", cierra: "17:30" },
      relato: null,
    })),
  },
  {
    id: "ruta-quintay",
    nombre: "Del faro a las playas",
    descripcion: "Conoce las maravillas de Quintay",
    categoria: "Gastronomía",
    distanciaKm: 3.5,
    imagenUrl: "/images/rutas/del-faro-a-las-playas.svg",
    premio: null,
    hitos: Array.from({ length: 5 }, (_, i) => ({
      id: `hito-quintay-${i + 1}`,
      nombre: `Punto de Quintay ${i + 1}`,
      descripcion: "Texto de ejemplo de un hito de la ruta costera.",
      imagenUrl: "/images/hitos/generico.svg",
      latitud: -33.205 - i * 0.002,
      longitud: -71.697 + i * 0.002,
      horario: null,
      relato: null,
    })),
  },
];

function construirFicha(rutaIdx: number, hitoIdx: number): FichaHito {
  const ruta = RUTAS[rutaIdx];
  const { horario: _horario, ...h } = ruta.hitos[hitoIdx];
  void _horario;
  return {
    ...h,
    orden: hitoIdx + 1,
    ruta: { id: ruta.id, nombre: ruta.nombre, totalHitos: ruta.hitos.length },
    siguienteHitoId: ruta.hitos[hitoIdx + 1]?.id ?? null,
  };
}

export const apiMock: TuristaApi = {
  async listarRutas() {
    const datos: RutaResumen[] = RUTAS.map(({ hitos, ...r }) => ({ ...r, hitoIds: hitos.map((h) => h.id) }));
    return { datos, desdeCache: false };
  },
  async listarLugares() {
    const datos: Lugar[] = RUTAS.flatMap((r) =>
      r.hitos.map((h) => ({
        id: h.id,
        nombre: h.nombre,
        imagenUrl: h.imagenUrl,
        latitud: h.latitud,
        longitud: h.longitud,
        rutaId: r.id,
        rutaNombre: r.nombre,
        categoria: r.categoria,
        horario: h.horario,
      })),
    );
    return { datos, desdeCache: false };
  },
  async obtenerFicha(id) {
    for (let r = 0; r < RUTAS.length; r++) {
      const h = RUTAS[r].hitos.findIndex((x) => x.id === id);
      if (h >= 0) return { datos: construirFicha(r, h), desdeCache: false };
    }
    return null;
  },
  async registrarVisita() {
    /* el mock no guarda visitas */
  },
};
