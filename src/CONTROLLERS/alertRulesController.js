// src/CONTROLLERS/alertRulesController.js
const alertRulesService = require('../SERVICES/alertRulesService');
const { 
  adaptCreateRuleRequest, 
  adaptUpdateRuleRequest, 
  createApiResponse 
} = require('../UTILS/alertRulesAdapter');

const alertRulesController = {
  /**
   * Récupère toutes les règles d'alerte
   * @param {Object} req - Requête Express
   * @param {Object} res - Réponse Express
   */
  async getAllRules(req, res) {
    try {
      console.log('Requête de récupération des règles reçue');
      
      // Extraction des paramètres de requête
      const options = {
        page: parseInt(req.query.page) || 1,
        perPage: parseInt(req.query.perPage) || 20,
        filter: req.query.filter || '',
        sortField: req.query.sortField || 'name',
        sortOrder: req.query.sortOrder || 'asc'
      };
      
      // Appel au service
      const result = await alertRulesService.getAllRules(options);
      
      // Retourner la réponse
      return res.status(result.success ? 200 : 500).json(result);
    } catch (error) {
      console.error('Erreur lors de la récupération des règles:', error);
      return res.status(500).json(createApiResponse(
        false,
        'Erreur serveur lors de la récupération des règles',
        { error: error.message },
        'SERVER_ERROR'
      ));
    }
  },

  /**
   * Récupère une règle d'alerte par son ID
   * @param {Object} req - Requête Express
   * @param {Object} res - Réponse Express
   */
  async getRuleById(req, res) {
    try {
      const { ruleId } = req.params;
      console.log(`Requête de récupération de la règle ${ruleId} reçue`);
      
      // Appel au service
      const result = await alertRulesService.getRuleById(ruleId);
      
      // Retourner la réponse avec le code HTTP approprié
      return res.status(result.success ? 200 : (result.code === 'RULE_NOT_FOUND' ? 404 : 500)).json(result);
    } catch (error) {
      console.error('Erreur lors de la récupération de la règle:', error);
      return res.status(500).json(createApiResponse(
        false,
        'Erreur serveur lors de la récupération de la règle',
        { error: error.message },
        'SERVER_ERROR'
      ));
    }
  },

  /**
   * Crée une nouvelle règle d'alerte
   * @param {Object} req - Requête Express
   * @param {Object} res - Réponse Express
   */
  async createRule(req, res) {
    try {
      console.log('Requête de création de règle reçue:', req.body);
      
      // Adaptation et validation des données
      const userId = req.user ? req.user.id : 'system';
      const adaptedRequest = adaptCreateRuleRequest(req.body, userId);
      
      // Si les données ne sont pas valides, retourner une erreur
      if (!adaptedRequest.isValid) {
        return res.status(400).json(createApiResponse(
          false,
          adaptedRequest.message,
          null,
          adaptedRequest.code
        ));
      }

      // Appel au service
      const result = await alertRulesService.createRule(adaptedRequest.data);
      
      // Retourner la réponse avec le code HTTP approprié
      return res.status(result.success ? 201 : 400).json(result);
    } catch (error) {
      console.error('Erreur lors de la création de la règle:', error);
      return res.status(500).json(createApiResponse(
        false,
        'Erreur serveur lors de la création de la règle',
        { error: error.message },
        'SERVER_ERROR'
      ));
    }
  },

  /**
   * Met à jour une règle d'alerte existante
   * @param {Object} req - Requête Express
   * @param {Object} res - Réponse Express
   */
  async updateRule(req, res) {
    try {
      const { ruleId } = req.params;
      console.log(`Requête de mise à jour de la règle ${ruleId} reçue:`, req.body);
      
      // Adaptation et validation des données
      const userId = req.user ? req.user.id : 'system';
      const adaptedRequest = adaptUpdateRuleRequest(req.body, userId);
      
      // Si les données ne sont pas valides, retourner une erreur
      if (!adaptedRequest.isValid) {
        return res.status(400).json(createApiResponse(
          false,
          adaptedRequest.message,
          null,
          adaptedRequest.code
        ));
      }

      // Appel au service
      const result = await alertRulesService.updateRule(ruleId, adaptedRequest.data);
      
      // Retourner la réponse avec le code HTTP approprié
      return res.status(result.success ? 200 : (result.code === 'RULE_NOT_FOUND' ? 404 : 400)).json(result);
    } catch (error) {
      console.error('Erreur lors de la mise à jour de la règle:', error);
      return res.status(500).json(createApiResponse(
        false,
        'Erreur serveur lors de la mise à jour de la règle',
        { error: error.message },
        'SERVER_ERROR'
      ));
    }
  },

  /**
   * Supprime une règle d'alerte
   * @param {Object} req - Requête Express
   * @param {Object} res - Réponse Express
   */
  async deleteRule(req, res) {
    try {
      console.log('Requête de suppression de règle reçueeee:', req.params);
      const { id } = req.params;
      console.log(`Requête de suppression de la règle ${id} reçue`);
      
      // Appel au service
      const result = await alertRulesService.deleteRule(id);
      
      // Retourner la réponse avec le code HTTP approprié
      return res.status(result.success ? 200 : (result.code === 'RULE_NOT_FOUND' ? 404 : 500)).json(result);
    } catch (error) {
      console.error('Erreur lors de la suppression de la règle:', error);
      return res.status(500).json(createApiResponse(
        false,
        'Erreur serveur lors de la suppression de la règle',
        { error: error.message },
        'SERVER_ERROR'
      ));
    }
  },

  /**
   * Active une règle d'alerte
   * @param {Object} req - Requête Express
   * @param {Object} res - Réponse Express
   */
  async enableRule(req, res) {
    try {
      const { ruleId } = req.params;
      console.log(req.params);
      console.log(`Requête d'activation de la règle ${ruleId} reçue`);
      
      // Appel au service
      const result = await alertRulesService.enableRule(ruleId);
      
      // Retourner la réponse avec le code HTTP approprié
      return res.status(result.success ? 200 : (result.code === 'RULE_NOT_FOUND' ? 404 : 500)).json(result);
    } catch (error) {
      console.error('Erreur lors de l\'activation de la règle:', error);
      return res.status(500).json(createApiResponse(
        false,
        'Erreur serveur lors de l\'activation de la règle',
        { error: error.message },
        'SERVER_ERROR'
      ));
    }
  },

  /**
   * Désactive une règle d'alerte
   * @param {Object} req - Requête Express
   * @param {Object} res - Réponse Express
   */
  async disableRule(req, res) {
    try {
      const { ruleId } = req.params;
      console.log(`Requête de désactivation de la règle ${ruleId} reçue:`, req.body);
      console.log(`Requête de désactivation de la règle ${ruleId} reçue`);
      
      // Appel au service
      const result = await alertRulesService.disableRule(ruleId);
      
      // Retourner la réponse avec le code HTTP approprié
      return res.status(result.success ? 200 : (result.code === 'RULE_NOT_FOUND' ? 404 : 500)).json(result);
    } catch (error) {
      console.error('Erreur lors de la désactivation de la règle:', error);
      return res.status(500).json(createApiResponse(
        false,
        'Erreur serveur lors de la désactivation de la règle',
        { error: error.message },
        'SERVER_ERROR'
      ));
    }
  }
};

module.exports = alertRulesController;