"use client";

import { useState } from "react";

/** <img> con fondo gris mientras carga y si falla (las imágenes reales vienen de Supabase Storage). */
export default function Imagen({ src, className = "" }: { src: string | null; className?: string }) {
  const [fallo, setFallo] = useState(false);
  return (
    <div className={`overflow-hidden bg-[#e2e8f0] ${className}`}>
      {src && !fallo && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" crossOrigin="anonymous" onError={() => setFallo(true)} className="h-full w-full object-cover" />
      )}
    </div>
  );
}
