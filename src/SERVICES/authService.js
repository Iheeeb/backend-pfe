// src/SERVICES/authService.js
const { elasticClient } = require('../CONFIG/elasticsearch');
const User = require('../MODELS/User');
const { hashPassword, comparePassword } = require('../UTILS/passwordUtils');
const { generateToken } = require('../UTILS/jwtUtils');
const { createApiResponse, formatUserResponse } = require('../UTILS/authAdapter');

// Configuration
const USERS_INDEX = 'monitoring-users';

const authService = {
  /**
   * Inscrit un nouvel utilisateur
   * @param {Object} userData - Données du nouvel utilisateur
   * @returns {Promise<Object>} - Résultat de l'opération
   */
  async register(userData) {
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
  
      console.log('Résultat insertion:', JSON.stringify(result, null, 2));
      
      // Adaptez selon la structure réelle de la réponse
      const id = result._id || (result.body && result.body._id);
  
      return createApiResponse(
        true,
        'Inscription réussie',
        {
          id: id,
          email: userData.email,
          username: userData.username
        }
      );
    } catch (error) {
      console.error('Erreur authService.register:', error);
      return createApiResponse(
        false,
        'Erreur technique lors de l\'inscription',
        { error: error.message },
        'SERVER_ERROR'
      );
    }
  },

  /**
   * Authentifie un utilisateur
   * @param {string} email - Email de l'utilisateur
   * @param {string} password - Mot de passe en clair
   * @returns {Promise<Object>} - Résultat de l'authentification avec token JWT si succès
   */
  async login(email, password) {
    try {
      // Rechercher l'utilisateur par email
      const user = await this._findUserByEmail(email);
      
      if (!user) {
        return createApiResponse(
          false, 
          'Email ou mot de passe incorrect',
          null,
          'INVALID_CREDENTIALS'
        );
      }

      // Vérifier si le compte est actif
      if (!user.active) {
        return createApiResponse(
          false, 
          'Ce compte a été désactivé',
          null,
          'ACCOUNT_DISABLED'
        );
      }

      // Vérifier le mot de passe
      const passwordMatch = await comparePassword(password, user.password);
      if (!passwordMatch) {
        return createApiResponse(
          false, 
          'Email ou mot de passe incorrect',
          null,
          'INVALID_CREDENTIALS'
        );
      }

      // Générer un token JWT
      const token = generateToken(user);
      console.log('Token généré:', token);

      // Mettre à jour lastConnection si nécessaire
      this._updateLastConnection(user.email);

      return createApiResponse(
        true,
        'Authentification réussie',
        {
          user: formatUserResponse(user),
          token
        }
      );
    } catch (error) {
      console.error('Erreur lors de la connexion:', error);
      return createApiResponse(
        false,
        'Erreur lors de l\'authentification',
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
  
      console.log('Réponse Elasticsearch:', JSON.stringify(response, null, 2));
      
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
  
      console.log('Réponse username search:', JSON.stringify(response, null, 2));
      
      const hits = response.hits || (response.body && response.body.hits);
      if (!hits || !hits.total?.value === 0 || !hits.hits || hits.hits.length === 0) {
        return null;
      }
  
      const userData = hits.hits[0]._source;
      userData.id = hits.hits[0]._id;
      
      return new User(userData);
    } catch (error) {
      console.error('Erreur lors de la recherche par nom d\'utilisateur:', error);
      return null;
    }
  },

  /**
   * Met à jour la date de dernière connexion d'un utilisateur
   * @private
   * @param {string} email - Email de l'utilisateur
   * @returns {Promise<void>}
   */
  async _updateLastConnection(email) {
    try {
      // Rechercher l'ID de l'utilisateur
      const user = await this._findUserByEmail(email);
      if (!user || !user.id) return;

      // Mettre à jour lastConnection
      await elasticClient.update({
        index: USERS_INDEX,
        id: user.id,
        body: {
          doc: {
            lastConnection: new Date().toISOString()
          }
        }
      });
    } catch (error) {
      console.error('Erreur lors de la mise à jour de lastConnection:', error);
      // Non bloquant, on continue même en cas d'erreur
    }
  },
  async findUserByEmail(email) {
    return this._findUserByEmail(email);
  }
};

module.exports = authService;