// src/UTILS/requestAdapter.js
/**
 * Adaptateur pour transformer les requêtes HTTP en objets métier
 */
const { convertTimeFilter } = require('./timeUtils');

/**
 * Transforme les paramètres de la requête HTTP en objet de recherche de logs standardisé
 * @param {Object} queryParams - Paramètres de la requête HTTP
 * @returns {Object} - Objet standardisé pour la recherche de logs
 */
function adaptLogsRequest(query) {
  console.log('Requête reçue par adaptLogsRequest:', JSON.stringify(query, null, 2));
  const timeParams = convertTimeFilter({
    timeFilterType: query.timeFilterType,
    lastValue: parseInt(query.lastValue) || 1,
    lastUnit: query.lastUnit,
    fromDate: query.fromDate,
    toDate: query.toDate
  });
  return {
    name: query.name,
    limit: parseInt(query.lineLimit) || 100,
    page: parseInt(query.page) || 1,
    level: query.level || null,
    source: query.source || null,
    query: query.query || null,
    ...timeParams
  };
}
/**
 * Prépare une réponse standardisée pour l'API
 * @param {boolean} success - Indicateur de succès
 * @param {string} message - Message descriptif
 * @param {Object} [data=null] - Données à inclure dans la réponse
 * @param {string} [errorCode=null] - Code d'erreur éventuel
 * @returns {Object} - Réponse formatée
 */
const createApiResponse = (success, message, data = null, errorCode = null) => {
  const response = {
    success,
    message
  };

  if (data) {
    response.data = data;
  }

  if (!success && errorCode) {
    response.code = errorCode;
  }

  if (!success && process.env.NODE_ENV === 'development' && data && data.error) {
    response.error = data.error;
  }

  return response;
};

module.exports = {
  adaptLogsRequest,
  createApiResponse
};