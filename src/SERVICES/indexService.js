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
      // Préparation du document avec tous les champs possibles
      const indexDoc = {
        created_at: new Date().toISOString(), // Format par défaut si non fourni
        path: indexData.path,
        site: indexData.site,
        type: indexData.type,
        _id: indexData._id || undefined,  // Si fourni
        _score: indexData._score || 1,
        _val: indexData._val || undefined,
        _ignored: indexData._ignored || undefined,
        _index: indexData._index || log-configs
      };

      // Supprimer les champs undefined pour ne pas les enregistrer
      Object.keys(indexDoc).forEach(key => 
        indexDoc[key] === undefined && delete indexDoc[key]
      );

      // Insertion dans Elasticsearch
      const result = await elasticClient.index({
        index: LOG_CONFIGS_INDEX,
        id: indexData._id, // Utiliser l'ID fourni ou laisser ES en générer un
        body: indexDoc,
        refresh: 'wait_for'
      });

      console.log('Résultat insertion index:', JSON.stringify(result, null, 2));
      
      // Adaptez selon la structure réelle de la réponse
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
        total: hits.total?.value || indexes.length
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
   * Modifie un index existant
   * @param {string} id - Identifiant de l'index à modifier
   * @param {Object} updateData - Données à mettre à jour
   * @returns {Promise<Object>} - Résultat de l'opération
   */
  async editIndex({site,type}, updateData) {
    try {
      // Vérifier si l'index existe
      const exists = await elasticClient.exists({
        site:site,
        type:type
      });

      if (!exists || !(exists.body || exists)) {
        return {
          success: false,
          message: 'Index non trouvé'
        };
      }

      // Mise à jour du document
      const result = await elasticClient.update({
        site:site,
        type:type,
        body: {
          doc: updateData
        },
        refresh: 'wait_for'
      });

      return {
        success: true,
        message: 'Index mis à jour avec succès',
        data: {
          id: id,
          ...updateData
        }
      };
    } catch (error) {
      console.error('Erreur indexService.editIndex:', error);
      return {
        success: false,
        message: 'Erreur technique lors de la modification de l\'index',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      };
    }
  }
};

module.exports = indexService;