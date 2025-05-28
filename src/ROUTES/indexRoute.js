const express = require('express');
const router = express.Router();
const indexController = require('../CONTROLLERS/indexController');
const { authMiddleware, roleMiddleware } = require('../MIDDLEWARES/authMiddleware');

// Route pour ajouter un nouvel index (réservée aux admins)
router.post('/newindex', 
  authMiddleware, 
  roleMiddleware(['admin']), 
  indexController.addIndex
);

// Route pour récupérer tous les index (accessible à tous les utilisateurs authentifiés)
router.get('/allIndexes', 
  authMiddleware, 
  roleMiddleware(['admin']), 
  indexController.getIndexes
);

// Route pour modifier un index existant (réservée aux admins)
router.delete('/:id',
   authMiddleware,
   roleMiddleware(['admin']),
   indexController.deleteIndex
);

module.exports = router;