// src/routes/alertRulesRoutes.js
const express = require('express');
const router = express.Router();
const alertRulesController = require('../CONTROLLERS/alertRulesController');
const { authMiddleware, roleMiddleware } = require('../MIDDLEWARES/authMiddleware');

// MODIF ICI - Middlewares activés
router.get('/', 
  authMiddleware, 
  alertRulesController.getAllRules
);

router.get('/:ruleId', 
  authMiddleware, 
  alertRulesController.getRuleById
);

router.post('/add', 
  authMiddleware,
 // roleMiddleware(['admin']), // MODIF ICI - Sécurité activée
  alertRulesController.createRule
);

router.put('/:ruleId', 
  authMiddleware,
  roleMiddleware(['admin']),
  alertRulesController.updateRule
);

router.post('/:ruleId/disable', 
  authMiddleware,
 // roleMiddleware(['admin']),
  alertRulesController.disableRule
);

router.delete('/:id',
  authMiddleware,
  //roleMiddleware(['admin']),
  alertRulesController.deleteRule
);

router.post('/:ruleId/enable',
  authMiddleware,
 // roleMiddleware(['admin']),
  alertRulesController.enableRule
);

module.exports = router;