"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { Home, Location, UserCircle } from "@/components/ui/Icons";

/** «Navbar - Inferior»: tres pestañas siempre visibles (Inicio, Lugares, Álbum). */
export default function NavbarInferior() {
  const t = useTranslations("nav");
  const ruta = usePathname();

  const pestanas = [
    { clave: "inicio", href: "/", Icono: Home, activa: ruta === "/" || ruta.startsWith("/hitos") || ruta.startsWith("/escanear") },
    { clave: "lugares", href: "/lugares", Icono: Location, activa: ruta.startsWith("/lugares") },
    { clave: "album", href: "/album", Icono: UserCircle, activa: ruta.startsWith("/album") },
  ] as const;

  return (
    <nav
      aria-label={t("etiqueta")}
      className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-[430px] border-t border-casablanca-blue bg-white pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="flex items-end justify-around px-6 py-4">
        {pestanas.map(({ clave, href, Icono, activa }) => (
          <li key={clave}>
            <Link
              href={href}
              aria-current={activa ? "page" : undefined}
              className={`flex min-w-12 flex-col items-center gap-2 rounded-md border px-1.5 text-xs leading-4 text-casablanca-txt1 ${
                activa ? "border-casablanca-blue font-bold" : "border-transparent"
              }`}
            >
              <Icono className="size-6" aria-hidden="true" />
              {t(clave)}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
