// src/config/elasticsearch.js
const { Client } = require('@elastic/elasticsearch');

const elasticClient = new Client({
  node: process.env.ELASTICSEARCH_URL /*|| 'http://192.168.1.100:9200/' */|| 'http://10.1.18.100:9200/'

});

// Test de connexion
const testConnection = async () => {
  try {
    const info = await elasticClient.info();
    console.log('Elasticsearch connected successfully:');
    return true;
  } catch (error) {
    console.error('Elasticsearch connection failed:', error);
    return false;
  }
};

module.exports = {
  elasticClient,
  testConnection
};