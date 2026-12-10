-- =====================================================================
-- SCRIPT 1 · Pegar COMPLETO en SQL Editor y presionar Run (una sola vez)
-- =====================================================================

-- ===== 1. TABLAS =====
CREATE TABLE roles (
  id SMALLINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nombre VARCHAR(20) NOT NULL UNIQUE CHECK (nombre IN ('ADMINISTRADOR','PRESTADOR')),
  descripcion VARCHAR(150));
CREATE TABLE establecimientos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  rut VARCHAR(12) NOT NULL UNIQUE CHECK (rut ~ '^[0-9]{7,8}-[0-9K]$'),
  razon_social VARCHAR(120) NOT NULL,
  tipo VARCHAR(20) NOT NULL CHECK (tipo IN ('VINA','HOTEL','HOSTAL','RESTAURANTE','CAFETERIA','OTRO')),
  localidad VARCHAR(60) NOT NULL,
  activo BOOLEAN NOT NULL DEFAULT true,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE TABLE usuarios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  rol_id SMALLINT NOT NULL REFERENCES roles(id) ON DELETE RESTRICT,
  establecimiento_id UUID REFERENCES establecimientos(id) ON DELETE RESTRICT,
  correo VARCHAR(120) NOT NULL UNIQUE,
  hash_contrasena VARCHAR(72) NOT NULL,
  nombre VARCHAR(80) NOT NULL,
  cargo VARCHAR(60), unidad_municipal VARCHAR(60), telefono VARCHAR(15),
  estado VARCHAR(10) NOT NULL DEFAULT 'ACTIVO' CHECK (estado IN ('ACTIVO','INACTIVO')),
  creado_en TIMESTAMPTZ NOT NULL DEFAULT now(),
  ultimo_acceso TIMESTAMPTZ);
CREATE TABLE rutas_turisticas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  creado_por UUID REFERENCES usuarios(id) ON DELETE SET NULL,
  nombre VARCHAR(100) NOT NULL UNIQUE,
  descripcion TEXT NOT NULL,
  categoria VARCHAR(40) NOT NULL,
  distancia_km NUMERIC(5,2) NOT NULL CHECK (distancia_km > 0),
  estado VARCHAR(10) NOT NULL DEFAULT 'ACTIVO' CHECK (estado IN ('ACTIVO','INACTIVO')),
  creado_en TIMESTAMPTZ NOT NULL DEFAULT now(),
  actualizado_en TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE TABLE puntos_interes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ruta_id UUID NOT NULL REFERENCES rutas_turisticas(id) ON DELETE CASCADE,
  nombre VARCHAR(100) NOT NULL,
  descripcion TEXT NOT NULL,
  latitud NUMERIC(9,6) NOT NULL CHECK (latitud BETWEEN -90 AND 90),
  longitud NUMERIC(9,6) NOT NULL CHECK (longitud BETWEEN -180 AND 180),
  imagen_url TEXT NOT NULL, audio_url TEXT, transcripcion TEXT,
  codigo_qr VARCHAR(64) NOT NULL UNIQUE,
  orden SMALLINT NOT NULL CHECK (orden > 0),
  estado VARCHAR(10) NOT NULL DEFAULT 'ACTIVO' CHECK (estado IN ('ACTIVO','INACTIVO')),
  actualizado_en TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (ruta_id, orden),
  CHECK (audio_url IS NULL OR transcripcion IS NOT NULL));
CREATE TABLE insignias (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ruta_id UUID NOT NULL UNIQUE REFERENCES rutas_turisticas(id) ON DELETE CASCADE,
  nombre VARCHAR(60) NOT NULL, descripcion VARCHAR(200) NOT NULL,
  premio VARCHAR(150) NOT NULL, icono_url TEXT NOT NULL,
  activa BOOLEAN NOT NULL DEFAULT true);
CREATE TABLE fichas_demograficas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  establecimiento_id UUID NOT NULL REFERENCES establecimientos(id) ON DELETE RESTRICT,
  pais_origen VARCHAR(60) NOT NULL,
  region_comuna VARCHAR(60),
  rango_etario VARCHAR(12) NOT NULL CHECK (rango_etario IN ('MENOR_18','DE_18_A_29','DE_30_A_44','DE_45_A_59','MAYOR_60')),
  sexo VARCHAR(15) CHECK (sexo IN ('FEMENINO','MASCULINO','OTRO','NO_INFORMA')),
  motivacion VARCHAR(20) NOT NULL CHECK (motivacion IN ('ENOTURISMO','GASTRONOMIA','NATURALEZA','PLAYAS','PATRIMONIO','TURISMO_RURAL','DESCANSO','EVENTOS','VISITA_FAMILIAR')),
  primera_visita BOOLEAN NOT NULL,
  intencion_regreso BOOLEAN,
  dias_estadia SMALLINT NOT NULL CHECK (dias_estadia BETWEEN 0 AND 60),
  tramo_gasto VARCHAR(20) NOT NULL CHECK (tramo_gasto IN ('HASTA_20000','DE_20001_A_50000','DE_50001_A_100000','MAS_DE_100000')),
  consentimiento BOOLEAN NOT NULL CHECK (consentimiento = true),
  fecha_registro DATE NOT NULL DEFAULT CURRENT_DATE);
CREATE TABLE auditoria (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  usuario_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE RESTRICT,
  accion VARCHAR(20) NOT NULL CHECK (accion IN ('CREAR','ACTUALIZAR','DAR_DE_BAJA','INICIAR_SESION','EXPORTAR')),
  entidad VARCHAR(40) NOT NULL, entidad_id UUID,
  fecha_hora TIMESTAMPTZ NOT NULL DEFAULT now(), detalle JSONB);

CREATE INDEX idx_fichas_fecha ON fichas_demograficas (fecha_registro);
CREATE INDEX idx_fichas_est ON fichas_demograficas (establecimiento_id);
CREATE INDEX idx_pi_ruta ON puntos_interes (ruta_id);
CREATE INDEX idx_usuarios_rol ON usuarios (rol_id);
CREATE INDEX idx_aud_usuario_fecha ON auditoria (usuario_id, fecha_hora);

-- ===== 2. SEGURIDAD Y VISTA ANONIMIZADA (sección 6.3) =====
ALTER TABLE roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE establecimientos ENABLE ROW LEVEL SECURITY;
ALTER TABLE usuarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE rutas_turisticas ENABLE ROW LEVEL SECURITY;
ALTER TABLE puntos_interes ENABLE ROW LEVEL SECURITY;
ALTER TABLE insignias ENABLE ROW LEVEL SECURITY;
ALTER TABLE fichas_demograficas ENABLE ROW LEVEL SECURITY;
ALTER TABLE auditoria ENABLE ROW LEVEL SECURITY;

CREATE VIEW v_perfil_visitantes WITH (security_invoker = true) AS
SELECT date_trunc('month', fecha_registro)::date AS mes, pais_origen, rango_etario, motivacion,
       COUNT(*) AS total_visitantes, ROUND(AVG(dias_estadia), 1) AS estadia_promedio
FROM fichas_demograficas
GROUP BY 1, 2, 3, 4
HAVING COUNT(*) >= 5;

-- ===== 3. DATOS DE EJEMPLO =====
INSERT INTO roles (nombre, descripcion) VALUES
  ('ADMINISTRADOR','Funcionario de la Oficina de Turismo: dashboard, rutas y prestadores'),
  ('PRESTADOR','Encargado de un establecimiento adherido: registra fichas demográficas');
INSERT INTO establecimientos (rut, razon_social, tipo, localidad)
  VALUES ('76123456-0','Viña Ejemplo Casablanca','VINA','Lo Orozco');
INSERT INTO usuarios (rol_id, correo, hash_contrasena, nombre, cargo, unidad_municipal) VALUES
  ((SELECT id FROM roles WHERE nombre='ADMINISTRADOR'),'admin@ejemplo.cl','$2b$12$hashDeEjemploNoEsUnaClaveReal.................','Funcionario Turismo','Encargado de Turismo','Oficina de Turismo');
INSERT INTO usuarios (rol_id, establecimiento_id, correo, hash_contrasena, nombre, telefono) VALUES
  ((SELECT id FROM roles WHERE nombre='PRESTADOR'),(SELECT id FROM establecimientos WHERE rut='76123456-0'),'recepcion@ejemplo.cl','$2b$12$hashDeEjemploNoEsUnaClaveReal.................','Recepción Viña Ejemplo','+56912345678');
INSERT INTO rutas_turisticas (creado_por, nombre, descripcion, categoria, distancia_km) VALUES
  ((SELECT id FROM usuarios WHERE correo='admin@ejemplo.cl'),'Casco histórico','Recorrido por la plaza y los edificios patrimoniales de Casablanca','PATRIMONIO',2.5);
INSERT INTO puntos_interes (id, ruta_id, nombre, descripcion, latitud, longitud, imagen_url, audio_url, transcripcion, codigo_qr, orden) VALUES
  ('3f2b9c1e-8a4d-4f6b-9c2e-1a7d5e0b4c21',(SELECT id FROM rutas_turisticas WHERE nombre='Casco histórico'),'Plaza de Armas','Corazón histórico de la comuna',-33.319600,-71.408500,'hitos/plaza.webp','hitos/plaza.mp3','Transcripción del relato de la plaza','QR-CASCO-01',1),
  ('7a1c2d3e-4b5f-4a6b-8c9d-0e1f2a3b4c5d',(SELECT id FROM rutas_turisticas WHERE nombre='Casco histórico'),'Parroquia Santa Bárbara','Templo de la patrona de Casablanca',-33.319900,-71.409200,'hitos/parroquia.webp','hitos/parroquia.mp3','Transcripción del relato de la parroquia','QR-CASCO-02',2);
INSERT INTO insignias (ruta_id, nombre, descripcion, premio, icono_url) VALUES
  ((SELECT id FROM rutas_turisticas WHERE nombre='Casco histórico'),'Guardián del Casco Histórico','Completa los hitos de la ruta del casco histórico','10% de descuento en restaurantes adheridos','insignias/casco.png');
INSERT INTO fichas_demograficas (establecimiento_id, pais_origen, region_comuna, rango_etario, sexo, motivacion, primera_visita, intencion_regreso, dias_estadia, tramo_gasto, consentimiento)
SELECT (SELECT id FROM establecimientos WHERE rut='76123456-0'), v.* FROM (VALUES
  ('Chile','Región Metropolitana','DE_30_A_44','FEMENINO','ENOTURISMO',true,true,2,'DE_50001_A_100000',true),
  ('Chile','Región Metropolitana','DE_30_A_44','MASCULINO','ENOTURISMO',false,true,1,'DE_20001_A_50000',true),
  ('Chile','Región de Valparaíso','DE_30_A_44','FEMENINO','ENOTURISMO',true,false,0,'DE_20001_A_50000',true),
  ('Chile','Región Metropolitana','DE_30_A_44','NO_INFORMA','ENOTURISMO',true,true,3,'MAS_DE_100000',true),
  ('Chile','Región del Biobío','DE_30_A_44','MASCULINO','ENOTURISMO',false,true,2,'DE_50001_A_100000',true),
  ('Chile','Región Metropolitana','DE_30_A_44','FEMENINO','ENOTURISMO',true,true,1,'DE_50001_A_100000',true),
  ('Brasil',NULL,'DE_45_A_59','FEMENINO','GASTRONOMIA',true,true,4,'MAS_DE_100000',true),
  ('Brasil',NULL,'DE_45_A_59','MASCULINO','GASTRONOMIA',true,false,4,'MAS_DE_100000',true)
) AS v(pais, region, rango, sexo, motiv, primera, regreso, dias, gasto, consent);
INSERT INTO auditoria (usuario_id, accion, entidad, entidad_id, detalle) VALUES
  ((SELECT id FROM usuarios WHERE correo='admin@ejemplo.cl'),'CREAR','rutas_turisticas',(SELECT id FROM rutas_turisticas WHERE nombre='Casco histórico'),'{"origen":"carga inicial"}');
