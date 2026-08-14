# Portafolio Web — Iago Alfonso

Sitio de portafolio personal de una sola página (single-page), en español,
para compartir por mail/LinkedIn con reclutadores y empresas.

## Stack

HTML5 + CSS3 + JavaScript vanilla — sin build step ni framework. El
formulario de contacto usa [EmailJS](https://www.emailjs.com/) (SDK vía
CDN) para el envío de mails desde el cliente, sin backend propio.

## Estructura

```
index.html      — estructura y contenido de las 10 secciones
css/style.css    — estilos, mobile-first, organizados por sección
js/main.js       — navbar, animaciones de scroll, formulario/EmailJS
```

## Desarrollo local

No requiere instalación. Para verlo con un servidor local (recomendado
sobre abrir el archivo directo):

```bash
npx serve -l 5500 .
```

Y abrir `http://localhost:5500`.

## Deploy

Publicado en GitHub Pages desde la rama `main`, carpeta raíz.
