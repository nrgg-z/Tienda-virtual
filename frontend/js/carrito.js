// carrito.js — Lógica completa de la página del carrito.
// Depende de api.js (cargado antes en carrito.html).

// ─── Guard de sesión ──────────────────────────────────────────────────────────
// Si el usuario no está logueado, lo mandamos al login.
// Usamos la URL actual como "redirect" para que al volver del login, vaya al carrito.

if (!localStorage.getItem('token')) {
  window.location.href = 'login.html';
}

// ─── Toast ────────────────────────────────────────────────────────────────────

function mostrarToast(mensaje, tipo = 'success') {
  const contenedor = document.getElementById('toast-container');
  if (!contenedor) return;
  const iconos = { success: '✅', error: '❌', info: 'ℹ️' };
  const toast = document.createElement('div');
  toast.className = `toast toast-${tipo}`;
  toast.innerHTML = `<span>${iconos[tipo] ?? ''}</span>${mensaje}`;
  contenedor.appendChild(toast);
  setTimeout(() => {
    toast.classList.add('saliendo');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// ─── Estado ───────────────────────────────────────────────────────────────────

let items = []; // Array de items del carrito (se mantiene en memoria para re-render sin fetch)

// ─── Cargar carrito ───────────────────────────────────────────────────────────

async function cargarCarrito() {
  const contenedor = document.getElementById('carrito-contenido');
  try {
    items = await obtenerCarrito();
    renderizarCarrito();
  } catch (error) {
    contenedor.innerHTML = `<p class="mensaje-vacio">Error al cargar el carrito: ${error.message}</p>`;
  }
}

// ─── Calcular total ───────────────────────────────────────────────────────────

function calcularTotal() {
  return items.reduce((suma, item) => {
    return suma + parseFloat(item.producto.precio) * item.cantidad;
  }, 0);
}

// ─── Renderizar carrito ───────────────────────────────────────────────────────
// Genera el HTML completo de la página a partir del array `items`.
// Se llama en carga inicial y cada vez que cambia el estado local.

function renderizarCarrito() {
  const contenedor = document.getElementById('carrito-contenido');

  if (items.length === 0) {
    contenedor.innerHTML = `
      <div class="carrito-vacio">
        <span class="icono">🛒</span>
        <p>Tu carrito está vacío</p>
        <a href="index.html" class="btn-primary">Explorar catálogo</a>
      </div>
    `;
    return;
  }

  const total = calcularTotal();
  const cantidadTotal = items.reduce((n, item) => n + item.cantidad, 0);

  contenedor.innerHTML = `
    <div class="carrito-wrapper">

      <!-- ── Tabla de productos ──────────────────────────── -->
      <div class="carrito-tabla-container">
        <table class="carrito-tabla">
          <thead>
            <tr>
              <th>Producto</th>
              <th>Precio</th>
              <th>Cantidad</th>
              <th>Subtotal</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            ${items.map(item => {
              const subtotal = (parseFloat(item.producto.precio) * item.cantidad).toFixed(2);
              const imagen = item.producto.imagen_url
                || 'https://placehold.co/120x120/131324/4361ee?text=Img';
              return `
              <tr id="fila-${item.id}">
                <td>
                  <div class="carrito-producto-info">
                    <img class="carrito-producto-img" src="${imagen}" alt="${item.producto.nombre}" loading="lazy" />
                    <span class="carrito-producto-nombre">${item.producto.nombre}</span>
                  </div>
                </td>
                <td>$${parseFloat(item.producto.precio).toFixed(2)}</td>
                <td>
                  <div class="cantidad-control">
                    <button class="cantidad-btn" onclick="cambiarCantidad(${item.id}, ${item.cantidad - 1})" aria-label="Disminuir cantidad">−</button>
                    <span class="cantidad-num">${item.cantidad}</span>
                    <button class="cantidad-btn" onclick="cambiarCantidad(${item.id}, ${item.cantidad + 1})" aria-label="Aumentar cantidad">+</button>
                  </div>
                </td>
                <td><strong>$${subtotal}</strong></td>
                <td>
                  <button class="btn-danger" onclick="eliminarItem(${item.id})">Eliminar</button>
                </td>
              </tr>
            `}).join('')}
          </tbody>
        </table>
      </div>

      <!-- ── Resumen y pago ──────────────────────────────── -->
      <div class="carrito-resumen">
        <h3>Resumen del pedido</h3>
        <div class="resumen-linea">
          <span>${cantidadTotal} artículo${cantidadTotal !== 1 ? 's' : ''}</span>
          <span>$${total.toFixed(2)}</span>
        </div>
        <div class="resumen-linea">
          <span>Envío</span>
          <span style="color: var(--success);">Gratis</span>
        </div>
        <div class="resumen-total">
          <span>Total</span>
          <span>$${total.toFixed(2)}</span>
        </div>
        <button
          class="btn-primary btn-full"
          style="margin-top: 1.5rem;"
          id="btn-pagar"
          onclick="irAPagar()"
        >
          Ir a pagar →
        </button>
        <a href="index.html" class="btn-secondary btn-full" style="margin-top: 0.75rem; display: block; text-align: center;">
          Seguir comprando
        </a>
      </div>

    </div>
  `;
}

// ─── Cambiar cantidad ─────────────────────────────────────────────────────────
// Si la nueva cantidad es 0 o negativa, eliminamos el item directamente.

async function cambiarCantidad(id, nuevaCantidad) {
  if (nuevaCantidad < 1) {
    await eliminarItem(id);
    return;
  }

  try {
    await actualizarCantidadCarrito(id, nuevaCantidad);
    // Actualizar estado local y re-renderizar (sin fetch adicional)
    const item = items.find(i => i.id === id);
    if (item) item.cantidad = nuevaCantidad;
    renderizarCarrito();
  } catch (error) {
    mostrarToast(error.message || 'Error al actualizar la cantidad', 'error');
  }
}

// ─── Eliminar item ────────────────────────────────────────────────────────────

async function eliminarItem(id) {
  try {
    await eliminarDelCarrito(id);
    // Filtrar el item del estado local y re-renderizar
    items = items.filter(i => i.id !== id);
    renderizarCarrito();
    mostrarToast('Producto eliminado del carrito');
  } catch (error) {
    mostrarToast(error.message || 'Error al eliminar el producto', 'error');
  }
}

// ─── Ir a pagar ───────────────────────────────────────────────────────────────
// En Fase 7 esto llama a Stripe. Por ahora muestra un toast informativo.

async function irAPagar() {
  if (items.length === 0) return;

  const btn = document.getElementById('btn-pagar');
  if (btn) {
    btn.disabled = true;
    btn.textContent = 'Redirigiendo...';
  }

  try {
    // Fase 7: llamar a crearSesionStripe() y redirigir
    const { url } = await crearSesionStripe();
    window.location.href = url;
  } catch (error) {
    mostrarToast('El módulo de pagos estará disponible próximamente', 'info');
    if (btn) {
      btn.disabled = false;
      btn.textContent = 'Ir a pagar →';
    }
  }
}

// ─── Iniciar ──────────────────────────────────────────────────────────────────
cargarCarrito();
