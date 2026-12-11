const jwt = require('jsonwebtoken');

const auth = (req, res, next) => {
  const header = req.headers.authorization;

  if (!header) {
    return res.status(401).json({ message: 'Token manquant' });
  }

  // Nettoyer le token : enlever "Bearer ", les guillemets ou les chevrons éventuels
  let token = header.trim();
  while (token.toLowerCase().startsWith('bearer ')) {
    token = token.slice(7).trim();
  }
  token = token.replace(/^[<"']+|[>"']+$/g, '').trim();

  if (!token) {
    return res.status(401).json({ message: 'Token manquant' });
  }

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (err) {
    console.warn('Erreur vérification JWT :', err.message);
    return res.status(401).json({ message: 'Token invalide ou expiré' });
  }
};

// Vérification de rôle : Seul le vendeur / propriétaire ou admin peut passer
const isSeller = (req, res, next) => {
  if (req.user && (req.user.role === 'seller' || req.user.role === 'admin')) {
    return next();
  }
  return res.status(403).json({
    message: 'Accès interdit : Cette action est réservée au propriétaire / vendeur de la boutique'
  });
};

module.exports = auth;
module.exports.auth = auth;
module.exports.isSeller = isSeller;
