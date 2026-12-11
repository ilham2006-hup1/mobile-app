const express = require('express');
const Order = require('../models/order');
const auth = require('../middleware/auth');
const { isSeller } = require('../middleware/auth');

const router = express.Router();

// POST /api/orders (Client connecté : crée une demande / commande)
router.post('/', auth, async (req, res, next) => {
  try {
    const { items, total, clientName, clientEmail } = req.body;

    if (!items || !items.length) {
      return res.status(400).json({ message: 'Le panier est vide' });
    }

    const order = await Order.create({
      userId: req.user.id,
      clientName: clientName || req.user.name || 'Client',
      clientEmail: clientEmail || req.user.email || 'client@store.dz',
      items,
      total,
      status: 'En attente'
    });

    res.status(201).json({
      message: 'Demande / Commande enregistrée avec succès !',
      order
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/orders (Vendeur / Propriétaire uniquement : voir toutes les commandes clients)
router.get('/', auth, isSeller, async (req, res, next) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.status(200).json(orders);
  } catch (err) {
    next(err);
  }
});

// GET /api/orders/my-orders (Client : voir ses propres demandes passées)
router.get('/my-orders', auth, async (req, res, next) => {
  try {
    const orders = await Order.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.status(200).json(orders);
  } catch (err) {
    next(err);
  }
});

// PUT /api/orders/:id/status (Vendeur : changer le statut de la demande)
router.put('/:id/status', auth, isSeller, async (req, res, next) => {
  try {
    const { status } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!order) return res.status(404).json({ message: 'Commande introuvable' });
    res.status(200).json(order);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
