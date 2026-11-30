const express = require('express');
const pool = require('../db');

const router = express.Router();

// 1. GET /api/taches : liste complète des taches + nom de la catégorie
router.get('/', async (req, res) => {
  const [taches] = await pool.query(
    `SELECT t.id, t.titre, t.description, t.terminee, t.date_creation,
            t.utilisateur_id, t.categorie_id, c.nom AS categorie
     FROM taches t
     LEFT JOIN categories c ON t.categorie_id = c.id
     ORDER BY t.id`
  );
  res.json(taches);
});

// 2. GET /api/taches/:id : une tâche, 404 si elle n'existe pas
router.get('/:id', async (req, res) => {
  const [lignes] = await pool.query(
    `SELECT t.id, t.titre, t.description, t.terminee, t.date_creation,
            t.utilisateur_id, t.categorie_id, c.nom AS categorie
     FROM taches t
     LEFT JOIN categories c ON t.categorie_id = c.id
     WHERE t.id = ?`,
    [req.params.id]
  );

  if (lignes.length === 0) {
    return res.status(404).json({ message: 'Tâche introuvable' });
  }
  res.json(lignes[0]);
});

// 3. POST /api/taches : création, 201 si OK, 400 si champs manquants
router.post('/', async (req, res) => {
  const { titre, description = null, categorie_id = null, utilisateur_id } = req.body || {};

  if (!titre || !titre.trim() || !utilisateur_id) {
    return res.status(400).json({ message: 'Champs manquants' });
  }

  const [resultat] = await pool.query(
    'INSERT INTO taches (titre, description, categorie_id, utilisateur_id) VALUES (?, ?, ?, ?)',
    [titre.trim(), description, categorie_id, utilisateur_id]
  );

  res.status(201).json({ id: resultat.insertId, titre: titre.trim() });
});

// 4. PUT /api/taches/:id : modifie titre, terminee et/ou categorie_id
router.put('/:id', async (req, res) => {
  const { titre, terminee, categorie_id } = req.body || {};

  if (titre === undefined && terminee === undefined && categorie_id === undefined) {
    return res.status(400).json({ message: 'Aucun champ à mettre à jour' });
  }

  // COALESCE(?, colonne) : si on envoie null (champ absent), on garde l'ancienne valeur
  const [resultat] = await pool.query(
    `UPDATE taches
     SET titre        = COALESCE(?, titre),
         terminee     = COALESCE(?, terminee),
         categorie_id = COALESCE(?, categorie_id)
     WHERE id = ?`,
    [
      titre ?? null,
      terminee === undefined ? null : (terminee ? 1 : 0),
      categorie_id ?? null,
      req.params.id,
    ]
  );

  if (resultat.affectedRows === 0) {
    return res.status(404).json({ message: 'Tâche introuvable' });
  }
  res.json({ message: 'Tâche mise à jour' });
});

// 5. DELETE /api/taches/:id : suppression, 404 si elle n'existe pas
router.delete('/:id', async (req, res) => {
  const [resultat] = await pool.query('DELETE FROM taches WHERE id = ?', [req.params.id]);

  if (resultat.affectedRows === 0) {
    return res.status(404).json({ message: 'Tâche introuvable' });
  }
  res.json({ message: 'Tâche supprimée' });
});

module.exports = router;