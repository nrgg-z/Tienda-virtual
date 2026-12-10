const express = require('express');
const router = express.Router();
const { obtenerTodosPedidos, actualizarEstadoPedido } = require('../controllers/adminController');
const verificarToken = require('../middleware/verificarToken');
const verificarAdmin = require('../middleware/verificarAdmin');

// Todas las rutas admin requieren token válido Y rol admin
router.use(verificarToken, verificarAdmin);

router.get('/pedidos', obtenerTodosPedidos);                // Lista todos los pedidos
router.put('/pedidos/:id/estado', actualizarEstadoPedido);  // Cambia el estado de un pedido

module.exports = router;
