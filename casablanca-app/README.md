# Casablanca: Destino Turístico Conectado · Prototipo funcional (EV3)

Proyecto Integrado TIHV43 · Grupo 1 · INACAP · Cliente: Oficina de Turismo, Municipalidad de Casablanca.

Plataforma web con dos entradas:

- **Guía del turista (PWA):** escanea el QR de un punto de interés, ve la ficha con foto, audio y transcripción, la guarda para verla **sin señal**, ve el mapa y junta insignias. No pide registro ni datos personales.
- **Portal de gestión:**
  - **Prestador** (viña, hotel, restaurante): registra una **ficha anónima** del visitante con consentimiento obligatorio.
  - **Oficina de Turismo**: dashboard con estadísticas agregadas (k ≥ 5), exportación a Excel (CSV), mantenedor de hitos con **QR descargable** y **baja lógica**, y alta de prestadores con **RUT validado por módulo 11**.

---

## 1. Tecnologías y versiones

| Capa | Tecnología | Versión |
|---|---|---|
| Entorno de ejecución | Node.js | 20 LTS o superior |
| Framework web y API REST | Next.js (App Router + Route Handlers) | 16.5 |
| Interfaz | React + Tailwind CSS | 19.3 / 3.4 |
| Lenguaje | TypeScript (modo estricto) | 5.9 |
| Base de datos | Supabase (PostgreSQL) + `@supabase/supabase-js` | 2.x |
| Sesiones | JWT HS256 con `jose` | 5.x |
| Contraseñas | `bcryptjs` (bcrypt, costo 12) | 2.4 |
| Validación de entradas | `zod` | 4.6 |
| Lector QR / mapa | `html5-qrcode` / Leaflet + OpenStreetMap | 2.3 / 1.9 |
| Pruebas | Vitest | 2.1 |
| Integración continua | GitHub Actions | — |

`npm audit --omit=dev` → **0 vulnerabilidades** (revisado el 06-12-2026).

---

## 2. Cómo está organizado el código (patrones de diseño)

```
casablanca-app/
├── sql/03_prototipo.sql        ← script para preparar la base de datos en Supabase
├── public/                     ← fotos, audios, íconos, manifest y Service Worker (sw.js)
├── src/
│   ├── proxy.ts                ← AuthMiddleware: JWT + control por rol (RBAC) + renovación
│   ├── app/                    ← VISTAS (páginas) y CONTROLADORES (app/api/*)  → MVC
│   │   ├── (turista)/          ← inicio, hito/[codigo], escanear, mapa, album
│   │   ├── prestador/          ← formulario de ficha anónima
│   │   ├── admin/              ← dashboard, hitos y QR, prestadores
│   │   └── api/                ← API REST
│   ├── repositories/           ← MODELO: un repositorio por tabla        → Repository
│   ├── services/               ← lógica de negocio (login, exportadores) → Factory Method
│   ├── lib/supabase.ts         ← una sola conexión a Supabase            → Singleton
│   ├── lib/schemas.ts          ← validación zod (lista blanca de campos)
│   └── components/MapaTuristico.tsx ← único archivo que conoce Leaflet   → Adapter
└── tests/                      ← pruebas unitarias (RUT, validaciones, JWT)
```

---

## 3. Instalación paso a paso (Windows)

### Paso 1 · Requisitos
- **Node.js 20 o superior.** En una terminal: `node -v`
- **Git** y **Visual Studio Code**.
- El proyecto de **Supabase** con los Scripts 1 y 2 de la EV2 ya ejecutados (las 9 tablas).

### Paso 2 · Preparar la base de datos
1. Entra a Supabase → tu proyecto → **SQL Editor** → **New query**.
2. Copia **todo** el archivo `sql/03_prototipo.sql`, pégalo y presiona **Run**.
3. Al final debe aparecer una fila parecida a: `rutas 2 · hitos 8 · fichas ~1.500 · visitas ~600`.

El script se puede ejecutar más de una vez sin duplicar datos. Hace lo siguiente:
- agrega políticas RLS de solo lectura del contenido público;
- pone contraseñas reales (bcrypt) a los usuarios de prueba;
- carga los hitos con sus fotos y audios;
- crea datos de prueba para el dashboard.

### Paso 3 · Variables de entorno
1. En la carpeta `casablanca-app`, copia `.env.example` y renombra la copia a **`.env.local`**.
2. Completa:
   - `SUPABASE_URL`: Supabase → *Project Settings* → *Data API* → **Project URL**.
   - `SUPABASE_SECRET_KEY`: Supabase → *Project Settings* → *API Keys* → **Secret key** (`sb_secret_...`).
     - ⚠️ Esta clave **nunca** se sube a GitHub ni se comparte. `.env.local` ya está en `.gitignore`.
   - `JWT_SECRET`: genera una clave al azar con:
     ```
     node -e "console.log(require('crypto').randomBytes(48).toString('base64'))"
     ```
   - `APP_URL`: `http://localhost:3000` (en Vercel, la dirección pública).

### Paso 4 · Instalar y ejecutar
```bash
cd casablanca-app
npm install
npm run dev
```
Abre **http://localhost:3000**

### Usuarios de prueba
| Rol | Correo | Contraseña |
|---|---|---|
| Oficina de Turismo (administrador) | `admin@ejemplo.cl` | `Turismo#2026` |
| Prestador (Viña Ejemplo Casablanca) | `recepcion@ejemplo.cl` | `Prestador#2026` |

> Antes de entregar el sistema al municipio, estas contraseñas se deben cambiar.

### Paso 5 · Publicar en Vercel (gratis)
1. Entra a **vercel.com** con tu cuenta de GitHub → **Add New… → Project** → importa el repositorio.
2. En **Root Directory** elige `casablanca-app`.
3. En **Environment Variables** agrega:
   - las mismas 4 variables del `.env.local`;
   - `APP_URL` con la dirección que te dé Vercel (por ejemplo `https://casablanca-xxxx.vercel.app`).
4. **Deploy.** Con HTTPS ya se puede usar la **cámara del celular** para escanear los QR.

> La cámara del navegador solo funciona en `https://` o en `localhost`. Para probar con el celular, usa la versión publicada en Vercel.

---

## 4. Pruebas

```bash
npm test          # 18 pruebas unitarias (RUT módulo 11, validaciones zod, JWT)
npm run typecheck # TypeScript estricto
npm run lint      # ESLint (reglas de Next.js y React)
npm audit --omit=dev
```

GitHub Actions (`.github/workflows/ci.yml`) ejecuta todo esto en cada push y pull request.

---

## 5. API REST

| Método y ruta | Quién | Qué hace | Respuestas |
|---|---|---|---|
| `GET /api/hitos` | Público | Rutas activas con hitos e insignias | 200 |
| `POST /api/visitas` | Público | Registra una visita (sin IP ni datos personales) | 201 · 400 · 404 |
| `POST /api/auth/login` | Público | Inicia sesión; deja el JWT en una cookie HttpOnly | 200 · 400 · 401 · 423 (bloqueado) |
| `POST /api/auth/logout` | Con sesión | Cierra la sesión | 200 |
| `POST /api/fichas` | PRESTADOR | Guarda una ficha anónima | 201 · 400 · 401 · 403 |
| `GET /api/estadisticas?mes=&pais=` | ADMINISTRADOR | Datos agregados (k ≥ 5) | 200 · 401 · 403 |
| `GET /api/exportar?formato=csv\|json` | ADMINISTRADOR | Descarga del reporte (queda en auditoría) | 200 · 400 · 401 · 403 |
| `POST /api/admin/hitos` | ADMINISTRADOR | Crea un hito y genera su código QR | 201 · 400 · 401 · 403 |
| `PATCH /api/admin/hitos/:id` | ADMINISTRADOR | Baja lógica o reactivación | 200 · 400 · 404 |
| `POST /api/prestadores` | ADMINISTRADOR | Crea un establecimiento (RUT módulo 11) y su usuario | 201 · 400 · 409 |

---

## 6. Seguridad implementada

| Riesgo (OWASP) | Control en el código |
|---|---|
| A01 · Control de acceso | `proxy.ts` revisa el JWT y el rol en cada ruta protegida, y cada endpoint lo vuelve a revisar (`exigirRol`). El establecimiento del prestador sale del JWT, no del formulario. RLS activo: la clave pública solo puede leer hitos y rutas activos. |
| A02 · Criptografía | Contraseñas con bcrypt (costo 12). JWT HS256 de 15 min con renovación automática y máximo de 8 h. Cookie `HttpOnly`, `Secure` y `SameSite=Strict`. HSTS en producción. |
| A03 · Inyección / XSS | Validación zod con lista blanca (`.strict()`). Consultas parametrizadas con supabase-js. React escapa el texto. CSP y `X-Content-Type-Options`. Neutralización de fórmulas en el CSV exportado. |
| A04 · Diseño inseguro | Privacidad desde el diseño: no existen columnas para nombre, RUT, correo ni IP del turista. El dashboard solo lee vistas con k ≥ 5. |
| A05 · Mala configuración | La secret key solo vive en variables de entorno del servidor. Cabeceras: CSP, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`. Sin cabecera `X-Powered-By`. |
| A06 · Componentes vulnerables | Versiones con parches de seguridad y `npm audit` en el CI. |
| A07 · Autenticación | Bloqueo de 15 min tras 5 intentos fallidos (registrados en `auditoria`). Mismo mensaje para correo o contraseña incorrectos. |
| A09 · Registro | La tabla `auditoria` (JSONB) registra login, intentos fallidos, creación de fichas, hitos y prestadores, bajas y exportaciones. Los errores no muestran detalles internos al usuario. |
| CSRF | Cookie `SameSite=Strict` + verificación del encabezado `Origin` en las peticiones que modifican datos. |

---

## 7. Limitaciones conocidas (pendientes)

- **Idioma inglés:** la interfaz está en español. La visita guarda el idioma del navegador (`es`/`en`), pero falta traducir los textos.
- **Fotos de prueba:** Casas del Bosque, Veramonte y el Estero usan la foto del mirador. Hay que reemplazarlas por fotos propias, o con permiso, tomadas en terreno.
- **Transcripciones:** algunas son resúmenes del audio. Hay que reemplazarlas por la transcripción literal.
- **CSP:** permite `'unsafe-inline'` en scripts porque Next.js lo necesita sin nonces. Una mejora futura es usar CSP con nonce.
- **Bloqueo por intentos:** es por cuenta. Un límite por IP requeriría un servicio externo (por ejemplo Upstash). Queda como recomendación.

---

**Créditos:** textos, fotos y audios de los hitos tomados del primer prototipo del equipo (carpeta `casa_blanca/`, Carolina Rehbein).
