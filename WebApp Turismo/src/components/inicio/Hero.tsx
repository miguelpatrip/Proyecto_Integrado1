import { getTranslations } from "next-intl/server";
import { ButtonLink } from "@/components/ui/Button";
import { Scan } from "@/components/ui/Icons";

export default async function Hero() {
  const t = await getTranslations("inicio");
  return (
    <section className="relative overflow-hidden px-[85px] py-[60px] max-[400px]:px-10">
      {/* Imagen de fondo al 10 % de opacidad: reemplazar public/images/hero.svg por la de Figma */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/hero.svg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-10" />
      <div className="relative mx-auto flex w-full max-w-[219px] flex-col items-center gap-4">
        <h2 className="text-center text-2xl leading-8 text-casablanca-txt1">{t("bienvenida")}</h2>
        <p className="text-center text-base leading-6 text-casablanca-txt2">{t("subtitulo")}</p>
        <ButtonLink href="/escanear" tamano="lg" className="w-full">
          <Scan className="size-6" aria-hidden="true" />
          {t("escanear")}
        </ButtonLink>
      </div>
    </section>
  );
}
