import { headers } from "next/headers";
import QRCode from "qrcode";
import { HitoRepository } from "@/repositories/HitoRepository";
import { RutaRepository } from "@/repositories/RutaRepository";
import FormHito from "@/components/FormHito";
import BotonEstadoHito from "@/components/BotonEstadoHito";

export const dynamic = "force-dynamic";

async function urlBase(): Promise<string> {
  if (process.env.APP_URL) return process.env.APP_URL.replace(/\/$/, "");
  const h = await headers();
  return `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`;
}

export default async function AdminHitos() {
  const [hitos, rutas] = await Promise.all([new HitoRepository().listar(), new RutaRepository().listar()]);
  const base = await urlBase();
  const qrs = await Promise.all(hitos.map((h) => QRCode.toDataURL(`${base}/hito/${h.codigo_qr}`, { width: 512, margin: 2 })));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-marino">Hitos y códigos QR</h1>
      <FormHito rutas={rutas.map((r) => ({ id: r.id, nombre: r.nombre }))} />
      <div className="tarjeta overflow-x-auto">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Listado de hitos</caption>
          <thead className="bg-slate-50 text-marino">
            <tr>
              <th className="p-3">QR</th>
              <th className="p-3">Hito</th>
              <th className="p-3">Ruta</th>
              <th className="p-3">Estado</th>
              <th className="p-3">Acción</th>
            </tr>
          </thead>
          <tbody>
            {hitos.map((h, i) => (
              <tr key={h.id} className="border-t border-slate-100">
                <td className="p-3">
                  <a href={qrs[i]} download={`${h.codigo_qr}.png`} title="Descargar QR para imprimir">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={qrs[i]} alt={`Código QR de ${h.nombre}`} className="h-16 w-16" />
                  </a>
                </td>
                <td className="p-3">
                  <p className="font-semibold text-marino">{h.orden}. {h.nombre}</p>
                  <p className="font-mono text-xs text-slate-500">{h.codigo_qr}</p>
                </td>
                <td className="p-3">{h.ruta?.nombre}</td>
                <td className="p-3">
                  <span className={`rounded-full px-2 py-1 text-xs font-bold ${h.estado === "ACTIVO" ? "bg-green-100 text-accion-oscuro" : "bg-slate-200 text-slate-600"}`}>
                    {h.estado}
                  </span>
                </td>
                <td className="p-3"><BotonEstadoHito id={h.id} estado={h.estado} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-sm text-slate-500">
        Dar de baja no borra el hito: deja de verse en la app, pero se conserva su historial de visitas (baja lógica).
      </p>
    </div>
  );
}
