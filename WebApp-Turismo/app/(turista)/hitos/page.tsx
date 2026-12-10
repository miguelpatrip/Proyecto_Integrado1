import { getTranslations } from "next-intl/server";
import ListaHitos from "@/components/hito/ListaHitos";

// «Ver lista de hitos»: pantalla a la que lleva «Código no reconocido». No está en los wireframes (diseño mínimo).
export default async function Hitos() {
  const t = await getTranslations("comun");
  return (
    <main className="min-h-dvh bg-casablanca-bg px-[35px] pb-28 pt-8">
      <h1 className="text-lg font-bold leading-7 text-black">{t("verListaHitos")}</h1>
      <ListaHitos />
    </main>
  );
}
