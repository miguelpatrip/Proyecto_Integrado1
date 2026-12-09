import FichaHito from "@/components/hito/FichaHito";

// El QR de cada tótem apunta a https://<dominio>/hitos/{id}
export default function PaginaHito({ params }: { params: { id: string } }) {
  return <FichaHito id={params.id} />;
}
