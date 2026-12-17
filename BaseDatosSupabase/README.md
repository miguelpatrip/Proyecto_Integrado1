# Base de datos · Supabase (PostgreSQL)

Responsable: **Nicolás Ibacache Zamora** (Arquitectura Backend y Base de Datos).

Esta carpeta tiene todos los scripts de la base de datos del proyecto. Las tres aplicaciones del repositorio usan la **misma** base:
- **WebApp Turismo:** la app del turista (frontend de la Caro), que consume la API de `app/api/*`.
- **PortalAdminCasablanca:** el portal de gestión de Miguel.
- **casablanca-app:** el prototipo que usé para probar la base de datos.

## Orden de ejecución (Supabase → SQL Editor → New query → pegar → Run)

| N° | Script | Qué hace |
|---|---|---|
| 1 | `01_esquema_inicial.sql` | Crea las 8 tablas, las restricciones (FK y CHECK), RLS y la vista `v_perfil_visitantes` (k-anonimato, grupos de 5 o más), además de datos de ejemplo sin usuarios de acceso. |
| 2 | `02_visitas_turista.sql` | Crea la tabla `visitas_turista` (sin IP ni datos personales) y la vista `v_visitas_por_hito`. |
| 3 | `03_prototipo.sql` | Da los permisos a la API, crea las políticas RLS de lectura pública, carga 2 rutas con 8 hitos y genera datos para el dashboard. |
| 4 | `04_integracion_equipo.sql` | Agrega lo que piden las otras apps: imagen de ruta, horario y relato por hito, motivación "Religioso", la vista `v_lecturas_por_hito` y rutas `/media/...`. |
| — | `05_pruebas_ev2.sql` | Pruebas de la EV2 (k-anonimato, FK, CHECK, RESTRICT, JSONB). Se ejecutan **una por una**; las que dicen "debe dar ERROR" deben fallar. |

Los scripts 3 y 4 se pueden ejecutar más de una vez sin duplicar datos.

## Cuentas del portal

Los scripts SQL ya no crean cuentas ni contraseñas de demostración. Para crear o renovar las
cuentas del administrador municipal y del prestador local, configura primero las variables de
Supabase en `PortalAdminCasablanca/.env.local` y ejecuta `npm run usuarios:configurar` desde esa
carpeta. El asistente solicita los correos, nombres, RUT del establecimiento activo y las nuevas
contraseñas en una terminal interactiva; las contraseñas se ocultan, se guardan solo como hashes
bcrypt y no deben añadirse a SQL, archivos de entorno ni al repositorio. Las cuentas antiguas de
demostración se desactivan al completar la configuración.

## Claves de conexión
Cada app lee la base desde **su servidor** con estas variables, en `.env.local` (que **nunca** se sube a GitHub):
```
SUPABASE_URL=https://TU-PROYECTO.supabase.co
SUPABASE_SECRET_KEY=sb_secret_...
```
La clave pública (publishable/anon) solo puede **leer** rutas, hitos e insignias activos. Fichas, usuarios, auditoría y visitas quedan cerrados por RLS.

## Archivos multimedia
Las fotos y los audios están en `public/media/hitos/` y `public/media/audios/` de cada app. En la base de datos se guardan como rutas `/media/...`.
