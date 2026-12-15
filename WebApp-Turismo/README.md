# Casablanca Tour · Frontend de la PWA del turista

Frontend fiel a los **wireframes y al Design System de Figma** («Plataforma Digital de Destino Turístico y Captura de Perfil»),
con el stack de la sección 4.4 del informe **Ev2**: Next.js 14 (App Router) · React 18 · TypeScript · Tailwind CSS · Workbox
(`@ducanh2912/next-pwa`) · html5-qrcode · Leaflet + OpenStreetMap · next-intl.

La app incluye el frontend y las rutas de lectura turística `/api/*`; administra su contenido desde `PortalAdminCasablanca`.

## Puesta en marcha
```bash
cd "WebApp-Turismo"
cp .env.example .env.local
npm install
npm run dev
```
El Service Worker solo funciona en producción: `npm run build && npm start`.

Para usar datos de ejemplo, establece `NEXT_PUBLIC_USE_MOCKS=true`. Para leer el contenido
administrado por `PortalAdminCasablanca`, usa `NEXT_PUBLIC_USE_MOCKS=false` y configura en
este `.env.local` el mismo `SUPABASE_URL` y `SUPABASE_SECRET_KEY` que en el portal.
La webapp publica rutas, hitos y premios activos desde las tablas compartidas; los cambios
realizados en el portal se reflejan al volver a cargar los datos. Retirar una ruta o hito
del portal es una baja lógica que conserva el historial. No subas `.env.local` al repositorio.

## Pruebas
```bash
cd "WebApp-Turismo"
npm run build
```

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

---

## 4. Solución de problemas comunes

### La aplicación muestra una pantalla en blanco en `localhost:3000`

* **Síntoma:** El servidor arranca sin errores al ejecutar `npm run dev`, pero al abrir `http://localhost:3000` en el navegador normal la página aparece completamente en blanco (mientras que en una ventana de incógnito sí carga correctamente).
* **Causa:** Un **Service Worker** o caché de una versión anterior de la aplicación quedó guardado en el navegador para `localhost:3000`, intentando cargar archivos antiguos que ya no existen.

#### Cómo solucionarlo (Chrome / Edge / Firefox)
1. **Confirma el diagnóstico:** Abre `http://localhost:3000` en una ventana de incógnito. Si ahí funciona bien, el problema es la caché local del navegador.
2. **Anula el registro del Service Worker:**
   * En tu navegador normal, abre `http://localhost:3000` y presiona `Cmd + Option + I` (Mac) o `F12` (Windows) para abrir **Inspeccionar**.
   * Ve a la pestaña **Aplicación** (*Application*) → **Service Workers**.
   * Si aparece alguno registrado para `localhost:3000`, haz clic en **Anular registro** (*Unregister*).
3. **Borra los datos del sitio local:**
   * Haz clic en el ícono de ajustes a la izquierda de la barra de direcciones (`localhost:3000`).
   * Entra a **Configuración de sitios** (*Site settings*) y haz clic en **Borrar datos** (*Delete data*).
4. **Haz una recarga forzada:**
   * Vuelve a la pestaña de `http://localhost:3000` y presiona `Cmd + Shift + R` (Mac) o `Ctrl + Shift + R` (Windows).
