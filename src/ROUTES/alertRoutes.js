const express = require('express');
const router = express.Router();
const alertController = require('../CONTROLLERS/alertController');
const { authMiddleware, roleMiddleware } = require('../MIDDLEWARES/authMiddleware');

/**
 * Route pour récupérer la liste de toutes les alertes
 * GET /api/alerts
 * @requires authMiddleware - Middleware d'authentification
 * @requires roleMiddleware - Restriction d'accès aux utilisateurs autorisés
 * @returns {Array} - Liste des alertes
 */
router.get('/',
  authMiddleware,
  roleMiddleware(['admin', 'editor', 'viewer']),
  alertController.getAllAlerts
);
router.patch('/:alertId/mark-read',
  authMiddleware,
  roleMiddleware(['admin', 'editor', 'viewer']),
  alertController.markAlertAsRead
);

module.exports = router;