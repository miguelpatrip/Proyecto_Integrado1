import { EstablecimientoRepository } from "@/repositories/EstablecimientoRepository";
import { TIPOS_ESTABLECIMIENTO } from "@/lib/catalogos";
import FormPrestador from "@/components/FormPrestador";

export const dynamic = "force-dynamic";

export default async function AdminPrestadores() {
  const lista = await new EstablecimientoRepository().listar();
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-marino">Prestadores adheridos</h1>
      <FormPrestador />
      <div className="tarjeta overflow-x-auto">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Establecimientos y sus usuarios</caption>
          <thead className="bg-slate-50 text-marino">
            <tr><th className="p-3">Establecimiento</th><th className="p-3">RUT</th><th className="p-3">Tipo</th><th className="p-3">Localidad</th><th className="p-3">Usuario</th></tr>
          </thead>
          <tbody>
            {lista.map((e) => (
              <tr key={e.id} className="border-t border-slate-100">
                <td className="p-3 font-semibold text-marino">{e.razon_social}</td>
                <td className="p-3 font-mono">{e.rut}</td>
                <td className="p-3">{TIPOS_ESTABLECIMIENTO[e.tipo as keyof typeof TIPOS_ESTABLECIMIENTO] ?? e.tipo}</td>
                <td className="p-3">{e.localidad}</td>
                <td className="p-3">{e.usuarios.map((u) => <span key={u.correo} className="block">{u.correo}</span>)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
