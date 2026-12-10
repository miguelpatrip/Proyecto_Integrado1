import { sesionRequerida } from "@/lib/sesionServidor";
import { EstablecimientoRepository } from "@/repositories/EstablecimientoRepository";
import FormFicha from "@/components/FormFicha";
import CerrarSesion from "@/components/CerrarSesion";

export const dynamic = "force-dynamic";

export default async function PortalPrestador() {
  const sesion = await sesionRequerida("PRESTADOR");
  const establecimiento = sesion.est ? await new EstablecimientoRepository().buscarNombre(sesion.est) : null;

  return (
    <div className="min-h-screen">
      <header className="bg-marino px-5 py-4 text-white">
        <div className="mx-auto flex max-w-2xl items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-widest text-slate-300">Prestador turístico</p>
            <p className="font-bold">{establecimiento ?? "Establecimiento"}</p>
          </div>
          <CerrarSesion className="rounded-lg border border-white/40 px-3 py-1.5 text-sm" />
        </div>
      </header>
      <main className="mx-auto max-w-2xl space-y-4 p-5">
        <h1 className="text-2xl font-bold text-marino">Registrar visitante</h1>
        <p className="rounded-xl bg-green-50 p-3 text-sm text-accion-oscuro">
          🔒 <strong>Ficha anónima:</strong> no se registran nombre, RUT, correo ni teléfono del visitante. Solo datos estadísticos
          para la Oficina de Turismo (Ley N° 21.719).
        </p>
        <FormFicha />
      </main>
    </div>
  );
}
