// src/CONTROLLERS/authController.js
const authService = require('../SERVICES/authService');
const { 
  adaptRegisterRequest, 
  adaptLoginRequest, 
  createApiResponse 
} = require('../UTILS/authAdapter');

const authController = {
  /**
   * Gère l'inscription d'un nouvel utilisateur
   * @param {Object} req - Requête Express
   * @param {Object} res - Réponse Express
   */
  async register(req, res) {
    try {
      console.log('Requête d\'inscription reçue:', req.body);
      
      // Adaptation et validation des données d'inscription
      const adaptedRequest = adaptRegisterRequest(req.body);
      
      // Si les données ne sont pas valides, retourner une erreur
      if (!adaptedRequest.isValid) {
        return res.status(400).json(createApiResponse(
          false,
          adaptedRequest.message,
          null,
          adaptedRequest.code
        ));
      }

      // Appel au service d'authentification avec les données validées
      const result = await authService.register(adaptedRequest.data);

      // Retourner la réponse avec le code HTTP approprié
      return res.status(result.success ? 201 : 400).json(result);
    } catch (error) {
      console.error('Erreur lors de l\'inscription:', error);
      return res.status(500).json(createApiResponse(
        false,
        'Erreur serveur lors de l\'inscription',
        { error: error.message },
        'SERVER_ERROR'
      ));
    }
  },

  /**
   * Gère la connexion d'un utilisateur
   * @param {Object} req - Requête Express
   * @param {Object} res - Réponse Express
   */
  async login(req, res) {
    try {
      console.log('Requête de connexion reçue:', req.body);
      
      // Adaptation et validation des données de connexion
      const adaptedRequest = adaptLoginRequest(req.body);
      
      // Si les données ne sont pas valides, retourner une erreur
      if (!adaptedRequest.isValid) {
        return res.status(400).json(createApiResponse(
          false,
          adaptedRequest.message,
          null,
          adaptedRequest.code
        ));
      }

      // Appel au service d'authentification avec les données validées
      const result = await authService.login(
        adaptedRequest.data.email, 
        adaptedRequest.data.password
      );

      // Retourner la réponse avec le code HTTP approprié
      return res.status(result.success ? 200 : 401).json(result);
    } catch (error) {
      console.error('Erreur lors de la connexion:', error);
      return res.status(500).json(createApiResponse(
        false,
        'Erreur serveur lors de la connexion',
        { error: error.message },
        'SERVER_ERROR'
      ));
    }
  },

  /**
   * Route protégée pour récupérer le profil utilisateur
   * @param {Object} req - Requête Express
   * @param {Object} res - Réponse Express
   */
  getProfile(req, res) {
    // L'utilisateur est déjà authentifié grâce au middleware
    return res.status(200).json(createApiResponse(
      true,
      'Profil récupéré avec succès',
      { user: req.user }
    ));
  }
};

module.exports = authController;