-- =====================================================================
-- TP5 - TaskFlow connectée : évolution de la table taches
-- Fichier : migration_tp5.sql
-- À exécuter UNE fois sur une base créée par schema.sql (+ data.sql)
-- Exécution : mysql -u root --default-character-set=utf8mb4 < migration_tp5.sql
-- =====================================================================

SET NAMES utf8mb4;
USE taskflow;

ALTER TABLE taches

    ADD COLUMN latitude       DECIMAL(9,6)  NULL AFTER categorie_id,
    ADD COLUMN longitude      DECIMAL(9,6)  NULL AFTER latitude,
    ADD COLUMN adresse        VARCHAR(255)  NULL AFTER longitude,
    ADD COLUMN photo_url      VARCHAR(255)  NULL AFTER adresse,
    ADD COLUMN date_echeance  DATETIME      NULL AFTER photo_url;

-- Vérification de la nouvelle structure
DESCRIBE taches;
