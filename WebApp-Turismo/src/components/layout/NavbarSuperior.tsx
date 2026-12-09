import { getTranslations } from "next-intl/server";
import SelectorIdioma from "./SelectorIdioma";

/** «Navbar-superior»: con logo + selector de idioma (Inicio) o solo con título (Álbum). */
export default async function NavbarSuperior({ titulo }: { titulo?: string }) {
  const t = await getTranslations("inicio");

  return (
    <header className="border-b border-casablanca-blue bg-white pt-[env(safe-area-inset-top)] shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
      <div className="flex items-center justify-between p-2">
        {titulo ? (
          <h1 className="p-2 text-lg font-bold leading-7 text-casablanca-txt1">{titulo}</h1>
        ) : (
          <>
            <div className="flex items-center gap-2 p-2">
              {/* Escudo oficial: reemplazar public/images/escudo-casablanca.svg por el exportado desde Figma */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/escudo-casablanca.svg" alt={t("escudoAlt")} className="h-14 w-[66px] object-cover" />
              <p className="text-lg font-bold leading-7 text-casablanca-txt1">
                Casablanca
                <br />
                Tour
              </p>
            </div>
            <SelectorIdioma />
          </>
        )}
      </div>
    </header>
  );
}
