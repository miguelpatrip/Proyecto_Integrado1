import Link from "next/link";
import { sesionRequerida } from "@/lib/sesionServidor";
import CerrarSesion from "@/components/CerrarSesion";

export default async function LayoutAdmin({ children }: { children: React.ReactNode }) {
  const sesion = await sesionRequerida("ADMINISTRADOR");
  const links = [
    { href: "/admin", texto: "📊 Dashboard" },
    { href: "/admin/hitos", texto: "📍 Hitos y QR" },
    { href: "/admin/prestadores", texto: "🏪 Prestadores" },
  ];
  return (
    <div className="min-h-screen md:flex">
      <aside className="bg-marino p-5 text-white md:min-h-screen md:w-60">
        <p className="text-xs uppercase tracking-widest text-slate-300">Oficina de Turismo</p>
        <p className="mb-6 font-bold">{sesion.nombre}</p>
        <nav aria-label="Menú de administración">
          <ul className="flex gap-2 md:flex-col">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="block rounded-lg px-3 py-2 text-sm font-semibold hover:bg-white/10">{l.texto}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <CerrarSesion className="mt-6 w-full rounded-lg border border-white/40 px-3 py-2 text-sm" />
      </aside>
      <main className="flex-1 p-5 md:p-8">{children}</main>
    </div>
  );
}
