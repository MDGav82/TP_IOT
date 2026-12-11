require('dotenv').config({ quiet: true });

// Sans secret, les tokens ne peuvent être ni signés ni vérifiés : on refuse de démarrer
if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET manquant dans .env (voir .env.example)');
  process.exit(1);
}

const http = require('http');
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const tachesRoutes = require('./routes/taches');
const categoriesRoutes = require('./routes/categories');
const { DOSSIER_UPLOADS } = require('./upload');
const { initialiserTempsReel } = require('./temps-reel');

const app = express();
const PORT = process.env.PORT || 3000;

// --- Middlewares ---
app.use(cors());
app.use(express.json());

// --- Fichiers statiques : photos envoyées (GET /uploads/tache-12-....jpg) ---
app.use('/uploads', express.static(DOSSIER_UPLOADS));

// --- Routes ---
app.use('/api', require('./routes/auth')); // /api/inscription, /api/connexion, /api/profil
app.use('/api/taches', tachesRoutes);
app.use('/api/categories', categoriesRoutes);

// --- Route 404 ---
app.use((req, res) => {
  res.status(404).json({ message: 'Route introuvable' });
});

app.use((err, req, res, next) => {
  // Erreurs d'upload : fichier trop gros (413) ou refusé par le filtre (400)
  if (err instanceof multer.MulterError) {
    const status = err.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
    const message = err.code === 'LIMIT_FILE_SIZE' ? 'Photo trop volumineuse (5 Mo max)' : err.message;
    return res.status(status).json({ message });
  }
  if (err.status) {
    return res.status(err.status).json({ message: err.message });
  }
  console.error(err);
  res.status(500).json({ message: 'Erreur interne du serveur' });
});

// --- Serveur HTTP partagé : API Express + WebSocket sur le même port ---
const serveur = http.createServer(app);
initialiserTempsReel(serveur);

serveur.listen(PORT, '0.0.0.0', () => {
  console.log(`API TaskFlow démarrée sur http://localhost:${PORT}`);
  console.log(`WebSocket prêt sur ws://localhost:${PORT}`);
});