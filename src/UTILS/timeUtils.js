// src/utils/timeUtils.js
/**
 * Convertit un type de filtre temporel en timeRange pour Elasticsearch
 * @param {Object} params - Paramètres du filtre temporel
 * @param {string} params.timeFilterType - Type de filtre ('last' ou 'range')
 * @param {string} params.lastValue - Valeur pour le filtre 'last'
 * @param {string} params.lastUnit - Unité pour le filtre 'last' (minute, hour, day)
 * @param {string} params.fromDate - Date de début pour le filtre 'range'
 * @param {string} params.toDate - Date de fin pour le filtre 'range'
 * @returns {Object} - Objet contenant timeRange ou startDate/endDate
 */
function convertTimeFilter(params) {
  console.log('Params reçus par convertTimeFilter:', JSON.stringify(params, null, 2));
  const result = {};
  if (params.timeFilterType === 'last' && params.lastValue && params.lastUnit) {
    const value = parseInt(params.lastValue);
    const unit = params.lastUnit.toLowerCase();
    if (value > 0 && ['minute', 'hour', 'day'].includes(unit)) {
      const unitMap = { minute: 'm', hour: 'h', day: 'd' };
      result.timeRange = `${value}${unitMap[unit]}`;
    } else {
      console.error('Paramètres lastValue ou lastUnit invalides:', { value, unit });
    }
  } else if (params.timeFilterType === 'range' && params.fromDate && params.toDate) {
    result.startDate = params.fromDate;
    result.endDate = params.toDate;
  }
  console.log('Sortie de convertTimeFilter:', JSON.stringify(result, null, 2));
  return result;
}
  
  /**
   * Valide le format d'un timeRange
   * @param {string} timeRange - Le timeRange à valider
   * @returns {boolean} - true si le format est valide, false sinon
   */
  function isValidTimeRange(timeRange) {
    const timeRegex = /^(\d+)(m|h|d)$/; // Format: nombre suivi de m (minutes), h (heures) ou d (jours)
    return timeRegex.test(timeRange);
  }
  
  /**
   * Calcule un objet de plage temporelle pour Elasticsearch en fonction des options données
   * @param {Object} options - Options temporelles
   * @param {string} [options.timeRange] - Intervalle de temps relatif (ex: 30m, 24h, 7d)
   * @param {string} [options.startDate] - Date de début
   * @param {string} [options.endDate] - Date de fin
   * @returns {Object} - Objet de plage temporelle pour Elasticsearch, ou objet vide si aucune option valide
   */
  function buildTimeRangeObject(options) {
    const timeRange_obj = {};
    
    // Si timeRange est fourni, calculer la plage de temps relative
    if (options.timeRange) {
      const timeValue = parseInt(options.timeRange.match(/\d+/)[0]);
      const timeUnit = options.timeRange.match(/[mhd]$/)[0];
      
      let timeRangeMs;
      switch (timeUnit) {
        case 'm':
          timeRangeMs = timeValue * 60 * 1000; // minutes en ms
          break;
        case 'h':
          timeRangeMs = timeValue * 60 * 60 * 1000; // heures en ms
          break;
        case 'd':
          timeRangeMs = timeValue * 24 * 60 * 60 * 1000; // jours en ms
          break;
        default:
          throw new Error('Unité de temps non supportée');
      }
      
      timeRange_obj.gte = new Date(Date.now() - timeRangeMs).toISOString();
      timeRange_obj.lte = 'now';
    } else {
      // Si timeRange n'est pas fourni, utiliser startDate/endDate si disponibles
      if (options.startDate) {
        timeRange_obj.gte = new Date(options.startDate).toISOString();
      }
      if (options.endDate) {
        timeRange_obj.lte = new Date(options.endDate).toISOString();
      }
    }
    
    return timeRange_obj;
  }
  
  module.exports = {
    convertTimeFilter,
    isValidTimeRange,
    buildTimeRangeObject
  };