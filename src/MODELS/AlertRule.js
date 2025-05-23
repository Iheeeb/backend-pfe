// src/MODELS/AlertRule.js
class AlertRule {
    constructor(data = {}) {
      this.id = data.id || null;
      this.name = data.name || '';
      this.tags = data.tags || [];
      this.enabled = data.enabled !== undefined ? data.enabled : true;
      this.schedule = data.schedule || { interval: '1m' };
      this.alertTypeId = data.alertTypeId || 'threshold';
      this.consumer = data.consumer || 'monitoring';
      this.params = data.params || {};
      this.actions = data.actions || [];
      this.createdAt = data.createdAt || new Date().toISOString();
      this.updatedAt = data.updatedAt || new Date().toISOString();
      this.updatedBy = data.updatedBy || null;
    }
  
    /**
     * Valide que la règle contient les champs obligatoires
     */
    validate() {
      const requiredFields = ['name', 'alertTypeId', 'consumer', 'schedule'];
      const missing = requiredFields.filter(field => !this[field]);
      
      if (missing.length > 0) {
        throw new Error(`Champs obligatoires manquants: ${missing.join(', ')}`);
      }
      
      return true;
    }
  
    /**
     * Convertit l'objet en format compatible API Kibana
     */
    toKibanaFormat() {
      return {
        name: this.name,
        tags: this.tags || [],
        enabled: this.enabled !== false,
        rule_type_id: this.ruleTypeId || this.alertTypeId,
        consumer: 'monitoring',
        params: {
          ...this.params,
          type: this.mapRuleType()
        },
        schedule: { interval: '1m' },
        actions: (this.actions || []).map(action => ({
          group: 'default',
          id: action.id,
          params: action.params
        })),
        notify_when: this.notifyWhen || 'onActiveAlert'
      };
    }
  
    mapRuleType() {
      const typeMap = {
        'metrics.alert.threshold': 'threshold',
        'logs.alert.document.count': 'query',
        'uptime.duration.anomaly': 'query',
        'ml.anomaly_detection': 'machine_learning'
      };
      return typeMap[this.ruleTypeId || this.alertTypeId] || 'query';
    }
  
    /**
     * Crée une instance de AlertRule à partir d'une réponse Kibana
     */
    static fromKibanaResponse(data) {
      return new AlertRule({
        id: data.id,
        name: data.name,
        tags: data.tags,
        enabled: data.enabled,
        schedule: data.schedule,
        alertTypeId: data.alertTypeId,
        consumer: data.consumer,
        params: data.params,
        actions: data.actions,
        createdAt: data.created_at || data.createdAt,
        updatedAt: data.updated_at || data.updatedAt
      });
    }
  }
  
  module.exports = AlertRule;