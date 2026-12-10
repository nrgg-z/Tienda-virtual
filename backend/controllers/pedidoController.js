// pedidoController.js — Checkout con Stripe y gestión de pedidos del usuario.
// El flujo es:
//   1. crearSesionStripe → crea la sesión en Stripe y devuelve la URL de pago
//   2. (Stripe redirige a success.html con ?session_id=xxx)
//   3. crearPedido → verifica el pago, crea Pedido+Detalles, descuenta stock, vacía carrito
//   4. obtenerMisPedidos → historial del usuario logueado

const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const { Pedido, DetallePedido, Carrito, Producto, Usuario } = require('../models/index');

// ─── Crear sesión de Stripe Checkout ─────────────────────────────────────────
const crearSesionStripe = async (req, res) => {
  try {
    const usuario_id = req.usuario.id;

    // Traer el carrito con todos los productos
    const items = await Carrito.findAll({
      where: { usuario_id },
      include: { model: Producto, as: 'producto' },
    });

    if (items.length === 0) {
      return res.status(400).json({ mensaje: 'El carrito está vacío' });
    }

    // Convertir el carrito en los "line_items" que Stripe entiende.
    // unit_amount va en centavos, por eso multiplicamos por 100.
    const lineItems = items.map(item => ({
      price_data: {
        currency: 'usd',
        product_data: {
          name: item.producto.nombre,
          ...(item.producto.imagen_url && { images: [item.producto.imagen_url] }),
        },
        unit_amount: Math.round(parseFloat(item.producto.precio) * 100),
      },
      quantity: item.cantidad,
    }));

    // Crear la sesión en Stripe
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: lineItems,
      mode: 'payment',
      success_url: `${process.env.FRONTEND_URL}/success.html?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.FRONTEND_URL}/cancel.html`,
    });

    res.status(200).json({ url: session.url, session_id: session.id });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al crear la sesión de pago', error: error.message });
  }
};

// ─── Crear pedido (después del pago exitoso en Stripe) ───────────────────────
const crearPedido = async (req, res) => {
  try {
    const usuario_id = req.usuario.id;
    const { stripe_session_id } = req.body;

    if (!stripe_session_id) {
      return res.status(400).json({ mensaje: 'Se requiere el ID de sesión de Stripe' });
    }

    // Verificar con Stripe que el pago fue completado
    const session = await stripe.checkout.sessions.retrieve(stripe_session_id);
    if (session.payment_status !== 'paid') {
      return res.status(400).json({ mensaje: 'El pago no fue completado' });
    }

    // Prevenir pedidos duplicados si el usuario recarga success.html
    const pedidoExistente = await Pedido.findOne({ where: { stripe_session_id } });
    if (pedidoExistente) {
      return res.status(200).json({ mensaje: 'Pedido ya registrado', pedido: pedidoExistente });
    }

    // Traer el carrito actual del usuario
    const items = await Carrito.findAll({
      where: { usuario_id },
      include: { model: Producto, as: 'producto' },
    });

    if (items.length === 0) {
      return res.status(400).json({ mensaje: 'El carrito está vacío o ya fue procesado' });
    }

    // Validar stock antes de crear el pedido
    for (const item of items) {
      if (item.producto.stock < item.cantidad) {
        return res.status(400).json({
          mensaje: `Stock insuficiente para "${item.producto.nombre}" (disponible: ${item.producto.stock})`,
        });
      }
    }

    // Calcular el total del pedido
    const total = items.reduce((suma, item) => {
      return suma + parseFloat(item.producto.precio) * item.cantidad;
    }, 0);

    // Crear el registro de Pedido
    const pedido = await Pedido.create({
      usuario_id,
      total: total.toFixed(2),
      estado: 'pagado',
      stripe_session_id,
    });

    // Crear los detalles del pedido y descontar stock
    for (const item of items) {
      await DetallePedido.create({
        pedido_id: pedido.id,
        producto_id: item.producto_id,
        cantidad: item.cantidad,
        precio_unitario: item.producto.precio, // Precio "congelado"
      });

      // Descontar stock del producto
      await Producto.decrement('stock', {
        by: item.cantidad,
        where: { id: item.producto_id },
      });
    }

    // Vaciar el carrito del usuario
    await Carrito.destroy({ where: { usuario_id } });

    res.status(201).json({ mensaje: 'Pedido creado con éxito', pedido });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al crear el pedido', error: error.message });
  }
};

// ─── Obtener mis pedidos ──────────────────────────────────────────────────────
const obtenerMisPedidos = async (req, res) => {
  try {
    const usuario_id = req.usuario.id;

    const pedidos = await Pedido.findAll({
      where: { usuario_id },
      include: {
        model: DetallePedido,
        as: 'detalles',
        include: {
          model: Producto,
          as: 'producto',
          attributes: ['id', 'nombre', 'imagen_url'],
        },
      },
      order: [['createdAt', 'DESC']],
    });

    res.status(200).json(pedidos);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al obtener los pedidos', error: error.message });
  }
};

module.exports = { crearSesionStripe, crearPedido, obtenerMisPedidos };
