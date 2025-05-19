// src/UTILS/authAdapter.js
/**
 * Adaptateur pour transformer les requêtes d'authentification en objets métier
 */
const { validatePasswordStrength } = require('./passwordUtils');
const { createApiResponse } = require('./requestAdapter');

/**
 * Adapte les données d'inscription en un format standard
 * @param {Object} requestBody - Corps de la requête HTTP d'inscription
 * @returns {Object} - Données d'utilisateur standardisées et validées
 */
const adaptRegisterRequest = (requestBody) => {
  const { username, email, password, role } = requestBody;
  
  // Validation des données obligatoires
  if (!username || !email || !password) {
    return {
      isValid: false,
      message: 'Tous les champs obligatoires doivent être remplis',
      code: 'MISSING_FIELDS'
    };
  }

  // Validation de l'email
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return {
      isValid: false,
      message: 'Format d\'email invalide',
      code: 'INVALID_EMAIL'
    };
  }

  // Validation de la force du mot de passe
  const passwordValidation = validatePasswordStrength(password);
  if (!passwordValidation.isValid) {
    return {
      isValid: false,
      message: passwordValidation.message,
      code: 'WEAK_PASSWORD'
    };
  }

  // Retourne les données validées
  return {
    isValid: true,
    data: {
      username,
      email,
      password,
      role: role || 'agent' // Rôle par défaut si non spécifié
    }
  };
};

/**
 * Adapte les données de connexion en un format standard
 * @param {Object} requestBody - Corps de la requête HTTP de connexion
 * @returns {Object} - Données de connexion standardisées et validées
 */
const adaptLoginRequest = (requestBody) => {
  const { email, password } = requestBody;
  
  // Validation des données obligatoires
  if (!email || !password) {
    return {
      isValid: false,
      message: 'Email et mot de passe sont requis',
      code: 'MISSING_CREDENTIALS'
    };
  }

  // Validation de l'email
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return {
      isValid: false,
      message: 'Format d\'email invalide',
      code: 'INVALID_EMAIL'
    };
  }

  // Retourne les données validées
  return {
    isValid: true,
    data: { email, password }
  };
};

/**
 * Formate la réponse utilisateur (sans données sensibles)
 * @param {Object} userData - Données complètes de l'utilisateur
 * @returns {Object} - Données utilisateur filtrées pour l'API
 */
const formatUserResponse = (userData) => {
  // Éviter de renvoyer des informations sensibles comme le mot de passe
  const { password, ...safeUserData } = userData;
  
  return safeUserData;
};

module.exports = {
  adaptRegisterRequest,
  adaptLoginRequest,
  formatUserResponse,
  createApiResponse // Ré-export pour facilité d'utilisation
};