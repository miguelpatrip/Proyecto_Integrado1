"use client";

import { useEffect, useId, useRef } from "react";

type Props = {
  abierto: boolean;
  titulo: string;
  descripcion: string;
  onCerrar: () => void;
  /** Botones del pie (Volver + acción) */
  children: React.ReactNode;
};

// «Alert Dialog» (shadcn) de Figma: tarjeta blanca de 320 px sobre fondo slate-950.
// Usa <dialog> nativo: foco atrapado, cierre con Esc y lectura correcta en lectores de pantalla.
export default function AlertDialog({ abierto, titulo, descripcion, onCerrar, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const idTitulo = useId();
  const idDescripcion = useId();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (abierto && !d.open) d.showModal();
    if (!abierto && d.open) d.close();
  }, [abierto]);

  return (
    <dialog
      ref={ref}
      role="alertdialog"
      aria-labelledby={idTitulo}
      aria-describedby={idDescripcion}
      onClose={onCerrar}
      className="m-auto w-[320px] max-w-[calc(100%-2rem)] flex-col gap-4 rounded-lg border border-casablanca-bg bg-white p-6 open:flex backdrop:bg-ink/90"
    >
      <div className="flex flex-col gap-2">
        <h2 id={idTitulo} className="text-lg font-semibold leading-7 text-ink">{titulo}</h2>
        <p id={idDescripcion} className="text-sm leading-5 text-casablanca-txt2">{descripcion}</p>
      </div>
      <div className="flex items-center justify-center gap-2">{children}</div>
    </dialog>
  );
}
