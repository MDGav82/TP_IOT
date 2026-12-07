const express = require('express');
const pool = require('../db');
const { upload, supprimerPhoto } = require('../upload');
const { diffuser } = require('../temps-reel');

// Identifiant de l'appareil auteur (en-tête envoyé par l'app) : permet aux autres
// appareils de savoir que la modification ne vient pas d'eux
const origine = (req) => req.get('X-Client-Id') || null;

const router = express.Router();

// Colonnes renvoyées pour une tâche (TP5 : lieu, photo, échéance)
const SELECT_TACHE = `
  SELECT t.id, t.titre, t.description, t.terminee, t.date_creation,
         t.utilisateur_id, t.categorie_id, c.nom AS categorie,
         t.latitude, t.longitude, t.adresse, t.photo_url, t.date_echeance
  FROM taches t
  LEFT JOIN categories c ON t.categorie_id = c.id`;

async function lireTache(id) {
  const [lignes] = await pool.query(`${SELECT_TACHE} WHERE t.id = ?`, [id]);
  return lignes[0] || null;
}

// Coordonnées valides : nombres dans les bornes GPS
function lieuValide(latitude, longitude) {
  const lat = Number(latitude);
  const lng = Number(longitude);
  return Number.isFinite(lat) && Number.isFinite(lng)
    && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;
}

// 1. GET /api/taches : liste complète des taches + nom de la catégorie
router.get('/', async (req, res) => {
  const [taches] = await pool.query(`${SELECT_TACHE} ORDER BY t.id`);
  res.json(taches);
});

// 2. GET /api/taches/:id : une tâche, 404 si elle n'existe pas
router.get('/:id', async (req, res) => {
  const tache = await lireTache(req.params.id);
  if (!tache) {
    return res.status(404).json({ message: 'Tâche introuvable' });
  }
  res.json(tache);
});

// 3. POST /api/taches : création, 201 + tâche complète, 400 si champs invalides
router.post('/', async (req, res) => {
  const {
    titre, description = null, categorie_id = null, utilisateur_id,
    latitude = null, longitude = null, adresse = null, date_echeance = null,
  } = req.body || {};

  if (!titre || !titre.trim() || !utilisateur_id) {
    return res.status(400).json({ message: 'Champs manquants' });
  }

  const avecLieu = latitude !== null || longitude !== null;
  if (avecLieu && !lieuValide(latitude, longitude)) {
    return res.status(400).json({ message: 'Coordonnées invalides' });
  }

  const [resultat] = await pool.query(
    `INSERT INTO taches
       (titre, description, categorie_id, utilisateur_id, latitude, longitude, adresse, date_echeance)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      titre.trim(), description, categorie_id, utilisateur_id,
      avecLieu ? latitude : null, avecLieu ? longitude : null, avecLieu ? adresse : null,
      date_echeance,
    ]
  );

  const tache = await lireTache(resultat.insertId);
  res.status(201).json(tache);
  diffuser({ type: 'tache_creee', tache, origine: origine(req) });
});

// 4. PUT /api/taches/:id : modifie titre, terminee, categorie_id et/ou le lieu
router.put('/:id', async (req, res) => {
  const { titre, terminee, categorie_id, latitude, longitude, adresse } = req.body || {};
  const avecLieu = latitude !== undefined || longitude !== undefined;

  if (titre === undefined && terminee === undefined && categorie_id === undefined && !avecLieu) {
    return res.status(400).json({ message: 'Aucun champ à mettre à jour' });
  }
  if (avecLieu && !lieuValide(latitude, longitude)) {
    return res.status(400).json({ message: 'Coordonnées invalides' });
  }

  // COALESCE(?, colonne) : si on envoie null (champ absent), on garde l'ancienne valeur
  // Le lieu est remplacé d'un bloc (latitude + longitude + adresse)
  const [resultat] = await pool.query(
    `UPDATE taches
     SET titre        = COALESCE(?, titre),
         terminee     = COALESCE(?, terminee),
         categorie_id = COALESCE(?, categorie_id),
         latitude     = IF(?, ?, latitude),
         longitude    = IF(?, ?, longitude),
         adresse      = IF(?, ?, adresse)
     WHERE id = ?`,
    [
      titre ?? null,
      terminee === undefined ? null : (terminee ? 1 : 0),
      categorie_id ?? null,
      avecLieu, avecLieu ? latitude : null,
      avecLieu, avecLieu ? longitude : null,
      avecLieu, avecLieu ? (adresse ?? null) : null,
      req.params.id,
    ]
  );

  if (resultat.affectedRows === 0) {
    return res.status(404).json({ message: 'Tâche introuvable' });
  }
  const tache = await lireTache(req.params.id);
  res.json(tache);
  diffuser({ type: 'tache_modifiee', tache, origine: origine(req) });
});

// 5. DELETE /api/taches/:id : suppression, 404 si elle n'existe pas
router.delete('/:id', async (req, res) => {
  const tache = await lireTache(req.params.id);
  if (!tache) {
    return res.status(404).json({ message: 'Tâche introuvable' });
  }

  await pool.query('DELETE FROM taches WHERE id = ?', [req.params.id]);
  supprimerPhoto(tache.photo_url); // pas de fichier orphelin dans /uploads
  res.json({ message: 'Tâche supprimée' });
  diffuser({ type: 'tache_supprimee', tache: { id: tache.id, titre: tache.titre }, origine: origine(req) });
});

// 6. POST /api/taches/:id/photo : reçoit une image (multipart/form-data, champ "photo")
router.post('/:id/photo', upload.single('photo'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'Aucune photo reçue (champ "photo")' });
  }

  const tache = await lireTache(req.params.id);
  if (!tache) {
    supprimerPhoto(req.file.filename);
    return res.status(404).json({ message: 'Tâche introuvable' });
  }

  const photoUrl = `/uploads/${req.file.filename}`;
  await pool.query('UPDATE taches SET photo_url = ? WHERE id = ?', [photoUrl, req.params.id]);
  supprimerPhoto(tache.photo_url); // l'ancienne photo est remplacée

  res.status(201).json({ photo_url: photoUrl, taille: req.file.size });
  diffuser({ type: 'tache_modifiee', tache: await lireTache(req.params.id), origine: origine(req) });
});

module.exports = router;
