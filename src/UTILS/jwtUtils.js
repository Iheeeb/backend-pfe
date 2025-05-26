// src/UTILS/jwtUtils.js
const jwt = require('jsonwebtoken');

// Clé secrète pour signer les tokens - idéalement stockée dans les variables d'environnement
const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';

/**
 * Utilitaires pour la gestion des tokens JWT
 */
const jwtUtils = {
  /**
   * Génère un token JWT pour un utilisateur
   * @param {Object} userData - Données utilisateur à inclure dans le token
   * @returns {string} Token JWT généré
   */
  generateToken(userData) {
    const payload = {
      sub: userData.id || userData.username, // sujet du token (identifiant unique)
      email: userData.email,
      role: userData.role,
      username: userData.username
    };
    
    return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
  },

  /**
   * Vérifie et décode un token JWT
   * @param {string} token - Token JWT à vérifier
   * @returns {Object|null} Données décodées ou null si invalide
   */
  verifyToken(token) {
    try {
      return jwt.verify(token, JWT_SECRET);
    } catch (error) {
      console.error('Erreur lors de la vérification du token:', error.message);
      return null;
    }
  },

  /**
   * Extrait le token de l'en-tête Authorization
   * @param {Object} req - Requête Express
   * @returns {string|null} Token extrait ou null
   */
  extractTokenFromHeader(req) {
    if (!req.headers.authorization) {
      return null;
    }
    
    const parts = req.headers.authorization.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      return null;
    }
    
    return parts[1];
  }
};

module.exports = jwtUtils;