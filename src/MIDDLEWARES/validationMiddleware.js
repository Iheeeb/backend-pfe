// src/middlewares/validationMiddleware.js
const { isValidTimeRange } = require('../utils/timeUtils');

/**
 * Middleware de validation pour les paramètres de requête de logs
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 * @param {Function} next - Fonction Express next
 */
function validateLogsParams(req, res, next) {
  try {
    const {
      timeRange,
      startDate,
      endDate,
      limit = 100,
      page = 1
    } = req.query;
    
    // Validation de la limite
    const parsedLimit = parseInt(limit);
    if (isNaN(parsedLimit) || parsedLimit <= 0 || parsedLimit > 1000) {
      return res.status(400).json({
        success: false,
        message: 'La limite doit être comprise entre 1 et 1000'
      });
    }
    
    // Validation de la page
    const parsedPage = parseInt(page);
    if (isNaN(parsedPage) || parsedPage <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Le numéro de page doit être positif'
      });
    }
    
    // Validation du timeRange si fourni
    if (timeRange && !isValidTimeRange(timeRange)) {
      return res.status(400).json({
        success: false,
        message: 'Format de timeRange invalide. Utilisez le format: nombre + unité (ex: 30m, 24h, 7d)'
      });
    }
    
    // Validation des dates si présentes
    if (startDate && isNaN(Date.parse(startDate))) {
      return res.status(400).json({
        success: false,
        message: 'Format de date de début invalide'
      });
    }
    
    if (endDate && isNaN(Date.parse(endDate))) {
      return res.status(400).json({
        success: false,
        message: 'Format de date de fin invalide'
      });
    }
    
    // Stocker les valeurs validées dans l'objet req pour une utilisation ultérieure
    req.validatedLogParams = {
      timeRange,
      startDate,
      endDate,
      limit: parsedLimit,
      page: parsedPage,
      level: req.query.level,
      source: req.query.source,
      query: req.query.query,
      name: req.query.name
    };
    
    next();
  } catch (error) {
    console.error('Erreur de validation:', error);
    return res.status(400).json({
      success: false,
      message: 'Erreur lors de la validation des paramètres',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}

module.exports = {
  validateLogsParams
};