// header.js — Script compartido que se carga en todas las páginas con <header>
// Lee el localStorage y actualiza el nav dinámicamente.
// Si hay sesión: muestra nombre + cerrar sesión (+ link admin si es admin).
// Si no hay sesión: muestra login + registro.

(function () {
  const token = localStorage.getItem('token');
  const usuario = JSON.parse(localStorage.getItem('usuario') || 'null');

  const nav = document.querySelector('.header nav');
  if (!nav) return;

  if (token && usuario) {
    // ── Sesión activa ──────────────────────────────────────────────
    nav.innerHTML = `
      <a href="index.html">Catálogo</a>
      <a href="carrito.html">🛒 Carrito</a>
      <a href="pedidos.html">Mis pedidos</a>
      ${usuario.rol === 'admin' ? '<a href="admin.html">⚙️ Admin</a>' : ''}
      <span class="nav-nombre">👤 ${usuario.nombre}</span>
      <button class="btn-logout" id="btn-cerrar-sesion">Cerrar sesión</button>
    `;

    document.getElementById('btn-cerrar-sesion').addEventListener('click', function () {
      localStorage.removeItem('token');
      localStorage.removeItem('usuario');
      window.location.href = 'index.html';
    });
  } else {
    // ── Sin sesión ─────────────────────────────────────────────────
    nav.innerHTML = `
      <a href="index.html">Catálogo</a>
      <a href="carrito.html">🛒 Carrito</a>
      <a href="login.html">Iniciar sesión</a>
      <a href="registro.html">Registrarse</a>
    `;
  }
})();
