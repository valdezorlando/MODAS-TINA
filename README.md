# MODAS TINA

Sitio web de e-commerce de una tienda de moda femenina, creado como proyecto final del curso Front-End JS (Talento Tech).

## Propósito

Mostrar un catálogo de productos obtenidos desde una API REST, permitir agregarlos a un carrito de compras (que se guarda en el navegador) y ofrecer un formulario de contacto.

## Contenido

- HTML semántico (`header`, `nav`, `main`, `section`, `footer`) con lista de navegación interna.
- Catálogo de productos con filtros, cargado con `fetch` desde [DummyJSON](https://dummyjson.com/) y mostrado en cards con Flexbox.
- Carrito de compras: agregar, cambiar cantidades, eliminar, total dinámico, contador y persistencia con `localStorage`. La compra es una simulación.
- Sección de reseñas con CSS Grid.
- Diseño responsivo con Flexbox, Grid y media queries.
- Formulario de contacto con validación en JavaScript, enviado con [Formspree](https://formspree.io/).
- Mapa integrado mediante `iframe`, carrusel de imágenes y Google Fonts.
- Accesibilidad (atributos `alt`, `aria-*`, enlace "Saltar al contenido", navegación por teclado) y SEO básico (metaetiquetas).

## Sitio publicado

La tienda está publicada y disponible en **GitHub Pages**:

https://valdezorlando.github.io/MODAS-TINA/

## Cómo ejecutarlo

Abrí `index.html` en el navegador para ejecutarlo localmente, o visitá el [sitio publicado en GitHub Pages](https://valdezorlando.github.io/MODAS-TINA/).

## Formulario

El formulario usa el endpoint de Formspree configurado en el atributo `action` de `index.html`. Para usar otro, reemplazá el ID final de la URL por el de tu propio formulario.

## Estructura

```text
MODAS-TINA/
├── css/styles.css
├── img/logo.png
├── js/script.js
├── index.html
└── README.md
```
