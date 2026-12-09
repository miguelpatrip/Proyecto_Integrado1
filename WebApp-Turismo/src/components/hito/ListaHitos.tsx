"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { turistaApi } from "@/services";
import type { Lugar } from "@/types/turista";

export default function ListaHitos() {
  const tc = useTranslations("comun");
  const [lugares, setLugares] = useState<Lugar[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let activo = true;
    turistaApi
      .listarLugares()
      .then((r) => activo && setLugares(r.datos))
      .catch(() => activo && setError(true));
    return () => {
      activo = false;
    };
  }, []);

  if (error) return <p role="alert" className="mt-4">{tc("sinDatos")}</p>;
  if (!lugares) return <p className="mt-4">{tc("cargando")}</p>;

  return (
    <ul className="mt-4 flex flex-col gap-3">
      {lugares.map((l) => (
        <li key={l.id}>
          <Link href={`/hitos/${l.id}`} className="block rounded-xl border border-casablanca-bg bg-white p-4 shadow-md">
            <span className="block text-sm font-bold text-[#0f172a]">{l.nombre}</span>
            <span className="block text-xs text-[#64748b]">{l.rutaNombre}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
