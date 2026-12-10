// pedidos.js — Historial de pedidos del usuario logueado.
// Depende de api.js (cargado antes en pedidos.html).

// Guard de sesión
if (!localStorage.getItem('token')) {
  window.location.href = 'login.html';
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const ETIQUETAS_ESTADO = {
  pendiente:  { clase: 'badge-pendiente',  texto: '⏳ Pendiente' },
  pagado:     { clase: 'badge-pagado',     texto: '✅ Pagado' },
  enviado:    { clase: 'badge-enviado',    texto: '🚚 Enviado' },
  entregado:  { clase: 'badge-entregado',  texto: '📦 Entregado' },
  cancelado:  { clase: 'badge-cancelado',  texto: '❌ Cancelado' },
};

function badgeEstado(estado) {
  const info = ETIQUETAS_ESTADO[estado] || { clase: 'badge-pendiente', texto: estado };
  return `<span class="badge ${info.clase}">${info.texto}</span>`;
}

function formatearFecha(iso) {
  return new Date(iso).toLocaleDateString('es-MX', {
    year: 'numeric', month: 'long', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

// ─── Renderizar pedidos ───────────────────────────────────────────────────────

function renderizarPedidos(pedidos) {
  const contenedor = document.getElementById('pedidos-contenido');

  if (pedidos.length === 0) {
    contenedor.innerHTML = `
      <div class="carrito-vacio">
        <span class="icono">📋</span>
        <p>Aún no tienes pedidos</p>
        <a href="index.html" class="btn-primary">Explorar catálogo</a>
      </div>
    `;
    return;
  }

  contenedor.innerHTML = pedidos.map(pedido => `
    <div class="pedido-card">
      <div class="pedido-header">
        <div>
          <p class="pedido-id">Pedido #${pedido.id}</p>
          <p class="pedido-fecha">${formatearFecha(pedido.createdAt)}</p>
        </div>
        ${badgeEstado(pedido.estado)}
      </div>

      <div class="pedido-items">
        ${pedido.detalles.map(detalle => `
          <div class="pedido-item-fila">
            <span>${detalle.producto ? detalle.producto.nombre : 'Producto eliminado'} × ${detalle.cantidad}</span>
            <span>$${(parseFloat(detalle.precio_unitario) * detalle.cantidad).toFixed(2)}</span>
          </div>
        `).join('')}
      </div>

      <div class="pedido-total">
        <span>Total pagado</span>
        <span>$${parseFloat(pedido.total).toFixed(2)}</span>
      </div>
    </div>
  `).join('');
}

// ─── Cargar pedidos ───────────────────────────────────────────────────────────

async function cargarPedidos() {
  const contenedor = document.getElementById('pedidos-contenido');
  try {
    const pedidos = await obtenerMisPedidos();
    renderizarPedidos(pedidos);
  } catch (error) {
    contenedor.innerHTML = `<p class="mensaje-vacio">Error al cargar los pedidos: ${error.message}</p>`;
  }
}

cargarPedidos();
