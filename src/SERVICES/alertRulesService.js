// src/SERVICES/alertRulesService.js
const { kibanaClient } = require('../CONFIG/kibana');
const AlertRule = require('../MODELS/AlertRule');
const { createApiResponse, formatRuleResponse, formatRulesListResponse } = require('../UTILS/alertRulesAdapter');

// Constantes pour les endpoints de l'API Kibana
const ALERTING_API_BASE = '/api/detection_engine/rules';

const alertRulesService = {
  /**
   * Récupère toutes les règles d'alerte
   * @param {Object} options - Options de filtrage et pagination
   * @returns {Promise<Object>} - Résultat de l'opération
   */
  async getAllRules(options = {}) {
    try {
      const { page = 1, perPage = 20, filter = '' } = options;
      
      const response = await kibanaClient.get(`/api/alerting/rules/_find`, {
        page,
        per_page: perPage,
        filter,
        sort_field: 'name',
        sort_order: 'asc'
      });
      console.log('Réponse de Kibana:', response.data);
      return createApiResponse(
        true,
        'Règles récupérées avec succès',
        {
          rules: formatRulesListResponse(response.data.data),
          pagination: {
            page,
            perPage,
            total: response.data.total,
            totalPages: Math.ceil(response.data.total / perPage)
          }
        }
      );
    } catch (error) {
      console.error('Erreur lors de la récupération des règles:', error);
      return createApiResponse(
        false,
        'Erreur lors de la récupération des règles',
        { error: error.message },
        'SERVER_ERROR'
      );
    }
  },

  /**
   * Récupère une règle d'alerte par son ID
   * @param {string} ruleId - ID de la règle
   * @returns {Promise<Object>} - Résultat de l'opération
   */
  async getRuleById(ruleId) {
  try {
    // Utilisation du endpoint correct selon la documentation
    const response = await kibanaClient.get(`/api/alerting/rule/${ruleId}`);
    
    // Vérification de la réponse selon le format documenté
    if (!response.data || !response.data.id) {
      throw { response: { status: 404 } };
    }
    
    return createApiResponse(
      true,
      'Règle récupérée avec succès',
      { rule: formatRuleResponse(response.data) }
    );
  } catch (error) {
    console.error(`Erreur lors de la récupération de la règle ${ruleId}:`, error);
    
    if (error.response?.status === 404) {
      return createApiResponse(
        false,
        'Règle non trouvée',
        { ruleId }, // Maintenu pour la cohérence avec votre frontend
        'RULE_NOT_FOUND'
      );
    }
    
    return createApiResponse(
      false,
      'Erreur lors de la récupération de la règle',
      { error: error.message },
      'SERVER_ERROR'
    );
  }
},

  /**
   * Crée une nouvelle règle d'alerte
   * @param {AlertRule} ruleData - Données de la règle
   * @returns {Promise<Object>} - Résultat de l'opération
   */
  async createRule(ruleData) {
    try {
      console.log('Données reçues pour création:', JSON.stringify(ruleData, null, 2));
      
      // Vérifier et corriger le champ 'type' si nécessaire
      
      
      
      
      console.log('Données envoyées à Kibana:', JSON.stringify(ruleData, null, 2));
      
      const response = await kibanaClient.post("/api/alerting/rule", ruleData);
      
      return createApiResponse(
        true,
        'Règle créée avec succès',
        { rule: formatRuleResponse(response.data) }
      );
    } catch (error) {
      console.error('Erreur détaillée lors de la création de la règle:', 
                    error.response?.data || error.message);
      
      if (error.response?.status === 400) {
        return createApiResponse(
          false,
          `Erreur de validation: ${error.response.data?.message || 'Données invalides'}`,
          { details: error.response.data },
          'VALIDATION_ERROR'
        );
      }
      
      return createApiResponse(
        false,
        'Erreur lors de la création de la règle',
        { error: error.message },
        'SERVER_ERROR'
      );
    }
  },

  /**
   * Met à jour une règle d'alerte existante
   * @param {string} ruleId - ID de la règle
   * @param {AlertRule} ruleData - Nouvelles données de la règle
   * @returns {Promise<Object>} - Résultat de l'opération
   */
  async updateRule(ruleId, ruleData) {
    try {
      const ruleExists = await this.getRuleById(ruleId);
      if (!ruleExists.success) {
        return ruleExists;
      }
      
      const kibanaRule = {
        ...ruleData.toKibanaFormat(),
        rule_id: ruleId
      };

      const response = await kibanaClient.put(`${ALERTING_API_BASE}?rule_id=${ruleId}`, kibanaRule);
      
      return createApiResponse(
        true,
        'Règle mise à jour avec succès',
        { rule: formatRuleResponse(response.data) }
      );
    } catch (error) {
      console.error(`Erreur lors de la mise à jour de la règle ${ruleId}:`, error);
      
      if (error.response && error.response.status === 404) {
        return createApiResponse(
          false,
          'Règle non trouvée',
          { ruleId },
          'RULE_NOT_FOUND'
        );
      }
      
      if (error.response && error.response.data && error.response.data.statusCode === 400) {
        return createApiResponse(
          false,
          `Erreur de validation: ${error.response.data.message || 'Données invalides'}`,
          { details: error.response.data },
          'VALIDATION_ERROR'
        );
      }
      
      return createApiResponse(
        false,
        'Erreur lors de la mise à jour de la règle',
        { error: error.message },
        'SERVER_ERROR'
      );
    }
  },

  /**
   * Supprime une règle d'alerte
   * @param {string} id - ID de la règle
   * @returns {Promise<Object>} - Résultat de l'opération
   */
  async deleteRule(id) {
    try {
      const ruleExists = await this.getRuleById(id);
      if (!ruleExists.success) {
        return ruleExists;
      }
      
      await kibanaClient.delete(`/api/alerting/rule/${id}`);
      console.log(`Règle ${id} supprimée avec succès`);
      return createApiResponse(
        true,
        'Règle supprimée avec succès',
        { id }
      );
    } catch (error) {
      console.error(`Erreur lors de la suppression de la règle ${id}:`, error);
      
      if (error.response && error.response.status === 404) {
        return createApiResponse(
          false,
          'Règle non trouvée',
          { id },
          'RULE_NOT_FOUND'
        );
      }
      
      return createApiResponse(
        false,
        'Erreur lors de la suppression de la règle',
        { error: error.message },
        'SERVER_ERROR'
      );
    }
  },

  /**
   * Active une règle d'alerte
   * @param {string} ruleId - ID de la règle
   * @returns {Promise<Object>} - Résultat de l'opération
   */
  async enableRule(ruleId) {
    try {
      await kibanaClient.post(`/api/alerting/rule/${ruleId}/_enable`);
      
      return createApiResponse(
        true,
        'Règle activée avec succès',
        { ruleId }
      );
    } catch (error) {
      console.error(`Erreur lors de l'activation de la règle ${ruleId}:`, error);
      
      if (error.response && error.response.status === 404) {
        return createApiResponse(
          false,
          'Règle non trouvée',
          { ruleId },
          'RULE_NOT_FOUND'
        );
      }
      
      return createApiResponse(
        false,
        'Erreur lors de l\'activation de la règle',
        { error: error.message },
        'SERVER_ERROR'
      );
    }
  },

  /**
   * Désactive une règle d'alerte
   * @param {string} ruleId - ID de la règle
   * @returns {Promise<Object>} - Résultat de l'opération
   */
  async disableRule(ruleId) {
    try {
      await kibanaClient.post(`/api/alerting/rule/${ruleId}/_disable`);
      
      return createApiResponse(
        true,
        'Règle désactivée avec succès',
        { ruleId }
      );
    } catch (error) {
      console.error(`Erreur lors de la désactivation de la règle ${ruleId}:`, error);
      
      if (error.response && error.response.status === 404) {
        return createApiResponse(
          false,
          'Règle non trouvée',
          { ruleId },
          'RULE_NOT_FOUND'
        );
      }
      
      return createApiResponse(
        false,
        'Erreur lors de la désactivation de la règle',
        { error: error.message },
        'SERVER_ERROR'
      );
    }
  }
};

module.exports = alertRulesService;