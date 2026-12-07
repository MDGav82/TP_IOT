// Simule deux téléphones connectés au WebSocket de l'API et affiche ce qu'ils reçoivent.
// Usage (API démarrée) : node tests/clients.js   puis créer / modifier / supprimer une tâche.
const { WebSocket } = require('ws');

const URL = process.env.WS_URL || 'ws://localhost:3000';

['téléphone A', 'téléphone B'].forEach((nom) => {
  const ws = new WebSocket(URL);
  ws.on('open', () => console.log(`[${nom}] connecté à ${URL}`));
  ws.on('message', (donnees) => console.log(`[${nom}] reçu : ${donnees}`));
  ws.on('close', () => console.log(`[${nom}] déconnecté`));
  ws.on('error', (e) => console.log(`[${nom}] erreur : ${e.message}`));
});
