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
  try {
    // Validation des champs obligatoires
    const { name, alertTypeId, params } = requestBody;
    
    if (!name || !alertTypeId || !params) {
      return {
        isValid: false,
        message: 'Champs obligatoires manquants: name, alertTypeId, params',
        code: 'MISSING_FIELDS'
      };
    }
    
    // Création d'une instance de règle d'alerte
    const alertRule = new AlertRule({
      ...requestBody,
      createdBy: userId,
      updatedBy: userId
    });
    
    // Validation de la règle
    try {
      alertRule.validate();
    } catch (error) {
      return {
        isValid: false,
        message: error.message,
        code: 'VALIDATION_ERROR'
      };
    }
    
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