// src/UTILS/alertRulesAdapter.js
const AlertRule = require('../MODELS/AlertRule');

/**
 * Crée une réponse API standardisée
 */
const createApiResponse = (success, message, data = null, code = null) => {
  return {
    success,
    message,
    data,
    code
  };
};

/**
 * Adapte les données de création d'une règle en format standard
 */
const adaptCreateRuleRequest = (requestBody, userId) => {
  // Validation basique
  if (!requestBody.name || !requestBody.rule_type_id) {
    return {
      isValid: false,
      message: 'Champs obligatoires manquants',
      code: 'MISSING_FIELDS'
    };
  }

  // Ajout des champs requis s'ils n'existent pas déjà
  const adaptedData = {
    ...requestBody,
    // Assurer que ces champs existent pour Kibana
    params: requestBody.params || {},
    consumer: requestBody.consumer || 'monitoring',
    schedule: requestBody.schedule || { interval: '1m' },
    notify_when: requestBody.notify_when || 'onActiveAlert'
    // Traçabilité
  };

  return {
    isValid: true,
    data: adaptedData
  };
};

/**
 * Adapte les données de mise à jour d'une règle en format standard
 */
const adaptUpdateRuleRequest = (requestBody, userId) => {
  try {
    // Pas besoin de tous les champs obligatoires pour une mise à jour
    const alertRule = new AlertRule({
      ...requestBody,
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
      message: `Erreur lors de l'adaptation de la requête: ${error.message}`,
      code: 'REQUEST_ADAPTATION_ERROR'
    };
  }
};

/**
 * Formate la réponse d'une règle pour l'API
 */
const formatRuleResponse = (kibanaRule) => {
  if (!kibanaRule) return null;
  
  // Conversion du format Kibana au format API
  return AlertRule.fromKibanaResponse(kibanaRule);
};

/**
 * Formate la liste des règles pour l'API
 */
const formatRulesListResponse = (kibanaRules = []) => {
  return kibanaRules.map(rule => formatRuleResponse(rule));
};

module.exports = {
  createApiResponse,
  adaptCreateRuleRequest,
  adaptUpdateRuleRequest,
  formatRuleResponse,
  formatRulesListResponse
};