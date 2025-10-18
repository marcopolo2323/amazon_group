const createError = require('http-errors');
const Order = require('../models/Order');
const Service = require('../models/Service');
const Transaction = require('../models/Transaction');

async function createOrder(input) {
  // clientId viene del token (controlador)
  const { clientId, serviceId, paymentMethod } = input;

  // Encontramos el servicio para derivar precio y afiliado
  const service = await Service.findById(serviceId);
  if (!service) throw createError(404, 'Servicio no encontrado');

  const feePercent = Number(process.env.PLATFORM_FEE_PERCENT || '0.05');
  const amount = Number(service.price || 0);
  const commission = Math.round(amount * feePercent * 100) / 100;
  const affiliateId = service.affiliateId;

  // Estado de pago: por defecto pending para pasarela, completed para métodos offline
  let paymentStatus = input.paymentStatus;
  if (!paymentStatus) {
    paymentStatus = paymentMethod === 'mercado_pago' ? 'pending' : 'completed';
  }

  const order = await Order.create({ clientId, serviceId, affiliateId, amount, commission, paymentMethod, paymentStatus });

  // Si el pago está completado, registramos transacción (split afiliado/plataforma)
  if (paymentStatus === 'completed') {
    const affiliateAmount = Math.max(amount - commission, 0);
    await Transaction.create({ orderId: order._id, affiliateAmount, platformAmount: commission, status: 'completed' });
  }

  return order;
}

async function listOrders(clientId) {
  const filter = clientId ? { clientId } : {};
  return Order.find(filter).limit(100).sort({ createdAt: -1 });
}

async function completeOrderPayment(orderId, paymentGatewayId) {
  const order = await Order.findById(orderId);
  if (!order) throw createError(404, 'Orden no encontrada');

  if (order.paymentStatus !== 'completed') {
    order.paymentStatus = 'completed';
    await order.save();

    const affiliateAmount = Math.max(order.amount - order.commission, 0);
    await Transaction.create({ orderId: order._id, affiliateAmount, platformAmount: order.commission, paymentGatewayId, status: 'completed' });
  }

  return order;
}

module.exports = { createOrder, listOrders, completeOrderPayment };

async function getOrder(orderId, clientId) {
  const order = await Order.findById(orderId);
  if (!order) throw createError(404, 'Orden no encontrada');
  if (clientId && order.clientId.toString() !== clientId.toString()) {
    throw createError(403, 'No autorizado');
  }
  return order;
}

async function getOrderInvoice(orderId, clientId) {
  const order = await getOrder(orderId, clientId);
  const service = await Service.findById(order.serviceId).select('title price images affiliateId');
  const subtotal = Number(order.amount || 0);
  const commission = Number(order.commission || 0);
  const total = subtotal; // Al cliente se le cobra el subtotal; comisión es fee interno
  return {
    order: order.toJSON(),
    service: service ? service.toJSON() : null,
    totals: { subtotal, commission, total },
    meta: {
      createdAt: order.createdAt,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
    },
  };
}

module.exports.getOrder = getOrder;
module.exports.getOrderInvoice = getOrderInvoice;


