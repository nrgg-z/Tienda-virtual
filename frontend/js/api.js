// api.js — Función centralizada para comunicarse con el backend
// Todas las páginas importan este archivo; si cambia la URL base, solo se cambia aquí.

const API_URL = 'http://localhost:3000/api';

// ─── Helpers internos ────────────────────────────────────────────────────────

function obtenerToken() {
  return localStorage.getItem('token');
}

// Devuelve los headers con Content-Type y Authorization (si hay token)
function headersAuth() {
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${obtenerToken()}`,
  };
}

// ─── Productos ───────────────────────────────────────────────────────────────

async function obtenerProductos() {
  const res = await fetch(`${API_URL}/productos`);
  if (!res.ok) throw new Error('No se pudieron cargar los productos');
  return res.json();
}

async function obtenerCategorias() {
  const res = await fetch(`${API_URL}/categorias`);
  if (!res.ok) throw new Error('No se pudieron cargar las categorías');
  return res.json();
}

async function obtenerProductoPorId(id) {
  const res = await fetch(`${API_URL}/productos/${id}`);
  if (!res.ok) throw new Error('Producto no encontrado');
  return res.json();
}

// ─── Auth ────────────────────────────────────────────────────────────────────

async function loginUsuario(email, password) {
  const res = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.mensaje || 'Error al iniciar sesión');
  return data;
}

async function registrarUsuario(nombre, email, password) {
  const res = await fetch(`${API_URL}/auth/registro`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nombre, email, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.mensaje || 'Error al registrarse');
  return data;
}

// ─── Carrito ─────────────────────────────────────────────────────────────────

async function obtenerCarrito() {
  const res = await fetch(`${API_URL}/carrito`, {
    headers: headersAuth(),
  });
  if (!res.ok) throw new Error('Error al obtener el carrito');
  return res.json();
}

async function agregarAlCarrito(producto_id, cantidad = 1) {
  const res = await fetch(`${API_URL}/carrito`, {
    method: 'POST',
    headers: headersAuth(),
    body: JSON.stringify({ producto_id, cantidad }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.mensaje || 'Error al agregar al carrito');
  return data;
}

async function actualizarCantidadCarrito(id, cantidad) {
  const res = await fetch(`${API_URL}/carrito/${id}`, {
    method: 'PUT',
    headers: headersAuth(),
    body: JSON.stringify({ cantidad }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.mensaje || 'Error al actualizar cantidad');
  return data;
}

async function eliminarDelCarrito(id) {
  const res = await fetch(`${API_URL}/carrito/${id}`, {
    method: 'DELETE',
    headers: headersAuth(),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.mensaje || 'Error al eliminar del carrito');
  return data;
}

// ─── Pedidos ─────────────────────────────────────────────────────────────────

async function crearSesionStripe() {
  const res = await fetch(`${API_URL}/pedidos/checkout-session`, {
    method: 'POST',
    headers: headersAuth(),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.mensaje || 'Error al iniciar el pago');
  return data;
}

async function crearPedido(stripe_session_id) {
  const res = await fetch(`${API_URL}/pedidos`, {
    method: 'POST',
    headers: headersAuth(),
    body: JSON.stringify({ stripe_session_id }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.mensaje || 'Error al crear el pedido');
  return data;
}

async function obtenerMisPedidos() {
  const res = await fetch(`${API_URL}/pedidos/mis-pedidos`, {
    headers: headersAuth(),
  });
  if (!res.ok) throw new Error('Error al cargar los pedidos');
  return res.json();
}

// ─── Admin ────────────────────────────────────────────────────────────────────

async function obtenerTodosPedidos() {
  const res = await fetch(`${API_URL}/admin/pedidos`, {
    headers: headersAuth(),
  });
  if (!res.ok) throw new Error('Error al cargar los pedidos de admin');
  return res.json();
}

async function crearProducto(datos) {
  const res = await fetch(`${API_URL}/productos`, {
    method: 'POST',
    headers: headersAuth(),
    body: JSON.stringify(datos),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.mensaje || 'Error al crear producto');
  return data;
}

async function actualizarProducto(id, datos) {
  const res = await fetch(`${API_URL}/productos/${id}`, {
    method: 'PUT',
    headers: headersAuth(),
    body: JSON.stringify(datos),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.mensaje || 'Error al actualizar producto');
  return data;
}

async function eliminarProducto(id) {
  const res = await fetch(`${API_URL}/productos/${id}`, {
    method: 'DELETE',
    headers: headersAuth(),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.mensaje || 'Error al eliminar producto');
  return data;
}

async function crearCategoria(datos) {
  const res = await fetch(`${API_URL}/categorias`, {
    method: 'POST',
    headers: headersAuth(),
    body: JSON.stringify(datos),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.mensaje || 'Error al crear categoría');
  return data;
}

async function actualizarCategoria(id, datos) {
  const res = await fetch(`${API_URL}/categorias/${id}`, {
    method: 'PUT',
    headers: headersAuth(),
    body: JSON.stringify(datos),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.mensaje || 'Error al actualizar categoría');
  return data;
}

async function eliminarCategoria(id) {
  const res = await fetch(`${API_URL}/categorias/${id}`, {
    method: 'DELETE',
    headers: headersAuth(),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.mensaje || 'Error al eliminar categoría');
  return data;
}