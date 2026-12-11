// Hache avec bcrypt tous les mots de passe encore stockés en clair dans la table utilisateurs.
// Sans effet sur ceux déjà hachés : on peut le relancer sans risque.
// Usage : node scripts/hacher-mots-de-passe.js
require('dotenv').config({ quiet: true });
const bcrypt = require('bcrypt');
const pool = require('../db');

const EST_UN_HASH_BCRYPT = /^\$2[aby]\$\d{2}\$/;

(async () => {
  const [utilisateurs] = await pool.query('SELECT id, email, mot_de_passe FROM utilisateurs');
  let haches = 0;

  for (const u of utilisateurs) {
    if (EST_UN_HASH_BCRYPT.test(u.mot_de_passe)) continue;
    const hash = await bcrypt.hash(u.mot_de_passe, 10);
    await pool.query('UPDATE utilisateurs SET mot_de_passe = ? WHERE id = ?', [hash, u.id]);
    console.log(`haché : ${u.email}`);
    haches += 1;
  }

  console.log(`${haches} mot(s) de passe haché(s), ${utilisateurs.length - haches} déjà sécurisé(s).`);
  await pool.end();
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
