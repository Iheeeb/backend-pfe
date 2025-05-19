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
const adaptLogsRequest = (queryParams) => {
  // Paramètres par défaut
  const searchParams = {
    timeRange: null,
    startDate: null,
    endDate: null,
    level: queryParams.level || null,
    source: queryParams.source || null,
    query: queryParams.query || null,
    name: queryParams.name || 'monitoring-users',
    limit: parseInt(queryParams.limit || queryParams.lineLimit || 100),
    page: parseInt(queryParams.page || 1)
  };

  // Traitement des filtres temporels
  if (queryParams.timeFilterType) {
    const timeFilter = convertTimeFilter({
      timeFilterType: queryParams.timeFilterType,
      lastValue: queryParams.lastValue,
      lastUnit: queryParams.lastUnit,
      fromDate: queryParams.fromDate,
      toDate: queryParams.toDate
    });
    
    searchParams.timeRange = timeFilter.timeRange || searchParams.timeRange;
    searchParams.startDate = timeFilter.startDate || searchParams.startDate;
    searchParams.endDate = timeFilter.endDate || searchParams.endDate;
  } else {
    // Utiliser les paramètres standard si timeFilterType n'est pas spécifié
    searchParams.timeRange = queryParams.timeRange || searchParams.timeRange;
    searchParams.startDate = queryParams.startDate || searchParams.startDate;
    searchParams.endDate = queryParams.endDate || searchParams.endDate;
  }

  return searchParams;
};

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