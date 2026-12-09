import NavbarSuperior from "@/components/layout/NavbarSuperior";
import AlbumTurista from "@/components/album/AlbumTurista";
import { getTranslations } from "next-intl/server";

export default async function Album() {
  const t = await getTranslations("album");
  return (
    <div className="min-h-dvh bg-white pb-24">
      <NavbarSuperior titulo={t("titulo")} />
      <main>
        <AlbumTurista />
      </main>
    </div>
  );
}
