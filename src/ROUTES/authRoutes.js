// src/routes/authRoutes.js
const express = require('express');
const router = express.Router();
const authController = require('../CONTROLLERS/authController');
const { authMiddleware, roleMiddleware } = require('../MIDDLEWARES/authMiddleware');

/**
 * Route d'inscription d'un nouvel utilisateur
 * POST /api/auth/register
 * @param {Object} req.body - Contient username, email, password et role optionnel
 * @returns {Object} - Réponse JSON avec les détails de l'inscription
 */
router.post('/register', authController.register);

/**
 * Route de connexion d'un utilisateur existant
 * POST /api/auth/login
 * @param {Object} req.body - Contient email et password
 * @returns {Object} - Réponse JSON avec token et infos utilisateur
 */
router.post('/login', authController.login);

/**
 * Route protégée pour récupérer le profil de l'utilisateur connecté
 * GET /api/auth/me
 * @requires authMiddleware - Middleware d'authentification
 * @returns {Object} - Réponse JSON avec les informations du profil utilisateur
 */
router.get('/me', authMiddleware, authController.getProfile);

/**
 * Routes protégées par rôle
 * Ces routes sont commentées mais prêtes à être utilisées
 */
/* 
// Route accessible uniquement aux administrateurs
router.get('/admin-only', 
  authMiddleware, 
  roleMiddleware(['admin']), 
  (req, res) => {
    res.status(200).json({
      success: true,
      message: 'Vous avez accès à cette ressource en tant qu\'administrateur'
    });
  }
);

// Route accessible à plusieurs rôles
router.get('/dashboard-access', 
  authMiddleware, 
  roleMiddleware(['admin', 'manager']),
  (req, res) => {
    res.status(200).json({
      success: true,
      message: 'Vous avez accès au tableau de bord'
    });
  }
);
*/

module.exports = router;