-- =====================================================================
-- SCRIPT 2 · Tabla de visitas (reemplaza a MongoDB). Pegar COMPLETO y Run (una sola vez)
-- =====================================================================
CREATE TABLE visitas_turista (
  id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  hito_id         UUID NOT NULL REFERENCES puntos_interes(id) ON DELETE RESTRICT,
  fecha_hora      TIMESTAMPTZ NOT NULL DEFAULT now(),
  navegador       VARCHAR(60),
  idioma          VARCHAR(2) NOT NULL CHECK (idioma IN ('es','en')),
  modo_offline    BOOLEAN NOT NULL DEFAULT false,
  sincronizado_en TIMESTAMPTZ);
CREATE INDEX idx_visitas_hito_fecha ON visitas_turista (hito_id, fecha_hora);
ALTER TABLE visitas_turista ENABLE ROW LEVEL SECURITY;

CREATE VIEW v_visitas_por_hito WITH (security_invoker = true) AS
SELECT date_trunc('month', v.fecha_hora)::date AS mes,
       p.nombre                                AS hito,
       COUNT(*)                                AS visitas,
       COUNT(*) FILTER (WHERE v.modo_offline)  AS sin_conexion
FROM   visitas_turista v
JOIN   puntos_interes p ON p.id = v.hito_id
GROUP  BY 1, 2;

INSERT INTO visitas_turista (hito_id, fecha_hora, navegador, idioma, modo_offline, sincronizado_en) VALUES
  ('3f2b9c1e-8a4d-4f6b-9c2e-1a7d5e0b4c21','2026-10-04 11:20:00+00','Chrome Mobile 130','es',false,NULL),
  ('3f2b9c1e-8a4d-4f6b-9c2e-1a7d5e0b4c21','2026-10-05 15:42:10+00','Safari iOS 18','en',true,'2026-10-05 16:05:33+00'),
  ('3f2b9c1e-8a4d-4f6b-9c2e-1a7d5e0b4c21','2026-10-12 13:10:00+00','Chrome Mobile 130','en',false,NULL),
  ('7a1c2d3e-4b5f-4a6b-8c9d-0e1f2a3b4c5d','2026-10-12 17:30:00+00','Samsung Internet 26','es',true,'2026-10-12 18:01:00+00'),
  ('7a1c2d3e-4b5f-4a6b-8c9d-0e1f2a3b4c5d','2026-10-19 10:05:00+00','Chrome Mobile 130','es',false,NULL);
