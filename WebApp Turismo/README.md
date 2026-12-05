# Casablanca Tour — prototipo inicial

Prototipo frontend mobile-first basado en la estructura identificada en Figma.

## Requisitos
- Node.js 20.9 o superior
- npm

## Ejecutar localmente
```bash
npm install
npm run dev
```
Abrir http://localhost:3000

## Incluye
- Inicio y rutas recomendadas.
- Mapa interactivo Leaflet + OpenStreetMap.
- Fichas de hitos turísticos.
- Álbum con progreso guardado en LocalStorage.
- Simulación de escaneo QR mediante selección de hitos.
- Diseño responsive para móvil y escritorio.
- Manifest PWA y Service Worker inicial.

## Próximas integraciones
1. Sustituir el escáner simulado por lectura real con cámara (por ejemplo, `@zxing/browser`).
2. Conectar GPS real y ajustar coordenadas verificadas.
3. Incorporar audios definitivos y estrategia de caché de medios.
4. Crear tablas y políticas RLS en Supabase.
5. Configurar variables de entorno y desplegar en Vercel.

## Importante
Los textos, fotografías, coordenadas y estados de visita son datos demostrativos. El Service Worker cachea el shell básico, no garantiza todavía el uso offline completo de mapas, imágenes o audio. No se incluyen credenciales ni conexión a Supabase.


## Ajuste visual basado en Figma
La pantalla de inicio se reorganizó tomando como referencia el frame “Home Turismo” (nodo 64:2118): cabecera con marca y selector de idioma, bienvenida centrada, botón verde de escaneo QR, tres tarjetas de rutas y navegación inferior. Las demás vistas y funcionalidades del prototipo se conservaron.
