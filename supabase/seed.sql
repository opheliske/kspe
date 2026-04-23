-- KSPÉ Seed Data
-- Tous les mots de passe : KspeDev2026! (CHANGER EN PROD)
-- Les UUIDs des utilisateurs auth sont gérés par Supabase Auth
-- Ce seed crée directement les données applicatives
-- En prod : utiliser le script scripts/seed-users.ts qui passe par l'API Auth

-- =========================================================
-- RESOURCES DU CABINET (depuis spec)
-- =========================================================
insert into resources (id, name, type, description, location) values
  ('11111111-0001-0000-0000-000000000001', 'Plateau technique', 'room', 'Grande salle ouverte de 60m², plateau principal de rééducation active et proprioceptive', 'Rez-de-chaussée'),
  ('11111111-0001-0000-0000-000000000002', 'Box 1 — Épaule & membre supérieur', 'room', 'Box individuel équipé d''une table Bobath et de poulies murales', 'Rez-de-chaussée'),
  ('11111111-0001-0000-0000-000000000003', 'Box 2 — Rachis', 'room', 'Box individuel insonorisé avec table hauteur réglable et accessoires de thérapie manuelle', 'Rez-de-chaussée'),
  ('11111111-0001-0000-0000-000000000004', 'Box 3 — Genou & cheville', 'room', 'Box avec table et matériel de renforcement spécifique membre inférieur', 'Rez-de-chaussée'),
  ('11111111-0001-0000-0000-000000000005', 'Salle Cardio', 'room', 'Espace cardio-training avec tapis, vélo, rameur et elliptique', 'Étage'),
  ('11111111-0001-0000-0000-000000000006', 'Salle isolée', 'room', 'Salle fermée pour patients sensibles ou séances de relaxation', 'Étage'),
  ('11111111-0001-0000-0000-000000000007', 'Tapis de course Technogym Skillrun', 'machine', 'Tapis connecté avec analyse de la foulée et entraînement en côte', 'Salle Cardio'),
  ('11111111-0001-0000-0000-000000000008', 'Vélo isocinétique Biodex System 4', 'machine', 'Évaluation et rééducation isocinétique du genou et de la cheville', 'Plateau technique'),
  ('11111111-0001-0000-0000-000000000009', 'Vélo elliptique Technogym Synchro', 'machine', 'Cardio-training à faible impact', 'Salle Cardio'),
  ('11111111-0001-0000-0000-000000000010', 'Rameur Concept2 Model D', 'machine', 'Renforcement global et cardio', 'Salle Cardio'),
  ('11111111-0001-0000-0000-000000000011', 'Poulies vis-à-vis', 'machine', 'Travail de la coiffe des rotateurs et renforcement des chaînes croisées', 'Plateau technique'),
  ('11111111-0001-0000-0000-000000000012', 'Presse à cuisses Hoist RS-1403', 'machine', 'Renforcement des quadriceps en chaîne cinétique fermée', 'Plateau technique'),
  ('11111111-0001-0000-0000-000000000013', 'Leg extension / Leg curl Hoist', 'machine', 'Renforcement analytique du quadriceps et des ischios', 'Plateau technique'),
  ('11111111-0001-0000-0000-000000000014', 'Podium proprioceptif Imoove', 'machine', 'Plateforme instable motorisée pour la proprioception dynamique', 'Plateau technique'),
  ('11111111-0001-0000-0000-000000000015', 'Plateforme vibrante Power Plate my7', 'machine', 'Stimulation neuromusculaire par vibrations', 'Plateau technique'),
  ('11111111-0001-0000-0000-000000000016', 'Ondes de choc Storz Masterpuls MP200', 'machine', 'Traitement des tendinopathies et calcifications', 'Box 1 — Épaule & membre supérieur'),
  ('11111111-0001-0000-0000-000000000017', 'Électrostimulateur Compex SP 8.0', 'machine', 'Électrostimulation neuromusculaire portable', 'Box 3 — Genou & cheville'),
  ('11111111-0001-0000-0000-000000000018', 'Appareil à ultrasons Chattanooga Intelect', 'machine', 'Traitement par ultrasons thérapeutiques', 'Box 2 — Rachis'),
  ('11111111-0001-0000-0000-000000000019', 'Presso-thérapie Game Ready', 'machine', 'Compression pneumatique + cryothérapie pour récupération', 'Salle isolée'),
  ('11111111-0001-0000-0000-000000000020', 'Trampoline de rééducation Trimilin Pro', 'machine', 'Rebonds amortis pour proprioception et conditionnement léger', 'Plateau technique'),
  ('11111111-0001-0000-0000-000000000021', 'Espalier mural', 'machine', 'Étirements, auto-grandissement, exercices de posture', 'Plateau technique'),
  ('11111111-0001-0000-0000-000000000022', 'Plan de Bobath électrique 3 plans', 'machine', 'Table de traitement hauteur réglable', 'Box 1 — Épaule & membre supérieur');

-- =========================================================
-- EXERCISES CATALOGUE STANDARD (40 exercices, created_by = null)
-- =========================================================
insert into exercises (id, name, body_zone, description, consignes, vimeo_url, thumbnail_url, level) values
  -- Épaule (10)
  ('22222222-0001-0000-0000-000000000001', 'Rotation externe coiffe des rotateurs — élastique', 'Épaule', 'Renforcement des rotateurs externes par résistance élastique', 'Coude fléchi à 90°, bras collé au corps. Tirez le câble vers l''extérieur sur 8 cm. 3 séries de 15 répétitions.', 'https://vimeo.com/exercises/001', null, 'débutant'),
  ('22222222-0001-0000-0000-000000000002', 'Abduction épaule à 90° — poulie', 'Épaule', 'Travail de l''abduction gléno-humérale en contre-résistance', 'Debout, bras le long du corps. Monter bras à 90° en contrôlant le retour. Évitez la compensation du trapèze.', 'https://vimeo.com/exercises/002', null, 'intermédiaire'),
  ('22222222-0001-0000-0000-000000000003', 'Exercice du pendule de Codman', 'Épaule', 'Mobilisation passive de l''épaule en décharge', 'Penchez-vous en avant 90°, bras pendant librement. Laissez le membre osciller par gravité, cercles de 10 cm. Aucune contraction.', 'https://vimeo.com/exercises/003', null, 'débutant'),
  ('22222222-0001-0000-0000-000000000004', 'Travail de la coiffe — décubitus latéral', 'Épaule', 'Renforcement ciblé supra-épineux et infra-épineux', 'Allongé sur le côté sain, tenir un haltère léger. Rotation externe lente. Maintenir 2 secondes en haut.', 'https://vimeo.com/exercises/004', null, 'intermédiaire'),
  ('22222222-0001-0000-0000-000000000005', 'Étirement capsule postérieure', 'Épaule', 'Assouplissement de la capsule postérieure (raideur interne)', 'Bras en adduction forcée devant la poitrine, main opposée maintient le coude. Ressentir l''étirement en arrière de l''épaule. 30s.', 'https://vimeo.com/exercises/005', null, 'débutant'),
  ('22222222-0001-0000-0000-000000000006', 'Gainage scapulaire — push-up plus', 'Épaule', 'Activation du grand dentelé et stabilisation de l''omoplate', 'En position pompes, une fois en haut, poussez encore le sternum vers le haut (bascule antérieure omoplates). 3×12.', 'https://vimeo.com/exercises/006', null, 'intermédiaire'),
  ('22222222-0001-0000-0000-000000000007', 'Élévation antérieure — haltère', 'Épaule', 'Renforcement du faisceau antérieur du deltoïde', 'Debout, monter le bras tendu à l''horizontale, pouce vers le haut. Contrôle du retour en 3 secondes.', 'https://vimeo.com/exercises/007', null, 'intermédiaire'),
  ('22222222-0001-0000-0000-000000000008', 'Proprioception épaule — appui mural', 'Épaule', 'Réentraînement proprioceptif en chaîne cinétique fermée', 'Main sur mur, petits cercles en gardant la pression constante. Augmenter progressivement la vitesse.', 'https://vimeo.com/exercises/008', null, 'avancé'),
  ('22222222-0001-0000-0000-000000000009', 'Y-T-W scapulaire', 'Épaule', 'Renforcement complexe des muscles péri-scapulaires', 'Penché à 45°, réaliser des formes Y, T et W avec les bras, en serrant les omoplates. Lent et contrôlé.', 'https://vimeo.com/exercises/009', null, 'avancé'),
  ('22222222-0001-0000-0000-000000000010', 'Stretching biceps-aponévrose', 'Épaule', 'Assouplissement du chef long du biceps', 'Bras en arrière, paume vers l''extérieur, rotation externe douce. Maintenir 30 secondes, 3 fois.', 'https://vimeo.com/exercises/010', null, 'débutant'),
  -- Genou & LCA (10)
  ('22222222-0002-0000-0000-000000000001', 'Quadriceps isométrique — décubitus', 'Genou', 'Activation quadricipitale en phase initiale post-op LCA', 'Allongé, contraction quadriceps jambe tendue, maintenir 10 secondes. Pas de mouvement articulaire.', 'https://vimeo.com/exercises/011', null, 'débutant'),
  ('22222222-0002-0000-0000-000000000002', 'Leg press poids du corps — chaise murale', 'Genou', 'Renforcement quadriceps en chaîne fermée sans matériel', 'Dos au mur, pieds écartés hanches. Descendre à 90° de flexion, maintenir 30 secondes. 3 séries.', 'https://vimeo.com/exercises/012', null, 'débutant'),
  ('22222222-0002-0000-0000-000000000003', 'Fente avant contrôlée', 'Genou', 'Renforcement quadriceps/fessiers avec contrôle valgus', 'Pas en avant, descendre genou arrière près du sol. Genou avant ne dépasse pas le pied. 3×10 chaque jambe.', 'https://vimeo.com/exercises/013', null, 'intermédiaire'),
  ('22222222-0002-0000-0000-000000000004', 'Squat unipodal boîte — single-leg box squat', 'Genou', 'Proprioception et équilibre sur un membre', 'Debout sur une jambe devant une chaise, s''asseoir doucement (3s), relever. Contrôler le genou dans l''axe.', 'https://vimeo.com/exercises/014', null, 'avancé'),
  ('22222222-0002-0000-0000-000000000005', 'Pont fessier — genou à 90°', 'Genou', 'Activation des ischios et fessiers, décharge du genou', 'Allongé sur le dos, pieds à plat, soulever le bassin en serrant les fesses. Maintenir 3 secondes.', 'https://vimeo.com/exercises/015', null, 'débutant'),
  ('22222222-0002-0000-0000-000000000006', 'Proprioception plateau instable — unipodal', 'Genou', 'Réentraînement neuromusculaire genou', 'Debout sur plateau instable, une jambe. Maintenir 30 secondes les yeux ouverts, puis fermés.', 'https://vimeo.com/exercises/016', null, 'avancé'),
  ('22222222-0002-0000-0000-000000000007', 'Étirement ischios-jambiers', 'Genou', 'Assouplissement de la chaîne postérieure', 'Assis, jambe tendue, incliner le buste en maintenant le dos droit. Ressentir l''étirement 30s. Pas de douleur.', 'https://vimeo.com/exercises/017', null, 'débutant'),
  ('22222222-0002-0000-0000-000000000008', 'Nordic curl — renforcement excentrique ischios', 'Genou', 'Prévention des lésions et renforcement excentrique puissant', 'À genoux, pieds maintenus. Se laisser tomber lentement en avant (3s). Essentiel dans protocole LCA.', 'https://vimeo.com/exercises/018', null, 'avancé'),
  ('22222222-0002-0000-0000-000000000009', 'Step-up médial', 'Genou', 'Renforcement fonctionnel du genou et de la hanche', 'Monter sur une marche de 15 cm avec le membre lésé, ramener l''autre pied sans le poser sur la marche.', 'https://vimeo.com/exercises/019', null, 'intermédiaire'),
  ('22222222-0002-0000-0000-000000000010', 'Vélo stationnaire — amplitude croissante', 'Genou', 'Récupération de l''amplitude articulaire en douceur', 'Vélo réglé haut pour flexion partielle. Augmenter progressivement sur 2 semaines. 15 min sans résistance.', 'https://vimeo.com/exercises/020', null, 'débutant'),
  -- Rachis / Lombaire (10)
  ('22222222-0003-0000-0000-000000000001', 'Gainage ventral — planche isométrique', 'Rachis', 'Renforcement des stabilisateurs profonds du tronc', 'Position de planche sur avant-bras. Corps aligné, contraction du périnée et des abdominaux profonds. 3×30s.', 'https://vimeo.com/exercises/021', null, 'débutant'),
  ('22222222-0003-0000-0000-000000000002', 'Bird-dog — coordination quadrupédie', 'Rachis', 'Coordination des chaînes musculaires croisées', 'À 4 pattes, étendre bras droit et jambe gauche simultanément. Dos neutre. Maintenir 5 secondes. 3×10.', 'https://vimeo.com/exercises/022', null, 'débutant'),
  ('22222222-0003-0000-0000-000000000003', 'Étirement du piriforme', 'Rachis', 'Assouplissement du muscle piriforme et syndrome pyramidal', 'Allongé, croiser cheville sur genou opposé, tirer la cuisse vers la poitrine. 30 secondes, 3 fois.', 'https://vimeo.com/exercises/023', null, 'débutant'),
  ('22222222-0003-0000-0000-000000000004', 'McKenzie extension en décubitus ventral', 'Rachis', 'Centralisation de la douleur — hernies discales', 'Allongé sur le ventre, pousser sur les mains en laissant le bassin au sol. Lordose progressive. 3×10.', 'https://vimeo.com/exercises/024', null, 'débutant'),
  ('22222222-0003-0000-0000-000000000005', 'Gainage latéral — side plank', 'Rachis', 'Renforcement du carré des lombes et des obliques', 'Sur l''avant-bras, corps latéral aligné. Option facilité : genoux au sol. 3×20 secondes par côté.', 'https://vimeo.com/exercises/025', null, 'intermédiaire'),
  ('22222222-0003-0000-0000-000000000006', 'Flexion lombaire progressive — Williams', 'Rachis', 'Mobilisation lombaire et renforcement abdominaux', 'Allongé, ramener les deux genoux vers la poitrine, maintenir 10s. Enchaîner avec rotation douce.', 'https://vimeo.com/exercises/026', null, 'débutant'),
  ('22222222-0003-0000-0000-000000000007', 'Good morning — extension lombaire', 'Rachis', 'Renforcement des érecteurs du rachis et ischios', 'Debout, mains derrière la nuque, flexion du tronc à 90° en maintenant le dos droit. 3×12 répétitions.', 'https://vimeo.com/exercises/027', null, 'intermédiaire'),
  ('22222222-0003-0000-0000-000000000008', 'Travail proprioceptif — disque Freeman lombaire', 'Rachis', 'Stabilisation active du rachis en déséquilibre', 'Assis sur disque instable, bras croisés sur la poitrine. Maintenir l''équilibre 1 minute. Yeux fermés progressivement.', 'https://vimeo.com/exercises/028', null, 'avancé'),
  ('22222222-0003-0000-0000-000000000009', 'Renforcement transverse — aspiration abdominale', 'Rachis', 'Activation du muscle transverse de l''abdomen (deep core)', 'Debout ou assis, expirer à fond et rentrer le nombril vers la colonne. Maintenir 10s en respirant normalement.', 'https://vimeo.com/exercises/029', null, 'débutant'),
  ('22222222-0003-0000-0000-000000000010', 'Hip hinge — charnière de hanche', 'Rachis', 'Apprentissage du geste de protection lombaire', 'Debout, bâton dans le dos (tête-sacrum). Plier les genoux et pousser les fesses en arrière. Dos neutre.', 'https://vimeo.com/exercises/030', null, 'intermédiaire'),
  -- Cheville & Pied (5)
  ('22222222-0004-0000-0000-000000000001', 'Proprioception cheville — appui unipodal sol', 'Cheville', 'Réentraînement proprioceptif de base post-entorse', 'Debout sur la jambe blessée, yeux ouverts 30s, puis yeux fermés 30s. 3 séries.', 'https://vimeo.com/exercises/031', null, 'débutant'),
  ('22222222-0004-0000-0000-000000000002', 'Renforcement éverseurs — élastique', 'Cheville', 'Renforcement des péroniers, stabilisateurs latéraux', 'Assis, élastique autour du pied. Mouvement vers l''extérieur contre résistance. 3×20 lent.', 'https://vimeo.com/exercises/032', null, 'débutant'),
  ('22222222-0004-0000-0000-000000000003', 'Mollet debout — montée sur demi-pointe', 'Cheville', 'Renforcement du soléaire et du gastrocnémien', 'Debout sur une marche (talon dans le vide). Monter sur la pointe, maintenir 2s, descendre lentement.', 'https://vimeo.com/exercises/033', null, 'intermédiaire'),
  ('22222222-0004-0000-0000-000000000004', 'Étirement du soléaire en position basse', 'Cheville', 'Assouplissement de la chaîne postérieure de jambe', 'Genou arrière fléchi en position fente, talon au sol. Pousser vers l''avant. 30 secondes.', 'https://vimeo.com/exercises/034', null, 'débutant'),
  ('22222222-0004-0000-0000-000000000005', 'Saut à réception contrôlée — jump landing', 'Cheville', 'Réentraînement dynamique et retour au sport', 'Sauter d''une marche, réception sur deux pieds amortie (genou-hanche). Progresser vers monopodal.', 'https://vimeo.com/exercises/035', null, 'avancé'),
  -- Coude & Avant-bras (5)
  ('22222222-0005-0000-0000-000000000001', 'Étirement extenseurs — épicondylite', 'Coude', 'Étirement des épicondyliens latéraux', 'Bras tendu, poignet fléchi vers le bas par la main opposée. Maintenir 30s. Éviter la douleur vive.', 'https://vimeo.com/exercises/036', null, 'débutant'),
  ('22222222-0005-0000-0000-000000000002', 'Renforcement excentrique extenseurs — Tyler twist', 'Coude', 'Rééducation tendineuse excentrique épicondylite', 'Tenir un bâton en pronation, le faire pivoter en supination avec la main saine qui aide. Excentrique pur.', 'https://vimeo.com/exercises/037', null, 'intermédiaire'),
  ('22222222-0005-0000-0000-000000000003', 'Stretching fléchisseurs poignet', 'Coude', 'Assouplissement des épitrochlé-ens', 'Bras tendu, doigts pointés vers le bas, poignet tiré en extension douce. 30 secondes.', 'https://vimeo.com/exercises/038', null, 'débutant'),
  ('22222222-0005-0000-0000-000000000004', 'Renforcement grip — balle anti-stress', 'Coude', 'Renforcement des intrinsèques et avant-bras', 'Presser la balle 5 secondes, relâcher doucement. 3×20 répétitions. Progresser avec le diam.', 'https://vimeo.com/exercises/039', null, 'débutant'),
  ('22222222-0005-0000-0000-000000000005', 'Proprioception poignet — appui à 4 pattes', 'Coude', 'Stabilisation du poignet en chaîne fermée post-Pouteau', 'À 4 pattes, charge progressive sur le poignet opéré. Petits cercles lents. Surveillance de la douleur.', 'https://vimeo.com/exercises/040', null, 'intermédiaire');

-- =========================================================
-- NOTE: Les profils utilisateurs auth.users + profiles sont
-- créés via le script scripts/seed-users.ts (CLI Supabase Admin API)
-- car on ne peut pas insérer directement dans auth.users en seed SQL.
-- Voir README.md section "Seed des utilisateurs de démo".
-- =========================================================
