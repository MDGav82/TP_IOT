const { WebSocketServer, WebSocket } = require('ws');

let wss = null;

// Branche le serveur WebSocket sur le serveur HTTP existant (même port que l'API)
function initialiserTempsReel(serveur) {
  wss = new WebSocketServer({ server: serveur });

  wss.on('connection', (client) => {
    client.estVivant = true;
    client.on('pong', () => { client.estVivant = true; });
    console.log(`[temps réel] client connecté (${wss.clients.size} au total)`);

    client.on('close', () => {
      console.log(`[temps réel] client déconnecté (${wss.clients.size} au total)`);
    });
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

// Envoie un événement à tous les clients connectés
// ex. { type: 'tache_creee', tache: {...}, origine: 'id-du-client-auteur' }
function diffuser(evenement) {
  if (!wss) return;
  const message = JSON.stringify(evenement);
  let destinataires = 0;
  wss.clients.forEach((c) => {
    if (c.readyState === WebSocket.OPEN) {
      c.send(message);
      destinataires += 1;
    }
  });
  console.log(`[temps réel] « ${evenement.type} » → diffusion à ${destinataires} client(s)`);
}

module.exports = { initialiserTempsReel, diffuser };
