// src/CONTROLLERS/alertController.js
const alertService = require('../SERVICES/alertService');
const { createApiResponse } = require('../UTILS/alertAdapter');

const alertController = {
  /**
   * Récupère toutes les alertes
   * @param {Object} req - Requête Express
   * @param {Object} res - Réponse Express
   */
  async getAllAlerts(req, res) {
    try {
      console.log('Requête de récupération de toutes les alertes');
      
      // Appel au service
      const result = await alertService.getAllAlerts();
      
      // Retourner la réponse avec le code HTTP approprié
      return res.status(result.success ? 200 : 500).json(result);
    } catch (error) {
      console.error('Erreur lors de la récupération des alertes:', error);
      return res.status(500).json(createApiResponse(
        false,
        'Erreur serveur lors de la récupération des alertes',
        { error: error.message },
        'SERVER_ERROR'
      ));
    }
  },

  /**
   * Marque une alerte comme lue
   * @param {Object} req - Requête Express
   * @param {Object} res - Réponse Express
   */
  async markAlertAsRead(req, res) {
    try {
        console.log('Requête de marquage d\'alerte comme lue reçue');   
        console.log('Paramètres de la requête:', req.params);
      const { alertId } = req.params;
      
      const userId = req.user?.id; // ID de l'utilisateur connecté depuis le middleware auth
      
      console.log(`Requête de marquage comme lu pour l'alerte ${alertId} par l'utilisateur ${userId}`);
      
      if (!alertId) {
        return res.status(400).json(createApiResponse(
          false,
          'ID de l\'alerte manquant',
          null,
          'MISSING_ALERT_ID'
        ));
      }
      
      // Appel au service
      const result = await alertService.markAlertAsRead(alertId, userId);
      
      // Retourner la réponse avec le code HTTP approprié
      return res.status(result.success ? 200 : (result.code === 'ALERT_NOT_FOUND' ? 404 : 500)).json(result);
    } catch (error) {
      console.error('Erreur lors du marquage de l\'alerte comme lue:', error);
      return res.status(500).json(createApiResponse(
        false,
        'Erreur serveur lors du marquage de l\'alerte comme lue',
        { error: error.message },
        'SERVER_ERROR'
      ));
    }
  }
};

module.exports = alertController;