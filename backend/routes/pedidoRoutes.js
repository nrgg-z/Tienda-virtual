const express = require('express');
const router = express.Router();
const {
  crearSesionStripe,
  crearPedido,
  obtenerMisPedidos,
} = require('../controllers/pedidoController');
const verificarToken = require('../middleware/verificarToken');

// Todas las rutas de pedidos requieren sesión activa
router.use(verificarToken);

router.post('/checkout-session', crearSesionStripe); // Inicia el pago con Stripe
router.post('/', crearPedido);                        // Confirma el pedido post-pago
router.get('/mis-pedidos', obtenerMisPedidos);        // Historial del usuario

module.exports = router;
