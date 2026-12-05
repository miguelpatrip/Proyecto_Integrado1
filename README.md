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

3. **Mantenedor Patrimonial y Audioguías (`/admin/hitos`):**
   * Administración CRUD con baja lógica (`Abierto` / `Oculto`) de los atractivos turísticos y georreferenciación GPS de la comuna (Plaza de Armas, Ex Estación de Ferrocarriles, Centro Cultural, Parroquia Santa Bárbara, Mirador del Valle y Ruta Ecoturismo y Viñedos).
   * Cumple con accesibilidad web **WCAG 2.1 Nivel AA**, integrando reproductor nativo de audioguías `.mp3` junto a su transcripción textual obligatoria.

---

## Stack Tecnológico

* **Framework:** Next.js (App Router), React y TypeScript
* **Estilos:** Tailwind CSS (interfaz en modo claro de alto contraste)
* **Persistencia Demo / Prototipo:** Almacenamiento local reactivo (`lib/mockDb.ts`) precargado con datos del Valle de Casablanca y archivos estáticos en `public/audios_Casa_blanca/`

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