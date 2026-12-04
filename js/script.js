const productosLocales = [
  { id: "local-1", nombre: "Vestido Floral Elegante", descripcion: "Ligero y femenino para una ocasión especial.", precio: 45.99, categoria: "vestidos", tag: "Nuevo", img: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=500&q=80" },
  { id: "local-2", nombre: "Vestido Largo de Verano", descripcion: "Una silueta fresca para los días de sol.", precio: 52, categoria: "vestidos", tag: "", img: "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=500&q=80" },
  { id: "local-3", nombre: "Vestido Negro de Fiesta", descripcion: "Un clásico elegante que nunca pasa de moda.", precio: 68.5, categoria: "vestidos", tag: "Top", img: "https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=500&q=80" },
  { id: "local-4", nombre: "Blusa Seda Champán", descripcion: "Textura suave para elevar tu look.", precio: 28.99, categoria: "blusas", tag: "", img: "https://images.unsplash.com/photo-1564257631407-4deb1f99d992?w=500&q=80" },
  { id: "local-5", nombre: "Blusa Blanca Clásica", descripcion: "Una prenda esencial y fácil de combinar.", precio: 24.5, categoria: "blusas", tag: "Oferta", img: "img/blusa-blanca.jpg" },
  { id: "local-6", nombre: "Pantalón Palazzo Negro", descripcion: "Caída fluida y cómoda para todos los días.", precio: 38, categoria: "pantalones", tag: "", img: "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=500&q=80" },
  { id: "local-7", nombre: "Jeans Ajuste Perfecto", descripcion: "Denim pensado para acompañar tus movimientos.", precio: 42.99, categoria: "pantalones", tag: "Top", img: "img/jeans.jpg" },
  { id: "local-8", nombre: "Bolso Cuero Elegante", descripcion: "El accesorio que completa tus conjuntos.", precio: 49.99, categoria: "accesorios", tag: "Nuevo", img: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=500&q=80" }
];

const grid = document.getElementById("productsGrid");
const productsStatus = document.getElementById("productsStatus");
const filters = document.getElementById("filters");
let productos = [...productosLocales];
let filtroActivo = "todos";
const CART_STORAGE_KEY = "modasTina.cart.v1";
const cartItemsElement = document.getElementById("cartItems");
const cartCountElement = document.getElementById("cartCount");
const cartTotalElement = document.getElementById("cartTotal");
const cartStatusElement = document.getElementById("cartStatus");
const clearCartButton = document.getElementById("clearCart");
let carrito = cargarCarrito();

function cargarCarrito() {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || "[]");
    if (!Array.isArray(saved)) return [];
    return saved.filter(item => item && typeof item.id === "string" && Number.isInteger(item.cantidad) && item.cantidad > 0 && Number.isFinite(item.precio) && item.precio >= 0 && typeof item.nombre === "string");
  } catch (error) {
    console.warn("No se pudo recuperar el carrito guardado:", error);
    return [];
  }
}

function guardarCarrito() {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(carrito));
    return true;
  } catch (error) {
    console.error("No se pudo guardar el carrito:", error);
    cartStatusElement.textContent = "No se pudo guardar el carrito en este navegador.";
    return false;
  }
}

function formatoPrecio(valor) {
  return new Intl.NumberFormat("es-AR", { style: "currency", currency: "USD" }).format(valor);
}

function renderizarCarrito() {
  cartItemsElement.replaceChildren();
  const unidades = carrito.reduce((total, item) => total + item.cantidad, 0);
  const total = carrito.reduce((sum, item) => sum + item.precio * item.cantidad, 0);
  cartCountElement.textContent = unidades === 1 ? "1 producto" : `${unidades} productos`;
  cartTotalElement.textContent = formatoPrecio(total);
  clearCartButton.disabled = carrito.length === 0;

  if (carrito.length === 0) {
    const empty = document.createElement("p");
    empty.className = "cart-empty";
    empty.textContent = "Todavía no agregaste productos.";
    cartItemsElement.appendChild(empty);
    return;
  }

  carrito.forEach(item => {
    const row = document.createElement("div");
    row.className = "cart-item";
    const details = document.createElement("div");
    details.className = "cart-item-details";
    const name = document.createElement("strong");
    name.textContent = item.nombre;
    const price = document.createElement("span");
    price.textContent = `${formatoPrecio(item.precio)} c/u`;
    details.append(name, price);

    const controls = document.createElement("div");
    controls.className = "cart-item-controls";
    const decrease = document.createElement("button");
    decrease.type = "button";
    decrease.className = "quantity-btn";
    decrease.dataset.cartAction = "decrease";
    decrease.dataset.productId = item.id;
    decrease.setAttribute("aria-label", `Quitar una unidad de ${item.nombre}`);
    decrease.textContent = "−";

    const quantity = document.createElement("span");
    quantity.textContent = String(item.cantidad);
    quantity.setAttribute("aria-label", "Cantidad");

    const increase = document.createElement("button");
    increase.type = "button";
    increase.className = "quantity-btn";
    increase.dataset.cartAction = "increase";
    increase.dataset.productId = item.id;
    increase.setAttribute("aria-label", `Agregar una unidad de ${item.nombre}`);
    increase.textContent = "+";

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "remove-item";
    remove.dataset.cartAction = "remove";
    remove.dataset.productId = item.id;
    remove.setAttribute("aria-label", `Eliminar ${item.nombre} del carrito`);
    remove.textContent = "Eliminar";

    controls.append(decrease, quantity, increase, remove);
    row.append(details, controls);
    cartItemsElement.appendChild(row);
  });
}

function agregarAlCarrito(producto) {
  const existing = carrito.find(item => item.id === producto.id);
  if (existing) existing.cantidad += 1;
  else carrito.push({ id: producto.id, nombre: producto.nombre, precio: producto.precio, cantidad: 1 });
  guardarCarrito();
  renderizarCarrito();
  cartStatusElement.textContent = `${producto.nombre} agregado al carrito.`;
}

cartItemsElement.addEventListener("click", event => {
  const button = event.target.closest("button[data-cart-action]");
  if (!button) return;
  const item = carrito.find(product => product.id === button.dataset.productId);
  if (!item) return;

  if (button.dataset.cartAction === "increase") item.cantidad += 1;
  if (button.dataset.cartAction === "decrease") item.cantidad -= 1;
  if (button.dataset.cartAction === "remove" || item.cantidad <= 0) {
    carrito = carrito.filter(product => product.id !== item.id);
  }
  guardarCarrito();
  renderizarCarrito();
  cartStatusElement.textContent = "Carrito actualizado.";
});

clearCartButton.addEventListener("click", () => {
  carrito = [];
  guardarCarrito();
  renderizarCarrito();
  cartStatusElement.textContent = "Se vació el carrito.";
});

renderizarCarrito();

const categoriasAPI = {
  "womens-dresses": "vestidos",
  tops: "blusas",
  "womens-bags": "accesorios",
  "womens-shoes": "accesorios",
  "womens-jewellery": "accesorios",
  "womens-watches": "accesorios"
};

function crearTarjetaProducto(producto) {
  const card = document.createElement("article");
  card.className = "product-card";

  const imageContainer = document.createElement("div");
  imageContainer.className = "product-image";

  if (producto.tag) {
    const tag = document.createElement("span");
    tag.className = "tag";
    tag.textContent = producto.tag;
    imageContainer.appendChild(tag);
  }

  const image = document.createElement("img");
  image.src = producto.img;
  image.alt = producto.nombre;
  image.loading = "lazy";
  image.addEventListener("error", () => {
    image.src = "img/logo.png";
    image.alt = `Imagen no disponible: ${producto.nombre}`;
    image.classList.add("image-fallback");
  }, { once: true });
  imageContainer.appendChild(image);

  const content = document.createElement("div");
  content.className = "product-content";

  const category = document.createElement("span");
  category.className = "product-category";
  category.textContent = producto.categoria;

  const title = document.createElement("h3");
  title.textContent = producto.nombre;

  const description = document.createElement("p");
  description.textContent = producto.descripcion;

  const price = document.createElement("span");
  price.className = "price";
  price.textContent = new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "USD"
  }).format(producto.precio);

  const buyButton = document.createElement("button");
  buyButton.className = "buy-btn";
  buyButton.type = "button";
  buyButton.textContent = "Comprar";
  buyButton.disabled = false;
  buyButton.addEventListener("click", () => agregarAlCarrito(producto));

  content.append(category, title, description, price, buyButton);
  card.append(imageContainer, content);
  return card;
}

function mostrarProductos(filtro = filtroActivo) {
  grid.replaceChildren();
  const visibles = productos.filter(producto =>
    filtro === "todos" || producto.categoria === filtro
  );

  if (visibles.length === 0) {
    const emptyMessage = document.createElement("p");
    emptyMessage.className = "form-status";
    emptyMessage.textContent = "No hay productos disponibles en esta categoría.";
    grid.appendChild(emptyMessage);
    return;
  }

  visibles.forEach(producto => grid.appendChild(crearTarjetaProducto(producto)));
}

function actualizarEstadoCatalogo(mensaje, tipo = "") {
  productsStatus.textContent = mensaje;
  productsStatus.className = `catalog-status ${tipo}`.trim();
}

async function cargarProductosAPI() {
  actualizarEstadoCatalogo("Cargando productos de la API...");
  try {
    const response = await fetch("https://dummyjson.com/products?limit=194");
    if (!response.ok) {
      throw new Error(`La API respondió con estado ${response.status}`);
    }

    const data = await response.json();
    if (!Array.isArray(data.products)) {
      throw new Error("La respuesta de la API no contiene una lista de productos.");
    }

    const productosAPI = data.products
      .filter(producto => Object.hasOwn(categoriasAPI, producto.category))
      .map(producto => ({
        id: `api-${producto.id}`,
        nombre: producto.title,
        descripcion: producto.description,
        precio: Number(producto.price),
        categoria: categoriasAPI[producto.category],
        tag: producto.rating >= 4.8 ? "Destacado" : "",
        img: producto.thumbnail
      }))
      .filter(producto =>
        producto.nombre &&
        producto.img &&
        Number.isFinite(producto.precio) &&
        producto.precio > 0
      );

    if (productosAPI.length === 0) {
      throw new Error("La API no devolvió productos de las categorías seleccionadas.");
    }

    productos = [
      ...productosAPI,
      ...productosLocales.filter(producto => producto.categoria === "pantalones")
    ];
    mostrarProductos();
    actualizarEstadoCatalogo(
      `Catálogo de demostración: ${productos.length} productos obtenidos desde DummyJSON. Precios de referencia en USD; no representan precios ni stock reales de Modas Tina.`,
      "info"
    );
  } catch (error) {
    console.error("No se pudo cargar el catálogo desde la API:", error);
    productos = [...productosLocales];
    mostrarProductos();
    actualizarEstadoCatalogo(
      "No se pudo conectar con la API. Se muestra el catálogo local de respaldo.",
      "warning"
    );
  }
}

filters.addEventListener("click", event => {
  const button = event.target.closest(".filter-btn");
  if (!button) return;

  filters.querySelectorAll(".filter-btn").forEach(item => {
    item.classList.remove("active");
    item.setAttribute("aria-pressed", "false");
  });

  button.classList.add("active");
  button.setAttribute("aria-pressed", "true");
  filtroActivo = button.dataset.filter;
  mostrarProductos(filtroActivo);
});

cargarProductosAPI();

const menu = document.getElementById("btnMenu");
const nav = document.getElementById("nav");

menu.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menu.setAttribute("aria-expanded", String(open));
  menu.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
});

nav.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    nav.classList.remove("open");
    menu.setAttribute("aria-expanded", "false");
    menu.setAttribute("aria-label", "Abrir menú");
  });
});

const carousel = document.getElementById("lookbookCarousel");
const slides = [...carousel.querySelectorAll(".lookbook-slide")];
const dots = carousel.querySelector(".lookbook-dots");
let activeSlide = 0;
let carouselTimer;

slides.forEach((slide, index) => {
  const dot = document.createElement("button");
  dot.className = "lookbook-dot";
  dot.type = "button";
  dot.setAttribute("aria-label", `Mostrar imagen ${index + 1}`);
  dot.addEventListener("click", () => {
    showSlide(index);
    restartCarousel();
  });
  dots.appendChild(dot);
});

const dotButtons = [...dots.children];

function showSlide(index) {
  slides[activeSlide].classList.remove("active");
  dotButtons[activeSlide].classList.remove("active");
  activeSlide = index;
  slides[activeSlide].classList.add("active");
  dotButtons[activeSlide].classList.add("active");
}

function startCarousel() {
  clearInterval(carouselTimer);
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  carouselTimer = setInterval(() => {
    showSlide((activeSlide + 1) % slides.length);
  }, 4500);
}

function restartCarousel() {
  clearInterval(carouselTimer);
  startCarousel();
}

carousel.querySelector(".previous").addEventListener("click", () => {
  showSlide((activeSlide - 1 + slides.length) % slides.length);
  restartCarousel();
});

carousel.querySelector(".next").addEventListener("click", () => {
  showSlide((activeSlide + 1) % slides.length);
  restartCarousel();
});

carousel.addEventListener("mouseenter", () => clearInterval(carouselTimer));
carousel.addEventListener("mouseleave", startCarousel);
showSlide(0);
startCarousel();

const form = document.getElementById("contactForm");
const status = document.getElementById("formStatus");

function setError(field, message) {
  field.classList.toggle("input-error", Boolean(message));
  document.getElementById(`error-${field.id}`).textContent = message;
}

function validarFormulario() {
  const nombre = form.nombre.value.trim();
  const correo = form.email.value.trim();
  const mensaje = form.mensaje.value.trim();
  const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo);

  setError(form.nombre, nombre ? "" : "Ingresá tu nombre.");
  setError(form.email, emailValido ? "" : "Ingresá un correo válido.");
  setError(form.mensaje, mensaje.length >= 10 ? "" : "Escribí al menos 10 caracteres.");

  return Boolean(nombre && emailValido && mensaje.length >= 10);
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  status.className = "form-status";

  if (!validarFormulario()) {
    status.textContent = "Revisá los campos marcados.";
    status.classList.add("error");
    return;
  }

  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  button.textContent = "Enviando...";

  try {
    const response = await fetch(form.action, {
      method: "POST",
      body: new FormData(form),
      headers: { Accept: "application/json" }
    });

    if (!response.ok) throw new Error("No se pudo enviar el formulario.");

    form.reset();
    status.textContent = "¡Gracias! Tu mensaje fue enviado correctamente.";
    status.classList.add("success");
  } catch (error) {
    console.error("Error al enviar el formulario:", error);
    status.textContent = "No se pudo enviar el mensaje. Intentá nuevamente.";
    status.classList.add("error");
  } finally {
    button.disabled = false;
    button.textContent = "Enviar mensaje";
  }
});

document.getElementById("year").textContent = new Date().getFullYear();
