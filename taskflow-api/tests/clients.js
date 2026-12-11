// Simule plusieurs appareils connectés au WebSocket de l'API et affiche ce que chacun reçoit.
// Chaque appareil se connecte d'abord à l'API pour obtenir son token JWT.
// Usage (API démarrée) : node tests/clients.js   puis créer / modifier / supprimer une tâche.
const { WebSocket } = require('ws');

const HTTP = process.env.API_URL || 'http://localhost:3000';
const WS = HTTP.replace(/^http/, 'ws');

const COMPTES = [
  { nom: 'Nabil', email: 'nabil.rihani@taskflow.dev', mot_de_passe: 'motdepasse123' },
  { nom: 'Camille', email: 'camille@example.com', mot_de_passe: 'Secret123!' },
];

async function obtenirToken({ email, mot_de_passe }) {
  const reponse = await fetch(`${HTTP}/api/connexion`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, mot_de_passe }),
  });
  if (!reponse.ok) throw new Error(`connexion refusée (${reponse.status})`);
  return (await reponse.json()).token;
}

function connecter(nom, token) {
  const url = token ? `${WS}?token=${token}` : WS;
  const ws = new WebSocket(url);
  ws.on('open', () => console.log(`[${nom}] connecté`));
  ws.on('message', (donnees) => console.log(`[${nom}] reçu : ${donnees}`));
  ws.on('close', (code, raison) => console.log(`[${nom}] fermé (${code}${raison.length ? ` : ${raison}` : ''})`));
  ws.on('error', (e) => console.log(`[${nom}] erreur : ${e.message}`));
}

(async () => {
  for (const compte of COMPTES) {
    try {
      connecter(compte.nom, await obtenirToken(compte));
    } catch (e) {
      console.log(`[${compte.nom}] ${e.message}`);
    }
  }
  connecter('Sans token', null); // doit être refusé (4001)
})();
