require('dotenv').config({ quiet: true });

const express = require('express');
const cors = require('cors');
const tachesRoutes = require('./routes/taches');
const categoriesRoutes = require('./routes/categories');

const app = express();
const PORT = process.env.PORT || 3000;

// --- Middlewares ---
app.use(cors());
app.use(express.json());

// --- Routes ---
app.use('/api/taches', tachesRoutes);
app.use('/api/categories', categoriesRoutes);

// --- Route 404 ---
app.use((req, res) => {
  res.status(404).json({ message: 'Route introuvable' });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: 'Erreur interne du serveur' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`API TaskFlow démarrée sur http://localhost:${PORT}`);
});