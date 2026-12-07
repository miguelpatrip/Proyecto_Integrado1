export interface Hito {
  id: string;
  ruta_id: string;
  nombre: string;
  descripcion: string;
  latitud: number;
  longitud: number;
  imagen_url: string;
  audio_url: string | null;
  transcripcion: string | null;
  codigo_qr: string;
  orden: number;
  estado: "ACTIVO" | "INACTIVO";
  ruta?: { nombre: string; categoria: string } | null;
}

export interface Ruta {
  id: string;
  nombre: string;
  descripcion: string;
  categoria: string;
  distancia_km: number;
  estado: "ACTIVO" | "INACTIVO";
  insignia?: { nombre: string; descripcion: string; premio: string; icono_url: string } | null;
  hitos: Pick<Hito, "id" | "nombre" | "codigo_qr" | "orden" | "imagen_url" | "latitud" | "longitud">[];
}

export interface UsuarioConRol {
  id: string;
  correo: string;
  hash_contrasena: string;
  nombre: string;
  estado: "ACTIVO" | "INACTIVO";
  establecimiento_id: string | null;
  rol: "ADMINISTRADOR" | "PRESTADOR";
}
