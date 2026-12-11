const express = require('express');
const cors = require('cors');
const { apiLimiter, loginLimiter } = require('./middleware/ratelimiter.js');
const errorHandler = require('./middleware/errorhandler');

const app = express();

app.use(cors({ origin: true, credentials: true })); // Autorise les requêtes frontend en dev
app.use(express.json());

app.use('/api', apiLimiter);
app.use('/api/auth/login', loginLimiter);

app.use('/api/auth', require('./routers/auth'));
app.use('/api/products', require('./routers/products'));
app.use('/api/orders', require('./routers/orders'));

app.use((req, res) => res.status(404).json({ message: 'Route introuvable' }));
app.use(errorHandler);

module.exports = app;
