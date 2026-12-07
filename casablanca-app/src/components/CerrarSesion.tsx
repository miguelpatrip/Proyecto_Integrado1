"use client";
import { useRouter } from "next/navigation";

export default function CerrarSesion({ className = "" }: { className?: string }) {
  const router = useRouter();
  const salir = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/login");
    router.refresh();
  };
  return <button type="button" onClick={salir} className={className}>Cerrar sesión</button>;
}
