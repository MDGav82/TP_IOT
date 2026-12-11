-- =====================================================================
-- TP6 - TaskFlow : jeu de données de démonstration
-- Fichier : demo.sql  (à exécuter APRÈS schema.sql, data.sql et migration_tp5.sql)
--
-- Remplace les tâches de Nabil et Sara par des tâches réalistes :
-- terminées / à faire, descriptions, lieux réels à Paris, échéances.
-- Les échéances sont calculées depuis la date du jour : la démo reste
-- crédible quel que soit le jour où le script est lancé.
--
-- Relançable à volonté (avant chaque répétition).
-- Ne touche ni aux comptes ni aux mots de passe ; Camille reste sans tâche.
-- Les rappels ne sont PAS programmés par ce script : seule l'application
-- programme un rappel, au moment où elle crée une tâche.
-- =====================================================================

SET NAMES utf8mb4;
USE taskflow;

SET @nabil = (SELECT id FROM utilisateurs WHERE email = 'nabil.rihani@taskflow.dev');
SET @sara  = (SELECT id FROM utilisateurs WHERE email = 'sara.benali@taskflow.dev');

-- Catégories (data.sql) : 1 Design · 2 Dev · 3 Setup · 4 QA

DELETE FROM taches WHERE utilisateur_id IN (@nabil, @sara);

-- ---------------------------------------------------------------------
-- Nabil Rihani : développeur de l'équipe
-- ---------------------------------------------------------------------
INSERT INTO taches
    (titre, description, terminee, date_creation, utilisateur_id, categorie_id,
     latitude, longitude, adresse, date_echeance)
VALUES
    ('Valider la maquette avec le client',
     'Présenter les écrans Connexion, Accueil et Détail ; noter les retours.',
     0, NOW() - INTERVAL 6 DAY, @nabil, 1,
     48.834400, 2.370700, '5 Parvis Alan Turing, 75013 Paris',
     TIMESTAMP(CURDATE() + INTERVAL 1 DAY, '10:00:00')),

    ('Implémenter l''écran de connexion',
     'Formulaire email / mot de passe, gestion des erreurs de l''API.',
     1, NOW() - INTERVAL 9 DAY, @nabil, 2,
     NULL, NULL, NULL, NULL),

    ('Brancher l''authentification JWT',
     'Intercepteur axios + stockage du token dans SecureStore.',
     1, NOW() - INTERVAL 8 DAY, @nabil, 2,
     NULL, NULL, NULL, NULL),

    ('Corriger le crash au changement d''onglet',
     'Reproduit sur Android : ouvrir le Profil pendant le chargement de la liste.',
     0, NOW() - INTERVAL 2 DAY, @nabil, 4,
     NULL, NULL, NULL,
     TIMESTAMP(CURDATE() + INTERVAL 2 DAY, '18:00:00')),

    ('Écrire les tests de l''API des tâches',
     'Cas à couvrir : sans token (401), tâche d''un autre utilisateur (404).',
     0, NOW() - INTERVAL 3 DAY, @nabil, 4,
     NULL, NULL, NULL,
     TIMESTAMP(CURDATE() + INTERVAL 5 DAY, '12:00:00')),

    ('Configurer le serveur de démo',
     'Node.js, MySQL et variables d''environnement sur le PC de présentation.',
     1, NOW() - INTERVAL 7 DAY, @nabil, 3,
     NULL, NULL, NULL, NULL),

    ('Acheter un câble USB-C pour les tests',
     'Le câble actuel coupe la connexion avec le téléphone de test.',
     0, NOW() - INTERVAL 1 DAY, @nabil, 3,
     48.857300, 2.353300, '52 Rue de Rivoli, 75004 Paris',
     NULL),

    ('Réunion d''équipe hebdomadaire',
     'Point d''avancement : authentification terminée, démo à préparer.',
     1, NOW() - INTERVAL 4 DAY, @nabil, 3,
     48.833700, 2.375800, 'Quai François Mauriac, 75013 Paris',
     TIMESTAMP(CURDATE() - INTERVAL 1 DAY, '09:30:00')),

    ('Préparer le support de soutenance',
     'Plan : contexte, architecture, sécurité, démonstration, limites.',
     0, NOW() - INTERVAL 1 DAY, @nabil, 1,
     NULL, NULL, NULL,
     TIMESTAMP(CURDATE() + INTERVAL 3 DAY, '14:00:00')),

    ('Mettre à jour la documentation',
     'README de l''application et de l''API : installation, routes, limites.',
     0, NOW() - INTERVAL 5 HOUR, @nabil, 2,
     NULL, NULL, NULL,
     TIMESTAMP(CURDATE() + INTERVAL 1 DAY, '17:00:00'));

-- ---------------------------------------------------------------------
-- Sara Benali : designer / testeuse de l'équipe
-- ---------------------------------------------------------------------
INSERT INTO taches
    (titre, description, terminee, date_creation, utilisateur_id, categorie_id,
     latitude, longitude, adresse, date_echeance)
VALUES
    ('Choisir la palette de couleurs',
     'Couleur principale, couleurs des catégories, contraste suffisant.',
     1, NOW() - INTERVAL 10 DAY, @sara, 1,
     NULL, NULL, NULL, NULL),

    ('Dessiner les icônes des catégories',
     'Design, Dev, Setup et QA, en version claire et sombre.',
     0, NOW() - INTERVAL 2 DAY, @sara, 1,
     NULL, NULL, NULL,
     TIMESTAMP(CURDATE() + INTERVAL 4 DAY, '16:00:00')),

    ('Installer Expo Go sur les téléphones de test',
     'Un Android et un iPhone, connectés au même Wi-Fi que le PC.',
     1, NOW() - INTERVAL 8 DAY, @sara, 3,
     NULL, NULL, NULL, NULL),

    ('Récupérer l''iPhone de test',
     'Le prendre à l''accueil, badge visiteur nécessaire.',
     0, NOW() - INTERVAL 1 DAY, @sara, 3,
     48.892500, 2.238900, '2 Place de la Défense, 92800 Puteaux',
     TIMESTAMP(CURDATE() + INTERVAL 2 DAY, '09:00:00')),

    ('Vérifier les rappels de notification',
     'Créer une tâche avec échéance et contrôler le rappel 1 h avant.',
     0, NOW() - INTERVAL 3 HOUR, @sara, 4,
     NULL, NULL, NULL, NULL),

    ('Relire les textes de l''application',
     'Fautes, accents, messages d''erreur compréhensibles.',
     1, NOW() - INTERVAL 5 DAY, @sara, 4,
     NULL, NULL, NULL, NULL);
