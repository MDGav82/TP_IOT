const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../db');
const { verifierToken } = require('../middlewares/auth');

const router = express.Router();

const COUT_BCRYPT = 10; // 2^10 tours : ~70 ms par hachage, assez lent pour freiner une attaque par force brute
const EMAIL_VALIDE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// 8 caractères minimum, dont une majuscule et un chiffre (même règle que l'application)
const MOT_DE_PASSE_VALIDE = /^(?=.*[A-Z])(?=.*\d).{8,}$/;

function genererToken(utilisateur) {
  return jwt.sign(
    { id: utilisateur.id, email: utilisateur.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRATION || '7d' }
  );
}

// Ce qui est renvoyé au client : jamais le hash du mot de passe
const versPublic = ({ id, nom, email }) => ({ id, nom, email });

// POST /api/inscription : crée un compte, 201 + token (l'utilisateur est connecté directement)
router.post('/inscription', async (req, res) => {
  const nom = (req.body?.nom || '').trim();
  const email = (req.body?.email || '').trim().toLowerCase();
  const motDePasse = req.body?.mot_de_passe || '';

  if (!nom || !email || !motDePasse) {
    return res.status(400).json({ message: 'Nom, email et mot de passe sont obligatoires' });
  }
  if (!EMAIL_VALIDE.test(email)) {
    return res.status(400).json({ message: 'Adresse email invalide' });
  }
  if (!MOT_DE_PASSE_VALIDE.test(motDePasse)) {
    return res.status(400).json({ message: '8 caractères minimum, dont une majuscule et un chiffre' });
  }

  const [existants] = await pool.query('SELECT id FROM utilisateurs WHERE email = ?', [email]);
  if (existants.length > 0) {
    return res.status(409).json({ message: 'Un compte existe déjà avec cet email' });
  }

  const hash = await bcrypt.hash(motDePasse, COUT_BCRYPT);
  const [resultat] = await pool.query(
    'INSERT INTO utilisateurs (nom, email, mot_de_passe) VALUES (?, ?, ?)',
    [nom, email, hash]
  );

  const utilisateur = { id: resultat.insertId, nom, email };
  res.status(201).json({ token: genererToken(utilisateur), utilisateur: versPublic(utilisateur) });
});

// POST /api/connexion : 200 + token si email et mot de passe correspondent, sinon 401
router.post('/connexion', async (req, res) => {
  const email = (req.body?.email || '').trim().toLowerCase();
  const motDePasse = req.body?.mot_de_passe || '';

  if (!email || !motDePasse) {
    return res.status(400).json({ message: 'Email et mot de passe sont obligatoires' });
  }

  const [lignes] = await pool.query(
    'SELECT id, nom, email, mot_de_passe FROM utilisateurs WHERE email = ?',
    [email]
  );
  const utilisateur = lignes[0];

  // Même message que l'email soit inconnu ou le mot de passe faux :
  // on ne révèle pas quels emails ont un compte
  const valide = utilisateur && (await bcrypt.compare(motDePasse, utilisateur.mot_de_passe));
  if (!valide) {
    return res.status(401).json({ message: 'Identifiants invalides' });
  }

  res.json({ token: genererToken(utilisateur), utilisateur: versPublic(utilisateur) });
});

// GET /api/profil : utilisateur connecté (route protégée)
router.get('/profil', verifierToken, async (req, res) => {
  const [lignes] = await pool.query('SELECT id, nom, email FROM utilisateurs WHERE id = ?', [req.utilisateurId]);
  if (lignes.length === 0) {
    return res.status(401).json({ message: 'Token manquant ou invalide' }); // compte supprimé depuis
  }
  res.json(versPublic(lignes[0]));
});

module.exports = router;
