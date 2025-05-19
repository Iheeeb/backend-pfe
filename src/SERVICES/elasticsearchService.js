// src/services/elasticsearchService.js
const { elasticClient } = require('../CONFIG/elasticsearch');
const { buildTimeRangeObject } = require('../UTILS/timeUtils');

const elasticsearchService = {
  /**
   * Construit une requête de recherche pour Elasticsearch
   * @param {Object} options - Options de recherche
   * @param {string} [options.timeRange] - Intervalle de temps relatif (ex: 30m, 24h, 7d)
   * @param {string} [options.startDate] - Date de début spécifique
   * @param {string} [options.endDate] - Date de fin spécifique
   * @param {string} [options.level] - Niveau de log (error, warning, info, etc.)
   * @param {string} [options.source] - Source du log (application, service)
   * @param {string} [options.query] - Texte à rechercher dans les logs
   * @returns {Object} - Corps de la requête Elasticsearch
   */
  buildLogsQuery(options) {
    // Construire la requête Elasticsearch
    const searchBody = {
      query: {
        bool: {
          must: []
        }
      },
      sort: [
        { '@timestamp': { order: 'desc' } } // Tri par date, du plus récent au plus ancien
      ]
    };
    
    // Gestion des critères temporels
    const timeRange_obj = buildTimeRangeObject(options);
    
    // Ajouter le filtre de temps si un critère temporel est spécifié
    if (Object.keys(timeRange_obj).length > 0) {
      searchBody.query.bool.must.push({
        range: {
          '@timestamp': timeRange_obj
        }
      });
    }
    
    // Ajouter une recherche textuelle si query est spécifié
    if (options.query && options.query.trim() !== '') {
      searchBody.query.bool.must.push({
        multi_match: {
          query: options.query,
          fields: ['message', 'error.message', 'stack_trace', 'context.*']
        }
      });
    }
    
    // Filtre sur le niveau de log si spécifié
    if (options.level) {
      searchBody.query.bool.must.push({
        term: {
          level: options.level.toLowerCase()
        }
      });
    }
    
    // Filtre sur la source si spécifiée
    if (options.source) {
      searchBody.query.bool.must.push({
        term: {
          source: options.source
        }
      });
    }
    
    // Si aucun filtre n'est spécifié, récupérer tous les documents
    if (searchBody.query.bool.must.length === 0) {
      searchBody.query = { match_all: {} };
    }
    
    return searchBody;
  },
  
  /**
   * Construit une requête d'authentification pour Elasticsearch
   * @param {Object} authOptions - Options d'authentification
   * @param {string} [authOptions.email] - Email de l'utilisateur
   * @param {string} [authOptions.username] - Nom d'utilisateur
   * @param {string} [authOptions.userId] - ID de l'utilisateur
   * @param {boolean} [authOptions.activeOnly=true] - Rechercher uniquement les utilisateurs actifs
   * @param {string} [authOptions.role] - Rôle de l'utilisateur
   * @returns {Object} - Corps de la requête Elasticsearch pour l'authentification
   */
  buildAuthQuery(authOptions) {
    // Initialiser la requête avec une structure bool
    const searchBody = {
      query: {
        bool: {
          must: []
        }
      }
    };
    
    // Recherche par email (insensible à la casse)
    if (authOptions.email) {
      searchBody.query.bool.must.push({
        term: { 
          email: authOptions.email.toLowerCase()
        }
      });
    }
    
    // Recherche par nom d'utilisateur (insensible à la casse)
    if (authOptions.username) {
      searchBody.query.bool.must.push({
        term: { 
          username: authOptions.username.toLowerCase()
        }
      });
    }
    
    // Recherche par ID utilisateur
    if (authOptions.userId) {
      // Si nous cherchons par ID, nous utilisons directement la méthode get
      // Cette partie servira plutôt à construire des filters pour d'autres requêtes
      searchBody.query.bool.must.push({
        term: { 
          _id: authOptions.userId
        }
      });
    }
    
    // Filtre sur les utilisateurs actifs par défaut
    if (authOptions.activeOnly !== false) {
      searchBody.query.bool.must.push({
        term: { 
          isActive: true
        }
      });
    }
    
    // Filtre sur le rôle si spécifié
    if (authOptions.role) {
      searchBody.query.bool.must.push({
        term: { 
          role: authOptions.role
        }
      });
    }
    
    // Recherche textuelle générale
    if (authOptions.query && authOptions.query.trim() !== '') {
      searchBody.query.bool.must.push({
        multi_match: {
          query: authOptions.query,
          fields: ['username', 'email', 'fullName', 'profile.*'],
          fuzziness: 'AUTO'
        }
      });
    }
    
    // Si aucun filtre n'est spécifié, renvoyer une erreur ou un filtre match_all
    if (searchBody.query.bool.must.length === 0) {
      if (authOptions.allowEmpty) {
        searchBody.query = { match_all: {} };
      } else {
        throw new Error('Aucun critère de recherche spécifié pour buildAuthQuery');
      }
    }
    
    return searchBody;
  },
  
  /**
   * Exécute une requête de recherche sur Elasticsearch
   * @param {string} index - Index à interroger
   * @param {Object} searchBody - Corps de la requête Elasticsearch
   * @param {number} size - Nombre maximum de résultats à retourner
   * @param {number} from - Offset pour la pagination
   * @returns {Promise<Object>} - Résultat de la recherche Elasticsearch
   */
  async executeSearch(index, searchBody, size, from) {
    console.log("Requête Elasticsearch:", {
      index,
      body: searchBody,
      size,
      from
    });
    
    try {
      const response = await elasticClient.search({
        index,
        body: searchBody,
        size,
        from
      });
      
      return response;
    } catch (error) {
      console.error('Erreur lors de l\'exécution de la requête Elasticsearch:', error);
      throw error;
    }
  },
  
  /**
   * Exécute une requête d'authentification et récupère les utilisateurs correspondants
   * @param {string} index - Index à interroger (généralement 'monitoring-users')
   * @param {Object} authOptions - Options d'authentification pour buildAuthQuery
   * @param {number} [size=1] - Nombre maximum de résultats à retourner
   * @returns {Promise<Array>} - Tableau d'utilisateurs correspondants
   */
  async findUsersByAuthQuery(index, authOptions, size = 1) {
    try {
      const searchBody = this.buildAuthQuery(authOptions);
      const response = await this.executeSearch(index, searchBody, size, 0);
      
      const hits = response.hits || (response.body && response.body.hits);
      
      if (!hits || !hits.hits || hits.hits.length === 0) {
        return [];
      }
      
      // Transformer les résultats en objets utilisateur avec leur ID
      return hits.hits.map(hit => ({
        id: hit._id,
        ...hit._source
      }));
    } catch (error) {
      console.error('Erreur lors de la recherche d\'utilisateurs:', error);
      return [];
    }
  }
};

module.exports = elasticsearchService;