import { Suspense } from "react";
import MapaLugares from "@/components/lugares/MapaLugares";

export default function Lugares() {
  return (
    <Suspense>
      <MapaLugares />
    </Suspense>
  );
}
