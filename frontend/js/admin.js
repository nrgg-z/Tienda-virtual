// admin.js — Panel de administración completo.
// Depende de api.js (cargado antes en admin.html).

// ─── Guard: solo admins ───────────────────────────────────────────────────────
(function () {
  const token = localStorage.getItem('token');
  const usuario = JSON.parse(localStorage.getItem('usuario') || 'null');

  if (!token || !usuario) {
    window.location.href = 'login.html';
    return;
  }

  if (usuario.rol !== 'admin') {
    document.body.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:center;height:100vh;flex-direction:column;gap:1rem;color:#e4e4f0;font-family:Inter,sans-serif;background:#0d0d1a;">
        <span style="font-size:3rem;">🚫</span>
        <h2>Acceso denegado</h2>
        <p style="color:#8888aa;">No tienes permisos de administrador.</p>
        <a href="index.html" style="color:#4361ee;text-decoration:none;margin-top:1rem;">← Volver al catálogo</a>
      </div>
    `;
    return;
  }
})();

// ─── Estado global ────────────────────────────────────────────────────────────

let categoriasCache = []; // Cache para el select del formulario de productos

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

function mostrarError(id, msg) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = msg;
  el.classList.add('visible');
}
function ocultarError(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.remove('visible');
}

// ─── Navegación de secciones ──────────────────────────────────────────────────
// Oculta todas las secciones y muestra la seleccionada.

function cambiarSeccion(nombre) {
  document.querySelectorAll('.admin-seccion').forEach(s => s.classList.remove('visible'));
  document.querySelectorAll('.admin-nav-btn').forEach(b => b.classList.remove('activo'));

  document.getElementById(`seccion-${nombre}`).classList.add('visible');
  document.getElementById(`nav-${nombre}`).classList.add('activo');

  // Cargar datos de la sección al mostrarla
  if (nombre === 'productos') cargarProductos();
  if (nombre === 'categorias') cargarCategorias();
  if (nombre === 'pedidos') cargarTodosPedidos();
}

// ═════════════════════════════════════════════════════════════════════════════
// PRODUCTOS
// ═════════════════════════════════════════════════════════════════════════════

async function cargarProductos() {
  const contenedor = document.getElementById('tabla-productos-container');
  contenedor.innerHTML = '<div class="loading"><div class="spinner"></div><p>Cargando...</p></div>';

  try {
    // Traer productos Y categorías (para el select del formulario)
    const [productos, categorias] = await Promise.all([
      obtenerProductos(),
      obtenerCategorias(),
    ]);
    categoriasCache = categorias;
    renderizarTablaProductos(productos);
  } catch (error) {
    contenedor.innerHTML = `<p class="mensaje-vacio">Error: ${error.message}</p>`;
  }
}

function renderizarTablaProductos(productos) {
  const contenedor = document.getElementById('tabla-productos-container');

  if (productos.length === 0) {
    contenedor.innerHTML = '<p class="mensaje-vacio">No hay productos. ¡Crea el primero!</p>';
    return;
  }

  contenedor.innerHTML = `
    <table class="tabla-admin">
      <thead>
        <tr>
          <th>ID</th>
          <th>Nombre</th>
          <th>Categoría</th>
          <th>Precio</th>
          <th>Stock</th>
          <th>Estado</th>
          <th>Acciones</th>
        </tr>
      </thead>
      <tbody>
        ${productos.map(p => `
          <tr>
            <td style="color:var(--text-muted); font-size:0.8rem;">#${p.id}</td>
            <td>
              <div style="display:flex; align-items:center; gap:0.75rem;">
                ${p.imagen_url ? `<img src="${p.imagen_url}" style="width:36px;height:36px;object-fit:cover;border-radius:6px;" onerror="this.style.display='none'" />` : ''}
                <span>${p.nombre}</span>
              </div>
            </td>
            <td style="color:var(--text-muted);">${p.categoria ? p.categoria.nombre : '—'}</td>
            <td>$${parseFloat(p.precio).toFixed(2)}</td>
            <td>
              <span style="color:${p.stock === 0 ? 'var(--error)' : 'var(--text)'};">${p.stock}</span>
            </td>
            <td>
              <span class="badge ${p.activo ? 'badge-pagado' : 'badge-cancelado'}">
                ${p.activo ? 'Activo' : 'Inactivo'}
              </span>
            </td>
            <td>
              <div style="display:flex; gap:0.5rem;">
                <button class="btn-secondary" style="padding:0.35rem 0.75rem; font-size:0.8rem;"
                  onclick="abrirModalProducto(${JSON.stringify(p).replace(/"/g, '&quot;')})">
                  ✏️ Editar
                </button>
                <button class="btn-danger"
                  onclick="confirmarEliminarProducto(${p.id}, '${p.nombre.replace(/'/g, "\\'")}')">
                  🗑️
                </button>
              </div>
            </td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
}

// ── Modal de producto ─────────────────────────────────────────────────────────

function abrirModalProducto(producto = null) {
  // Rellenar el select de categorías
  const select = document.getElementById('producto-categoria');
  select.innerHTML = '<option value="">Selecciona una categoría...</option>' +
    categoriasCache.map(c => `<option value="${c.id}">${c.nombre}</option>`).join('');

  if (producto) {
    // Modo edición: rellenar con datos del producto
    document.getElementById('modal-producto-titulo').textContent = 'Editar producto';
    document.getElementById('producto-id').value = producto.id;
    document.getElementById('producto-nombre').value = producto.nombre;
    document.getElementById('producto-descripcion').value = producto.descripcion || '';
    document.getElementById('producto-precio').value = producto.precio;
    document.getElementById('producto-stock').value = producto.stock;
    document.getElementById('producto-categoria').value = producto.categoria_id || '';
    document.getElementById('producto-imagen').value = producto.imagen_url || '';
  } else {
    // Modo creación: limpiar formulario
    document.getElementById('modal-producto-titulo').textContent = 'Nuevo producto';
    document.getElementById('form-producto').reset();
    document.getElementById('producto-id').value = '';
  }

  ocultarError('error-producto');
  document.getElementById('modal-producto').classList.add('visible');
}

function cerrarModalProducto() {
  document.getElementById('modal-producto').classList.remove('visible');
}

document.getElementById('form-producto').addEventListener('submit', async function (e) {
  e.preventDefault();
  ocultarError('error-producto');

  const id = document.getElementById('producto-id').value;
  const datos = {
    nombre: document.getElementById('producto-nombre').value.trim(),
    descripcion: document.getElementById('producto-descripcion').value.trim(),
    precio: parseFloat(document.getElementById('producto-precio').value),
    stock: parseInt(document.getElementById('producto-stock').value),
    categoria_id: parseInt(document.getElementById('producto-categoria').value),
    imagen_url: document.getElementById('producto-imagen').value.trim() || null,
  };

  if (!datos.nombre || !datos.precio || !datos.categoria_id) {
    mostrarError('error-producto', 'Nombre, precio y categoría son obligatorios');
    return;
  }

  const btn = document.getElementById('btn-guardar-producto');
  btn.disabled = true;
  btn.textContent = 'Guardando...';

  try {
    if (id) {
      await actualizarProducto(id, datos);
      mostrarToast('Producto actualizado');
    } else {
      await crearProducto(datos);
      mostrarToast('Producto creado');
    }
    cerrarModalProducto();
    cargarProductos();
  } catch (error) {
    mostrarError('error-producto', error.message);
  } finally {
    btn.disabled = false;
    btn.textContent = 'Guardar';
  }
});

async function confirmarEliminarProducto(id, nombre) {
  if (!confirm(`¿Desactivar el producto "${nombre}"? (no se borra, solo se desactiva)`)) return;
  try {
    await eliminarProducto(id);
    mostrarToast(`"${nombre}" desactivado`);
    cargarProductos();
  } catch (error) {
    mostrarToast(error.message, 'error');
  }
}

// ═════════════════════════════════════════════════════════════════════════════
// CATEGORÍAS
// ═════════════════════════════════════════════════════════════════════════════

async function cargarCategorias() {
  const contenedor = document.getElementById('tabla-categorias-container');
  contenedor.innerHTML = '<div class="loading"><div class="spinner"></div><p>Cargando...</p></div>';

  try {
    const categorias = await obtenerCategorias();
    categoriasCache = categorias; // También actualizamos el cache
    renderizarTablaCategorias(categorias);
  } catch (error) {
    contenedor.innerHTML = `<p class="mensaje-vacio">Error: ${error.message}</p>`;
  }
}

function renderizarTablaCategorias(categorias) {
  const contenedor = document.getElementById('tabla-categorias-container');

  if (categorias.length === 0) {
    contenedor.innerHTML = '<p class="mensaje-vacio">No hay categorías. ¡Crea la primera!</p>';
    return;
  }

  contenedor.innerHTML = `
    <table class="tabla-admin">
      <thead>
        <tr>
          <th>ID</th>
          <th>Nombre</th>
          <th>Descripción</th>
          <th>Acciones</th>
        </tr>
      </thead>
      <tbody>
        ${categorias.map(c => `
          <tr>
            <td style="color:var(--text-muted); font-size:0.8rem;">#${c.id}</td>
            <td><strong>${c.nombre}</strong></td>
            <td style="color:var(--text-muted); font-size:0.875rem;">${c.descripcion || '—'}</td>
            <td>
              <div style="display:flex; gap:0.5rem;">
                <button class="btn-secondary" style="padding:0.35rem 0.75rem; font-size:0.8rem;"
                  onclick="abrirModalCategoria(${JSON.stringify(c).replace(/"/g, '&quot;')})">
                  ✏️ Editar
                </button>
                <button class="btn-danger"
                  onclick="confirmarEliminarCategoria(${c.id}, '${c.nombre.replace(/'/g, "\\'")}')">
                  🗑️
                </button>
              </div>
            </td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
}

// ── Modal de categoría ────────────────────────────────────────────────────────

function abrirModalCategoria(categoria = null) {
  if (categoria) {
    document.getElementById('modal-categoria-titulo').textContent = 'Editar categoría';
    document.getElementById('categoria-id').value = categoria.id;
    document.getElementById('categoria-nombre').value = categoria.nombre;
    document.getElementById('categoria-descripcion').value = categoria.descripcion || '';
  } else {
    document.getElementById('modal-categoria-titulo').textContent = 'Nueva categoría';
    document.getElementById('form-categoria').reset();
    document.getElementById('categoria-id').value = '';
  }

  ocultarError('error-categoria');
  document.getElementById('modal-categoria').classList.add('visible');
}

function cerrarModalCategoria() {
  document.getElementById('modal-categoria').classList.remove('visible');
}

document.getElementById('form-categoria').addEventListener('submit', async function (e) {
  e.preventDefault();
  ocultarError('error-categoria');

  const id = document.getElementById('categoria-id').value;
  const datos = {
    nombre: document.getElementById('categoria-nombre').value.trim(),
    descripcion: document.getElementById('categoria-descripcion').value.trim(),
  };

  if (!datos.nombre) {
    mostrarError('error-categoria', 'El nombre es obligatorio');
    return;
  }

  const btn = document.getElementById('btn-guardar-categoria');
  btn.disabled = true;
  btn.textContent = 'Guardando...';

  try {
    if (id) {
      await actualizarCategoria(id, datos);
      mostrarToast('Categoría actualizada');
    } else {
      await crearCategoria(datos);
      mostrarToast('Categoría creada');
    }
    cerrarModalCategoria();
    cargarCategorias();
  } catch (error) {
    mostrarError('error-categoria', error.message);
  } finally {
    btn.disabled = false;
    btn.textContent = 'Guardar';
  }
});

async function confirmarEliminarCategoria(id, nombre) {
  if (!confirm(`¿Eliminar la categoría "${nombre}"?`)) return;
  try {
    await eliminarCategoria(id);
    mostrarToast(`Categoría "${nombre}" eliminada`);
    cargarCategorias();
  } catch (error) {
    mostrarToast(error.message, 'error');
  }
}

// ═════════════════════════════════════════════════════════════════════════════
// PEDIDOS (todos)
// ═════════════════════════════════════════════════════════════════════════════

const ETIQUETAS_ESTADO = {
  pendiente:  { clase: 'badge-pendiente',  texto: '⏳ Pendiente' },
  pagado:     { clase: 'badge-pagado',     texto: '✅ Pagado' },
  enviado:    { clase: 'badge-enviado',    texto: '🚚 Enviado' },
  entregado:  { clase: 'badge-entregado',  texto: '📦 Entregado' },
  cancelado:  { clase: 'badge-cancelado',  texto: '❌ Cancelado' },
};

function formatearFecha(iso) {
  return new Date(iso).toLocaleDateString('es-MX', {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

async function cargarTodosPedidos() {
  const contenedor = document.getElementById('tabla-pedidos-container');
  contenedor.innerHTML = '<div class="loading"><div class="spinner"></div><p>Cargando...</p></div>';

  try {
    const pedidos = await obtenerTodosPedidos();
    renderizarTablaPedidos(pedidos);
  } catch (error) {
    contenedor.innerHTML = `<p class="mensaje-vacio">Error: ${error.message}</p>`;
  }
}

function renderizarTablaPedidos(pedidos) {
  const contenedor = document.getElementById('tabla-pedidos-container');

  if (pedidos.length === 0) {
    contenedor.innerHTML = '<p class="mensaje-vacio">Aún no hay pedidos registrados.</p>';
    return;
  }

  contenedor.innerHTML = `
    <table class="tabla-admin">
      <thead>
        <tr>
          <th>ID</th>
          <th>Cliente</th>
          <th>Fecha</th>
          <th>Productos</th>
          <th>Total</th>
          <th>Estado</th>
        </tr>
      </thead>
      <tbody>
        ${pedidos.map(p => {
          const info = ETIQUETAS_ESTADO[p.estado] || ETIQUETAS_ESTADO.pendiente;
          const productos = p.detalles.map(d =>
            `${d.producto ? d.producto.nombre : 'Producto eliminado'} ×${d.cantidad}`
          ).join(', ');

          return `
            <tr>
              <td style="color:var(--text-muted); font-size:0.8rem;">#${p.id}</td>
              <td>
                <div>
                  <p style="font-weight:500;">${p.usuario ? p.usuario.nombre : '—'}</p>
                  <p style="font-size:0.8rem; color:var(--text-muted);">${p.usuario ? p.usuario.email : ''}</p>
                </div>
              </td>
              <td style="font-size:0.85rem; color:var(--text-muted);">${formatearFecha(p.createdAt)}</td>
              <td style="font-size:0.8rem; color:var(--text-muted); max-width:200px;">${productos}</td>
              <td><strong>$${parseFloat(p.total).toFixed(2)}</strong></td>
              <td>
                <select
                  class="form-input"
                  style="padding:0.35rem 0.6rem; font-size:0.8rem; width:auto;"
                  onchange="cambiarEstadoPedido(${p.id}, this.value)"
                >
                  ${Object.entries(ETIQUETAS_ESTADO).map(([val, info]) =>
                    `<option value="${val}" ${p.estado === val ? 'selected' : ''}>${info.texto}</option>`
                  ).join('')}
                </select>
              </td>
            </tr>
          `;
        }).join('')}
      </tbody>
    </table>
  `;
}

async function cambiarEstadoPedido(id, estado) {
  try {
    await fetch(`${API_URL}/admin/pedidos/${id}/estado`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
      },
      body: JSON.stringify({ estado }),
    });
    mostrarToast(`Estado actualizado a: ${estado}`);
  } catch (error) {
    mostrarToast('Error al actualizar el estado', 'error');
    cargarTodosPedidos(); // Recargar para revertir el select
  }
}

// ─── Cerrar modal al hacer clic fuera ────────────────────────────────────────
document.getElementById('modal-producto').addEventListener('click', function (e) {
  if (e.target === this) cerrarModalProducto();
});
document.getElementById('modal-categoria').addEventListener('click', function (e) {
  if (e.target === this) cerrarModalCategoria();
});

// ─── Cargar sección inicial ───────────────────────────────────────────────────
cargarProductos();
