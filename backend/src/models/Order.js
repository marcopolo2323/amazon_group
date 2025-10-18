const { Schema, model, Types } = require('mongoose');

const orderSchema = new Schema(
  {
    clientId: { type: Types.ObjectId, ref: 'User', required: true, index: true },
    serviceId: { type: Types.ObjectId, ref: 'Service', required: true },
    affiliateId: { type: Types.ObjectId, ref: 'User', required: true },
    amount: { type: Number, required: true, min: 0 },
    commission: { type: Number, required: true, min: 0 }, // 5%
    paymentMethod: { type: String, enum: ['yape', 'plin', 'mercado_pago', 'bank'], required: true },
    paymentStatus: { type: String, enum: ['pending', 'completed', 'failed'], default: 'pending' },
  },
  { timestamps: true }
);

orderSchema.virtual('orderId').get(function id() {
  return this._id.toString();
});

orderSchema.set('toJSON', {
  virtuals: true,
  transform: (_, ret) => {
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

module.exports = model('Order', orderSchema);


