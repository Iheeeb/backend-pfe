// src/services/alertService.js
const elasticClient = require('../CONFIG/elasticsearch');
const Alert = require('../models/alert'); // Si vous utilisez une base de données

// Vérifier les seuils et générer des alertes
const checkThresholds = async () => {
  // Récupérer les configurations de seuil depuis la base de données
  const thresholdConfigs = await ThresholdConfig.find({});
  
  for (const config of thresholdConfigs) {



    try {
      // Interroger Elasticsearch pour vérifier si le seuil est dépassé
      const response = await elasticClient.search({
        index: config.index,
        body: {
          query: config.query,
          size: 0,
          aggs: {
            metric_value: {
              [config.aggregationType]: { field: config.field }
            }
          }
        }
      });
      
      const value = response.body.aggregations.metric_value.value;
      
      // Vérifier si le seuil est dépassé
      if ((config.operator === 'gt' && value > config.threshold) ||
          (config.operator === 'lt' && value < config.threshold)) {
        // Créer une alerte
        await Alert.create({
          type: config.alertType,
          message: `${config.name}: Value ${value} ${config.operator === 'gt' ? 'exceeds' : 'is below'} threshold ${config.threshold}`,
          severity: config.severity,
          createdAt: new Date()
        });
        
        // Envoyer des notifications si nécessaire
        // notificationService.send(...)
      }
    } catch (error) {
      console.error(`Error checking threshold for ${config.name}:`, error);
    }
  }
};

module.exports = {
  checkThresholds
};