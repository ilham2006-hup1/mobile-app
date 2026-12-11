const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
  {
    userId:      { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    clientName:  { type: String, required: true },
    clientEmail: { type: String, required: true },
    items: [
      {
        productId: { type: String },
        name:      { type: String, required: true },
        price:     { type: Number, required: true },
        quantity:  { type: Number, required: true, default: 1 },
        image:     { type: String }
      }
    ],
    total:  { type: Number, required: true },
    status: { type: String, enum: ['En attente', 'Validée', 'Livrée', 'Annulée'], default: 'En attente' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);
