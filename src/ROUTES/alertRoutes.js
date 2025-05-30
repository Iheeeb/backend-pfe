const express = require('express');
const router = express.Router();
const alertController = require('../CONTROLLERS/alertController');
const { authMiddleware } = require('../MIDDLEWARES/authMiddleware');

/**
 * Route pour récupérer la liste de toutes les alertes
 * GET /api/alerts
 * @requires authMiddleware - Middleware d'authentification
 * @requires roleMiddleware - Restriction d'accès aux utilisateurs autorisés
 * @returns {Array} - Liste des alertes
 */
router.get('/',
  authMiddleware,
  
  alertController.getAllAlerts
);
router.patch('/:alertId/mark-read',
  authMiddleware,
  alertController.markAlertAsRead
);

module.exports = router;