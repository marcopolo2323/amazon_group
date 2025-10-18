Frontend (Vite + React)

Requisitos
- Node 18+

Instalación
1. Ir a `frontend`
2. `npm install`

Variables de entorno (`frontend/.env`)
```
# URL del backend
VITE_API_URL=http://localhost:5002/api

# Client ID de Google para el botón de Login
# VITE_GOOGLE_CLIENT_ID=tu_client_id_web.apps.googleusercontent.com
```

Scripts
- `npm run dev`: servidor de desarrollo (Vite)
- `npm run build`: compila a producción
- `npm run preview`: sirve el build local

Notas
- El botón de Google aparece automáticamente si defines `VITE_GOOGLE_CLIENT_ID` y la librería de Google se carga desde `index.html`.
- La pantalla Recuperar contraseña implementa flujo en dos pasos: envía código y luego restablece con código.
