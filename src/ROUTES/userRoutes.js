const express = require('express');
const router = express.Router();
const userController = require('../CONTROLLERS/userController');
const { authMiddleware, roleMiddleware } = require('../MIDDLEWARES/authMiddleware');

/**
 * Route pour récupérer la liste de tous les utilisateurs
 * GET /api/users
 * @requires authMiddleware - Middleware d'authentification
 * @requires roleMiddleware - Restriction d'accès aux administrateurs
 * @returns {Array} - Liste des utilisateurs
 */
router.get('/',
  authMiddleware,
  roleMiddleware(['admin']),
  userController.getAllUsers
);

/**
 * Route pour récupérer les détails d'un utilisateur spécifique
 * GET /api/users/:id
 * @requires authMiddleware - Middleware d'authentification
 * @requires roleMiddleware - Restriction d'accès aux administrateurs
 * @returns {Object} - Détails de l'utilisateur demandé
 */
router.get('/:id',
  authMiddleware,
  roleMiddleware(['admin']),
  userController.getUserById
);

/**
 * Route pour créer un nouvel utilisateur (par admin)
 * POST /api/users
 * @requires authMiddleware - Middleware d'authentification
 * @requires roleMiddleware - Restriction d'accès aux administrateurs
 * @param {Object} req.body - Contient les informations de l'utilisateur à créer
 * @returns {Object} - Détails du nouvel utilisateur créé
 */
router.post('/',
  authMiddleware,
  roleMiddleware(['admin']),
  userController.createUser
);

/**
 * Route pour mettre à jour un utilisateur existant
 * PUT /api/users/:id
 * @requires authMiddleware - Middleware d'authentification
 * @requires roleMiddleware - Restriction d'accès aux administrateurs
 * @param {Object} req.body - Contient les informations à mettre à jour
 * @returns {Object} - Détails de l'utilisateur mis à jour
 */
router.put('/:id',
  authMiddleware,
  roleMiddleware(['admin']),
  userController.updateUser
);

/**
 * Route pour supprimer un utilisateur existant
 * DELETE /api/users/:id
 * @requires authMiddleware - Middleware d'authentification
 * @requires roleMiddleware - Restriction d'accès aux administrateurs
 * @returns {Object} - Message de confirmation de suppression
 */
router.delete('/:id',
  authMiddleware,
  roleMiddleware(['admin']),
  userController.deleteUser
);

module.exports = router;