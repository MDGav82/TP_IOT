const jwt = require('jsonwebtoken');

// Vérifie un token JWT et renvoie l'id de l'utilisateur, ou null s'il est absent, expiré ou falsifié.
// (utilisé par le middleware HTTP et par le WebSocket)
function utilisateurDepuisToken(token) {
  if (!token) return null;
  try {
    const contenu = jwt.verify(token, process.env.JWT_SECRET);
    return Number.isInteger(contenu.id) ? contenu.id : null;
  } catch {
    return null;
  }
}

// Middleware : exige l'en-tête "Authorization: Bearer <token>".
// Si le token est valide, req.utilisateurId est disponible dans la route ; sinon 401.
function verifierToken(req, res, next) {
  const [schema, token] = (req.get('Authorization') || '').split(' ');
  const utilisateurId = schema === 'Bearer' ? utilisateurDepuisToken(token) : null;

  if (!utilisateurId) {
    return res.status(401).json({ message: 'Token manquant ou invalide' });
  }
  req.utilisateurId = utilisateurId;
  next();
}

module.exports = { verifierToken, utilisateurDepuisToken };
