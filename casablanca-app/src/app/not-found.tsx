import Link from "next/link";

export default function NoEncontrado() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-2xl font-bold text-marino">No encontramos esta página</h1>
      <p>El código QR puede estar mal escrito o el punto de interés ya no está disponible.</p>
      <Link href="/" className="btn-accion">Volver al inicio</Link>
    </main>
  );
}
