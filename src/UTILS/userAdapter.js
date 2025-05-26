// src/UTILS/userAdapter.js
/**
 * Adaptateur pour les opérations CRUD sur les utilisateurs
 */

/**
 * Crée une réponse API standardisée
 * @param {boolean} success - Indique si l'opération a réussi
 * @param {string} message - Message descriptif
 * @param {Object} data - Données à retourner (optionnel)
 * @param {string} code - Code d'erreur spécifique (optionnel)
 * @returns {Object} - Réponse API standardisée
 */
const createApiResponse = (success, message, data = null, code = null) => {
    const response = {
      success,
      message,
      timestamp: new Date().toISOString()
    };
    
    if (data !== null) {
      response.data = data;
    }
    
    if (code !== null) {
      response.code = code;
    }
    
    return response;
  };
  
  /**
   * Adapte et valide les données de création/mise à jour d'un utilisateur
   * @param {Object} requestData - Données de la requête
   * @returns {Object} - Requête adaptée avec validation
   */
  const adaptUserRequest = (requestData) => {
    // Validation des champs obligatoires
    if (!requestData.username || !requestData.email) {
      return {
        isValid: false,
        message: 'Le nom d\'utilisateur et l\'email sont obligatoires',
        code: 'MISSING_REQUIRED_FIELDS'
      };
    }
  
    // Normalisation des données
    const normalizedData = {
      ...requestData,
      email: requestData.email.toLowerCase().trim(),
      username: requestData.username.trim()
    };
  
    // Validation de l'email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(normalizedData.email)) {
      return {
        isValid: false,
        message: 'Format d\'email invalide',
        code: 'INVALID_EMAIL_FORMAT'
      };
    }
  
    // Si un mot de passe est fourni, vérifier sa longueur
    if (normalizedData.password && normalizedData.password.length < 6) {
      return {
        isValid: false,
        message: 'Le mot de passe doit contenir au moins 6 caractères',
        code: 'PASSWORD_TOO_SHORT'
      };
    }
  
    // Validation du rôle si fourni
    const validRoles = ['admin', 'editor', 'viewer','user'];
    if (normalizedData.role && !validRoles.includes(normalizedData.role)) {
      return {
        isValid: false,
        message: 'Rôle invalide. Les rôles autorisés sont: admin, editor, viewer',
        code: 'INVALID_ROLE'
      };
    }
  
    return {
      isValid: true,
      data: normalizedData
    };
  };
  
  /**
   * Formate la réponse utilisateur (supprime les données sensibles)
   * @param {Object} userData - Données complètes de l'utilisateur
   * @returns {Object} - Données utilisateur filtrées pour l'API
   */
  const formatUserResponse = (userData) => {
    // Supprimer les informations sensibles
    const { password, ...safeUserData } = userData;
    
    return safeUserData;
  };
  
  /**
   * Formate une liste d'utilisateurs
   * @param {Array} users - Liste des utilisateurs
   * @returns {Array} - Liste formatée sans données sensibles
   */
  const formatUsersListResponse = (users) => {
    return users.map(user => formatUserResponse(user));
  };
  
  /**
   * Valide l'ID utilisateur
   * @param {string} userId - ID à valider
   * @returns {Object} - Résultat de la validation
   */
  const validateUserId = (userId) => {
    if (!userId) {
      return {
        isValid: false,
        message: 'ID utilisateur requis',
        code: 'MISSING_USER_ID'
      };
    }
  
    // Validation format ID (optionnel selon votre système)
    if (typeof userId !== 'string' || userId.length === 0) {
      return {
        isValid: false,
        message: 'Format d\'ID utilisateur invalide',
        code: 'INVALID_USER_ID_FORMAT'
      };
    }
  
    return {
      isValid: true,
      data: userId
    };
  };
  
  module.exports = {
    createApiResponse,
    adaptUserRequest,
    formatUserResponse,
    formatUsersListResponse,
    validateUserId
  };