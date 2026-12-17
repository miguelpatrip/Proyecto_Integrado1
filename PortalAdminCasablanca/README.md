# Casablanca: Destino Turístico Conectado — Portal de Gestión y Analítica

Plataforma web desarrollada para la **Ilustre Municipalidad de Casablanca** orientada a la captura anónima de datos turísticos, visualización de indicadores estratégicos bajo privacidad diferencial y administración de hitos patrimoniales accesibles.

---

## Propósito del Sistema

El proyecto resuelve la brecha de información turística comunal mediante tres módulos diferenciados por roles de usuario (**RBAC**):

1. **Módulo Prestadores de Servicios Turísticos (`/prestador/ficha`):**
   * Permite a viñas, hoteles y restaurantes registrar encuestas demográficas anónimas de sus visitantes (procedencia, rango etario, motivación, estadía, gasto diario e intención de regreso).
   * Valida en tiempo real el **RUT del establecimiento** mediante algoritmo **Módulo 11** y exige consentimiento informado explícito conforme a la **Ley N° 21.719** de Protección de Datos Personales.

2. **Dashboard Analítico Municipal (`/admin/panel`):**
   * Consolida KPIs estratégicos en tiempo real (total de encuestas, promedio de estadía, porcentaje de primeras visitas, motivación principal y gasto diario).
   * Aplica **K-Anonimato ($k \ge 5$)** en las desagregaciones demográficas para impedir la reidentificación de visitantes en segmentos con menos de 5 registros.

3. **Mantenedor Patrimonial y Audioguías (`/admin/hitos`, `/admin/rutas`):**
   * Administración de rutas, premios e hitos que se publican en la web turística. La baja lógica retira el contenido sin eliminar los hitos ni su historial de visitas.
   * Cumple con accesibilidad web **WCAG 2.1 Nivel AA**, integrando reproductor nativo de audioguías `.mp3` junto a su transcripción textual obligatoria.

## Integración con WebApp-Turismo

Las dos apps se ejecutan por separado y comparten el mismo proyecto Supabase. Copia
`.env.example` como `.env.local` en ambos proyectos y usa exactamente los mismos valores
`SUPABASE_URL` y `SUPABASE_SECRET_KEY`; la clave es solo de servidor. En la webapp,
configura además `NEXT_PUBLIC_USE_MOCKS=false`.

Inicia el portal en `http://localhost:3000` y la webapp en otro terminal con
`npm run dev -- --port 3001` dentro de `WebApp-Turismo`; así los códigos QR del portal
apuntan a la webapp local.

Desde `/admin/rutas` se pueden crear y editar rutas y premios. Desde `/admin/hitos` se
administran los lugares, sus descripciones, imágenes, coordenadas y audioguías. Retirar
una ruta o hito lo marca como `INACTIVO` para ocultarlo de la web turística, conservando
los registros y permitiendo volver a publicarlo. La app del turista lee el contenido
activo de las tablas compartidas `rutas_turisticas`, `puntos_interes` e `insignias`.
No subas `.env.local` al repositorio.

---

## Configuración de cuentas de acceso

El portal no incluye credenciales precargadas en la pantalla de inicio. Después de configurar
Supabase en `.env.local`, ejecuta `npm run usuarios:configurar` desde esta carpeta. El asistente
crea o renueva una cuenta de **administrador municipal** y otra de **prestador local**, vinculando
al prestador con un establecimiento activo mediante su RUT. Ingresa correos y contraseñas propios;
las contraseñas se capturan ocultas y se almacenan únicamente como hashes bcrypt. Las cuentas
antiguas de demostración no reutilizadas quedan desactivadas.

---

## Stack Tecnológico

* **Framework:** Next.js (App Router), React y TypeScript
* **Estilos:** Tailwind CSS (interfaz en modo claro de alto contraste)
* **Persistencia:** Supabase para rutas, hitos y datos del portal; archivos públicos en `public/audios_Casa_blanca/` como recursos de ejemplo.

---

## Instrucciones de Ejecución Local

### 1. Requisitos previos
* Tener instalado **Node.js** (versión 18 LTS o superior).

### 2. Instalación y arranque
Abre una terminal dentro de la carpeta del proyecto (`casablanca-portal`) y ejecuta:

```bash
# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev