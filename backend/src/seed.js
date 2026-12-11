require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/product');
const products = require('./products.json');

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/ecommerce');
    console.log('MongoDB connecté pour le seeding...');

    await Product.deleteMany({});
    console.log('Anciens produits supprimés.');

    const formatted = products.map((p) => ({
      ...p,
      imageUrl: p.image,
      description: p.description || `${p.name} - ${p.group} (${p.category})`,
      stock: p.stock ?? 10,
    }));

    await Product.insertMany(formatted);
    console.log(`Succès: ${formatted.length} produits insérés dans MongoDB !`);

    process.exit(0);
  } catch (error) {
    console.error('Erreur lors du seeding :', error);
    process.exit(1);
  }
};

seedDB();
