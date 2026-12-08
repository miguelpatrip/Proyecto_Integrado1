"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/", texto: "Inicio", icono: "🏠" },
  { href: "/escanear", texto: "Escanear", icono: "📷" },
  { href: "/mapa", texto: "Mapa", icono: "🗺️" },
  { href: "/album", texto: "Álbum", icono: "🏅" },
];

export default function NavTurista() {
  const ruta = usePathname();
  return (
    <nav aria-label="Navegación principal" className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200 bg-white">
      <ul className="mx-auto flex max-w-xl justify-around">
        {items.map((i) => {
          const activo = i.href === "/" ? ruta === "/" : ruta.startsWith(i.href);
          return (
            <li key={i.href}>
              <Link
                href={i.href}
                aria-current={activo ? "page" : undefined}
                className={`flex flex-col items-center px-4 py-2 text-xs font-semibold ${activo ? "text-accion" : "text-slate-500"}`}
              >
                <span aria-hidden className="text-xl">{i.icono}</span>
                {i.texto}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
