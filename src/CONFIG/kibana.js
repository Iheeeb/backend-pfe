// src/CONFIG/kibana.js
const axios = require('axios');

// Configuration de la connexion à l'API Kibana
const kibanaConfig = {
  baseUrl: process.env.KIBANA_URL || /*'http://10.1.18.100:5601/' ||*/ 'http://192.168.1.100:5601/',
  apiVersion: 'v8',
  username: process.env.KIBANA_USERNAME,
  password: process.env.KIBANA_PASSWORD,
  space: process.env.KIBANA_SPACE || 'default'
};

// Client Axios préconfiguré pour Kibana
const kibanaClient = axios.create({
  baseURL: `${kibanaConfig.baseUrl}/api/${kibanaConfig.apiVersion}`,
  auth: {
    username: kibanaConfig.username,
    password: kibanaConfig.password
  },
  headers: {
    'kbn-xsrf': 'true',
    'Content-Type': 'application/json'
  }
});

// Intercepteur pour gérer les erreurs Kibana
kibanaClient.interceptors.response.use(
  response => response,
  error => {
    console.error('Erreur API Kibana:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

module.exports = {
  kibanaConfig,
  kibanaClient
};