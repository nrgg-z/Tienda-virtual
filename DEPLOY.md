# 🚀 Guía de Deploy — Tienda Virtual

Esta guía asume que tu código está en un repositorio de GitHub.

---

## Arquitectura de producción

```
GitHub Repo
  ├── backend/    → Deploy en Render (Node.js)
  └── frontend/   → Deploy en Netlify (sitio estático)

Base de datos PostgreSQL → Railway (managed DB)
```

---

## Parte 1 — Base de datos en Railway

1. Crea una cuenta en [railway.app](https://railway.app) (gratis con límite mensual)
2. Haz clic en **New Project → Provision PostgreSQL**
3. Una vez creado, ve a la pestaña **Variables** y copia:
   - `DATABASE_URL` (la usarás en Render)
   - O copia individualmente: `PGHOST`, `PGPORT`, `PGDATABASE`, `PGUSER`, `PGPASSWORD`

---

## Parte 2 — Backend en Render

### Preparar el código

En `backend/config/database.js`, asegúrate de que soporte la variable `DATABASE_URL` de producción. Si usas host/port/user individualmente, no necesitas cambiar nada — solo define las variables en Render.

### Pasos en Render

1. Ve a [render.com](https://render.com) y conecta tu cuenta de GitHub
2. **New → Web Service**
3. Selecciona tu repositorio
4. Configura:
   - **Root Directory**: `backend`
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`
   - **Environment**: `Node`

### Variables de entorno en Render

En la sección **Environment Variables**, agrega:

```
DB_HOST=<host de Railway>
DB_PORT=5432
DB_NAME=<nombre de la BD en Railway>
DB_USER=<usuario de Railway>
DB_PASSWORD=<contraseña de Railway>
JWT_SECRET=<tu secreto JWT — usa uno largo y aleatorio>
STRIPE_SECRET_KEY=sk_live_...   (o sk_test_... para pruebas)
FRONTEND_URL=https://tu-tienda.netlify.app
PORT=3000
```

> **Nota**: Cambia `sk_test_` por `sk_live_` cuando estés en producción real.

### CORS en producción

En `backend/server.js`, cambia `app.use(cors())` por:

```js
app.use(cors({
  origin: process.env.FRONTEND_URL,
  credentials: true,
}));
```

---

## Parte 3 — Frontend en Netlify

### Preparar el código

Antes de subir, cambia la variable `API_URL` en `frontend/js/api.js`:

```js
// Antes (desarrollo):
const API_URL = 'http://localhost:3000/api';

// Después (producción — usa una variable de entorno de build):
const API_URL = 'https://tu-backend.onrender.com/api';
```

> **Tip profesional**: Para evitar tener que editar el archivo, usa un archivo `frontend/js/config.js` separado con solo `const API_URL = '...'` y cámbialo según el entorno. O usa un placeholder y reemplázalo en el CI/CD.

### Pasos en Netlify

1. Ve a [netlify.com](https://netlify.com) y conecta tu cuenta de GitHub
2. **Add new site → Import an existing project**
3. Selecciona tu repositorio
4. Configura:
   - **Base directory**: `frontend`
   - **Build command**: *(dejar vacío — es HTML estático)*
   - **Publish directory**: `frontend` (o `.` si pusiste `frontend` en Base directory)
5. Haz clic en **Deploy site**

### Variables de entorno en Netlify (opcional)

Si usas JavaScript para leer variables de build, puedes agregarlas en **Site settings → Environment variables**:

```
STRIPE_PUBLIC_KEY=pk_live_...
```

---

## Parte 4 — Stripe en modo Live

1. En [dashboard.stripe.com](https://dashboard.stripe.com), activa tu cuenta (requiere datos bancarios)
2. Ve a **Developers → API Keys** y cambia a **Live mode**
3. Copia `sk_live_...` y `pk_live_...`
4. Actualiza las variables de entorno en Render

---

## Checklist final antes de ir a producción

- [ ] `JWT_SECRET` es largo y aleatorio (ej: genera con `openssl rand -base64 64`)
- [ ] `STRIPE_SECRET_KEY` es la llave **live**, no test
- [ ] `FRONTEND_URL` en el backend apunta al dominio real de Netlify
- [ ] `API_URL` en `api.js` apunta al backend de Render
- [ ] CORS configurado para solo aceptar tu dominio de Netlify
- [ ] `.env` está en `.gitignore` (nunca al repositorio)
- [ ] Las llaves de Stripe en el frontend son solo las **públicas** (`pk_`)

---

## Resumen de URLs

| Servicio | URL de ejemplo |
|---|---|
| Backend (Render) | `https://tienda-virtual-api.onrender.com` |
| Frontend (Netlify) | `https://tienda-virtual.netlify.app` |
| Base de datos (Railway) | Solo accesible desde el backend |

---

## Notas sobre el plan gratuito de Render

El tier gratuito de Render **hiberna el servidor** si no recibe tráfico en 15 minutos. La primera petición después de la hibernación tarda ~30 segundos. Para un portafolio está bien; si quieres evitarlo, usa el tier **Starter** ($7/mes).
