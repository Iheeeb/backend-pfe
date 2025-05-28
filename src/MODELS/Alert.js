// src/MODELS/Alert.js
/**
 * Modèle de données pour les alertes
 */

class Alert {
  constructor(data = {}) {
    this.id = data.id || null;
    this.alertName = data.alertName || data.alert_name || data.name || '';
    this.message = data.message || '';
    this.timestamp = data.timestamp || new Date().toISOString();
    this.severity = data.severity || 'info';
  }

  /**
   * Valide les données de l'alerte
   * @returns {Object} - Résultat de la validation
   */
  validate() {
    const errors = [];

    if (!this.alertName || this.alertName.trim() === '') {
      errors.push('Le nom de l\'alerte est obligatoire');
    }

    if (!this.message || this.message.trim() === '') {
      errors.push('Le message est obligatoire');
    }

    if (!this.timestamp) {
      errors.push('Le timestamp est obligatoire');
    }

    const validSeverities = ['critical', 'high', 'medium', 'low', 'info'];
    if (this.severity && !validSeverities.includes(this.severity.toLowerCase())) {
      errors.push('Sévérité invalide');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Convertit l'instance en objet simple
   * @returns {Object} - Représentation objet de l'alerte
   */
  toObject() {
    return {
      id: this.id,
      alertName: this.alertName,
      message: this.message,
      timestamp: this.timestamp,
      severity: this.severity
    };
  }

  /**
   * Crée une instance Alert à partir d'un objet
   * @param {Object} data - Données de l'alerte
   * @returns {Alert} - Instance Alert
   */
  static fromObject(data) {
    return new Alert(data);
  }
}

module.exports = Alert;