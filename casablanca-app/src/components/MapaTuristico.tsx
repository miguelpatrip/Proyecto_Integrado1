"use client";
import "leaflet/dist/leaflet.css";
import { useEffect, useState } from "react";
import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import Link from "next/link";
import { hitosVisitados } from "@/lib/visitasOffline";

interface HitoMapa { id: string; nombre: string; codigo_qr: string; latitud: number; longitud: number }
interface RutaMapa { id: string; nombre: string; hitos: HitoMapa[] }

/**
 * Patrón Adapter (simplificado): la app solo entrega una lista de hitos con
 * latitud/longitud; este componente es el único que conoce Leaflet. Si se
 * cambia el proveedor de mapas, solo se reemplaza este archivo.
 */
export default function MapaTuristico() {
  const [rutas, setRutas] = useState<RutaMapa[]>([]);
  const [visitados, setVisitados] = useState<string[]>([]);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetch("/api/hitos")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => {
        setVisitados(hitosVisitados());
        setRutas(d.rutas);
      })
      .catch(() => setError(true));
  }, []);

  if (error) return <p role="alert">No se pudo cargar el mapa. Revisa tu conexión.</p>;

  return (
    <MapContainer center={[-33.32, -71.41]} zoom={13} className="h-[65vh] w-full rounded-2xl" scrollWheelZoom={false}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {rutas.flatMap((r) =>
        r.hitos.map((h) => {
          const visto = visitados.includes(h.codigo_qr);
          return (
            <CircleMarker
              key={h.id}
              center={[Number(h.latitud), Number(h.longitud)]}
              radius={10}
              pathOptions={{ color: "#ffffff", weight: 2, fillColor: visto ? "#1A7F3C" : "#0F2C59", fillOpacity: 1 }}
            >
              <Popup>
                <strong>{h.nombre}</strong>
                <br />
                {r.nombre}
                <br />
                <Link href={`/hito/${h.codigo_qr}`}>Abrir ficha →</Link>
              </Popup>
            </CircleMarker>
          );
        }),
      )}
    </MapContainer>
  );
}
