// src/SERVICES/logsService.js
const elasticsearchService = require('./elasticsearchService');
const { flattenLog } = require('../UTILS/objectUtils');
const { createApiResponse } = require('../UTILS/requestAdapter');

const logsService = {
  /**
   * Récupère les logs en fonction des critères fournis
   * @param {Object} searchParams - Paramètres de recherche standardisés
   * @returns {Promise<Object>} - Résultat de l'opération avec les logs
   */
  async getLogs(searchParams) {
    try {
      const { 
        timeRange, startDate, endDate, level, source, query, 
        name = 'monitoring-users', limit = 100, page = 1 
      } = searchParams;
      
      // Calculer l'offset pour la pagination
      const from = (page - 1) * limit;
      
      // Construire la requête Elasticsearch via le service dédié
      const searchBody = elasticsearchService.buildLogsQuery({
        timeRange, startDate, endDate, level, source, query
      });
      
      console.log('Requête unifiée de logs:', JSON.stringify(searchBody, null, 2));
      console.log("Index Elasticsearch:", name);
      
      // Exécuter la requête via le service elasticsearch
      const response = await elasticsearchService.executeSearch(name, searchBody, limit, from);
      
      // Traiter les résultats
      const hits = response.hits || (response.body && response.body.hits);
      if (!hits || !hits.hits) {
        return createApiResponse(false, 'Erreur lors de la récupération des logs', null, 'SEARCH_ERROR');
      }
      
      // Transformer les documents pour le frontend
      const logs = this._transformLogs(hits.hits);
      
      // Préparer les métadonnées de la réponse
      const responseMetadata = this._buildResponseMetadata(hits, limit, page, name, timeRange);
      
      console.log(`${logs.length} logs récupérés`);
      return createApiResponse(true, `${logs.length} logs récupérés avec succès`, {
        logs,
        ...responseMetadata
      });
    } catch (error) {
      console.error('Erreur dans logsService.getLogs:', error);
      return createApiResponse(
        false, 
        'Erreur technique lors de la récupération des logs',
        { error: error.message },
        'SERVER_ERROR'
      );
    }
  },
  
  /**
   * Transforme les hits Elasticsearch en logs formatés
   * @private
   * @param {Array} hits - Hits de la réponse Elasticsearch
   * @returns {Array} - Logs formatés
   */
  _transformLogs(hits) {
    return hits.map(hit => {
      const source = flattenLog(hit._source);
      
      return {
        id: hit._id,
        ...source,
        timestamp: source['@timestamp'] || source.timestamp,
        level: source.level || source.log_level || 'info'
      };
    });
  },
  
  /**
   * Construit les métadonnées de réponse
   * @private
   * @param {Object} hits - Hits de la réponse Elasticsearch
   * @param {number} limit - Limite de résultats
   * @param {number} page - Numéro de page actuel
   * @param {string} name - Nom de l'index
   * @param {string} timeRange - Plage temporelle utilisée
   * @returns {Object} - Métadonnées de réponse
   */
  _buildResponseMetadata(hits, limit, page, name, timeRange) {
    const responseMetadata = {
      total: hits.total?.value || 0,
      limit,
      currentIndex: name
    };
    
    // Ajouter les métadonnées spécifiques selon le type de requête
    if (page > 1 || (hits.hits && hits.hits.length === limit)) {
      responseMetadata.page = page;
      responseMetadata.totalPages = Math.ceil((hits.total?.value || 0) / limit);
    }
    
    if (timeRange) {
      responseMetadata.timeRange = timeRange;
    }
    
    return responseMetadata;
  }
};

module.exports = logsService;