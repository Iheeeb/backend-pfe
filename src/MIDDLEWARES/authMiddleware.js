// src/MIDDLEWARES/authMiddleware.js
const { verifyToken } = require('../UTILS/jwtUtils');
const authService = require('../SERVICES/authService');

/**
 * Middleware d'authentification - vérifie si l'utilisateur est authentifié via JWT
 */
const authMiddleware = async (req, res, next) => {
  try {
    // Récupérer le token depuis l'en-tête Authorization
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ 
        success: false, 
        message: 'Accès non autorisé. Token manquant ou invalide' 
      });
    }

    // Extraire le token (supprimer "Bearer ")
    const token = authHeader.split(' ')[1];
    
    // Vérifier et décoder le token
    const decoded = verifyToken(token);
    
    if (!decoded) {
      return res.status(401).json({ 
        success: false, 
        message: 'Token invalide ou expiré' 
      });
    }
    
    // Récupérer l'utilisateur depuis la base de données
    const user = await authService._findUserByEmail(decoded.email);
    console.log('Headers reçus:', req.headers.authorization);
console.log('Token décodé:', decoded);
console.log('Utilisateur trouvé:', user);
    if (!user) {
      return res.status(401).json({ 
        success: false, 
        message: 'Utilisateur introuvable' 
      });
    }
    
    if (!user.active) {
      return res.status(403).json({ 
        success: false, 
        message: 'Ce compte a été désactivé' 
      });
    }
    
    // Ajouter les informations utilisateur à la requête
    req.user = {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
    };
    
    
    // Continuer vers la route protégée
    next();
  } catch (error) {
    console.error('Erreur d\'authentification:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Erreur lors de l\'authentification' 
    });
  }
};

/**
 * Middleware de vérification des rôles - vérifie si l'utilisateur a le rôle requis
 * @param {string[]} roles - Liste des rôles autorisés
 */
const roleMiddleware = (roles) => {
  return (req, res, next) => {
    // Le middleware d'authentification doit être exécuté avant
    if (!req.user) {
      return res.status(401).json({ 
        success: false, 
        message: 'Utilisateur non authentifié' 
      });
    }

    // Vérifier si le rôle de l'utilisateur est dans la liste des rôles autorisés
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        success: false, 
        message: 'Accès refusé. Droits insuffisants' 
      });
    }

    // Continuer vers la route protégée
    next();
  };
};

module.exports = {
  authMiddleware,
  roleMiddleware
};