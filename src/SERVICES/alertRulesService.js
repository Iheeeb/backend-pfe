// src/SERVICES/alertRulesService.js
const { kibanaClient } = require('../CONFIG/kibana');
const AlertRule = require('../MODELS/AlertRule');
const { createApiResponse, formatRuleResponse, formatRulesListResponse } = require('../UTILS/alertRulesAdapter');

// Constantes pour les endpoints de l'API Kibana
const ALERTING_API_BASE = '/alerting/rules';

const alertRulesService = {
  /**
   * Récupère toutes les règles d'alerte
   * @param {Object} options - Options de filtrage et pagination
   * @returns {Promise<Object>} - Résultat de l'opération
   */
  async getAllRules(options = {}) {
    try {
      // Paramètres pour le filtrage et la pagination
      const { page = 1, perPage = 20, filter = '', sortField = 'name', sortOrder = 'asc' } = options;
      
      // Construction des paramètres de requête
      const params = new URLSearchParams({
        page,
        per_page: perPage,
        sort_field: sortField,
        sort_order: sortOrder
      });
      
      if (filter) {
        params.append('filter', filter);
      }
      
      // Requête à l'API Kibana
      const response = await kibanaClient.get(`${ALERTING_API_BASE}?${params.toString()}`);
      
      // Formatage des données
      const rules = formatRulesListResponse(response.data.data);
      const total = response.data.total || response.data.data.length;
      
      return createApiResponse(
        true,
        'Règles récupérées avec succès',
        {
          rules,
          pagination: {
            page,
            perPage,
            total,
            totalPages: Math.ceil(total / perPage)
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
      // Requête à l'API Kibana
      const response = await kibanaClient.get(`${ALERTING_API_BASE}/${ruleId}`);
      
      // Formatage des données
      const rule = formatRuleResponse(response.data);
      
      return createApiResponse(
        true,
        'Règle récupérée avec succès',
        { rule }
      );
    } catch (error) {
      console.error(`Erreur lors de la récupération de la règle ${ruleId}:`, error);
      
      // Gestion spécifique des erreurs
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
      // Conversion au format Kibana
      const kibanaRule = ruleData.toKibanaFormat();
      
      // Requête à l'API Kibana
      const response = await kibanaClient.post(ALERTING_API_BASE, kibanaRule);
      
      // Formatage des données
      const createdRule = formatRuleResponse(response.data);
      
      return createApiResponse(
        true,
        'Règle créée avec succès',
        { rule: createdRule }
      );
    } catch (error) {
      console.error('Erreur lors de la création de la règle:', error);
      
      // Gestion spécifique des erreurs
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
      // Vérifier si la règle existe
      const ruleExists = await this.getRuleById(ruleId);
      if (!ruleExists.success) {
        return ruleExists; // Retourne l'erreur si la règle n'existe pas
      }
      
      // Conversion au format Kibana
      const kibanaRule = ruleData.toKibanaFormat();
      
      // Requête à l'API Kibana
      const response = await kibanaClient.put(`${ALERTING_API_BASE}/${ruleId}`, kibanaRule);
      
      // Formatage des données
      const updatedRule = formatRuleResponse(response.data);
      
      return createApiResponse(
        true,
        'Règle mise à jour avec succès',
        { rule: updatedRule }
      );
    } catch (error) {
      console.error(`Erreur lors de la mise à jour de la règle ${ruleId}:`, error);
      
      // Gestion spécifique des erreurs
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
   * @param {string} ruleId - ID de la règle
   * @returns {Promise<Object>} - Résultat de l'opération
   */
  async deleteRule(ruleId) {
    try {
      // Vérifier si la règle existe
      const ruleExists = await this.getRuleById(ruleId);
      if (!ruleExists.success) {
        return ruleExists; // Retourne l'erreur si la règle n'existe pas
      }
      
      // Requête à l'API Kibana
      await kibanaClient.delete(`${ALERTING_API_BASE}/${ruleId}`);
      
      return createApiResponse(
        true,
        'Règle supprimée avec succès',
        { ruleId }
      );
    } catch (error) {
      console.error(`Erreur lors de la suppression de la règle ${ruleId}:`, error);
      
      // Gestion spécifique des erreurs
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
      // Requête à l'API Kibana
      await kibanaClient.post(`${ALERTING_API_BASE}/${ruleId}/_enable`);
      
      return createApiResponse(
        true,
        'Règle activée avec succès',
        { ruleId }
      );
    } catch (error) {
      console.error(`Erreur lors de l'activation de la règle ${ruleId}:`, error);
      
      // Gestion spécifique des erreurs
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
      // Requête à l'API Kibana
      await kibanaClient.post(`${ALERTING_API_BASE}/${ruleId}/_disable`);
      
      return createApiResponse(
        true,
        'Règle désactivée avec succès',
        { ruleId }
      );
    } catch (error) {
      console.error(`Erreur lors de la désactivation de la règle ${ruleId}:`, error);
      
      // Gestion spécifique des erreurs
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