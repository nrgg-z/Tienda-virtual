const Categoria = require('./Categoria');
const Producto = require('./Producto');
const Usuario = require('./Usuario');
const Carrito = require('./Carrito');
const Pedido = require('./Pedido');
const DetallePedido = require('./DetallePedido');

// ─── Categoria ↔ Producto ─────────────────────────────────────────────────────
Categoria.hasMany(Producto, {
  foreignKey: 'categoria_id',
  as: 'productos',
});
Producto.belongsTo(Categoria, {
  foreignKey: 'categoria_id',
  as: 'categoria',
});

// ─── Usuario ↔ Carrito ────────────────────────────────────────────────────────
Usuario.hasMany(Carrito, {
  foreignKey: 'usuario_id',
  as: 'itemsCarrito',
});
Carrito.belongsTo(Usuario, {
  foreignKey: 'usuario_id',
  as: 'usuario',
});

// ─── Producto ↔ Carrito ───────────────────────────────────────────────────────
Producto.hasMany(Carrito, {
  foreignKey: 'producto_id',
  as: 'enCarritos',
});
Carrito.belongsTo(Producto, {
  foreignKey: 'producto_id',
  as: 'producto',
});

// ─── Usuario ↔ Pedido ─────────────────────────────────────────────────────────
Usuario.hasMany(Pedido, {
  foreignKey: 'usuario_id',
  as: 'pedidos',
});
Pedido.belongsTo(Usuario, {
  foreignKey: 'usuario_id',
  as: 'usuario',
});

// ─── Pedido ↔ DetallePedido ───────────────────────────────────────────────────
Pedido.hasMany(DetallePedido, {
  foreignKey: 'pedido_id',
  as: 'detalles',
});
DetallePedido.belongsTo(Pedido, {
  foreignKey: 'pedido_id',
  as: 'pedido',
});

// ─── Producto ↔ DetallePedido ─────────────────────────────────────────────────
Producto.hasMany(DetallePedido, {
  foreignKey: 'producto_id',
  as: 'detalles',
});
DetallePedido.belongsTo(Producto, {
  foreignKey: 'producto_id',
  as: 'producto',
});

module.exports = { Categoria, Producto, Usuario, Carrito, Pedido, DetallePedido };