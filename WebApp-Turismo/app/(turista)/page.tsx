import Hero from "@/components/inicio/Hero";
import RutasRecomendadas from "@/components/inicio/RutasRecomendadas";
import NavbarSuperior from "@/components/layout/NavbarSuperior";

export default function Inicio() {
  return (
    <div className="min-h-dvh bg-casablanca-bg pb-28">
      <NavbarSuperior />
      <main>
        <Hero />
        <RutasRecomendadas />
      </main>
    </div>
  );
}
