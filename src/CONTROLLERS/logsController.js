// src/CONTROLLERS/logsController.js
const logsService = require('../SERVICES/logsService');
const { adaptLogsRequest, createApiResponse } = require('../UTILS/requestAdapter');

const logsController = {
  /**
   * Récupère les logs selon les critères fournis
   * @param {Object} req - Requête Express
   * @param {Object} res - Réponse Express
   */
  async getLogs(req, res) {
    try {
      console.log('Requête reçue:', req.query);
      console.log('Paramètres validés:', req.validatedLogParams);
      // Utilisation de l'adaptateur pour transformer la requête HTTP
const searchParams = adaptLogsRequest( req.query);
console.log('Sortie de adaptLogsRequest:', JSON.stringify(searchParams, null, 2));
      
      // Appel au service de logs avec les paramètres standardisés
      const result = await logsService.getLogs(searchParams);
      
      // Renvoyer la réponse
      return res.status(result.success ? 200 : (result.code === 'BAD_REQUEST' ? 400 : 500)).json(result);
    } catch (error) {
      console.error('Erreur lors de la récupération des logs:', error);
      
      // Utilisation du formateur de réponse API
      const errorResponse = createApiResponse(
        false, 
        'Erreur serveur lors de la récupération des logs',
        { error: error.message },
        'SERVER_ERROR'
      );
      
      return res.status(500).json(errorResponse);
    }
  }
};

module.exports = logsController;