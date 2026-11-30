-- =====================================================================
-- TP3 - TaskFlow : jeu de données de test
-- Fichier : data.sql  (à exécuter APRÈS schema.sql)
-- 2 utilisateurs, 4 catégories, 13 tâches (terminées et non terminées)
-- =====================================================================

SET NAMES utf8mb4;
USE taskflow;

-- ---------------------------------------------------------------------
-- Utilisateurs (mots de passe en clair provisoires : hashés au TP6)
-- ---------------------------------------------------------------------
INSERT INTO utilisateurs (id, nom, email, mot_de_passe, date_creation) VALUES
    (1, 'Nabil Rihani', 'nabil.rihani@taskflow.dev', 'motdepasse123', '2026-09-01 08:30:00'),
    (2, 'Sara Benali',  'sara.benali@taskflow.dev',  'motdepasse456', '2026-09-02 09:15:00');

-- ---------------------------------------------------------------------
-- Catégories
-- ---------------------------------------------------------------------
INSERT INTO categories (id, nom, couleur) VALUES
    (1, 'Design', '#FF6584'),
    (2, 'Dev',    '#6C63FF'),
    (3, 'Setup',  '#2EC4B6'),
    (4, 'QA',     '#FFB400');

-- ---------------------------------------------------------------------
-- Tâches : réparties entre les 2 utilisateurs et les 4 catégories
-- terminee : 1 = terminée, 0 = à faire
-- ---------------------------------------------------------------------
INSERT INTO taches (id, titre, description, terminee, date_creation, utilisateur_id, categorie_id) VALUES
    ( 1, 'Créer la maquette',             'Maquette Figma des écrans principaux',        1, '2026-09-03 10:00:00', 1, 1),
    ( 2, 'Installer Expo',                'Installer Expo CLI et créer le projet',        1, '2026-09-03 14:00:00', 1, 3),
    ( 3, 'Composant TacheCard',           'Composant réutilisable pour une tâche',        1, '2026-09-10 09:30:00', 1, 2),
    ( 4, 'Écran d''accueil',              'Liste des tâches sur l''écran d''accueil',     1, '2026-09-11 11:00:00', 1, 2),
    ( 5, 'Configurer la navigation',      'Stack + Tab navigation',                       1, '2026-09-17 15:45:00', 2, 2),
    ( 6, 'Choisir la palette de couleurs','Définir couleurs.js',                          1, '2026-09-04 16:20:00', 2, 1),
    ( 7, 'Installer XAMPP et MySQL',      'Serveur MySQL local pour le TP3',              1, '2026-11-20 08:45:00', 2, 3),
    ( 8, 'Créer la base taskflow',        'Tables utilisateurs, categories, taches',      0, '2026-11-30 10:00:00', 2, 2),
    ( 9, 'Tester l''ajout de tâche',      'Vérifier le formulaire d''ajout',              0, '2026-11-24 13:30:00', 2, 4),
    (10, 'Tester la navigation',          'Parcourir tous les onglets et écrans',         0, '2026-11-25 14:10:00', 1, 4),
    (11, 'Corriger les bugs d''affichage','Marges et tailles de police sur Android',      0, '2026-11-26 17:00:00', 2, 4),
    (12, 'Dessiner les icônes',           'Icônes des catégories',                        0, '2026-11-27 09:00:00', 1, 1),
    (13, 'Préparer la soutenance',        'Slides et démonstration finale',               0, '2026-11-28 18:30:00', 1, 2);

-- Contrôle rapide
SELECT COUNT(*) AS nb_utilisateurs FROM utilisateurs;
SELECT COUNT(*) AS nb_categories   FROM categories;
SELECT COUNT(*) AS nb_taches       FROM taches;
