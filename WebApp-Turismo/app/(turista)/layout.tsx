import NavbarInferior from "@/components/layout/NavbarInferior";

// Grupo de rutas (turista): columna de móvil centrada y barra inferior con las 3 pestañas.
// Los grupos (prestador) y (admin) del informe Ev2 comparten este sistema de diseño pero no están en este proyecto.
export default function TuristaLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="mx-auto min-h-dvh w-full max-w-[430px] bg-white shadow-xl">{children}</div>
      <NavbarInferior />
    </>
  );
}
