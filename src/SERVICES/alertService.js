// src/SERVICES/alertService.js
const { elasticClient } = require('../CONFIG/elasticsearch');
const { createApiResponse, formatAlertsListResponse, formatAlertResponse } = require('../UTILS/alertAdapter');

// Configuration
const ALERTS_INDEX = 'kibana-alerts';

const alertService = {
  /**
   * Récupère toutes les alertes
   * @returns {Promise<Object>} - Liste des alertes
   */
  async getAllAlerts() {
    try {
      const response = await elasticClient.search({
        index: ALERTS_INDEX,
        size: 1000, // Ajustez selon vos besoins
        body: {
          query: {
            match_all: {}
          }
        }
      });
      console.log('Réponse de recherche Elasticsearch sur les alerts:', response);
      const hits = response.hits || (response.body && response.body.hits);
      if (!hits || !hits.hits) {
        return createApiResponse(
          true,
          'Aucune alerte trouvée',
          { alerts: [] }
        );
      }

      const alerts = hits.hits.map(hit => {
        const alertData = hit._source;
        alertData.id = hit._id;
        return alertData;
      });

      // Utilisation du formatter pour standardiser la liste d'alertes
      const formattedAlerts = formatAlertsListResponse(alerts);

      return createApiResponse(
        true,
        'Alertes récupérées avec succès',
        formattedAlerts
      );
    } catch (error) {
      console.error('Erreur alertService.getAllAlerts:', error);
      return createApiResponse(
        false,
        'Erreur technique lors de la récupération des alertes',
        { error: error.message },
        'SERVER_ERROR'
      );
    }
  },

  /**
   * Marque une alerte comme lue
   * @param {string} alertId - ID de l'alerte
   * @param {string} userId - ID de l'utilisateur qui marque l'alerte comme lue
   * @returns {Promise<Object>} - Résultat de l'opération
   */
  async markAlertAsRead(alertId, userId) {
    try {
      console.log(`Tentative de marquage de l'alerte ${alertId} comme lue par l'utilisateur ${userId}`);

      // Vérifier si l'alerte existe
      const existsResponse = await elasticClient.exists({
        index: ALERTS_INDEX,
        id: alertId
      });

      const exists = existsResponse.body !== undefined ? existsResponse.body : existsResponse;
      
      if (!exists) {
        return createApiResponse(
          false,
          'Alerte non trouvée',
          null,
          'ALERT_NOT_FOUND'
        );
      }

      // Mettre à jour l'alerte avec les informations de lecture
      const updateResponse = await elasticClient.update({
        index: ALERTS_INDEX,
        id: alertId,
        body: {
          doc: {
            isRead: true,
            readBy: userId,
            readAt: new Date().toISOString()
          }
        }
      });

      console.log('Réponse de mise à jour Elasticsearch:', updateResponse);

      // Récupérer l'alerte mise à jour pour la retourner
      const getResponse = await elasticClient.get({
        index: ALERTS_INDEX,
        id: alertId
      });

      const updatedAlert = getResponse._source || (getResponse.body && getResponse.body._source);
      updatedAlert.id = alertId;

      const formattedAlert = formatAlertResponse(updatedAlert);

      return createApiResponse(
        true,
        'Alerte marquée comme lue avec succès',
        { alert: formattedAlert }
      );
    } catch (error) {
      console.error('Erreur alertService.markAlertAsRead:', error);
      
      // Gestion spécifique des erreurs Elasticsearch
      if (error.meta && error.meta.statusCode === 404) {
        return createApiResponse(
          false,
          'Alerte non trouvée',
          null,
          'ALERT_NOT_FOUND'
        );
      }

      return createApiResponse(
        false,
        'Erreur technique lors du marquage de l\'alerte comme lue',
        { error: error.message },
        'SERVER_ERROR'
      );
    }
  }
};

module.exports = alertService;