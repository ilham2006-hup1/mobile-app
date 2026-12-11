const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/product');
const auth = require('../middleware/auth');
const { isSeller } = require('../middleware/auth');

const router = express.Router();

// Helper pour trouver par ID MongoDB ou par id numérique
const getQueryById = (idParam) => {
  if (mongoose.isValidObjectId(idParam)) {
    return { _id: idParam };
  }
  const numericId = Number(idParam);
  if (!isNaN(numericId)) {
    return { id: numericId };
  }
  return null;
};

// GET tous les produits (public pour clients et visiteurs)
router.get('/', async (req, res, next) => {
  try {
    const products = await Product.find().sort({ id: 1, createdAt: -1 });
    res.status(200).json(products);
  } catch (err) {
    next(err);
  }
});

// GET un produit (public)
router.get('/:id', async (req, res, next) => {
  try {
    const query = getQueryById(req.params.id);
    if (!query) {
      return res.status(400).json({ message: 'ID invalide' });
    }
    const product = await Product.findOne(query);
    if (!product) return res.status(404).json({ message: 'Produit introuvable' });
    res.status(200).json(product);
  } catch (err) {
    next(err);
  }
});

// POST créer (JWT requis + RÔLE VENDEUR/PROPRIÉTAIRE REQUIS)
router.post('/', auth, isSeller, async (req, res, next) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json(product);
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    next(err);
  }
});

// PUT modifier (JWT requis + RÔLE VENDEUR/PROPRIÉTAIRE REQUIS)
router.put('/:id', auth, isSeller, async (req, res, next) => {
  try {
    const query = getQueryById(req.params.id);
    if (!query) {
      return res.status(400).json({ message: 'ID invalide' });
    }
    const product = await Product.findOneAndUpdate(query, req.body, {
      new: true,
      runValidators: true
    });
    if (!product) return res.status(404).json({ message: 'Produit introuvable' });
    res.status(200).json(product);
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    next(err);
  }
});

// DELETE supprimer (JWT requis + RÔLE VENDEUR/PROPRIÉTAIRE REQUIS)
router.delete('/:id', auth, isSeller, async (req, res, next) => {
  try {
    const query = getQueryById(req.params.id);
    if (!query) {
      return res.status(400).json({ message: 'ID invalide' });
    }
    const product = await Product.findOneAndDelete(query);
    if (!product) return res.status(404).json({ message: 'Produit introuvable' });
    res.status(200).json({ message: 'Produit supprimé' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
