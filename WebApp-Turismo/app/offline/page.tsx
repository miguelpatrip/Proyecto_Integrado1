import { getTranslations } from "next-intl/server";
import { ButtonLink } from "@/components/ui/Button";

export default async function SinConexion() {
  const t = await getTranslations("offline");
  return (
    <main className="mx-auto max-w-[430px] bg-white px-6 py-12">
      <h1 className="text-lg font-bold leading-7 text-black">{t("titulo")}</h1>
      <p className="mt-2 text-sm text-casablanca-txt2">{t("texto")}</p>
      <ButtonLink href="/" className="mt-6">{t("irInicio")}</ButtonLink>
    </main>
  );
}
