export interface PuntoInteres {
  id: string;
  nombre: string;
  ruta_turistica: string;
  google_maps_url: string;
  latitud: number;
  longitud: number;
  imagen_url: string;
  transcripcion_relato: string;
  audio_nombre: string;
  audio_url: string;
  estado: 'Abierto' | 'Oculto';
  lecturas_qr: number;
}