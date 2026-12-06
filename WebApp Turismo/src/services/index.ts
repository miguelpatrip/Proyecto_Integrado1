import { apiHttp } from "./api.http";
import { apiMock } from "./api.mock";
import type { TuristaApi } from "./contrato";

/**
 * Cambia entre datos de ejemplo y API real con NEXT_PUBLIC_USE_MOCKS (ver .env.example).
 * Cuando el backend esté listo basta con poner NEXT_PUBLIC_USE_MOCKS=false.
 */
export const turistaApi: TuristaApi = process.env.NEXT_PUBLIC_USE_MOCKS === "false" ? apiHttp : apiMock;
export { SinDatosError } from "./contrato";
