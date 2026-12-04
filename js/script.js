/* ==========================================================
   Modas Tina - script.js
   Menú, carrusel, productos (fetch API), carrito (localStorage)
   y formulario de contacto (validación + Formspree)
   ========================================================== */

// ---------- Utilidades ----------
const $ = (selector, parent = document) => parent.querySelector(selector);
const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];

// Pesos argentinos: separador de miles con punto y sin símbolo de moneda.
const formatPrice = (value) =>
  new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0, useGrouping: true }).format(Math.round(value));

function showToast(text) {
  const toast = $("#toast");
  toast.textContent = text;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2500);
}

// ---------- Año del footer ----------
$("#year").textContent = new Date().getFullYear();

// ---------- Menú móvil ----------
const btnMenu = $("#btnMenu");
const nav = $("#nav");

btnMenu.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  btnMenu.setAttribute("aria-expanded", String(open));
  btnMenu.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
});

$$("a", nav).forEach((link) =>
  link.addEventListener("click", () => {
    nav.classList.remove("open");
    btnMenu.setAttribute("aria-expanded", "false");
    btnMenu.setAttribute("aria-label", "Abrir menú");
  })
);

// ---------- Carrusel (lookbook) ----------
(function initCarousel() {
  const carousel = $("#lookbookCarousel");
  const slides = $$(".lookbook-slide", carousel);
  const dotsBox = $(".lookbook-dots", carousel);
  let current = 0;
  let timer;

  slides.forEach((_, i) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.setAttribute("aria-label", `Ir a la imagen ${i + 1}`);
    dot.addEventListener("click", () => { show(i); restart(); });
    dotsBox.appendChild(dot);
  });
  const dots = $$("button", dotsBox);

  function show(index) {
    current = (index + slides.length) % slides.length;
    slides.forEach((s, i) => s.classList.toggle("active", i === current));
    dots.forEach((d, i) => {
      d.classList.toggle("active", i === current);
      d.setAttribute("aria-current", i === current ? "true" : "false");
    });
  }
  function restart() {
    clearInterval(timer);
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      timer = setInterval(() => show(current + 1), 5000);
    }
  }

  $(".previous", carousel).addEventListener("click", () => { show(current - 1); restart(); });
  $(".next", carousel).addEventListener("click", () => { show(current + 1); restart(); });
  carousel.addEventListener("mouseenter", () => clearInterval(timer));
  carousel.addEventListener("mouseleave", restart);

  show(0);
  restart();
})();

// ---------- Productos (Fetch API) ----------
// Cada filtro de la tienda se arma con una o más categorías de la API.
const CATEGORIES = [
  { api: "womens-dresses", filter: "vestidos", label: "Vestidos", limit: 6 },
  { api: "tops", filter: "blusas", label: "Blusas", limit: 6 },
  { api: "womens-shoes", filter: "calzado", label: "Calzado", limit: 6 },
  { api: "womens-bags", filter: "accesorios", label: "Accesorios", limit: 4 },
  { api: "womens-jewellery", filter: "accesorios", label: "Accesorios", limit: 4 },
];

const grid = $("#productsGrid");
let products = [];
let activeFilter = "todos";

async function loadProducts() {
  grid.setAttribute("aria-busy", "true");
  showGridMessage("Cargando productos...");

  try {
    const results = await Promise.all(
      CATEGORIES.map(async (cat) => {
        const response = await fetch(
          `https://dummyjson.com/products/category/${cat.api}?limit=${cat.limit}`
        );
        if (!response.ok) throw new Error(`Error ${response.status}`);
        const data = await response.json();
        return data.products.map((p) => ({
          id: p.id,
          title: p.title,
          // Precio demostrativo en pesos: se redondea a miles y se muestra sin $ ni siglas.
          price: Math.round(p.price) * 1000,
          image: p.thumbnail,
          filter: cat.filter,
          label: cat.label,
        }));
      })
    );
    products = results.flat();
    renderProducts();
  } catch (error) {
    console.error("No se pudieron cargar los productos:", error);
    showGridMessage("No pudimos cargar los productos. ", true);
  } finally {
    grid.setAttribute("aria-busy", "false");
  }
}

function showGridMessage(text, withRetry = false) {
  grid.replaceChildren();
  const p = document.createElement("p");
  p.className = "products-msg";
  p.textContent = text;
  if (withRetry) {
    const retry = document.createElement("button");
    retry.type = "button";
    retry.className = "btn btn-outline";
    retry.textContent = "Reintentar";
    retry.addEventListener("click", loadProducts);
    p.appendChild(retry);
  }
  grid.appendChild(p);
}

function renderProducts() {
  const list = activeFilter === "todos" ? products : products.filter((p) => p.filter === activeFilter);
  grid.replaceChildren();

  if (list.length === 0) {
    showGridMessage("No hay productos en esta categoría.");
    return;
  }

  list.forEach((product) => {
    const card = document.createElement("article");
    card.className = "product-card";

    const imgBox = document.createElement("div");
    imgBox.className = "product-img";
    const img = document.createElement("img");
    img.src = product.image;
    img.alt = product.title;
    img.width = 300;
    img.height = 300;
    img.loading = "lazy";
    imgBox.appendChild(img);

    const info = document.createElement("div");
    info.className = "product-info";

    const category = document.createElement("p");
    category.className = "product-category";
    category.textContent = product.label;

    const title = document.createElement("h3");
    title.textContent = product.title;

    const price = document.createElement("p");
    price.className = "product-price";
    price.textContent = formatPrice(product.price);

    const button = document.createElement("button");
    button.type = "button";
    button.className = "btn btn-primary";
    button.textContent = "Agregar al carrito";
    button.setAttribute("aria-label", `Agregar ${product.title} al carrito`);
    button.addEventListener("click", () => addToCart(product));

    info.append(category, title, price, button);
    card.append(imgBox, info);
    grid.appendChild(card);
  });
}

// Filtros
$$(".filter-btn").forEach((btn) =>
  btn.addEventListener("click", () => {
    activeFilter = btn.dataset.filter;
    $$(".filter-btn").forEach((b) => {
      const isActive = b === btn;
      b.classList.toggle("active", isActive);
      b.setAttribute("aria-pressed", String(isActive));
    });
    renderProducts();
  })
);

// ---------- Carrito (localStorage) ----------
const STORAGE_KEY = "modasTinaCarrito";
let cart = loadCart();

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  } catch (error) {
    console.error("No se pudo guardar el carrito:", error);
  }
}

function addToCart(product) {
  const existing = cart.find((item) => item.id === product.id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id: product.id, title: product.title, price: product.price, image: product.image, qty: 1 });
  }
  updateCart();
  showToast(`"${product.title}" se agregó al carrito`);
}

function changeQty(id, delta) {
  const item = cart.find((i) => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter((i) => i.id !== id);
  updateCart();
}

function removeFromCart(id) {
  cart = cart.filter((i) => i.id !== id);
  updateCart();
}

function clearCart() {
  cart = [];
  updateCart();
}

function updateCart() {
  saveCart();
  renderCart();
}

const cartPanel = $("#cartPanel");
const cartItems = $("#cartItems");
const btnCart = $("#btnCart");
const overlay = $("#overlay");

function renderCart() {
  const totalQty = cart.reduce((sum, i) => sum + i.qty, 0);
  const totalPrice = cart.reduce((sum, i) => sum + i.qty * i.price, 0);

  $("#cartCount").textContent = totalQty;
  btnCart.setAttribute("aria-label", `Abrir carrito, ${totalQty} ${totalQty === 1 ? "producto" : "productos"}`);
  $("#cartTotal").textContent = formatPrice(totalPrice);

  cartItems.replaceChildren();

  if (cart.length === 0) {
    const empty = document.createElement("p");
    empty.className = "cart-empty";
    empty.textContent = "Tu carrito está vacío. Agregá productos para empezar.";
    cartItems.appendChild(empty);
    return;
  }

  cart.forEach((item) => {
    const row = document.createElement("article");
    row.className = "cart-item";

    const img = document.createElement("img");
    img.src = item.image;
    img.alt = item.title;

    const details = document.createElement("div");
    const name = document.createElement("h3");
    name.textContent = item.title;
    const unit = document.createElement("p");
    unit.className = "unit";
    unit.textContent = `${formatPrice(item.price)} c/u`;

    const qty = document.createElement("div");
    qty.className = "qty";
    const minus = document.createElement("button");
    minus.type = "button";
    minus.textContent = "−";
    minus.setAttribute("aria-label", `Quitar una unidad de ${item.title}`);
    minus.addEventListener("click", () => changeQty(item.id, -1));
    const count = document.createElement("span");
    count.textContent = item.qty;
    const plus = document.createElement("button");
    plus.type = "button";
    plus.textContent = "+";
    plus.setAttribute("aria-label", `Agregar una unidad de ${item.title}`);
    plus.addEventListener("click", () => changeQty(item.id, 1));
    qty.append(minus, count, plus);
    details.append(name, unit, qty);

    const side = document.createElement("div");
    side.className = "cart-item-side";
    const subtotal = document.createElement("strong");
    subtotal.textContent = formatPrice(item.price * item.qty);
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "remove";
    remove.textContent = "Eliminar";
    remove.setAttribute("aria-label", `Eliminar ${item.title} del carrito`);
    remove.addEventListener("click", () => removeFromCart(item.id));
    side.append(subtotal, remove);

    row.append(img, details, side);
    cartItems.appendChild(row);
  });
}

function openCart() {
  cartPanel.classList.add("open");
  cartPanel.setAttribute("aria-hidden", "false");
  overlay.hidden = false;
  btnCart.setAttribute("aria-expanded", "true");
  $("#cartClose").focus();
}

function closeCart() {
  cartPanel.classList.remove("open");
  cartPanel.setAttribute("aria-hidden", "true");
  overlay.hidden = true;
  btnCart.setAttribute("aria-expanded", "false");
  btnCart.focus();
}

btnCart.addEventListener("click", openCart);
$("#cartClose").addEventListener("click", closeCart);
overlay.addEventListener("click", closeCart);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && cartPanel.classList.contains("open")) closeCart();
});

$("#btnClear").addEventListener("click", () => {
  clearCart();
  $("#cartMessage").textContent = "";
});

$("#btnCheckout").addEventListener("click", () => {
  const message = $("#cartMessage");
  if (cart.length === 0) {
    message.textContent = "Agregá al menos un producto para finalizar la compra.";
    return;
  }
  const total = formatPrice(cart.reduce((sum, i) => sum + i.qty * i.price, 0));
  clearCart();
  message.textContent = `¡Gracias por tu compra! Total: ${total} (simulación, no se realizó ningún cobro).`;
});

// ---------- Formulario de contacto ----------
const form = $("#contactForm");
const status = $("#formStatus");
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function setError(input, message) {
  const error = $(`#error-${input.id}`);
  error.textContent = message;
  input.classList.toggle("invalid", Boolean(message));
  input.setAttribute("aria-invalid", message ? "true" : "false");
  return !message;
}

function validateField(input) {
  const value = input.value.trim();
  if (input.id === "nombre") {
    if (value.length < 2) return setError(input, "Escribí tu nombre (mínimo 2 letras).");
  }
  if (input.id === "correo") {
    if (!value) return setError(input, "Escribí tu correo electrónico.");
    if (!emailRegex.test(value)) return setError(input, "El correo no tiene un formato válido.");
  }
  if (input.id === "mensaje") {
    if (value.length < 10) return setError(input, "El mensaje debe tener al menos 10 caracteres.");
  }
  return setError(input, "");
}

const fields = [$("#nombre"), $("#correo"), $("#mensaje")];
fields.forEach((field) => {
  field.addEventListener("blur", () => validateField(field));
  field.addEventListener("input", () => {
    if (field.classList.contains("invalid")) validateField(field);
  });
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  status.className = "form-status";
  status.textContent = "";

  const results = fields.map(validateField);
  if (results.includes(false)) {
    status.classList.add("fail");
    status.textContent = "Revisá los campos marcados antes de enviar.";
    fields.find((f) => f.classList.contains("invalid")).focus();
    return;
  }

  const submitBtn = $("button[type='submit']", form);
  submitBtn.disabled = true;
  status.textContent = "Enviando...";

  try {
    const response = await fetch(form.action, {
      method: "POST",
      body: new FormData(form),
      headers: { Accept: "application/json" },
    });
    if (!response.ok) throw new Error(`Error ${response.status}`);
    form.reset();
    status.classList.add("ok");
    status.textContent = "¡Mensaje enviado! Te vamos a responder pronto.";
  } catch (error) {
    console.error("Error al enviar el formulario:", error);
    status.classList.add("fail");
    status.textContent = "No pudimos enviar el mensaje. Probá de nuevo en unos minutos.";
  } finally {
    submitBtn.disabled = false;
  }
});

// ---------- Inicio ----------
renderCart();
loadProducts();
