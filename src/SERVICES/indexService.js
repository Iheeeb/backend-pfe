// src/SERVICES/indexService.js
const { elasticClient } = require('../CONFIG/elasticsearch');

// Configuration
const LOG_CONFIGS_INDEX = 'log-configs';

const indexService = {
  /**
   * Ajoute un nouvel index de logs
   * @param {Object} indexData - Données du nouvel index
   * @returns {Promise<Object>} - Résultat de l'opération
   */
  async addIndex(indexData) {
    try {
      // ✅ Document body - ONLY business data, NO metadata fields
      const indexDoc = {
        created_at: new Date().toISOString(),
        path: indexData.path,
        site: indexData.site,
        type: indexData.type,
        columns:indexData.columns,
        // Add any other business fields you need
        description: indexData.description || undefined,
        status: indexData.status || 'active',
      };
  
      // Remove undefined fields
      Object.keys(indexDoc).forEach(key => 
        indexDoc[key] === undefined && delete indexDoc[key]
      );
  
      // ✅ Elasticsearch request - metadata as parameters, NOT in body
      const result = await elasticClient.index({
        index: LOG_CONFIGS_INDEX,
        id: indexData._id, // ✅ ID as parameter (optional)
        body: indexDoc,    // ✅ Only business data in body
        refresh: 'wait_for'
      });
  
      console.log('Résultat insertion index:', JSON.stringify(result, null, 2));
      
      // Get the ID from response
      const id = result._id || (result.body && result.body._id);
  
      return {
        success: true,
        message: 'Index ajouté avec succès',
        data: {
          id: id,
          ...indexDoc
        }
      };
    } catch (error) {
      console.error('Erreur indexService.addIndex:', error);
      return {
        success: false,
        message: 'Erreur technique lors de l\'ajout de l\'index',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      };
    }
  },

  /**
   * Récupère tous les index de logs avec filtrage optionnel
   * @param {Object} filters - Critères de filtrage (site, type, path)
   * @returns {Promise<Object>} - Résultat de la recherche
   */
  async getIndexes(filters = {}) {
    try {
      // Construire la requête Elasticsearch
      let query = { match_all: {} };
      
      // Exécuter la recherche
      const response = await elasticClient.search({
        index: LOG_CONFIGS_INDEX,
        body: {
          query: query,
          sort: [{ site: { order: 'desc' } }]
        },
        size: 1000 // Ajustez selon vos besoins
      });

      // Traiter la réponse
      const hits = response.hits || (response.body && response.body.hits);
      if (!hits || !hits.hits) {
        return {
          success: true,
          message: 'Aucun index trouvé',
          data: []
        };
      }

      // Convertir les résultats en format utilisable
      const indexes = hits.hits.map(hit => ({
        id: hit._id,
        ...hit._source
      }));

      return {
        success: true,
        message: 'Index récupérés avec succès',
        data: indexes,
        total: hits.total?.value || hits.total || indexes.length // ✅ AMÉLIORATION: Gestion plus robuste du total
      };
    } catch (error) {
      console.error('Erreur indexService.getIndexes:', error);
      return {
        success: false,
        message: 'Erreur technique lors de la récupération des index',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      };
    }
  },

 

  /**
   * Supprime un index
   * @param {string} id - Identifiant de l'index à supprimer
   * @returns {Promise<Object>} - Résultat de l'opération
   */
  async deleteIndex(id) {
    try {
      // Vérifier si l'index existe
      const exists = await elasticClient.exists({
        index: LOG_CONFIGS_INDEX,
        id: id
      });

      if (!exists || !(exists.body || exists)) {
        return {
          success: false,
          message: 'Index non trouvé'
        };
      }

      // Suppression du document
      const result = await elasticClient.delete({
        index: LOG_CONFIGS_INDEX,
        id: id,
        refresh: 'wait_for'
      });

      return {
        success: true,
        message: 'Index supprimé avec succès'
      };
    } catch (error) {
      console.error('Erreur indexService.deleteIndex:', error);
      return {
        success: false,
        message: 'Erreur technique lors de la suppression de l\'index',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      };
    }
  }
};

module.exports = indexService;