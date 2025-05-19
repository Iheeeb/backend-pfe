// src/routes/logsRoutes.js
const express = require('express');
const router = express.Router();
const logsController = require('../CONTROLLERS/logsController');
const { authMiddleware } = require('../MIDDLEWARES/authMiddleware');
const { validateLogsParams } = require('../MIDDLEWARES/validationMiddleware');

/**
 * Route unifiée pour récupérer les logs avec tous les paramètres de filtrage possibles
 * GET /api/logs/filtredlogs
 * @param {Object} req.query - Paramètres de requête pour filtrer les logs
 * @returns {Object} - Réponse JSON avec les logs correspondant aux critères
 */
router.get('/filtredlogs', 
  authMiddleware, 
  validateLogsParams, 
  logsController.getLogs
);

module.exports = router;