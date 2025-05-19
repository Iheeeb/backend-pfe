// src/routes/alertRulesRoutes.js
const express = require('express');
const router = express.Router();
const alertRulesController = require('../CONTROLLERS/alertRulesController');
const { authMiddleware, roleMiddleware } = require('../MIDDLEWARES/authMiddleware');

/**
 * Route pour récupérer toutes les règles d'alerte
 * GET /api/alert-rules
 * @requires authMiddleware - Middleware d'authentification
 * @returns {Object} - Réponse JSON avec liste des règles
 */
router.get('/', 
 // authMiddleware, 
  alertRulesController.getAllRules
);

/**
 * Route pour récupérer une règle d'alerte par ID
 * GET /api/alert-rules/:ruleId
 * @requires authMiddleware - Middleware d'authentification
 * @returns {Object} - Réponse JSON avec détails de la règle
 */
router.get('/:ruleId', 
  authMiddleware, 
  alertRulesController.getRuleById
);

/**
 * Route pour créer une nouvelle règle d'alerte
 * POST /api/alert-rules
 * @requires authMiddleware - Middleware d'authentification
 * @requires roleMiddleware - Middleware de vérification de rôle
 * @param {Object} req.body - Données de la règle
 * @returns {Object} - Réponse JSON avec la règle créée
 */
router.post('/add', 
  authMiddleware, 
  /*roleMiddleware(['admin']), 
  */alertRulesController.createRule
);

/**
 * Route pour mettre à jour une règle d'alerte
 * PUT /api/alert-rules/:ruleId
 * @requires authMiddleware - Middleware d'authentification
 * @requires roleMiddleware - Middleware de vérification de rôle
 * @param {Object} req.body - Nouvelles données de la règle
 * @returns {Object} - Réponse JSON avec la règle mise à jour
 */
router.put('/:ruleId', 
  authMiddleware, 
  roleMiddleware(['admin']), 
  alertRulesController.updateRule
);

/**
 * Route pour désactiver une règle d'alerte
 * POST /api/alert-rules/:ruleId/disable
 * @requires authMiddleware - Middleware d'authentification
 * @requires roleMiddleware - Middleware de vérification de rôle
 * @returns {Object} - Réponse JSON de confirmation de désactivation
 */
router.post('/:ruleId/disable', 
    authMiddleware, 
    roleMiddleware(['admin']), 
    alertRulesController.disableRule
  );
  
  /**
 * Route pour supprimer une règle d'alerte
 * DELETE /api/alert-rules/:ruleId
 * @requires authMiddleware - Middleware d'authentification
 * @requires roleMiddleware - Middleware de vérification de rôle
 * @returns {Object} - Réponse JSON de confirmation de suppression
 */
router.delete('/:ruleId',
  authMiddleware,
  roleMiddleware(['admin']),
  alertRulesController.deleteRule
);

/**
 * Route pour activer une règle d'alerte
 * POST /api/alert-rules/:ruleId/enable
 * @requires authMiddleware - Middleware d'authentification
 * @requires roleMiddleware - Middleware de vérification de rôle
 * @returns {Object} - Réponse JSON de confirmation d'activation
 */
router.post('/:ruleId/enable',
  authMiddleware,
  roleMiddleware(['admin']),
  alertRulesController.enableRule
);

  module.exports = router;