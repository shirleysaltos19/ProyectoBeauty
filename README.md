# Reporte de Ventas · Proyecto Beauty (Netlify)

Estructura:
- `site/index.html`: dashboard. Ruta normal = dashboard público. `#validar` = validación de supervisoras. `#admin` = administración (pide clave).
- `netlify/functions/validacion.js`: guarda las validaciones y los envíos de las supervisoras (Netlify Blobs).
- `netlify.toml` y `package.json`: Netlify instala `@netlify/blobs` y publica la carpeta `site`.

Pasos (sin PowerShell):
1. Crea un repositorio nuevo en GitHub y sube TODO el contenido de esta carpeta (arrastra los archivos en la web de GitHub, manteniendo las carpetas).
2. En Netlify: Add new site > Import an existing project > elige el repositorio. Deploy.
3. En Netlify: Site configuration > Environment variables > agrega `ADMIN_KEY` con la clave de administración.
4. En Netlify: Site configuration > Visitor access > activa la contraseña del sitio.
5. Cada semana: en la herramienta admin local (Admin_Ventas_UL_Retail.html) carga el Answers, luego "Generar index.html para Netlify" y reemplaza `site/index.html` en el repositorio. Netlify vuelve a publicar solo.

Enlaces:
- Dashboard: https://TU-SITIO.netlify.app/
- Supervisoras: https://TU-SITIO.netlify.app/#validar
- Admin: https://TU-SITIO.netlify.app/#admin (pide la clave ADMIN_KEY)
