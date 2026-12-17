-- =====================================================================
-- PRUEBAS DE LA BASE DE DATOS (EV2) · Ejecutar UNA POR UNA en el SQL Editor
-- Las que dicen "debe dar ERROR" demuestran que las restricciones funcionan.
-- =====================================================================

-- =====================================================================
-- PRUEBAS · Ejecutar UNA POR UNA (borra la consulta anterior antes de pegar la siguiente)
-- =====================================================================

-- PRUEBA A · k-anonimato: tabla completa vs vista anonimizada  (CAPTURA S5)
SELECT 'Tabla completa' AS origen, pais_origen, COUNT(*) AS fichas
FROM fichas_demograficas GROUP BY pais_origen
UNION ALL
SELECT 'Vista anonimizada (k >= 5)', pais_origen, SUM(total_visitantes)
FROM v_perfil_visitantes GROUP BY pais_origen
ORDER BY 1, 2;

-- PRUEBA B · Llave foránea: establecimiento que no existe  (CAPTURA S6 · debe dar ERROR)
INSERT INTO fichas_demograficas (establecimiento_id, pais_origen, rango_etario, motivacion, primera_visita, dias_estadia, tramo_gasto, consentimiento)
VALUES ('00000000-0000-0000-0000-000000000000','Chile','DE_18_A_29','PLAYAS',true,1,'HASTA_20000',true);

-- PRUEBA C · CHECK: ficha sin consentimiento  (CAPTURA S7 · debe dar ERROR)
INSERT INTO fichas_demograficas (establecimiento_id, pais_origen, rango_etario, motivacion, primera_visita, dias_estadia, tramo_gasto, consentimiento)
VALUES ((SELECT id FROM establecimientos WHERE rut='76123456-0'),'Chile','DE_18_A_29','PLAYAS',true,1,'HASTA_20000',false);

-- PRUEBA D · ON DELETE RESTRICT: borrar un establecimiento con fichas  (CAPTURA S8 · debe dar ERROR)
DELETE FROM establecimientos WHERE rut = '76123456-0';

-- =====================================================================
-- PRUEBAS NUEVAS · Ejecutar UNA POR UNA
-- =====================================================================

-- PRUEBA F · Visitas por hito para el dashboard  (CAPTURA S10)
SELECT * FROM v_visitas_por_hito ORDER BY visitas DESC;

-- PRUEBA G · Intentar guardar la IP del turista  (CAPTURA S11 · debe dar ERROR)
INSERT INTO visitas_turista (hito_id, idioma, ip)
VALUES ('3f2b9c1e-8a4d-4f6b-9c2e-1a7d5e0b4c21', 'es', '190.45.12.8');

-- PRUEBA H · Datos semiestructurados con JSONB  (CAPTURA S12)
INSERT INTO auditoria (usuario_id, accion, entidad, detalle)
SELECT u.id, 'EXPORTAR', 'fichas_demograficas',
       '{"formato": "excel", "filtros": {"pais": "Chile", "desde": "2026-10-01", "hasta": "2026-10-31"}, "filas": 6}'
FROM usuarios u
JOIN roles r ON r.id = u.rol_id
WHERE r.nombre = 'ADMINISTRADOR' AND u.estado = 'ACTIVO'
LIMIT 1;
SELECT accion, entidad,
       detalle->>'formato'            AS formato,
       detalle->'filtros'->>'pais'    AS filtro_pais,
       (detalle->>'filas')::int       AS filas_exportadas
FROM   auditoria
WHERE  detalle ? 'formato';
