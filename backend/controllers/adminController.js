// adminController.js — Operaciones exclusivas de administradores.
// verificarAdmin middleware se aplica en las rutas antes de llegar aquí.

const { Pedido, DetallePedido, Producto, Usuario } = require('../models/index');

// ─── Obtener TODOS los pedidos (con usuario y detalles) ───────────────────────
const obtenerTodosPedidos = async (req, res) => {
  try {
    const pedidos = await Pedido.findAll({
      include: [
        {
          model: Usuario,
          as: 'usuario',
          attributes: ['id', 'nombre', 'email'],
        },
        {
          model: DetallePedido,
          as: 'detalles',
          include: {
            model: Producto,
            as: 'producto',
            attributes: ['id', 'nombre', 'precio'],
          },
        },
      ],
      order: [['createdAt', 'DESC']],
    });

    res.status(200).json(pedidos);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al obtener los pedidos', error: error.message });
  }
};

// ─── Actualizar estado de un pedido ──────────────────────────────────────────
const actualizarEstadoPedido = async (req, res) => {
  try {
    const { id } = req.params;
    const { estado } = req.body;

    const estadosValidos = ['pendiente', 'pagado', 'enviado', 'entregado', 'cancelado'];
    if (!estadosValidos.includes(estado)) {
      return res.status(400).json({ mensaje: `Estado no válido. Opciones: ${estadosValidos.join(', ')}` });
    }

    const pedido = await Pedido.findByPk(id);
    if (!pedido) {
      return res.status(404).json({ mensaje: 'Pedido no encontrado' });
    }

    pedido.estado = estado;
    await pedido.save();

    res.status(200).json({ mensaje: 'Estado actualizado', pedido });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al actualizar el estado', error: error.message });
  }
};

module.exports = { obtenerTodosPedidos, actualizarEstadoPedido };
