# 🏛️ Casablanca: Destino Turístico Conectado — Portal de Gestión y Analítica

Plataforma web desarrollada para la **Ilustre Municipalidad de Casablanca** orientada a la captura anónima de datos turísticos, visualización de indicadores estratégicos bajo privacidad diferencial y administración de hitos patrimoniales accesibles.

---

## 🎯 Propósito del Sistema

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

## 🛠️ Stack Tecnológico

* **Framework:** Next.js (App Router) + React + TypeScript
* **Estilos:** Tailwind CSS (interfaz en modo claro de alto contraste)
* **Persistencia Demo / Prototipo:** Almacenamiento local reactivo (`lib/mockDb.ts`) precargado con datos reales del Valle de Casablanca y archivos estáticos en `public/audios_Casa_blanca/`

---

## 🚀 Instrucciones de Ejecución Local

### 1. Requisitos previos
* Tener instalado **Node.js** (versión 18 LTS o superior).

### 2. Instalación y arranque
Abre una terminal dentro de la carpeta del proyecto (`casablanca-portal`) y ejecuta:

```bash
# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev

Luego abre en tu navegador: http://localhost:3000

Credenciales de Prueba (Demo Evaluación)
En la pantalla de inicio (http://localhost:3000), utiliza los accesos configurados según el perfil que desees evaluar:

Perfil Administración Municipal: Acceso completo al Dashboard de Estadísticas (/admin/panel) y Gestión de Hitos/Audioguías (/admin/hitos).

Perfil Prestador Turístico: Acceso exclusivo al Formulario de Captura Demográfica (/prestador/ficha) con validación de RUT chileno (Ejemplos precargados: 76.543.210-3, 77.111.222-8, 78.222.333-4).

Estructura Principal del Proyecto
Plaintext
├── app/
│   ├── admin/
│   │   ├── hitos/        # Mantenedor de hitos turísticos y reproductor WCAG 2.1 AA
│   │   └── panel/        # Dashboard analítico con regla K-Anonimato (k >= 5)
│   ├── prestador/
│   │   └── ficha/        # Formulario anónimo Ley N° 21.719 + validación RUT
│   └── page.tsx          # Portal de acceso con control de roles (RBAC)
├── lib/
│   ├── mockDb.ts         # Base de datos local y catálogo patrimonial precargado
│   └── rutValidator.ts   # Validación matemática de RUT (Módulo 11)
├── public/
│   └── audios_Casa_blanca/ # 6 relatos patrimoniales en formato .mp3
└── types/
    └── database.ts       # Definición estricta de interfaces TypeScript