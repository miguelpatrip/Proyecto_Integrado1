"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function BotonEstadoHito({ id, estado }: { id: string; estado: "ACTIVO" | "INACTIVO" }) {
  const router = useRouter();
  const [cargando, setCargando] = useState(false);
  const nuevo = estado === "ACTIVO" ? "INACTIVO" : "ACTIVO";

  const cambiar = async () => {
    if (nuevo === "INACTIVO" && !window.confirm("¿Dar de baja este hito? Dejará de verse en la app del turista.")) return;
    setCargando(true);
    const r = await fetch(`/api/admin/hitos/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ estado: nuevo }),
    });
    setCargando(false);
    if (r.ok) router.refresh();
    else alert((await r.json()).error ?? "No se pudo actualizar");
  };

  return (
    <button type="button" onClick={cambiar} disabled={cargando} className={nuevo === "INACTIVO" ? "text-sm font-semibold text-red-700 underline" : "text-sm font-semibold text-accion underline"}>
      {cargando ? "…" : nuevo === "INACTIVO" ? "Dar de baja" : "Reactivar"}
    </button>
  );
}
