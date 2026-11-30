// GET /api/categories : liste des catégories
const express = require('express');
const pool = require('../db');

const router = express.Router();

router.get('/', async (req, res) => {
  const [categories] = await pool.query('SELECT id, nom, couleur FROM categories ORDER BY nom');
  res.json(categories);
});

module.exports = router;