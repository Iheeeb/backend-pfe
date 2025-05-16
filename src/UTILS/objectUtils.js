// src/utils/objectUtils.js
/**
 * Aplatit un objet log en gardant seulement les clés terminales
 * @param {Object} log - L'objet log à aplatir
 * @returns {Object} - Log aplati avec suppression des niveaux parents
 */
function flattenLog(log) {
    const flattened = {};
    
    function flatten(obj) {
      for (const key in obj) {
        if (typeof obj[key] === 'object' && obj[key] !== null && !Array.isArray(obj[key])) {
          flatten(obj[key]); // Exploration récursive sans garder la clé parente
        } else {
          if (flattened.hasOwnProperty(key)) {
            console.warn(`Conflit de clé détecté : '${key}'. La dernière valeur écrasera la précédente.`);
          }
          flattened[key] = obj[key];
        }
      }
    }
    
    flatten(log);
    return flattened;
  }
  
  module.exports = {
    flattenLog
  };