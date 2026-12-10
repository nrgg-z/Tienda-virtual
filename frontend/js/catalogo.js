// catalogo.js — Renderiza el catálogo y conecta el botón "Agregar al carrito".
// Depende de api.js (cargado antes en index.html).

// ─── Toast ───────────────────────────────────────────────────────────────────
// Función de notificación reutilizable (también está disponible en carrito.js y admin.js)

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

// ─── Agregar al carrito ───────────────────────────────────────────────────────

async function agregarProductoAlCarrito(productoId) {
  // Si no hay sesión, redirigir al login (guardando la intención de volver al catálogo)
  if (!localStorage.getItem('token')) {
    window.location.href = 'login.html';
    return;
  }

  // Deshabilitar el botón mientras se procesa para evitar doble clic
  const btn = document.getElementById(`btn-agregar-${productoId}`);
  if (btn) {
    btn.disabled = true;
    btn.textContent = 'Agregando...';
  }

  try {
    await agregarAlCarrito(productoId, 1);
    mostrarToast('Producto agregado al carrito 🛒');
  } catch (error) {
    mostrarToast(error.message || 'Error al agregar al carrito', 'error');
  } finally {
    // Restaurar el botón
    if (btn) {
      btn.disabled = false;
      btn.textContent = '🛒 Agregar al carrito';
    }
  }
}

// ─── Renderizado del catálogo ─────────────────────────────────────────────────

async function mostrarProductos() {
  const contenedor = document.getElementById('lista-productos');

  try {
    const productos = await obtenerProductos();

    if (productos.length === 0) {
      contenedor.innerHTML = '<p class="mensaje-vacio">Todavía no hay productos disponibles.</p>';
      return;
    }

    contenedor.innerHTML = productos.map(producto => `
      <div class="producto-card">
        <img
          src="${producto.imagen_url || 'https://placehold.co/400x300/131324/4361ee?text=Sin+imagen'}"
          alt="${producto.nombre}"
          loading="lazy"
        />
        <div class="producto-info">
          <p class="categoria">${producto.categoria ? producto.categoria.nombre : 'Sin categoría'}</p>
          <h3>${producto.nombre}</h3>
          <p class="precio">$${parseFloat(producto.precio).toFixed(2)}</p>
          <button
            id="btn-agregar-${producto.id}"
            onclick="agregarProductoAlCarrito(${producto.id})"
            ${producto.stock === 0 ? 'disabled' : ''}
          >
            ${producto.stock === 0 ? 'Sin stock' : '🛒 Agregar al carrito'}
          </button>
        </div>
      </div>
    `).join('');

  } catch (error) {
    contenedor.innerHTML = '<p class="mensaje-vacio">Error al cargar los productos. ¿Está corriendo el servidor?</p>';
    console.error(error);
  }
}

mostrarProductos();