const { elasticClient } = require('../CONFIG/elasticsearch');
const nodemailer = require('nodemailer');

// Configuration NodeMailer avec Gmail
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: 'baccariheb03@gmail.com',
        pass: 'rpdjjhujmcfdzoxm', // Nouveau mot de passe d’application
    },
});

// Variables pour suivre la dernière vérification
let lastCheckedTime = new Date().toISOString();

// Fonction pour générer le contenu HTML de l'e-mail
function generateEmailHtml(alertData) {
    const { alertName, timestamp, message, context = {}, rule } = alertData;
    const { value, threshold, index, timeWindow, condition } = context;
    const ruleType = rule?.type || 'unknown';

    return `
        <!DOCTYPE html>
        <html lang="fr">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Alerte de Monitoring</title>
            <style>
                body { font-family: Arial, sans-serif; color: #333; margin: 0; padding: 20px; background-color: #f4f4f4; }
                .container { max-width: 600px; margin: 0 auto; background-color: #fff; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
                .header { background-color: #007bff; color: #fff; padding: 15px; border-radius: 8px 8px 0 0; text-align: center; }
                .header h1 { margin: 0; font-size: 24px; }
                .content { padding: 20px; }
                .content h2 { color: #007bff; font-size: 20px; margin-top: 0; }
                table { width: 100%; border-collapse: collapse; margin: 15px 0; }
                table, th, td { border: 1px solid #ddd; }
                th, td { padding: 10px; text-align: left; }
                th { background-color: #f8f9fa; color: #333; }
                .footer { text-align: center; padding: 10px; font-size: 12px; color: #777; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>Alerte de Monitoring</h1>
                </div>
                <div class="content">
                    <h2>${alertName || 'Alerte sans nom'}</h2>
                    <p>Une nouvelle alerte a été détectée dans le système de monitoring.</p>
                    <table>
                        <tr><th>Date</th><td>${new Date(timestamp).toLocaleString('fr-FR') || 'N/A'}</td></tr>
                        <tr><th>Index</th><td>${index || 'N/A'}</td></tr>
                        <tr><th>Type de règle</th><td>${ruleType}</td></tr>
                        <tr><th>Condition</th><td>${condition || 'N/A'}</td></tr>
                        <tr><th>Valeur actuelle</th><td>${value || 'N/A'}</td></tr>
                        <tr><th>Seuil configuré</th><td>${threshold || 'N/A'}</td></tr>
                        <tr><th>Période</th><td>${timeWindow || 'N/A'}</td></tr>
                    </table>
                    <h3>Message</h3>
                    <p style="background-color: #f8f9fa; padding: 10px; border-radius: 4px;">${message || 'Aucun message'}</p>
                    <p><strong>Action requise :</strong> Vérifiez les logs et la charge du serveur pour plus de détails.</p>
                </div>
                <div class="footer">
                    <p>Envoyé par le système de monitoring PGH</p>
                </div>
            </div>
        </body>
        </html>
    `;
}

// Fonction pour vérifier les nouvelles alertes
async function checkAlerts() {
    try {
        const result = await elasticClient.search({
            index: 'kibana-alerts',
            query: {
                bool: {
                    filter: [
                        {
                            range: {
                                'timestamp.keyword': { // Changé de timestamp à timestamp.keyword
                                    gt: lastCheckedTime,
                                },
                            },
                        },
                    ],
                },
            },
            sort: [{ 'timestamp.keyword': 'asc' }], // Changé de timestamp à timestamp.keyword
            size: 100, // Limite à 100 alertes par vérification
        });

        const alerts = result.hits.hits;
        if (alerts.length > 0) {
            console.log(`Nouvelles alertes détectées : ${alerts.length}`);

            for (const alert of alerts) {
                const alertData = alert._source;
                const mailOptions = {
                    from: 'baccariheb03@gmail.com',
                    to: 'emnagharsallah18@gmail.com',
                    subject: `[Alerte] ${alertData.alertName || 'Alerte sans nom'}`,
                    html: generateEmailHtml(alertData),
                };

                await transporter.sendMail(mailOptions);
                console.log(`E-mail envoyé pour l'alerte ${alert._id}`);
            }

            // Mettre à jour lastCheckedTime avec le timestamp le plus récent
            const lastAlert = alerts[alerts.length - 1]._source;
            lastCheckedTime = lastAlert['timestamp.keyword'] || new Date().toISOString(); // Changé de timestamp à timestamp.keyword
        } else {
            console.log('Aucune nouvelle alerte.');
        }
    } catch (error) {
        console.error('Erreur lors de la vérification des alertes :', error);
    }
}

// Fonction pour démarrer le listener
function startAlertListener() {
    console.log('Démarrage du listener d\'alertes...');
    checkAlerts(); // Vérification initiale
    setInterval(checkAlerts, 60000); // Vérifier toutes les 60 secondes
}

module.exports = { startAlertListener };