# Casablanca Tour · Frontend de la PWA del turista

Frontend fiel a los **wireframes y al Design System de Figma** («Plataforma Digital de Destino Turístico y Captura de Perfil»),
con el stack de la sección 4.4 del informe **Ev2**: Next.js 14 (App Router) · React 18 · TypeScript · Tailwind CSS · Workbox
(`@ducanh2912/next-pwa`) · html5-qrcode · Leaflet + OpenStreetMap · next-intl.

**Solo frontend.** Supabase, zod y las rutas `/api/*` las implementa otro integrante: aquí están los puntos de conexión.

## Puesta en marcha
```bash
cp .env.example .env.local     # NEXT_PUBLIC_USE_MOCKS=true usa datos de ejemplo
npm install
npm run dev
```
El Service Worker solo funciona en producción: `npm run build && npm start`.

## Pantallas (wireframes → rutas)
| Wireframe | Ruta | Archivo principal |
|---|---|---|
| Home Turismo | `/` | `src/components/inicio/*`, `layout/NavbarSuperior` |
| Escanear QR | `/escanear` | `src/components/escaner/EscanerQR.tsx` |
| Hito-info + Overlay-Hito-recompensa | `/hitos/[id]` | `src/components/hito/FichaHito.tsx`, `ReproductorRelato.tsx` |
| Lugares + Overlay-Map-redirigir | `/lugares` | `src/components/lugares/MapaLugares.tsx` |
| Álbum | `/album` | `src/components/album/AlbumTurista.tsx` |
| (sin wireframe) lista de hitos, sin conexión | `/hitos`, `/offline` | diseño mínimo con los mismos tokens |

Tokens del Design System en `tailwind.config.ts` (`casablanca-blue/gold/green/red/bg/txt1/txt2`, `ink`, `muted`).
Componentes del Figma: `Button`, `Alert Dialog`, `SelectorIdioma`, `Navbar superior/inferior`, `Card-Ruta`, `Audio-hito`.

## Cómo conectar el backend
1. **Contrato**: `src/types/turista.ts` define lo que devuelve cada endpoint. Los esquemas zod deben cumplir
   `satisfies z.ZodType<...>` con esos tipos.
2. **Endpoints** (archivos ya creados en `app/api/**`, hoy responden 501):

   | Método | Ruta | Respuesta |
   |---|---|---|
   | GET | `/api/rutas` | `RutaResumen[]` |
   | GET | `/api/hitos` | `Lugar[]` |
   | GET | `/api/hitos/[id]?lang=es\|en` | `FichaHito` · 404 si no existe/inactivo |
   | POST | `/api/visitas` | 204 · body `VisitaPendiente` |
3. **Interruptor**: poner `NEXT_PUBLIC_USE_MOCKS=false` y el frontend usa `src/services/api.http.ts`
   (timeout de 2 s y respaldo local) en lugar de `api.mock.ts`. Ningún componente toca `fetch` directamente.
4. Las imágenes y audios de Supabase Storage deben estar en un bucket público con CORS abierto
   (el Service Worker y la descarga de audio lo necesitan).

### Campos que el diseño necesita y el modelo de datos de la Ev2 (6.5.2) no tiene
- `relato.titulo` y `relato.narrador` («Relato del payador local», «Narrador: Juan Contreras»)
- `horario` abre/cierra por hito («Abierto · Cierra a las 18:00»)
- `imagenUrl` de la ruta (tarjetas de «Rutas Recomendadas»)

## Reemplazar los assets provisorios
No pude descargar los assets de Figma, así que estos archivos son **provisorios**; reemplázalos exportando desde Figma
con el mismo nombre (o actualiza la ruta en el código): `public/images/escudo-casablanca.svg`, `hero.svg`,
`rutas/*.svg`, `hitos/*.svg`, `public/icons/icon-*.png` (íconos de la PWA) y `public/audio/relato-ejemplo.wav`.
Los íconos de interfaz salen de `@mynaui/icons-react` (los mismos del diseño), centralizados en `src/components/ui/Icons.tsx`.

## Decisiones sobre el diseño
- **Botón principal verde (`#22A24D`)**, como en los wireframes. La guía de colores propone rojo `#D3372E` para el CTA de escanear:
  si el equipo prefiere rojo, cambiar `variante` en `Hero.tsx`. Ojo: blanco sobre `#22A24D` da ~3,2:1 (bajo AA);
  `casablanca-green-dark` (`#1B7F3D`) sí cumple.
- Agregado por requisitos de la Ev2 que no están en el wireframe: transcripción del audio, «Disponible sin conexión»,
  «Borrar mi progreso», pantalla `/hitos`.
- «Mi colección» (pantalla del hito) y «Álbum» (otras pantallas) nombran la misma pestaña: se usa «Álbum».
- La tarjeta de ruta no tiene destino en los wireframes: abre `/lugares?ruta=<id>`.

## Pendiente
Pruebas, CI, el módulo `(prestador)`/`(admin)` y las coordenadas exactas de la Plaza de Armas (`src/lib/geo.ts`).
