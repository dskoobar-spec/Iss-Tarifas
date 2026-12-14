# ISS Port Tariff Black Label & PDA

Sistema ejecutivo de gestión de tarifas portuarias mexicanas (ASIPONA / SEMAR / INAMI / ANAM), servicios de Agenciamiento, Husbandry Services, Crew Change, acuerdos CLS descargables, calculadora oficial de **Proforma Disbursement Account (PDA)** con exportación a PDF / Excel y sincronización con Google Sheets y Google Drive.

---

## Requisitos

- **Node.js 22 o superior** (`node -v` >= `22.0.0`)
- `npm` 10+

---

## Ejecución en local

```bash
# 1. Instalar dependencias
npm install

# 2. (Opcional) Crear archivo .env desde la plantilla
cp .env.example .env

# 3. Iniciar en modo desarrollo (Express + Vite en http://localhost:3000)
npm run dev
```

### Probar compilación de producción en local

```bash
npm run build
NODE_ENV=production npm start
```

### Verificar tests y tipos

```bash
npm run lint
npm test
```

---

## Publicar en producción desde GitHub

Al ser una aplicación **Full-Stack (React + Express + SQLite)** con carga de acuerdos PDF y base de datos local, debe publicarse en un servicio compatible con Node.js / Docker (como **Render**, **Railway**, **Google Cloud Run** o un servidor VPS — no en hosting estático puro como GitHub Pages).

### Opción 1: Render (recomendado, con disco persistente automático)

1. Suba este repositorio a GitHub.
2. En [Render](https://render.com), elija **New → Blueprint** y seleccione su repositorio.
3. Render detectará automáticamente el archivo `render.yaml`, compilará el `Dockerfile` y montará el disco persistente en `/var/data` (`DATA_DIR=/var/data`) para que sus tarifas, PDAs y PDFs se conserven entre despliegues.

### Opción 2: Railway / Fly.io / Docker / VPS

1. Conecte su repositorio de GitHub (el `Dockerfile` incluido compila el frontend y levanta el servidor en el puerto asignado por `PORT`).
2. Adjunte un **Volume / Persistent Disk** montado en `/var/data` y defina las variables:
   - `NODE_ENV=production`
   - `DATA_DIR=/var/data`

---

## Configuración de Google Sheets / Google Drive en tu dominio publicado

Para que el botón **"Conectar Google Sheets / Drive"** funcione desde tu nueva URL pública (por ejemplo `https://tu-app.onrender.com`):

1. Abre **Firebase Console** → **Authentication** → **Settings** → **Authorized domains**.
2. Haz clic en **Add domain** y agrega el dominio donde publicaste la aplicación (sin `https://`, p. ej. `tu-app.onrender.com`).
3. Si cambias de proyecto de Firebase, puedes configurar las variables opcionales `VITE_FIREBASE_*` (ver `.env.example`) o actualizar `firebase-applet-config.json`.

---

## Activos e imágenes incluidos

Todas las imágenes corporativas están empaquetadas dentro del repositorio para que nunca se rompan al publicar:

- `public/assets/hero_maritime_terminal.jpg` — Fotografía de cabecera
- `public/assets/inchcape_logo.png` — Logotipo oficial Inchcape Shipping Services
- `public/assets/mexico_flag.png` — Bandera oficial de México
- `src/lib/pdaBrandAssets.ts` — Logotipo y bandera embebidos en Base64 para garantizar generación de PDF 100% offline/confiable
- `server/seed/tarifario_base.csv` — Catálogo inicial de tarifas portuarias mexicanas cargado automáticamente al inicializar una base de datos nueva
