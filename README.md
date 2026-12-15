# Portafolio web — Antonia Gallegos

Sitio estático (HTML + CSS + JS, sin dependencias) del portafolio de Antonia Gallegos, arquitecta especialista en interiores.

**Sitio en GitHub Pages:** https://bizcis.github.io/Antonia_portfolio/

## Vista previa local

```bash
python3 -m http.server 8000
```

Abre http://localhost:8000

## Estructura

| Archivo | Contenido |
|---|---|
| `index.html` | Portada: hero, presentación, carrusel de proyectos, servicios y contacto |
| `about.html` | Sobre mí: presentación, forma de trabajar, trayectoria resumida |
| `cv.html` | CV en español (el PDF descargable está en inglés) |
| `contact.html` | Contacto: correo, teléfono y formulario (abre la app de correo con el mensaje listo) |
| `projects/index.html` | Índice de proyectos con filtros |
| `projects/*.html` | Una página por proyecto, con galería y visor de fotos |
| `404.html` | Página de error de GitHub Pages (usa rutas absolutas `/Antonia_portfolio/`) |
| `assets/css/styles.css` | Todo el diseño: colores y tipografías en las variables de `:root` |
| `assets/js/main.js` | Animaciones, menú móvil, carrusel, filtros, visor de fotos y formulario |

## Diseño

- Paleta: crema `#f8f1e3`, rojo tomate `#e5482b` (texto pequeño `#c13a1f`), tinta `#2a1c16`.
- Tipografías (Google Fonts): Noto Serif Display condensada (títulos), Newsreader (texto), Mrs Saint Delafield (acentos manuscritos).
- Animaciones con `IntersectionObserver` y View Transitions entre páginas; todas se desactivan con "reducir movimiento" del sistema.

## Agregar un proyecto

1. Copia una página de `projects/` y cambia título, textos, fotos, paleta y los enlaces de anterior/siguiente.
2. Agrega su tarjeta en `projects/index.html` (con `data-cat="cocinas"` o `data-cat="trabajo"`) y, si quieres, en el carrusel de `index.html`.
3. Usa el mismo `view-transition-name: proj-<slug>` en la tarjeta y en la foto principal del proyecto para la transición animada.

## Carpeta de referencia

PDFs de apoyo en `referencia/` (portafolio y CV). Ojo: esta carpeta está en git, así que también se publica en GitHub Pages.

## GitHub Pages

El sitio se publica desde la rama `main` (carpeta raíz).
Si aún no está activo: **Settings → Pages → Deploy from a branch → `main` / `/ (root)`**.
