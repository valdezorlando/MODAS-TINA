# MODAS TINA

Sitio web estático de una tienda de moda femenina desarrollado como proyecto integrador de Front-End JS.

## Funcionalidades implementadas

- Estructura HTML semántica y navegación interna accesible.
- Diseño adaptable con Flexbox, Grid y media queries.
- Catálogo dinámico que consume la API REST pública de DummyJSON mediante `fetch()`.
- Procesamiento de respuestas JSON y renderizado de productos en el DOM.
- Filtros por categoría.
- Catálogo local de respaldo cuando la API no está disponible.
- Carrito de demostración: agregar productos, aumentar/disminuir cantidades, quitar productos y vaciar el carrito.
- Persistencia del carrito con LocalStorage y validación básica de los datos recuperados.
- Cálculo automático de unidades y total.
- Estados de carga y error anunciados con `aria-live`.
- Carrusel de imágenes con controles y respeto por la preferencia de movimiento reducido.
- Formulario de contacto con validación y envío asíncrono mediante Formspree.
- Metadatos básicos para SEO y Open Graph.

## API utilizada

Se consulta `https://dummyjson.com/products?limit=194` para obtener datos de demostración. Se seleccionan categorías de indumentaria y accesorios femeninos y se transforman los datos JSON en tarjetas HTML.

**Importante:** DummyJSON es una API de prueba. Los productos, imágenes y precios que devuelve son demostrativos; no representan el catálogo, stock ni precios reales de Modas Tina. Los importes se muestran en USD porque así los entrega la API.

Documentación: https://dummyjson.com/docs/products

## Ejecutar el proyecto

Abrí el proyecto mediante un servidor local o desde una publicación web. Para que `fetch()` funcione correctamente, no abras `index.html` directamente con el protocolo `file://`.

## Configurar el formulario

El formulario utiliza Formspree. Verificá en el panel de Formspree que el identificador configurado en `index.html` pertenezca al formulario correcto y que esté habilitado para recibir mensajes.

## Estructura

```text
MODAS-TINA/
├── css/styles.css
├── img/
├── js/script.js
└── index.html
```

## Control de calidad antes de la entrega

- [ ] Abrir el sitio mediante servidor local y revisar escritorio y celular.
- [ ] Confirmar que el catálogo carga desde DummyJSON y que aparece el mensaje de respaldo si la API falla.
- [ ] Probar cada filtro y comprobar que las imágenes cargan; si una imagen falla, se muestra el logo como respaldo.
- [ ] Agregar un producto, cambiar cantidades, eliminarlo, vaciar el carrito y recargar la página para comprobar LocalStorage.
- [ ] Enviar un mensaje de prueba y confirmar su recepción desde el panel de Formspree.
- [ ] Revisar la consola del navegador y corregir errores antes de entregar.

## Pendiente antes de la entrega

- Reemplazar los datos de contacto de ejemplo por los datos autorizados de la tienda.
- Reemplazar o configurar los enlaces reales de redes sociales.
- Probar el carrito y su persistencia en distintos navegadores/dispositivos.
- Definir si se requiere un proceso real de pedidos y pagos; actualmente el carrito es demostrativo y no procesa compras.
- Probar el formulario y la experiencia en celular y escritorio.
- Verificar todos los criterios de la consigna de entrega en el aula virtual.


## Descargar la versión de trabajo

La rama `finalizacion-ecommerce` contiene los cambios en revisión. Se puede descargar como ZIP desde GitHub: `https://github.com/valdezorlando/MODAS-TINA/archive/refs/heads/finalizacion-ecommerce.zip`. Esta rama todavía no está integrada en `main` ni publicada como versión definitiva.
