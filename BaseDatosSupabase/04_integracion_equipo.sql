-- =====================================================================
-- SCRIPT 4 · Integración con la WebApp del turista (Caro) y el Portal (Miguel)
-- Requisito: ya se ejecutaron los Scripts 1, 2 y 3.
-- Pegar COMPLETO en el SQL Editor de Supabase y presionar Run.
-- Se puede ejecutar más de una vez sin duplicar datos.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. CAMPOS NUEVOS que pide el diseño de la WebApp (README de la Caro)
--    · imagen de cada ruta (tarjetas de "Rutas recomendadas")
--    · horario de apertura y cierre por hito ("Abierto · Cierra a las 18:00")
--    · título y narrador del relato en audio
-- ---------------------------------------------------------------------
ALTER TABLE rutas_turisticas ADD COLUMN IF NOT EXISTS imagen_url VARCHAR(300);
ALTER TABLE puntos_interes   ADD COLUMN IF NOT EXISTS horario_abre   TIME;
ALTER TABLE puntos_interes   ADD COLUMN IF NOT EXISTS horario_cierra TIME;
ALTER TABLE puntos_interes   ADD COLUMN IF NOT EXISTS relato_titulo  VARCHAR(120);
ALTER TABLE puntos_interes   ADD COLUMN IF NOT EXISTS narrador       VARCHAR(80);

-- Si un hito tiene horario, debe tener las dos horas y cerrar después de abrir
ALTER TABLE puntos_interes DROP CONSTRAINT IF EXISTS chk_horario_completo;
ALTER TABLE puntos_interes ADD CONSTRAINT chk_horario_completo CHECK (
  (horario_abre IS NULL AND horario_cierra IS NULL)
  OR (horario_abre IS NOT NULL AND horario_cierra IS NOT NULL AND horario_cierra > horario_abre)
);

-- ---------------------------------------------------------------------
-- 2. MOTIVACIÓN "Turismo religioso" (Santuario de Lo Vásquez), que usa el
--    formulario del Portal de Miguel y no estaba en el catálogo original
-- ---------------------------------------------------------------------
ALTER TABLE fichas_demograficas DROP CONSTRAINT IF EXISTS fichas_demograficas_motivacion_check;
ALTER TABLE fichas_demograficas ADD CONSTRAINT fichas_demograficas_motivacion_check CHECK (motivacion IN
  ('ENOTURISMO','GASTRONOMIA','NATURALEZA','PLAYAS','PATRIMONIO','TURISMO_RURAL','DESCANSO','EVENTOS','VISITA_FAMILIAR','RELIGIOSO'));

-- ---------------------------------------------------------------------
-- 3. UNA SOLA CARPETA DE ARCHIVOS para las tres apps: /media/...
--    (las fotos y audios se copiaron a public/media en cada proyecto)
-- ---------------------------------------------------------------------
UPDATE puntos_interes SET imagen_url = replace(imagen_url, '/hitos/', '/media/hitos/')
 WHERE imagen_url LIKE '/hitos/%';
UPDATE puntos_interes SET audio_url = replace(audio_url, '/audios/', '/media/audios/')
 WHERE audio_url LIKE '/audios/%';
UPDATE insignias SET icono_url = '/media/escudo.png' WHERE icono_url = '/icons/escudo.png';

UPDATE rutas_turisticas SET imagen_url = '/media/hitos/plaza_de_armas.jpg' WHERE nombre = 'Casco histórico' AND imagen_url IS NULL;
UPDATE rutas_turisticas SET imagen_url = '/media/hitos/vina-indomita.jpg'  WHERE nombre = 'Ruta del vino'   AND imagen_url IS NULL;

-- ---------------------------------------------------------------------
-- 4. HORARIOS Y RELATOS (referenciales: VALIDAR con la Oficina de Turismo
--    en la visita a terreno). NULL = espacio abierto, sin horario.
-- ---------------------------------------------------------------------
UPDATE puntos_interes SET horario_abre = '09:00', horario_cierra = '19:00' WHERE codigo_qr = 'QR-CASCO-02';
UPDATE puntos_interes SET horario_abre = '09:00', horario_cierra = '17:30' WHERE codigo_qr = 'QR-CASCO-03';
UPDATE puntos_interes SET horario_abre = '10:00', horario_cierra = '18:00' WHERE codigo_qr IN ('QR-VINO-01','QR-VINO-02','QR-VINO-03');

UPDATE puntos_interes SET relato_titulo = 'Audioguía: ' || nombre WHERE audio_url IS NOT NULL AND relato_titulo IS NULL;

-- ---------------------------------------------------------------------
-- 5. LECTURAS DE QR POR HITO (ranking del Portal de Miguel)
--    Solo cuenta visitas: no guarda ni muestra datos de personas.
-- ---------------------------------------------------------------------
CREATE OR REPLACE VIEW v_lecturas_por_hito WITH (security_invoker = true) AS
SELECT p.id AS hito_id, COUNT(v.id)::int AS lecturas
FROM puntos_interes p
LEFT JOIN visitas_turista v ON v.hito_id = p.id
GROUP BY p.id;

-- ---------------------------------------------------------------------
-- 6. USUARIOS DE PRUEBA DEL PORTAL (los botones "QA" del login de Miguel)
--    admin@municipalidadcasablanca.cl → AdminCasablanca2026*
--    prestador@casablanca.cl          → Casablanca2026*   (Viña Casas del Bosque, RUT 76.543.210-3)
-- ---------------------------------------------------------------------
INSERT INTO establecimientos (rut, razon_social, tipo, localidad)
VALUES ('76543210-3', 'Viña Casas del Bosque', 'VINA', 'Casablanca')
ON CONFLICT (rut) DO NOTHING;

INSERT INTO usuarios (rol_id, establecimiento_id, correo, hash_contrasena, nombre)
SELECT r.id, NULL, 'admin@municipalidadcasablanca.cl',
       '$2a$12$GXjslpBeQTrgwamzEX2rBege8wJu7itkVZV0j8S4rrQjbUGLobpv2', 'Oficina de Turismo'
FROM roles r WHERE r.nombre = 'ADMINISTRADOR'
ON CONFLICT (correo) DO NOTHING;

INSERT INTO usuarios (rol_id, establecimiento_id, correo, hash_contrasena, nombre)
SELECT r.id, e.id, 'prestador@casablanca.cl',
       '$2a$12$VhhPpLGORp.6Kn9Az3dbuuLARf62qeNklu.Ri8dtGRKT8mNKSRTRa', 'Recepción Casas del Bosque'
FROM roles r, establecimientos e
WHERE r.nombre = 'PRESTADOR' AND e.rut = '76543210-3'
ON CONFLICT (correo) DO NOTHING;

-- ---------------------------------------------------------------------
-- 7. PERMISOS de la API para lo nuevo (la vista y las columnas)
-- ---------------------------------------------------------------------
GRANT SELECT ON v_lecturas_por_hito TO service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;

-- ---------------------------------------------------------------------
-- 8. VERIFICACIÓN
-- ---------------------------------------------------------------------
SELECT nombre, codigo_qr, horario_abre, horario_cierra, relato_titulo, imagen_url
FROM puntos_interes ORDER BY ruta_id, orden;
