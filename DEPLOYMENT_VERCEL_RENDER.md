# Guía de Despliegue Gratis (Vercel + Render + Neon + GitHub Actions)

Esta guía despliega el proyecto sin costo mensual ni vencimiento de BD usando:
- **Neon** (o Supabase): PostgreSQL gratis permanente.
- **Render (Free Web Service)**: Backend Django + Daphne (ASGI/WebSockets) + WhiteNoise para estáticos.
- **Vercel (Hobby/Free)**: Frontend React + Vite.
- **GitHub Actions**: Cron diario que despierta Render (manejando el *cold start*) y genera el Sudoku y Crucigrama del día.

---

## Paso 1: Base de datos PostgreSQL gratis (Neon)
1. Creá una cuenta gratis en [neon.tech](https://neon.tech) y creá un proyecto nuevo.
2. Copiá la **Connection String** (`postgresql://usuario:password@ep-....neon.tech/neondb?sslmode=require`).
3. Esa cadena será tu variable `DATABASE_URL` en Render.

*(Nota: Render también ofrece Postgres gratis, pero expira a los 30 días. Neon/Supabase no caducan).*

---

## Paso 2: Backend en Render
Podés importar el repo directamente como **Blueprint** usando el archivo `render.yaml` del proyecto, o crear un **Web Service** manual con:
- **Root Directory:** `backend`
- **Runtime:** `Python 3`
- **Build Command:**
  ```bash
  pip install -r requirements.txt && python manage.py collectstatic --noinput && python manage.py migrate --noinput
  ```
- **Start Command:**
  ```bash
  daphne -b 0.0.0.0 -p $PORT core.asgi:application
  ```
- **Health Check Path:** `/api/health/`

### Variables de entorno en Render
| Variable | Ejemplo / Valor |
| --- | --- |
| `DEBUG` | `False` |
| `SECRET_KEY` | Clave aleatoria larga |
| `DATABASE_URL` | Connection string de Neon |
| `CRON_SECRET` | Token aleatorio largo (usalo también en GitHub Actions) |
| `ALLOWED_HOSTS` | `tu-backend.onrender.com` (y tu dominio si tenés) |
| `CORS_ALLOWED_ORIGINS` | `https://tu-frontend.vercel.app` (sin barra al final) |
| `CSRF_TRUSTED_ORIGINS` | `https://tu-frontend.vercel.app,https://tu-backend.onrender.com` |
| `GOOGLE_API_KEY` | Tu API Key de Google AI Studio (Gemini) |
| `GOOGLE_CLIENT_ID` | Tu OAuth Client ID de Google |
| `GOOGLE_CLIENT_SECRET` | Tu OAuth Client Secret de Google |
| `GOOGLE_CALLBACK_URL` | `https://tu-frontend.vercel.app` |
| `REDIS_URL` | *(Opcional)* Si no la ponés, en Render usa `InMemoryChannelLayer` automáticamente |

> **Cookies entre dominios:** Cuando `DEBUG=False`, el backend configura automáticamente `Secure=True` y `SameSite=None` en las cookies JWT para permitir que Vercel se autentique contra Render. Si usás dominio propio, lo más confiable es `crucigrama.ar` en Vercel y `api.crucigrama.ar` en Render.

---

## Paso 3: Frontend en Vercel
1. Importá el repositorio en [vercel.com](https://vercel.com).
2. Configurá **Root Directory** en `frontend`.
3. Agregá las variables de entorno:
   - `VITE_API_URL`: `https://tu-backend.onrender.com` *(sin `/api` al final)*
   - `VITE_GOOGLE_CLIENT_ID`: tu Google OAuth Client ID
4. Desplegá. El archivo `frontend/vercel.json` ya incluye el rewrite de SPA y el header `Cross-Origin-Opener-Policy: same-origin-allow-popups` para el login con Google.

5. **Actualizá Google Cloud Console (OAuth):**
   - En **Authorized JavaScript origins** agregá `https://tu-frontend.vercel.app`.
   - En **Authorized redirect URIs** agregá `https://tu-frontend.vercel.app`.
   - En Render asegurate de actualizar `CORS_ALLOWED_ORIGINS`, `CSRF_TRUSTED_ORIGINS` y `GOOGLE_CALLBACK_URL` con la URL real de Vercel.

---

## Paso 4: Cron diario en GitHub Actions
El workflow `.github/workflows/daily-games.yml` corre todos los días a las **00:05 hora Argentina (03:05 UTC)** y también se puede disparar manualmente desde la pestaña **Actions**.

Para activarlo, en tu repo de GitHub andá a **Settings → Secrets and variables → Actions** y agregá estos dos *Repository secrets*:
1. `BACKEND_URL`: `https://tu-backend.onrender.com`
2. `CRON_SECRET`: el mismo valor que pusiste en Render.

### Cómo maneja el servidor dormido de Render
1. Primero hace polling a `GET /api/health/` (hasta 18 intentos cada 10s, ~3 minutos de tolerancia) hasta recibir `HTTP 200`.
2. Una vez despierto el servidor, llama a `POST /api/cron/generate-daily-games/` con `Authorization: Bearer <CRON_SECRET>`, timeout de 4 minutos (para darle tiempo a Gemini) y hasta 3 reintentos ante errores transitorios.

---

## Notas importantes del plan gratuito
- **Primer request en Render:** tras ~15 min sin tráfico, Render duerme el backend y tarda ~30–50 s en responder la primera petición.
- **Archivos en `media/`:** el disco de Render es efímero; si necesitás persistir avatares subidos por usuarios, conviene conectar un storage externo (ej. Cloudinary o Supabase Storage).
