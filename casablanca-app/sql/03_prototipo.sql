-- =====================================================================
-- SCRIPT 3 · Preparar la base de datos para el prototipo (EV3)
-- Requisito: ya se ejecutaron el Script 1 (8 tablas) y el Script 2 (visitas_turista).
-- Pegar COMPLETO en el SQL Editor de Supabase y presionar Run (una sola vez).
-- Se puede volver a ejecutar sin duplicar datos.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 0. PERMISOS DE LA API: el servidor de la app usa el rol service_role
--    (secret key). La clave pública (anon) solo podrá LEER el contenido
--    turístico, y además filtrado por las políticas RLS del punto 2.
-- ---------------------------------------------------------------------
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT SELECT ON rutas_turisticas, puntos_interes, insignias TO anon, authenticated;

-- ---------------------------------------------------------------------
-- 1. AUDITORÍA: permitir registrar intentos de inicio de sesión fallidos
--    (sirve para bloquear la cuenta 15 minutos tras 5 intentos fallidos)
-- ---------------------------------------------------------------------
ALTER TABLE auditoria DROP CONSTRAINT IF EXISTS auditoria_accion_check;
ALTER TABLE auditoria ADD CONSTRAINT auditoria_accion_check
  CHECK (accion IN ('CREAR','ACTUALIZAR','DAR_DE_BAJA','INICIAR_SESION','EXPORTAR','LOGIN_FALLIDO'));

-- ---------------------------------------------------------------------
-- 2. RLS: políticas mínimas para la clave pública (publishable / anon)
--    Solo se puede LEER el contenido turístico activo. Todo lo demás
--    (fichas, usuarios, auditoría, visitas, establecimientos) queda
--    cerrado: la clave pública no puede leer ni escribir esas tablas.
--    La app accede a los datos desde su propio servidor (API).
-- ---------------------------------------------------------------------
DROP POLICY IF EXISTS "lectura publica rutas activas" ON rutas_turisticas;
CREATE POLICY "lectura publica rutas activas" ON rutas_turisticas
  FOR SELECT TO anon, authenticated USING (estado = 'ACTIVO');

DROP POLICY IF EXISTS "lectura publica hitos activos" ON puntos_interes;
CREATE POLICY "lectura publica hitos activos" ON puntos_interes
  FOR SELECT TO anon, authenticated USING (estado = 'ACTIVO');

DROP POLICY IF EXISTS "lectura publica insignias activas" ON insignias;
CREATE POLICY "lectura publica insignias activas" ON insignias
  FOR SELECT TO anon, authenticated USING (activa = true);

-- ---------------------------------------------------------------------
-- 3. USUARIOS DE DEMOSTRACIÓN con contraseñas reales (hash bcrypt, costo 12)
--    admin@ejemplo.cl      → Turismo#2026
--    recepcion@ejemplo.cl  → Prestador#2026
--    (cambiarlas antes de entregar el sistema al municipio)
-- ---------------------------------------------------------------------
UPDATE usuarios SET hash_contrasena = '$2a$12$GWQaFbEw8.UKkCsBsGKadO58.uH6xAIkUu9JrP5CnQ7Z2kEJEaIXO'
 WHERE correo = 'admin@ejemplo.cl';
UPDATE usuarios SET hash_contrasena = '$2a$12$nu6Js0cy9lYvL2hN0dNqGOiAEs9Du55NeddSClzQFsYh11CC8yMT6'
 WHERE correo = 'recepcion@ejemplo.cl';

-- ---------------------------------------------------------------------
-- 4. CONTENIDO TURÍSTICO (textos, fotos y audios del prototipo de la Caro)
-- ---------------------------------------------------------------------
-- 4.1 Actualizar los dos hitos que ya existían (se mantienen sus IDs)
UPDATE puntos_interes SET
  descripcion = 'Este punto marca la vocación histórica de Casablanca, que conectó Valparaíso y Santiago desde 1864. La Plaza de Armas, fundada en el siglo XVIII, es el corazón cívico de la ciudad: sus palmeras centenarias y edificios coloniales han presenciado más de dos siglos de historia local.',
  latitud = -33.318500, longitud = -71.408300,
  imagen_url = '/hitos/plaza_de_armas.jpg',
  audio_url = '/audios/plaza_de_armas.mp3',
  transcripcion = 'Bienvenidos al primer hito. Este punto marca la vocación histórica de Casablanca, que conectó Valparaíso y Santiago desde 1864. La Plaza de Armas, fundada en el siglo XVIII, es el epicentro cívico de la ciudad; sus palmeras centenarias y los edificios coloniales componen un paisaje que ha presenciado más de dos siglos de historia local.',
  actualizado_en = now()
WHERE codigo_qr = 'QR-CASCO-01';

UPDATE puntos_interes SET
  descripcion = 'Templo católico ubicado en el centro de la comuna, dedicado a Santa Bárbara, patrona de Casablanca. Forma parte del paisaje urbano y de la historia religiosa local. Verifica los horarios de apertura antes de visitarla.',
  latitud = -33.317900, longitud = -71.408800,
  imagen_url = '/hitos/parroquia_casa_blanca.jpg',
  audio_url = '/audios/parroquia_santa_barbara.mp3',
  transcripcion = 'La Parroquia Santa Bárbara de Casablanca es un templo católico ubicado en el centro de la comuna. Su presencia forma parte del paisaje urbano y de la historia religiosa local.',
  actualizado_en = now()
WHERE codigo_qr = 'QR-CASCO-02';

-- 4.2 Nuevos hitos de la ruta Casco histórico
INSERT INTO puntos_interes (ruta_id, nombre, descripcion, latitud, longitud, imagen_url, audio_url, transcripcion, codigo_qr, orden)
SELECT r.id, v.nombre, v.descripcion, v.lat, v.lng, v.img, v.audio, v.transcripcion, v.qr, v.orden
FROM rutas_turisticas r,
(VALUES
  ('Museo Municipal de Casablanca', 'Espacio dedicado a la memoria y al patrimonio local de Casablanca. Consulta sus horarios y exposiciones vigentes antes de planificar la visita.', -33.319700, -71.410300, '/hitos/museo_municipal.jpg', '/audios/ex_estacion_ferrocarriles.mp3', 'Relato sobre la memoria ferroviaria y el patrimonio local de Casablanca.', 'QR-CASCO-03', 3),
  ('Estero Casablanca', 'Curso de agua asociado al paisaje urbano y rural de la comuna. Es una parada de observación del entorno: respeta los accesos y evita ingresar a zonas privadas.', -33.321000, -71.407000, '/hitos/mirador_casa_blanca.jpg', NULL, NULL, 'QR-CASCO-04', 4),
  ('Mirador de Casablanca', 'Punto panorámico para observar el valle y su paisaje agrícola. Confirma el acceso antes de salir.', -33.314000, -71.405000, '/hitos/mirador_casa_blanca.jpg', '/audios/mirador_del_valle.mp3', 'Relato sobre el viento, el valle y el paisaje agrícola de Casablanca.', 'QR-CASCO-05', 5)
) AS v(nombre, descripcion, lat, lng, img, audio, transcripcion, qr, orden)
WHERE r.nombre = 'Casco histórico'
ON CONFLICT (codigo_qr) DO NOTHING;

-- 4.3 Segunda ruta: Ruta del vino (con su insignia)
INSERT INTO rutas_turisticas (creado_por, nombre, descripcion, categoria, distancia_km)
SELECT id, 'Ruta del vino', 'Recorrido por viñas del Valle de Casablanca, reconocido por sus vinos de clima frío.', 'ENOTURISMO', 18.0
FROM usuarios WHERE correo = 'admin@ejemplo.cl'
ON CONFLICT (nombre) DO NOTHING;

INSERT INTO puntos_interes (ruta_id, nombre, descripcion, latitud, longitud, imagen_url, audio_url, transcripcion, codigo_qr, orden)
SELECT r.id, v.nombre, v.descripcion, v.lat, v.lng, v.img, v.audio, v.transcripcion, v.qr, v.orden
FROM rutas_turisticas r,
(VALUES
  ('Viña Casas del Bosque', 'Viña y destino de enoturismo del Valle de Casablanca. Sus visitas y degustaciones se reservan directamente con el establecimiento.', -33.302000, -71.408000, '/hitos/mirador_casa_blanca.jpg', '/audios/ruta_ecoturismo_vinedos.mp3', 'Relato sobre la ruta del vino y los viñedos de clima frío del Valle de Casablanca.', 'QR-VINO-01', 1),
  ('Viña Indómita', 'Bodega del Valle de Casablanca. Confirma previamente la disponibilidad de tours y degustaciones.', -33.342000, -71.413000, '/hitos/vina-indomita.jpg', NULL, NULL, 'QR-VINO-02', 2),
  ('Viña Veramonte', 'Viña reconocida por su entorno y su propuesta enoturística. Revisa sus canales oficiales antes de la visita.', -33.350000, -71.410000, '/hitos/mirador_casa_blanca.jpg', NULL, NULL, 'QR-VINO-03', 3)
) AS v(nombre, descripcion, lat, lng, img, audio, transcripcion, qr, orden)
WHERE r.nombre = 'Ruta del vino'
ON CONFLICT (codigo_qr) DO NOTHING;

INSERT INTO insignias (ruta_id, nombre, descripcion, premio, icono_url)
SELECT id, 'Sommelier del Valle', 'Completa los hitos de la Ruta del vino', '10% de descuento en una degustación adherida', '/icons/escudo.png'
FROM rutas_turisticas WHERE nombre = 'Ruta del vino'
ON CONFLICT (ruta_id) DO NOTHING;

UPDATE insignias SET icono_url = '/icons/escudo.png' WHERE icono_url = 'insignias/casco.png';

-- ---------------------------------------------------------------------
-- 5. DATOS DE PRUEBA PARA EL DASHBOARD (solo se insertan una vez)
--    setseed hace que los datos "aleatorios" salgan siempre iguales,
--    así las pruebas se pueden repetir con el mismo resultado.
-- ---------------------------------------------------------------------
SELECT setseed(0.42);

INSERT INTO fichas_demograficas (establecimiento_id, pais_origen, region_comuna, rango_etario, sexo, motivacion,
                                 primera_visita, intencion_regreso, dias_estadia, tramo_gasto, consentimiento, fecha_registro)
SELECT e.id, d.pais,
       CASE WHEN d.pais = 'Chile' THEN (ARRAY['Región Metropolitana','Región de Valparaíso','Región del Biobío'])[1 + floor(random()*3)::int] END,
       (ARRAY['DE_18_A_29','DE_30_A_44','DE_30_A_44','DE_45_A_59'])[1 + floor(random()*4)::int],
       (ARRAY['FEMENINO','MASCULINO','NO_INFORMA'])[1 + floor(random()*3)::int],
       (ARRAY['ENOTURISMO','ENOTURISMO','GASTRONOMIA','PATRIMONIO'])[1 + floor(random()*4)::int],
       random() < 0.7, random() < 0.8,
       floor(random()*4)::int,
       (ARRAY['DE_20001_A_50000','DE_50001_A_100000','MAS_DE_100000','HASTA_20000'])[1 + floor(random()*4)::int],
       true,
       DATE '2026-10-01' + floor(random()*66)::int
FROM generate_series(1, 1500) g
CROSS JOIN LATERAL (SELECT CASE WHEN r < 0.60 THEN 'Chile' WHEN r < 0.82 THEN 'Brasil'
                                WHEN r < 0.91 THEN 'Argentina' ELSE 'Estados Unidos' END AS pais
                    FROM (SELECT random() + g*0 AS r) x) d
CROSS JOIN (SELECT id FROM establecimientos WHERE rut = '76123456-0') e
WHERE (SELECT COUNT(*) FROM fichas_demograficas) < 50;

INSERT INTO visitas_turista (hito_id, fecha_hora, navegador, idioma, modo_offline, sincronizado_en)
SELECT h.id, t.fh,
       (ARRAY['Chrome Mobile 131','Safari iOS 18','Samsung Internet 27'])[1 + floor(random()*3)::int],
       CASE WHEN random() < 0.75 THEN 'es' ELSE 'en' END,
       t.off,
       CASE WHEN t.off THEN t.fh + interval '40 minutes' END
FROM generate_series(1, 600) g
CROSS JOIN LATERAL (SELECT TIMESTAMPTZ '2026-09-15 12:00+00' + (random()*82) * interval '1 day' + g*interval '0 second' AS fh,
                           random() < 0.2 AS off) t
CROSS JOIN LATERAL (SELECT id FROM puntos_interes WHERE estado = 'ACTIVO' AND g > 0 ORDER BY random() LIMIT 1) h
WHERE (SELECT COUNT(*) FROM visitas_turista) < 50;

-- ---------------------------------------------------------------------
-- 6. VERIFICACIÓN (debe mostrar 2 rutas, 8 hitos, unas 1.500 fichas y unas 600 visitas)
-- ---------------------------------------------------------------------
SELECT (SELECT COUNT(*) FROM rutas_turisticas)    AS rutas,
       (SELECT COUNT(*) FROM puntos_interes)      AS hitos,
       (SELECT COUNT(*) FROM fichas_demograficas) AS fichas,
       (SELECT COUNT(*) FROM visitas_turista)     AS visitas;
