-- =====================================================================
-- TP3 - TaskFlow : requêtes SQL
-- Fichier : requetes.sql  (à exécuter APRÈS schema.sql et data.sql)
-- Attention : la partie 5 modifie les données (UPDATE, DELETE, ALTER).
-- Pour rejouer le fichier, recharger d'abord schema.sql puis data.sql.
-- =====================================================================

SET NAMES utf8mb4;
USE taskflow;

-- =====================================================================
-- PARTIE 3 — Requêtes de lecture
-- =====================================================================

-- Requête 1 : tâches non terminées, de la plus récente à la plus ancienne
SELECT id, titre, date_creation
FROM taches
WHERE terminee = FALSE
ORDER BY date_creation DESC;

-- Requête 2 : titre de chaque tâche avec le nom de sa catégorie (JOIN)
SELECT t.titre, c.nom AS categorie
FROM taches t
JOIN categories c ON t.categorie_id = c.id;

-- Requête 3 : titre + catégorie + utilisateur propriétaire (double JOIN)
SELECT t.titre, c.nom AS categorie, u.nom AS utilisateur
FROM taches t
JOIN categories   c ON t.categorie_id   = c.id
JOIN utilisateurs u ON t.utilisateur_id = u.id;

-- Requête 4 : tâches dont le titre contient un mot donné (ici "navigation")
SELECT id, titre
FROM taches
WHERE titre LIKE '%navigation%';

-- =====================================================================
-- PARTIE 4 — Requêtes d'agrégation
-- =====================================================================

-- Requête 5 : nombre total de tâches par catégorie (GROUP BY + COUNT)
SELECT c.nom, COUNT(*) AS nombre_taches
FROM taches t
JOIN categories c ON t.categorie_id = c.id
GROUP BY c.nom
ORDER BY nombre_taches DESC;

-- Requête 6 : nombre de tâches par utilisateur
SELECT u.nom, COUNT(*) AS nombre_taches
FROM taches t
JOIN utilisateurs u ON t.utilisateur_id = u.id
GROUP BY u.nom;

-- Requête 7 : catégories ayant strictement plus de 2 tâches (HAVING)
SELECT categories.nom, COUNT(*) AS nombre_taches
FROM taches
JOIN categories ON taches.categorie_id = categories.id
GROUP BY categories.nom
HAVING COUNT(*) > 2;

-- =====================================================================
-- PARTIE 5 — Mises à jour et suppressions
-- =====================================================================

-- Requête 8 : marquer une tâche précise comme terminée (UPDATE)
UPDATE taches
SET terminee = TRUE
WHERE id = 10;              -- "Tester la navigation"

-- Contrôle
SELECT id, titre, terminee FROM taches WHERE id = 10;

-- Requête 9 : supprimer une tâche précise (DELETE)
-- 9a. On vérifie d'abord la condition avec un SELECT : une seule ligne attendue
SELECT id, titre FROM taches WHERE id = 12;   -- "Dessiner les icônes"
-- 9b. Puis on supprime avec exactement la même condition
DELETE FROM taches
WHERE id = 12;

-- Contrôle : plus aucune ligne
SELECT COUNT(*) AS reste FROM taches WHERE id = 12;

-- Requête 10 : ajouter la colonne priorite (ALTER TABLE)
ALTER TABLE taches
ADD COLUMN priorite VARCHAR(20) NOT NULL DEFAULT 'normale';

-- Contrôle : la colonne existe et les tâches existantes valent 'normale'
DESCRIBE taches;
SELECT id, titre, priorite FROM taches LIMIT 3;
