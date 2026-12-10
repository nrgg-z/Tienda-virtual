const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// El Pedido representa una compra completada (o en proceso).
// stripe_session_id nos permite verificar con Stripe que el pago ocurrió
// y también previene crear pedidos duplicados si el usuario recarga success.html.
const Pedido = sequelize.define('Pedido', {
  estado: {
    type: DataTypes.STRING,
    defaultValue: 'pendiente',
    // Valores válidos: pendiente | pagado | enviado | entregado | cancelado
  },
  total: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  stripe_session_id: {
    type: DataTypes.STRING,
    allowNull: true,
    unique: true, // Evita pedidos duplicados si el usuario recarga success.html
  },
});

module.exports = Pedido;
