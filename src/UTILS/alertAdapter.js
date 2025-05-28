// src/UTILS/alertAdapter.js
/**
 * Adaptateur pour les opérations sur les alertes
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
 * Formate la réponse d'une alerte
 * @param {Object} alertData - Données complètes de l'alerte
 * @returns {Object} - Données alerte formatées pour l'API
 */
const formatAlertResponse = (alertData) => {
  return {
    id: alertData.id,
    alertName: alertData.alertName || alertData.alert_name || alertData.name,
    message: alertData.message,
    timestamp: alertData.timestamp,
    severity: alertData.severity,
    isRead: alertData.isRead || false,
    readBy: alertData.readBy || null,
    readAt: alertData.readAt || null
  };
};

/**
 * Formate une liste d'alertes
 * @param {Array} alerts - Liste des alertes
 * @returns {Object} - Objet contenant la liste formatée et les statistiques
 */
const formatAlertsListResponse = (alerts) => {
  const formattedAlerts = alerts.map(alert => formatAlertResponse(alert));
  
  // Calculer les statistiques par sévérité
  const severityStats = alerts.reduce((stats, alert) => {
    const severity = alert.severity || 'unknown';
    stats[severity] = (stats[severity] || 0) + 1;
    return stats;
  }, {});

  // Calculer les statistiques de lecture
  const readStats = {
    total: formattedAlerts.length,
    read: formattedAlerts.filter(alert => alert.isRead).length,
    unread: formattedAlerts.filter(alert => !alert.isRead).length
  };

  return {
    alerts: formattedAlerts,
    total: formattedAlerts.length,
    severityStats,
    readStats
  };
};

/**
 * Valide les données d'une alerte
 * @param {Object} alertData - Données de l'alerte à valider
 * @returns {Object} - Résultat de la validation
 */
const validateAlertData = (alertData) => {
  // Validation des champs obligatoires
  if (!alertData.alertName && !alertData.alert_name && !alertData.name) {
    return {
      isValid: false,
      message: 'Le nom de l\'alerte est obligatoire',
      code: 'MISSING_ALERT_NAME'
    };
  }

  if (!alertData.message) {
    return {
      isValid: false,
      message: 'Le message de l\'alerte est obligatoire',
      code: 'MISSING_MESSAGE'
    };
  }

  if (!alertData.timestamp) {
    return {
      isValid: false,
      message: 'Le timestamp de l\'alerte est obligatoire',
      code: 'MISSING_TIMESTAMP'
    };
  }

  // Validation de la sévérité si fournie
  const validSeverities = ['critical', 'high', 'medium', 'low', 'info'];
  if (alertData.severity && !validSeverities.includes(alertData.severity.toLowerCase())) {
    return {
      isValid: false,
      message: 'Sévérité invalide. Les sévérités autorisées sont: critical, high, medium, low, info',
      code: 'INVALID_SEVERITY'
    };
  }

  return {
    isValid: true,
    data: alertData
  };
};

/**
 * Valide les paramètres pour marquer une alerte comme lue
 * @param {string} alertId - ID de l'alerte
 * @param {string} userId - ID de l'utilisateur
 * @returns {Object} - Résultat de la validation
 */
const validateMarkAsReadParams = (alertId, userId) => {
  if (!alertId || typeof alertId !== 'string' || alertId.trim() === '') {
    return {
      isValid: false,
      message: 'ID de l\'alerte invalide',
      code: 'INVALID_ALERT_ID'
    };
  }

  if (!userId || typeof userId !== 'string' || userId.trim() === '') {
    return {
      isValid: false,
      message: 'ID de l\'utilisateur invalide',
      code: 'INVALID_USER_ID'
    };
  }

  return {
    isValid: true,
    data: { alertId: alertId.trim(), userId: userId.trim() }
  };
};

module.exports = {
  createApiResponse,
  formatAlertResponse,
  formatAlertsListResponse,
  validateAlertData,
  validateMarkAsReadParams
};