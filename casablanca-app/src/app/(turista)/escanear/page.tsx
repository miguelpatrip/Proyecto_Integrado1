"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

/** Extrae el código desde el texto del QR: puede ser una URL .../hito/QR-XXXX o el código directo. */
function extraerCodigo(texto: string): string | null {
  const m = /(QR-[A-Z0-9-]{2,60})/i.exec(texto.trim());
  return m ? m[1].toUpperCase() : null;
}

export default function Escanear() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [manual, setManual] = useState("");
  const escaner = useRef<{ stop: () => Promise<void>; isScanning: boolean } | null>(null);

  useEffect(() => {
    let cancelado = false;
    (async () => {
      const { Html5Qrcode } = await import("html5-qrcode");
      if (cancelado) return;
      const lector = new Html5Qrcode("lector-qr");
      escaner.current = lector;
      try {
        await lector.start(
          { facingMode: "environment" },
          { fps: 10, qrbox: { width: 240, height: 240 } },
          (texto) => {
            const codigo = extraerCodigo(texto);
            if (codigo) {
              lector.stop().catch(() => {});
              router.push(`/hito/${codigo}`);
            } else {
              setError("Este código QR no pertenece a la guía de Casablanca.");
            }
          },
          () => {},
        );
      } catch {
        setError("No pudimos usar la cámara. Revisa el permiso o ingresa el código a mano.");
      }
    })();
    return () => {
      cancelado = true;
      if (escaner.current?.isScanning) escaner.current.stop().catch(() => {});
    };
  }, [router]);

  const irManual = (e: React.FormEvent) => {
    e.preventDefault();
    const codigo = extraerCodigo(manual);
    if (codigo) router.push(`/hito/${codigo}`);
    else setError("El código debe tener la forma QR-CASCO-01");
  };

  return (
    <main className="space-y-5 px-5 py-6">
      <h1 className="text-2xl font-bold text-marino">Escanear código QR</h1>
      <p>Apunta la cámara al código QR que está en la placa del punto de interés.</p>
      <div id="lector-qr" className="overflow-hidden rounded-2xl bg-black" aria-label="Vista de la cámara" />
      {error && <p role="alert" className="rounded-lg bg-amber-50 p-3 text-amber-900">{error}</p>}
      <form onSubmit={irManual} className="tarjeta space-y-3 p-4">
        <label htmlFor="codigo" className="etiqueta">¿No funciona la cámara? Escribe el código</label>
        <input id="codigo" className="campo uppercase" placeholder="QR-CASCO-01" value={manual} onChange={(e) => setManual(e.target.value)} />
        <button className="btn-marino w-full">Abrir ficha</button>
      </form>
    </main>
  );
}
