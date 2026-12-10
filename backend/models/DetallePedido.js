const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// DetallePedido es el "renglón" de cada producto dentro de un pedido.
// precio_unitario se guarda en el momento de la compra para que el historial
// sea inmutable: si el admin cambia el precio mañana, los pedidos viejos no cambian.
const DetallePedido = sequelize.define('DetallePedido', {
  cantidad: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  precio_unitario: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    // Precio "congelado" al momento de la compra
  },
});

module.exports = DetallePedido;
