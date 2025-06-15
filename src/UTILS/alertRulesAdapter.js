// src/UTILS/alertRulesAdapter.js
const AlertRule = require('../MODELS/AlertRule');

/**
 * Crée une réponse API standardisée
 */
const createApiResponse = (success, message, data = null, code = null) => ({
  success,
  message,
  data,
  code
});

/**
 * Valide et adapte une requête de création de règle depuis le front
 */
const adaptCreateRuleRequest = (requestBody, userId) => {
  try {
    // Champs minimum requis pour Kibana
    const {
      name,
      consumer,
      schedule,
      rule_type_id,
      enabled,
      params,
      actions,
      tags,
      alert_delay
    } = requestBody;

    // Validation rapide
    if (!name || !rule_type_id || !params) {
      return {
        isValid: false,
        message: "Champs obligatoires manquants (name, rule_type_id, params)",
        code: "MISSING_FIELDS"
      };
    }

    // Actions doivent avoir le bon format
    const actionsArr = Array.isArray(actions) ? actions.map(act => ({
      group: act.group,
      id: act.id,
      params: act.params,
      frequency: act.frequency
    })) : [];

    // Contruit l'objet prêt à être envoyé à Kibana
    const adaptedData = {
      name,
      consumer: consumer || 'monitoring',
      schedule: schedule || { interval: '1m' },
      rule_type_id,
      enabled: typeof enabled === 'boolean' ? enabled : true,
      params,
      actions: actionsArr,
      tags: tags || [],
      alert_delay: alert_delay || { active: 1 },
    };

    return {
      isValid: true,
      data: adaptedData
    };
  } catch (error) {
    return {
      isValid: false,
      message:` Erreur lors de ladaptation de la requête: ${error.message}`,
      code: 'REQUEST_ADAPTATION_ERROR'
    };
  }
};

/**
 * Adapte les données de mise à jour d'une règle en format standard
 */
const adaptUpdateRuleRequest = (requestBody, userId) => {
  try {
    // On reprend la logique de création, mais en mettant à jour les champs et l'audit
    const {
      name,
      consumer,
      schedule,
      rule_type_id,
      enabled,
      params,
      actions,
      tags,
      alert_delay
    } = requestBody;

    const actionsArr = Array.isArray(actions) ? actions.map(act => ({
      group: act.group,
      id: act.id,
      params: act.params,
      frequency: act.frequency
    })) : [];

    const alertRule = new AlertRule({
      name,
      consumer: consumer || 'monitoring',
      schedule: schedule || { interval: '1m' },
      rule_type_id,
      enabled: typeof enabled === 'boolean' ? enabled : true,
      params,
      actions: actionsArr,
      tags: tags || [],
      alert_delay: alert_delay || { active: 1 },
      updatedBy: userId,
      updatedAt: new Date().toISOString()
    });

    return {
      isValid: true,
      data: alertRule
    };
  } catch (error) {
    return {
      isValid: false,
      message: `Erreur lors de ladaptation de la requête: ${error.message}`,
      code: 'REQUEST_ADAPTATION_ERROR'
    };
  }
};

/**
 * Formate la réponse d'une règle pour l'API
 */
const formatRuleResponse = (kibanaRule) => {
  if (!kibanaRule) return null;
  return AlertRule.fromKibanaResponse(kibanaRule);
};

/**
 * Formate la liste des règles pour l'API
 */
const formatRulesListResponse = (kibanaRules = []) =>
  kibanaRules.map(rule => formatRuleResponse(rule));

module.exports = {
  createApiResponse,
  adaptCreateRuleRequest,
  adaptUpdateRuleRequest,
  formatRuleResponse,
  formatRulesListResponse
};