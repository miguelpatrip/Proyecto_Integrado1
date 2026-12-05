export type RolUsuario = 'ADMIN' | 'PRESTADOR';

export interface FichaDemograficaInput {
  rut_establecimiento: string;
  procedencia: string;
  rango_edad: string;
  sexo_voluntario?: string;
  motivacion_visita: string;
  dias_estadia: number;
  gasto_diario: string;
  primera_visita: boolean;
  intencion_regreso: string;
  consentimiento_informado: boolean;
}

export interface PuntoInteres {
  id: string;
  nombre: string;
  ruta_turistica: string;
  latitud: number;
  longitud: number;
  transcripcion_relato: string;
  audio_nombre?: string;
  audio_url?: string;
  estado: 'Abierto' | 'Oculto';
  lecturas_qr: number;
}