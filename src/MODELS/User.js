// src/models/User.js
class User {
  /**
   * Crée une instance d'utilisateur
   * @param {Object} userData - Données de l'utilisateur
   * @param {string} userData.username - Nom d'utilisateur unique
   * @param {string} userData.email - Email de l'utilisateur (unique)
   * @param {string} userData.password - Mot de passe haché
   * @param {string} userData.role - Rôle de l'utilisateur
   * @param {Date|string} [userData.createdAt] - Date de création du compte
   * @param {Date|string} [userData.lastLogin] - Dernière connexion
   * @param {boolean} [userData.active] - Statut du compte
   */
  constructor(userData) {
    this.username = userData.username;
    this.email = userData.email;
    this.password = userData.password;
    this.role = userData.role || 'viewer';
    this.createdAt = userData.createdAt ? new Date(userData.createdAt) : new Date();
    this.lastLogin = userData.lastLogin ? new Date(userData.lastLogin) : null;
    this.active = userData.active !== undefined ? userData.active : true;
  }
}

module.exports = User;