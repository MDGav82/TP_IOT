# TP3 — Base de données TaskFlow

## Fichiers

| Fichier | Contenu |
|---|---|
| `schema.sql` | Création de la base `taskflow` et des 3 tables (`CREATE TABLE`) |
| `data.sql` | Jeu de test : 2 utilisateurs, 4 catégories, 13 tâches |
| `requetes.sql` | Les 10 requêtes demandées, commentées (lecture, agrégation, mises à jour) |
| `resultats/*.txt` | Export de l'exécution réelle de chaque script (requête + résultat) |

## Exécution (XAMPP / MariaDB)

```bash
mysql -u root --default-character-set=utf8mb4 < schema.sql
mysql -u root --default-character-set=utf8mb4 < data.sql
mysql -u root --default-character-set=utf8mb4 -t -vvv < requetes.sql > resultats/requetes.txt
```

`requetes.sql` modifie les données (UPDATE, DELETE, ALTER TABLE) : pour le rejouer, rechargez d'abord `schema.sql` puis `data.sql`.

## Schéma relationnel

```
┌──────────────────────────┐                    ┌──────────────────────────┐
│ utilisateurs             │                    │ categories               │
├──────────────────────────┤                    ├──────────────────────────┤
│ PK id            INT     │                    │ PK id        INT         │
│    nom           VARCHAR │                    │    nom       VARCHAR UQ  │
│    email         VARCHAR │ UNIQUE             │    couleur   VARCHAR(7)  │
│    mot_de_passe  VARCHAR │                    └────────────┬─────────────┘
│    date_creation DATETIME│                                 │ 1
└────────────┬─────────────┘                                 │
             │ 1                                             │
             │                                               │
             │ 0..n  ┌──────────────────────────────┐  0..n  │
             └──────►│ taches                       │◄───────┘
                     ├──────────────────────────────┤
                     │ PK id             INT        │
                     │    titre          VARCHAR    │
                     │    description    TEXT       │
                     │    terminee       BOOLEAN    │
                     │    date_creation  DATETIME   │
                     │ FK utilisateur_id INT NOT NULL│ → utilisateurs.id (ON DELETE CASCADE)
                     │ FK categorie_id   INT NULL    │ → categories.id   (ON DELETE SET NULL)
                     │    priorite       VARCHAR    │ (ajoutée par ALTER TABLE, défaut 'normale')
                     └──────────────────────────────┘
```

Relations :

- **utilisateurs 1 — n taches** : un utilisateur possède plusieurs tâches, chaque tâche a exactement un propriétaire. Supprimer un utilisateur supprime ses tâches (`CASCADE`).
- **categories 1 — n taches** : une catégorie regroupe plusieurs tâches, une tâche a au plus une catégorie. Supprimer une catégorie conserve ses tâches, sans catégorie (`SET NULL`).

## Choix de conception

- `utf8mb4` pour gérer tous les accents (et les emojis si besoin plus tard).
- `email` est `UNIQUE` : il servira d'identifiant de connexion au TP6.
- `mot_de_passe` est en `VARCHAR(255)`, assez long pour un hash bcrypt (TP6).
- `BOOLEAN` est stocké par MySQL/MariaDB en `TINYINT(1)` (0 = à faire, 1 = terminée).
- Les contraintes sont nommées (`fk_taches_utilisateur`, …) pour avoir des messages d'erreur lisibles.
