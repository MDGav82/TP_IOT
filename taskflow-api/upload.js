const fs = require('fs');
const path = require('path');
const multer = require('multer');

const DOSSIER_UPLOADS = path.join(__dirname, 'uploads');
fs.mkdirSync(DOSSIER_UPLOADS, { recursive: true });

const EXTENSIONS = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/heic': '.heic' };

// Fichier enregistré sur le disque : tache-<id>-<horodatage>.jpg (nom unique, jamais celui du client)
const stockage = multer.diskStorage({
  destination: DOSSIER_UPLOADS,
  filename: (req, fichier, cb) => {
    const extension = EXTENSIONS[fichier.mimetype] || '.jpg';
    cb(null, `tache-${req.params.id}-${Date.now()}${extension}`);
  },
});

const upload = multer({
  storage: stockage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 Mo
  fileFilter: (req, fichier, cb) => {
    if (fichier.mimetype.startsWith('image/')) return cb(null, true);
    const erreur = new Error('Seules les images sont acceptées');
    erreur.status = 400;
    cb(erreur);
  },
});

// Supprime un fichier de /uploads à partir de son photo_url ("/uploads/xxx.jpg"), sans erreur s'il n'existe plus
function supprimerPhoto(photoUrl) {
  if (!photoUrl) return;
  fs.unlink(path.join(DOSSIER_UPLOADS, path.basename(photoUrl)), () => {});
}

module.exports = { upload, supprimerPhoto, DOSSIER_UPLOADS };
