-- =====================================================================
-- TP3 - TaskFlow : schéma de la base de données
-- Fichier : schema.sql
-- Crée la base "taskflow" et ses 3 tables : utilisateurs, categories, taches
-- Exécution : mysql -u root < schema.sql
-- =====================================================================

SET NAMES utf8mb4;

-- On repart d'une base vide à chaque exécution du script
DROP DATABASE IF EXISTS taskflow;
CREATE DATABASE taskflow
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE taskflow;

-- ---------------------------------------------------------------------
-- Table utilisateurs
-- Créée AVANT taches, car taches la référence (clé étrangère)
-- ---------------------------------------------------------------------
CREATE TABLE utilisateurs (
    id             INT           NOT NULL AUTO_INCREMENT,
    nom            VARCHAR(100)  NOT NULL,
    email          VARCHAR(150)  NOT NULL,
    mot_de_passe   VARCHAR(255)  NOT NULL,          -- recevra un hash bcrypt au TP6
    date_creation  DATETIME      DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT uq_utilisateurs_email UNIQUE (email)
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- Table categories
-- Créée AVANT taches, car taches la référence (clé étrangère)
-- ---------------------------------------------------------------------
CREATE TABLE categories (
    id       INT          NOT NULL AUTO_INCREMENT,
    nom      VARCHAR(50)  NOT NULL,
    couleur  VARCHAR(7)   NOT NULL DEFAULT '#6C63FF',   -- code hexadécimal #RRGGBB
    PRIMARY KEY (id),
    CONSTRAINT uq_categories_nom UNIQUE (nom)
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- Table taches
-- - utilisateur_id : obligatoire ; si l'utilisateur est supprimé,
--   ses tâches le sont aussi (ON DELETE CASCADE)
-- - categorie_id : facultatif ; si la catégorie est supprimée,
--   la tâche est conservée sans catégorie (ON DELETE SET NULL)
-- ---------------------------------------------------------------------
CREATE TABLE taches (
    id              INT           NOT NULL AUTO_INCREMENT,
    titre           VARCHAR(200)  NOT NULL,
    description     TEXT,
    terminee        BOOLEAN       DEFAULT FALSE,     -- BOOLEAN = TINYINT(1)
    date_creation   DATETIME      DEFAULT CURRENT_TIMESTAMP,
    utilisateur_id  INT           NOT NULL,
    categorie_id    INT,
    PRIMARY KEY (id),
    CONSTRAINT fk_taches_utilisateur
        FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs (id)
        ON DELETE CASCADE,
    CONSTRAINT fk_taches_categorie
        FOREIGN KEY (categorie_id) REFERENCES categories (id)
        ON DELETE SET NULL
) ENGINE = InnoDB;

-- Vérification de la structure (cf. capture attendue)
DESCRIBE taches;
