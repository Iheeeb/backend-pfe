// src/CONTROLLERS/indexController.js
const indexService = require('../SERVICES/indexService');

const indexController = {
  /**
   * Ajoute un nouvel index de logs
   * @param {Object} req - Requête Express
   * @param {Object} res - Réponse Express
   */
  async addIndex(req, res) {
    try {
      const { path, site, type, columns } = req.body;

      // Validation des données
      if (!path || !site || !type || !columns) {
        return res.status(400).json({
          success: false,
          message: 'Tous les champs obligatoires doivent être remplis (path, site, type)'
        });
      }

      // Appel au service pour ajouter l'index
      const result = await indexService.addIndex(req.body);

      if (result.success) {
        return res.status(201).json(result);
      } else {
        return res.status(400).json(result);
      }
    } catch (error) {
      console.error('Erreur lors de l\'ajout d\'un index:', error);
      return res.status(500).json({
        success: false,
        message: 'Erreur serveur lors de l\'ajout d\'un index'
      });
    }
  },

  /**
   * Récupère tous les index de logs
   * @param {Object} req - Requête Express
   * @param {Object} res - Réponse Express
   */
  async getIndexes(req, res) {
    try {
      // Appel au service pour récupérer les index
      const result = await indexService.getIndexes();
      console.log('result', result);
      return res.status(200).json(result);
    } catch (error) {
      console.error('Erreur lors de la récupération des index:', error);
      return res.status(500).json({
        success: false,
        message: 'Erreur serveur lors de la récupération des index'
      });
    }
  },

  /**
   * Supprime un index
   * @param {Object} req - Requête Express
   * @param {Object} res - Réponse Express
   */
  async deleteIndex(req, res) {
    try {
      const { id } = req.params;

      if (!id) {
        return res.status(400).json({
          success: false,
          message: 'L\'identifiant de l\'index est requis'
        });
      }

      // Appel au service pour supprimer l'index
      const result = await indexService.deleteIndex(id);

      if (result.success) {
        return res.status(200).json(result);
      } else {
        return res.status(404).json(result);
      }
    } catch (error) {
      console.error('Erreur lors de la suppression d\'un index:', error);
      return res.status(500).json({
        success: false,
        message: 'Erreur serveur lors de la suppression d\'un index'
      });
    }
  },

  
};

module.exports = indexController;