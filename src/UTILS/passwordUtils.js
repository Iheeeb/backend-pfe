// src/UTILS/passwordUtils.js
const bcrypt = require('bcryptjs');

// Configuration
const SALT_ROUNDS = 10;

/**
 * Utilitaires pour la gestion des mots de passe
 */
const passwordUtils = {
  /**
   * Hashe un mot de passe en utilisant bcrypt
   * @param {string} password - Mot de passe en clair à hasher
   * @returns {Promise<string>} - Mot de passe hashé
   */
  async hashPassword(password) {
    try {
      const salt = await bcrypt.genSalt(SALT_ROUNDS);
      const hashedPassword = await bcrypt.hash(password, salt);
      return hashedPassword;
    } catch (error) {
      console.error('Erreur lors du hashage du mot de passe:', error);
      throw new Error('Échec du hashage du mot de passe');
    }
  },

  /**
   * Vérifie si un mot de passe correspond à sa version hashée
   * @param {string} password - Mot de passe en clair
   * @param {string} hashedPassword - Version hashée du mot de passe
   * @returns {Promise<boolean>} - True si le mot de passe correspond, sinon False
   */
  async comparePassword(password, hashedPassword) {
    try {
      return await bcrypt.compare(password, hashedPassword);
    } catch (error) {
      console.error('Erreur lors de la comparaison des mots de passe:', error);
      return false;
    }
  },

  /**
   * Valide la robustesse d'un mot de passe
   * @param {string} password - Mot de passe à valider
   * @returns {Object} - Résultat de la validation avec message
   */
  validatePasswordStrength(password) {
    // Minimum 8 caractères
    if (password.length < 8) {
      return {
        isValid: false,
        message: 'Le mot de passe doit contenir au moins 8 caractères'
      };
    }

    // Au moins une lettre majuscule
    if (!/[A-Z]/.test(password)) {
      return {
        isValid: false,
        message: 'Le mot de passe doit contenir au moins une lettre majuscule'
      };
    }

    // Au moins une lettre minuscule
    if (!/[a-z]/.test(password)) {
      return {
        isValid: false,
        message: 'Le mot de passe doit contenir au moins une lettre minuscule'
      };
    }

    // Au moins un chiffre
    if (!/\d/.test(password)) {
      return {
        isValid: false,
        message: 'Le mot de passe doit contenir au moins un chiffre'
      };
    }

    // Au moins un caractère spécial
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      return {
        isValid: false,
        message: 'Le mot de passe doit contenir au moins un caractère spécial'
      };
    }

    return {
      isValid: true,
      message: 'Mot de passe valide'
    };
  }
};

module.exports = passwordUtils;