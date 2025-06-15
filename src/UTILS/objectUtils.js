// src/utils/objectUtils.js
/**
 * Aplatit un objet log en gardant seulement les clés terminales
 * @param {Object} log - L'objet log à aplatir
 * @returns {Object} - Log aplati avec suppression des niveaux parents
 */
function flattenLog(obj, parent = '', result = {}, seen = new Set()) {
  for (const key in obj) {
    const newKey = parent ? `${parent}.${key}` : key;
    if (typeof obj[key] === 'object' && obj[key] !== null && !seen.has(obj[key])) {
      seen.add(obj[key]);
      flattenLog(obj[key], newKey, result, seen);
    } else {
      if (result[newKey] !== undefined) {
        console.warn(`Conflit de clé détecté : '${newKey}'. Utilisation d'un suffixe.`);
        let suffix = 1;
        let uniqueKey = `${newKey}_${suffix}`;
        while (result[uniqueKey] !== undefined) {
          uniqueKey = `${newKey}_${++suffix}`;
        }
        result[uniqueKey] = obj[key];
      } else {
        result[newKey] = obj[key];
      }
    }
  }
  return result;
}
  
  module.exports = {
    flattenLog
  };