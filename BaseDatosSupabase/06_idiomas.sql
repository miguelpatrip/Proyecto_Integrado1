-- Campos bilingues para la WebApp del turista.
-- Ejecutar una vez en SQL Editor de Supabase.

ALTER TABLE rutas_turisticas
  ADD COLUMN IF NOT EXISTS nombre_en VARCHAR(100),
  ADD COLUMN IF NOT EXISTS descripcion_en TEXT;

ALTER TABLE puntos_interes
  ADD COLUMN IF NOT EXISTS nombre_en VARCHAR(100),
  ADD COLUMN IF NOT EXISTS descripcion_en TEXT,
  ADD COLUMN IF NOT EXISTS relato_titulo_en VARCHAR(120),
  ADD COLUMN IF NOT EXISTS narrador_en VARCHAR(80),
  ADD COLUMN IF NOT EXISTS transcripcion_en TEXT;

ALTER TABLE insignias
  ADD COLUMN IF NOT EXISTS nombre_en VARCHAR(60),
  ADD COLUMN IF NOT EXISTS descripcion_en VARCHAR(200),
  ADD COLUMN IF NOT EXISTS premio_en VARCHAR(150);

-- Traducciones iniciales de los datos existentes.
UPDATE rutas_turisticas SET
  nombre_en = CASE nombre
    WHEN 'Casco Histórico de Casablanca' THEN 'Historic District of Casablanca'
    WHEN 'Casco histórico' THEN 'Historic District'
    WHEN 'Ruta del Vino y Paisaje' THEN 'Casablanca Wine and Landscape Route'
    WHEN 'Ruta Costera Quintay - Tunquén' THEN 'Quintay and Tunquén Coastal Route'
    WHEN 'Ruta Patrimonial Ferroviaria' THEN 'Railway Heritage Route'
    WHEN 'Ruta Religiosa y Tradiciones' THEN 'Religious and Traditional Route'
    ELSE nombre_en
  END,
  descripcion_en = CASE nombre
    WHEN 'Casco Histórico de Casablanca' THEN 'Walk through the historic center of Casablanca'
    WHEN 'Casco histórico' THEN 'Walk through the historic center of Casablanca'
    WHEN 'Ruta del Vino y Paisaje' THEN 'Discover the vineyards and landscapes of the Casablanca Valley'
    WHEN 'Ruta Costera Quintay - Tunquén' THEN 'Discover the coves, beaches and natural areas of Quintay'
    ELSE descripcion_en
  END;

UPDATE puntos_interes SET
  nombre_en = CASE codigo_qr
    WHEN 'QR-CASCO-01' THEN 'Plaza de Armas of Casablanca'
    WHEN 'QR-CASCO-02' THEN 'Santa Bárbara Parish'
    WHEN 'QR-CASCO-03' THEN 'Casablanca Cultural Center'
    WHEN 'QR-CASCO-04' THEN 'Casablanca Municipal Museum'
    WHEN 'QR-CB-05-9007' THEN 'Casa Blanca City Hall'
    WHEN 'QR-COSTA-01' THEN 'Quintay Cove'
    WHEN 'QR-COSTA-02' THEN 'Former Quintay Whaling Station'
    WHEN 'QR-COSTA-03' THEN 'Tunquén Wetland and Beach'
    WHEN 'QR-COSTA-04' THEN 'Perales Lagoon'
    WHEN 'QR-COSTA-05' THEN 'Quintay Small Beach'
    WHEN 'QR-VINO-01' THEN 'Casablanca Valley Lookout'
    WHEN 'QR-VINO-02' THEN 'Ecotourism and Vineyards Route'
    WHEN 'QR-VINO-03' THEN 'Indómita Winery'
    WHEN 'QR-VINO-04' THEN 'Casas del Bosque Winery'
    WHEN 'QR-VINO-05' THEN 'Veramonte Winery'
    WHEN 'QR-VINO-06' THEN 'Emiliana Organic Winery'
    WHEN 'QR-PATR-01' THEN 'Former Railway Station'
    WHEN 'QR-REL-01' THEN 'Purísima Lo Vásquez Sanctuary'
    WHEN 'QR-REL-02' THEN 'Tapihue Valley and Traditions'
    ELSE nombre_en
  END;
