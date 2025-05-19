// src/SERVICES/userService.js
const { elasticClient } = require('../CONFIG/elasticsearch');
const User = require('../MODELS/User');
const { hashPassword } = require('../UTILS/passwordUtils');
const { createApiResponse, formatUserResponse, formatUsersListResponse } = require('../UTILS/userAdapter');
// Configuration
const USERS_INDEX = 'monitoring-users';

const userService = {
  /**
   * Récupère tous les utilisateurs
   * @returns {Promise<Object>} - Liste des utilisateurs
   */
  async getAllUsers() {
    try {
      const response = await elasticClient.search({
        index: USERS_INDEX,
        size: 100, // Ajustez selon vos besoins
        body: {
          query: {
            match_all: {}
          },
          _source: {
            excludes: ['password'] // Exclure les mots de passe des résultats
          }
        }
      });

      const hits = response.hits || (response.body && response.body.hits);
      if (!hits || !hits.hits) {
        return createApiResponse(
          true,
          'Aucun utilisateur trouvé',
          { users: [] }
        );
      }

      const users = hits.hits.map(hit => {
        const userData = hit._source;
        userData.id = hit._id;
        return userData;
      });

      // Utilisation du formatter pour standardiser la liste d'utilisateurs
      const formattedUsers = formatUsersListResponse(users);

      return createApiResponse(
        true,
        'Utilisateurs récupérés avec succès',
        formattedUsers
      );
    } catch (error) {
      console.error('Erreur userService.getAllUsers:', error);
      return createApiResponse(
        false,
        'Erreur technique lors de la récupération des utilisateurs',
        { error: error.message },
        'SERVER_ERROR'
      );
    }
  },

  /**
   * Récupère un utilisateur par son ID
   * @param {string} userId - ID de l'utilisateur à récupérer
   * @returns {Promise<Object>} - Détails de l'utilisateur
   */
  async getUserById(userId) {
    try {
      const response = await elasticClient.get({
        index: USERS_INDEX,
        id: userId
      });

      if (!response || !response._source) {
        return createApiResponse(
          false,
          'Utilisateur non trouvé',
          null,
          'USER_NOT_FOUND'
        );
      }

      const userData = response._source;
      userData.id = response._id;
      
      // Exclure le mot de passe
      const { password, ...userWithoutPassword } = userData;

      // Utilisation du formatter pour standardiser la réponse utilisateur
      const formattedUser = formatUserResponse(userWithoutPassword);

      return createApiResponse(
        true,
        'Utilisateur récupéré avec succès',
        formattedUser
      );
    } catch (error) {
      console.error('Erreur userService.getUserById:', error);
      
      if (error.statusCode === 404) {
        return createApiResponse(
          false,
          'Utilisateur non trouvé',
          null,
          'USER_NOT_FOUND'
        );
      }
      
      return createApiResponse(
        false,
        'Erreur technique lors de la récupération de l\'utilisateur',
        { error: error.message },
        'SERVER_ERROR'
      );
    }
  },

  /**
   * Crée un nouvel utilisateur (par l'admin)
   * @param {Object} userData - Données du nouvel utilisateur
   * @returns {Promise<Object>} - Résultat de l'opération
   */
  async createUser(userData) {
    try {
      // 1. Vérification de l'existence de l'utilisateur
      const [userExists, usernameExists] = await Promise.all([
        this._findUserByEmail(userData.email),
        this._findUserByUsername(userData.username)
      ]);

      if (userExists) {
        return createApiResponse(
          false, 
          'Un utilisateur avec cet email existe déjà',
          null,
          'EMAIL_EXISTS'
        );
      }

      if (usernameExists) {
        return createApiResponse(
          false, 
          'Ce nom d\'utilisateur est déjà pris',
          null,
          'USERNAME_EXISTS'
        );
      }

      // 2. Hachage du mot de passe
      const hashedPassword = await hashPassword(userData.password);

      // 3. Préparation du document
      const userDoc = {
        username: userData.username,
        email: userData.email,
        password: hashedPassword,
        role: userData.role || 'viewer',
        createdAt: new Date().toISOString(),
        lastConnection: null,
        active: true
      };

      // 4. Insertion dans Elasticsearch
      const result = await elasticClient.index({
        index: USERS_INDEX,
        body: userDoc,
        refresh: 'wait_for'
      });
  
      const id = result._id || (result.body && result.body._id);
      
      // Exclure le mot de passe de la réponse
      const { password, ...userWithoutPassword } = userDoc;
      userWithoutPassword.id = id;
      
      // Utilisation du formatter pour standardiser la réponse utilisateur
      const formattedUser = formatUserResponse(userWithoutPassword);
  
      return createApiResponse(
        true,
        'Utilisateur créé avec succès',
        formattedUser
      );
    } catch (error) {
      console.error('Erreur userService.createUser:', error);
      return createApiResponse(
        false,
        'Erreur technique lors de la création de l\'utilisateur',
        { error: error.message },
        'SERVER_ERROR'
      );
    }
  },

  /**
   * Met à jour un utilisateur existant
   * @param {string} userId - ID de l'utilisateur à mettre à jour
   * @param {Object} userData - Nouvelles données de l'utilisateur
   * @returns {Promise<Object>} - Résultat de l'opération
   */
  async updateUser(userId, userData) {
    try {
      // 1. Vérifier que l'utilisateur existe
      const userExists = await elasticClient.exists({
        index: USERS_INDEX,
        id: userId
      });

      if (!userExists || !userExists.body) {
        return createApiResponse(
          false,
          'Utilisateur non trouvé',
          null,
          'USER_NOT_FOUND'
        );
      }

      // 2. Préparer les données à mettre à jour
      const updateDoc = { ...userData };
      delete updateDoc.id; // S'assurer que l'ID n'est pas inclus

      // 3. Si le mot de passe est fourni, le hasher
      if (updateDoc.password) {
        updateDoc.password = await hashPassword(updateDoc.password);
      }

      // 4. Mettre à jour dans Elasticsearch
      await elasticClient.update({
        index: USERS_INDEX,
        id: userId,
        body: {
          doc: updateDoc
        },
        refresh: 'wait_for'
      });

      // 5. Récupérer l'utilisateur mis à jour
      const updatedUserResponse = await this.getUserById(userId);
      
      // La réponse est déjà formatée par getUserById qui utilise formatUserResponse
      return updatedUserResponse;
    } catch (error) {
      console.error('Erreur userService.updateUser:', error);
      return createApiResponse(
        false,
        'Erreur technique lors de la mise à jour de l\'utilisateur',
        { error: error.message },
        'SERVER_ERROR'
      );
    }
  },

  /**
   * Supprime un utilisateur existant
   * @param {string} userId - ID de l'utilisateur à supprimer
   * @returns {Promise<Object>} - Résultat de l'opération
   */
  async deleteUser(userId) {
    try {
      // 1. Vérifier que l'utilisateur existe
      const userExists = await elasticClient.exists({
        index: USERS_INDEX,
        id: userId
      });

      if (!userExists || !userExists.body) {
        return createApiResponse(
          false,
          'Utilisateur non trouvé',
          null,
          'USER_NOT_FOUND'
        );
      }

      // 2. Supprimer l'utilisateur
      await elasticClient.delete({
        index: USERS_INDEX,
        id: userId,
        refresh: 'wait_for'
      });

      return createApiResponse(
        true,
        'Utilisateur supprimé avec succès',
        null
      );
    } catch (error) {
      console.error('Erreur userService.deleteUser:', error);
      return createApiResponse(
        false,
        'Erreur technique lors de la suppression de l\'utilisateur',
        { error: error.message },
        'SERVER_ERROR'
      );
    }
  },

  /**
   * Recherche un utilisateur par email
   * @private
   * @param {string} email - Email à rechercher
   * @returns {Promise<User|null>} - Utilisateur trouvé ou null
   */
  async _findUserByEmail(email) {
    try {
      const response = await elasticClient.search({
        index: USERS_INDEX,
        size: 1,
        body: {
          query: {
            term: { "email": email }
          }
        },
        timeout: '2s'
      });
  
      const hits = response.hits || (response.body && response.body.hits);
      if (!hits || !hits.hits || hits.hits.length === 0) {
        return null;
      }
      
      const userData = hits.hits[0]._source;
      userData.id = hits.hits[0]._id;
      
      return userData;
    } catch (error) {
      console.error('Erreur recherche email:', error);
      return null;
    }
  },

  /**
   * Recherche un utilisateur par nom d'utilisateur
   * @private
   * @param {string} username - Nom d'utilisateur à rechercher
   * @returns {Promise<User|null>} - Utilisateur trouvé ou null
   */
  async _findUserByUsername(username) {
    try {
      const response = await elasticClient.search({
        index: USERS_INDEX,
        body: {
          query: {
            term: { username: username }
          }
        }
      });
  
      const hits = response.hits || (response.body && response.body.hits);
      if (!hits || !hits.total?.value === 0 || !hits.hits || hits.hits.length === 0) {
        return null;
      }
  
      const userData = hits.hits[0]._source;
      userData.id = hits.hits[0]._id;
      
      return userData;
    } catch (error) {
      console.error('Erreur lors de la recherche par nom d\'utilisateur:', error);
      return null;
    }
  }
};

module.exports = userService;