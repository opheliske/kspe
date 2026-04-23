# DECISIONS.md — Décisions d'architecture KSPÉ

Ce document liste les décisions prises lors du développement, avec leur justification.

---

## 1. Stack Next.js PWA plutôt qu'Expo React Native

**Décision :** Next.js 14 + next-pwa plutôt qu'Expo React Native.

**Justification :** La spécification impose explicitement cette stack. Une PWA responsive avec offline partiel
couvre les besoins mobiles (iPhone, Android, tablette) sans nécessiter App Store/Play Store.
Le déploiement est une seule commande Vercel.

**Trade-off :** Les push notifications iOS via Safari sont moins fiables qu'avec une app native.
Pour les rappels RDV, on a compensé par des emails via Resend (toujours reçus).

---

## 2. Supabase Auth MFA AAL2 pour les kinés

**Décision :** MFA TOTP via `supabase.auth.mfa.enroll()` / `mfa.challenge()` / `mfa.verify()`.
La table `kine_profiles.mfa_enrolled_at` est mise à jour après l'enrôlement réussi.
Le middleware vérifie ce champ et redirige vers `/onboarding/mfa` si absent.

**Justification :** C'est la méthode native Supabase pour MFA AAL2. Pas de dépendance externe.
Les codes de secours sont générés côté client (en production, utiliser `supabase.auth.mfa.generateBackupCodes()`).

**Trade-off :** L'enrôlement MFA est vérifié au niveau applicatif (champ `mfa_enrolled_at`) plutôt
qu'au niveau RLS (AAL2 Supabase). En production, ajouter `(auth.jwt() ->> 'aal') = 'aal2'`
dans les politiques RLS des tables sensibles.

---

## 3. Inscription autonome patient avec code cabinet

**Décision :** Le patient s'inscrit lui-même (pas de création par le kiné obligatoire).
Le code cabinet (`kine_profiles.cabinet_code`) lie optionnellement le compte au kiné.
Sans code, le statut est `unlinked` et l'accès est limité à la page "Trouver mon kiné".

**Justification :** Simplifie le flow d'onboarding. Le kiné peut aussi inviter directement
un patient (via `/patients/nouveau`) mais ce n'est pas obligatoire.

---

## 4. Vidéos exercices sur Vimeo (pas Supabase Storage)

**Décision :** Seul l'URL Vimeo/YouTube (unlisted) est stocké en base.
Les fichiers vidéo ne sont jamais uploadés dans Supabase Storage.

**Justification :** Bande passante Supabase Storage coûteuse. Vimeo offre le streaming adaptatif
gratuit, le CDN, et l'adaptation automatique à la connexion du patient.
En production, remplacer les URLs placeholder `https://vimeo.com/exercises/xxx`
par de vraies vidéos privées (unlisted).

---

## 5. Compression images côté client (browser-image-compression)

**Décision :** Toutes les images sont compressées en WebP (max 1920px, 85% qualité) avant upload.
Les PDFs sont limités à 2 MB, refusés si plus grands avec message utilisateur.

**Justification :** Réduit les coûts de stockage Supabase (quota 1 GB gratuit).
Améliore les performances mobiles (moins de données à télécharger).

---

## 6. Note vocale via MediaRecorder API (Opus 24 kbps)

**Décision :** Enregistrement via `navigator.mediaDevices.getUserMedia` + `MediaRecorder`
avec codec `audio/webm;codecs=opus`. Stocké dans Supabase Storage bucket `patient-media`.

**Justification :** Solution sans dépendance native, fonctionne dans tous les navigateurs modernes.
1 minute ≈ 180 KB — très économique en stockage.

---

## 7. Realtime messagerie via Supabase postgres_changes

**Décision :** Le `ChatView` s'abonne aux INSERT sur la table `messages`
via `supabase.channel().on('postgres_changes', ...)`.

**Justification :** Supabase Realtime est inclus dans l'abonnement, pas de serveur WebSocket séparé.
Simple à mettre en place, scalable pour un cabinet de quelques kinés.

**Trade-off :** Les messages ne sont pas chiffrés end-to-end (ils passent par Supabase).
En production HDS, Supabase auto-hébergé + TLS est suffisant pour la réglementation française.

---

## 8. Export RGPD en JSON (pas PDF)

**Décision :** L'export données patient se fait en JSON téléchargeable, pas en PDF.

**Justification :** Plus facile à implémenter, lisible par machine (portabilité des données au sens RGPD),
et le patient peut le transmettre à un autre professionnel de santé.
Un PDF peut être généré côté client depuis ce JSON si nécessaire (hors scope MVP).

---

## 9. Agenda semaine uniquement (pas jour/mois en MVP)

**Décision :** Vue semaine uniquement pour l'agenda MVP. Navigation précédent/suivant par semaine.

**Justification :** La vue semaine couvre 90% des besoins de planning d'un cabinet.
Les vues jour et mois sont préparées dans l'architecture mais ne sont pas développées en MVP.

---

## 10. Disponibilités kinés (availibility_slots) — schema créé, UI non implémentée en MVP

**Décision :** La table `availability_slots` est créée dans le schéma mais l'UI de configuration
des disponibilités n'est pas implémentée en MVP.

**Justification :** La suggestion de ressources disponibles lors de la création de RDV (UC37) est
implémentée. La configuration des créneaux de disponibilité du kiné (UC22) est reportée au Lot 2 du projet.

---

## 11. next-intl installé, next.config.js sans plugin i18n en MVP

**Décision :** `next-intl` est installé et `messages/fr.json` est créé avec toutes les chaînes UI.
La configuration du plugin `createNextIntlPlugin` n'est pas activée en MVP pour simplifier le déploiement.

**Justification :** L'architecture i18n est en place (messages/fr.json, structure prête pour en.json).
Activer next-intl complet nécessite de wrapper toutes les pages en `NextIntlClientProvider` — déjà prévu,
à brancher quand une deuxième langue est requise.
