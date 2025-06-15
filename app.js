require('dotenv').config(); // Pour les variables d'environnement
const express = require('express');
const cors = require('cors'); // Important pour les requêtes frontend
const { elasticClient, testConnection } = require('./src/CONFIG/elasticsearch');
const { startAlertListener } = require('./src/UTILS/alertListener');
const app = express();
const PORT = process.env.PORT || 3000;
const userRoutes = require('./src/ROUTES/userRoutes');
// Middlewares de base
app.use(cors()); // Autorise les requêtes cross-origin
app.use(express.json()); // Parse le JSON en entrée

// Test de connexion Elasticsearch au démarrage
(async () => {
  try {
    const isConnected = await testConnection();
    console.log(isConnected ? 
      '✅ Connecté à Elasticsearch' : 
      '⚠️ Problème de connexion Elasticsearch');
  } catch (err) {
    console.error('🔥 Erreur Elasticsearch:', err.message);
  }
})();

// Routes
app.use('/api/auth', require('./src/ROUTES/authRoutes')); // Toutes les routes d'authentification

app.use('/api/users', userRoutes);
app.use('/api/logs', require('./src/ROUTES/logsRoutes')); 
app.use('/api/indexes', require('./src/ROUTES/indexRoute')); 
app.use('/api/alert-rules', require('./src/ROUTES/alertRulesRoutes'));
app.use('/api/alerts', require('./src/ROUTES/alertRoutes')); // Routes pour les alertes

// Route de santé
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK' });
});

// Middleware de gestion d'erreurs
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: 'Erreur serveur' });
});
startAlertListener(); // Démarre le listener d'alertes
// Démarrer le serveur
app.listen(PORT, () => {
  console.log(`\n🚀 Serveur démarré sur http://localhost:${PORT}`);
  console.log(`🔐 Routes d'authentification disponibles sous /api/auth`);
});