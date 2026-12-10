# Proyecto Turismo Casablanca

> **[Pendiente]** Agregar una breve descripción del proyecto, su objetivo principal y las tecnologías utilizadas.

---

## 1. Antes de empezar a trabajar

Abre la terminal en la carpeta raíz del repositorio (`Proyecto_Integrado1`) y sincroniza tu rama de trabajo:

```bash
# 1. Cambia a la rama de trabajo
git checkout TurismoCarolina

# 2. Confirma que estás en la rama correcta (debe aparecer un * junto a TurismoCarolina)
git branch

# 3. Descarga los últimos cambios del repositorio
git pull origin TurismoCarolina

# 4. Verifica que no haya cambios pendientes
git status
```

---

## 2. Ejecutar la aplicación en local

Entra a la carpeta de la aplicación e inicia el servidor de desarrollo *(verifica que el nombre de la carpeta coincida exactamente con el de tu repositorio)*:

```bash
cd "WebApp-Turismo"

# Instala las dependencias (solo es necesario la primera vez o si alguien agregó librerías nuevas)
npm install

# Levanta el servidor local
npm run dev
```

### Rutas de prueba
Una vez iniciado el servidor, puedes revisar el hito histórico en:
* **Hito Museo:** `http://localhost:3000/hitos/hito-museo`

---

## 3. Subir tus cambios (Commit y Push)

Antes de subir nada, revisa qué archivos modificaste para evitar incluir archivos innecesarios:

```bash
# 1. Revisa los archivos modificados
git status

# 2. Agrega únicamente los archivos de tu cambio (reemplaza por la ruta real)
git add ruta/del/archivo1 ruta/del/archivo2

# 3. Crea el commit con un mensaje claro de lo que hiciste
git commit -m "Describe brevemente tu cambio aquí"

# 4. Sube los cambios a la rama remota
git push origin TurismoCarolina
```