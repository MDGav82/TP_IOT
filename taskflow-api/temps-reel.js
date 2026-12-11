const { WebSocketServer, WebSocket } = require('ws');
const { utilisateurDepuisToken } = require('./middlewares/auth');

let wss = null;

// Branche le serveur WebSocket sur le serveur HTTP existant (même port que l'API).
// Le client se connecte avec ws://hote:3000?token=<jwt> : sans token valide, la connexion est refusée.
function initialiserTempsReel(serveur) {
  wss = new WebSocketServer({ server: serveur });

  wss.on('connection', (client, requete) => {
    const token = new URL(requete.url, 'http://localhost').searchParams.get('token');
    const utilisateurId = utilisateurDepuisToken(token);

    if (!utilisateurId) {
      // 4001 : code applicatif (4000-4999) -> le client sait qu'il doit se reconnecter avec un token
      client.close(4001, 'Token manquant ou invalide');
      return;
    }

    client.utilisateurId = utilisateurId;
    client.estVivant = true;
    client.on('pong', () => { client.estVivant = true; });
  });

  // Toutes les 30 s : ping ; un client qui n'a pas répondu au précédent est coupé
  // (téléphone parti sans fermer proprement la connexion : Wi-Fi coupé, app tuée…)
  const battement = setInterval(() => {
    wss.clients.forEach((client) => {
      if (!client.estVivant) return client.terminate();
      client.estVivant = false;
      client.ping();
    });
  }, 30000);
  wss.on('close', () => clearInterval(battement));

  return wss;
}

// Envoie un événement uniquement aux connexions de l'utilisateur propriétaire de la tâche
// (ses différents appareils), jamais aux autres utilisateurs.
// ex. diffuser(1, { type: 'tache_creee', tache: {...}, origine: 'id-de-l-appareil-auteur' })
function diffuser(utilisateurId, evenement) {
  if (!wss) return;
  const message = JSON.stringify(evenement);
  wss.clients.forEach((c) => {
    if (c.readyState === WebSocket.OPEN && c.utilisateurId === utilisateurId) {
      c.send(message);
    }
  });
}

module.exports = { initialiserTempsReel, diffuser };
