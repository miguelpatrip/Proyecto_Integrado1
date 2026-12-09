"use client";

import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { ChevronDown, Globe } from "@/components/ui/Icons";

// Componente «SelectorIdioma» de Figma: globo + «ES» + chevron. El <select> nativo queda encima (transparente).
export default function SelectorIdioma() {
  const t = useTranslations("comun");
  const locale = useLocale();
  const router = useRouter();

  function cambiar(nuevo: string) {
    document.cookie = `NEXT_LOCALE=${nuevo}; path=/; max-age=31536000; samesite=lax`;
    router.refresh();
  }

  return (
    <label className="relative flex items-center gap-2 overflow-hidden rounded-md bg-casablanca-bg p-2 text-sm text-casablanca-txt1">
      <Globe className="size-6" aria-hidden="true" />
      <span aria-hidden="true">{locale.toUpperCase()}</span>
      <ChevronDown className="size-6" aria-hidden="true" />
      <select
        aria-label={t("idioma")}
        value={locale}
        onChange={(e) => cambiar(e.target.value)}
        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
      >
        <option value="es">ES · Español</option>
        <option value="en">EN · English</option>
      </select>
    </label>
  );
}
