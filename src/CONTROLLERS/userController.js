// src/CONTROLLERS/userController.js
const userService = require('../SERVICES/userService');
const { createApiResponse, adaptUserRequest } = require('../UTILS/userAdapter');

/**
 * Adaptateur pour les requêtes de création/mise à jour d'utilisateur
 * @param {Object} requestData - Données de la requête
 * @returns {Object} - Requête adaptée avec validation
 */


const userController = {
  /**
   * Récupère tous les utilisateurs
   * @param {Object} req - Requête Express
   * @param {Object} res - Réponse Express
   */
  async getAllUsers(req, res) {
    try {
      console.log('Requête de récupération de tous les utilisateurs');
      
      // Appel au service
      const result = await userService.getAllUsers();
      
      // Retourner la réponse avec le code HTTP approprié
      return res.status(result.success ? 200 : 500).json(result);
    } catch (error) {
      console.error('Erreur lors de la récupération des utilisateurs:', error);
      return res.status(500).json(createApiResponse(
        false,
        'Erreur serveur lors de la récupération des utilisateurs',
        { error: error.message },
        'SERVER_ERROR'
      ));
    }
  },

  /**
   * Récupère un utilisateur par son ID
   * @param {Object} req - Requête Express
   * @param {Object} res - Réponse Express
   */
  async getUserById(req, res) {
    try {
      const { id } = req.params;
      console.log(`Requête de récupération de l'utilisateur ID: ${id}`);
      
      if (!id) {
        return res.status(400).json(createApiResponse(
          false,
          'ID utilisateur requis',
          null,
          'MISSING_USER_ID'
        ));
      }
      
      // Appel au service
      const result = await userService.getUserById(id);
      
      // Retourner la réponse avec le code HTTP approprié
      return res.status(result.success ? 200 : (result.code === 'USER_NOT_FOUND' ? 404 : 500)).json(result);
    } catch (error) {
      console.error('Erreur lors de la récupération de l\'utilisateur:', error);
      return res.status(500).json(createApiResponse(
        false,
        'Erreur serveur lors de la récupération de l\'utilisateur',
        { error: error.message },
        'SERVER_ERROR'
      ));
    }
  },

  /**
   * Crée un nouvel utilisateur (par l'admin)
   * @param {Object} req - Requête Express
   * @param {Object} res - Réponse Express
   */
  async createUser(req, res) {
    try {
      console.log('Requête de création d\'utilisateur reçue:', req.body);
      console.log('ID reçu pour mise à jour:', id); // Debug
      // Adaptation et validation des données
      const adaptedRequest = adaptUserRequest(req.body);
      
      // Si les données ne sont pas valides, retourner une erreur
      if (!adaptedRequest.isValid) {
        return res.status(400).json(createApiResponse(
          false,
          adaptedRequest.message,
          null,
          adaptedRequest.code
        ));
      }

      // Vérifier que le mot de passe est fourni pour la création
      if (!adaptedRequest.data.password) {
        return res.status(400).json(createApiResponse(
          false,
          'Le mot de passe est obligatoire pour créer un utilisateur',
          null,
          'PASSWORD_REQUIRED'
        ));
      }
      
      // Appel au service avec les données validées
      const result = await userService.createUser(adaptedRequest.data);
      
      // Retourner la réponse avec le code HTTP approprié
      return res.status(result.success ? 201 : 400).json(result);
    } catch (error) {
      console.error('Erreur lors de la création de l\'utilisateur:', error);
      return res.status(500).json(createApiResponse(
        false,
        'Erreur serveur lors de la création de l\'utilisateur',
        { error: error.message },
        'SERVER_ERROR'
      ));
    }
  },

  /**
   * Met à jour un utilisateur existant
   * @param {Object} req - Requête Express
   * @param {Object} res - Réponse Express
   */
  async updateUser(req, res) {
    try {
      const { id } = req.params;
      console.log(`Requête de mise à jour de l'utilisateur ID: ${id}`, req.body);
      console.log('ID reçu pour mise à jour:', id); // Debug
      if (!id) {
        return res.status(400).json(createApiResponse(
          false,
          'ID utilisateur requis',
          null,
          'MISSING_USER_ID'
        ));
      }
      
      // Adaptation et validation des données
      const adaptedRequest = adaptUserRequest(req.body);
      
      // Si les données ne sont pas valides, retourner une erreur
      if (!adaptedRequest.isValid) {
        return res.status(400).json(createApiResponse(
          false,
          adaptedRequest.message,
          null,
          adaptedRequest.code
        ));
      }
      
      // Appel au service avec les données validées
      const result = await userService.updateUser(id, adaptedRequest.data);
      
      // Retourner la réponse avec le code HTTP approprié
      return res.status(result.success ? 200 : (result.code === 'USER_NOT_FOUND' ? 404 : 400)).json(result);
    } catch (error) {
      console.error('Erreur lors de la mise à jour de l\'utilisateur:', error);
      return res.status(500).json(createApiResponse(
        false,
        'Erreur serveur lors de la mise à jour de l\'utilisateur',
        { error: error.message },
        'SERVER_ERROR'
      ));
    }
  },

  /**
   * Supprime un utilisateur existant
   * @param {Object} req - Requête Express
   * @param {Object} res - Réponse Express
   */
  async deleteUser(req, res) {
    try {
      const { id } = req.params;
      console.log(`Requête de suppression de l'utilisateur ID: ${id}`);
      
      if (!id) {
        return res.status(400).json(createApiResponse(
          false,
          'ID utilisateur requis',
          null,
          'MISSING_USER_ID'
        ));
      }
      
      // Appel au service
      const result = await userService.deleteUser(id);
      
      // Retourner la réponse avec le code HTTP approprié
      return res.status(result.success ? 200 : (result.code === 'USER_NOT_FOUND' ? 404 : 400)).json(result);
    } catch (error) {
      console.error('Erreur lors de la suppression de l\'utilisateur:', error);
      return res.status(500).json(createApiResponse(
        false,
        'Erreur serveur lors de la suppression de l\'utilisateur',
        { error: error.message },
        'SERVER_ERROR'
      ));
    }
  }
};

module.exports = userController;