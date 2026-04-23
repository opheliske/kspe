# KSPÉ — Application de suivi patient

Application PWA (Progressive Web App) pour le cabinet de kinésithérapie, traumatologie et sport KSPÉ.
Mobile + tablette first. Fonctionne partiellement hors ligne.

## Stack technique

| Couche | Technologie |
|---|---|
| Frontend | Next.js 14 (App Router) + TypeScript strict |
| UI | TailwindCSS (thème KSPÉ) + Radix UI primitives |
| Auth | Supabase Auth avec MFA TOTP obligatoire pour kinés |
| Base de données | Supabase PostgreSQL + RLS sur toutes les tables |
| Stockage | Supabase Storage (images WebP compressées côté client) |
| Temps réel | Supabase Realtime (messagerie) |
| Emails | Resend (vérification email, rappels RDV 24h) |
| Tests | Vitest (unitaires) + Playwright (E2E 3 parcours) |
| CI/CD | GitHub Actions + Vercel |
| PWA | next-pwa (installable iPhone/Android/tablette, offline partiel) |

---

## Lancer en local

### Prérequis

- Node.js 20+
- pnpm (`corepack enable pnpm`)
- Docker Desktop (pour Supabase local)
- Supabase CLI (`npm install -g supabase`)

### Étapes

```bash
# 1. Cloner le repo
git clone <url> && cd kspe-next

# 2. Installer les dépendances
pnpm install

# 3. Copier les variables d'environnement
cp .env.example .env.local
# Remplir NEXT_PUBLIC_SUPABASE_URL et NEXT_PUBLIC_SUPABASE_ANON_KEY
# avec les valeurs affichées par "pnpm supabase start"

# 4. Démarrer Supabase local (Docker)
pnpm supabase start
# → Notez l'API URL et l'anon key affichés

# 5. Appliquer les migrations + seed
pnpm supabase db reset
# Applique supabase/migrations/*.sql puis supabase/seed.sql

# 6. Lancer le serveur de développement
pnpm dev
# → http://localhost:3000
```

### Variables d'environnement

| Variable | Description | Où la trouver |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL de votre projet Supabase | Dashboard → Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Clé anonyme publique | Dashboard → Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | Clé service (côté serveur uniquement) | Dashboard → Settings → API |
| `RESEND_API_KEY` | Clé API Resend pour les emails | resend.com → API Keys |
| `RESEND_FROM_EMAIL` | Expéditeur des emails | Votre domaine vérifié dans Resend |
| `NEXT_PUBLIC_APP_URL` | URL de l'app (pour les redirections auth) | `http://localhost:3000` en local |

---

## Seed des utilisateurs de démo

Le fichier `supabase/seed.sql` crée les ressources du cabinet (22) et le catalogue d'exercices (40).

Les utilisateurs de démo (kinés + patients) doivent être créés via l'API Admin Supabase car
`auth.users` n'est pas accessible directement en SQL seed.

**Mots de passe de démo : `KspeDev2026!` — CHANGER EN PRODUCTION**

Kinés de démo :
- `ophelie.bazard@kspe.fr` — kine_admin, Traumatologie du sport
- `thomas.laurent@kspe.fr` — kine, Rachis et posture
- `camille.moreau@kspe.fr` — kine, Membre inférieur et course à pied

---

## Activer MFA dans Supabase Auth

Dans le Dashboard Supabase → Authentication → Auth Settings :
1. Activer **"Enable MFA"** : `Allow users to enroll MFA factors`
2. Pour forcer MFA sur les kinés : les politiques RLS vérifient `mfa_enrolled_at` dans `kine_profiles`

---

## Déploiement en production

### 1. Créer le projet Supabase Cloud

- Aller sur supabase.com → New project
- **Région : eu-west-3 (Paris)** — obligatoire pour RGPD
- Récupérer l'URL et les clés API depuis Settings → API

### 2. Appliquer les migrations

```bash
pnpm supabase link --project-ref <ref>
pnpm supabase db push
```

### 3. Configurer Vercel

```bash
pnpm dlx vercel link

pnpm dlx vercel env add NEXT_PUBLIC_SUPABASE_URL
pnpm dlx vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY
pnpm dlx vercel env add SUPABASE_SERVICE_ROLE_KEY
pnpm dlx vercel env add RESEND_API_KEY
pnpm dlx vercel env add RESEND_FROM_EMAIL
pnpm dlx vercel env add NEXT_PUBLIC_APP_URL

# Déployer
pnpm dlx vercel --prod
```

### 4. Déployer les Edge Functions

```bash
pnpm supabase functions deploy send-appointment-reminders
```

Dans Supabase Dashboard → Database → Cron Jobs, ajouter :
- Schedule : `0 8 * * *` (chaque matin à 8h)
- Appel HTTP vers l'Edge Function send-appointment-reminders

---

## Passage en HDS (production réelle avec données médicales)

1. Migrer vers **Supabase auto-hébergé** sur Scaleway Elements (certifié HDS)
2. Le schéma et les migrations sont 100% portables — aucune modification requise
3. Mettre à jour les variables d'environnement avec les nouvelles URLs
4. Faire signer un DPA avec l'hébergeur et l'éditeur Supabase

---

## Tests

```bash
# Tests unitaires (Vitest) — 15 tests
pnpm test

# Typecheck TypeScript
pnpm typecheck

# Lint
pnpm lint

# Tests E2E (Playwright) — nécessite un serveur en cours
pnpm dev &
pnpm test:e2e
```

### Variables pour tests E2E

```bash
export TEST_KINE_EMAIL=ophelie.bazard@kspe.fr
export TEST_KINE_PASSWORD=KspeDev2026!
export TEST_PATIENT_EMAIL=patient1@example.com
export TEST_PATIENT_PASSWORD=KspeDev2026!
```

---

## Structure du projet

```
/
├── app/
│   ├── (auth)/           login, inscription, MFA, mot de passe oublié
│   ├── (kine)/           agenda, patients, bibliothèque, ressources, messages, paramètres
│   ├── (patient)/espace/ dashboard, exercices, RDV, messages, journal, progression
│   └── api/              export RGPD, logout
├── components/
│   ├── kspe/             KspeBanner, SectionBanner, KspeAvatar, EvaBar, PatientCard, KspeNavbar
│   └── providers/        QueryProvider (React Query)
├── features/
│   ├── appointments/     AgendaWeekView, DemandesClient
│   ├── exercises/        ProgressionCharts (Recharts)
│   ├── messaging/        ChatView (Supabase Realtime)
│   └── resources/        ResourcesClient
├── lib/
│   ├── supabase/         client browser, serveur, middleware auth
│   ├── storage/          compression WebP, upload Supabase Storage
│   └── utils/            adherence, audit log, avatar, cn
├── messages/fr.json      Toutes les chaînes UI (architecture i18n next-intl)
├── supabase/
│   ├── migrations/       001_schema.sql, 002_rls.sql, 003_functions.sql
│   ├── seed.sql          22 ressources cabinet + 40 exercices catalogue
│   ├── tests/            rls.test.sql (pgTAP)
│   └── functions/        send-appointment-reminders (Edge Function)
├── tests/
│   ├── unit/             adherence.test.ts, resourceBooking.test.ts, formValidation.test.ts
│   └── e2e/              inscription.spec.ts, appointment.spec.ts, exercise.spec.ts
└── types/database.ts     Types TypeScript complets du schéma Supabase
```

---

## Sécurité

- **MFA TOTP obligatoire** pour tous les kinés, sans exception, sans bypass
- RLS activée sur toutes les tables avec politiques granulaires
- Déconnexion auto 15 min : configurer dans Supabase Auth → Session expiry
- `audit_log` : toute consultation/modification de dossier patient enregistrée
- Headers Next.js : CSP, HSTS, X-Frame-Options DENY, Referrer-Policy
- Images compressées en WebP (max 1920px, 85% qualité) avant upload
- Vidéos sur Vimeo/YouTube unlisted — jamais dans Supabase Storage
- PDFs : max 2 MB, rejeté côté client avec message utilisateur

---

## Charte graphique

| Usage | Hex |
|---|---|
| Primaire (bannières, CTA) | `#3D2416` |
| Brun (titres) | `#5A3A1F` |
| Fond principal | `#F5F0E1` |
| Fond secondaire | `#FBF6E9` |
| Bandeaux section | `#E8E0CB` |
| Libre (ressources) | `#6B8E5A` |
| Occupé | `#A6845E` |

Typographies (via @fontsource) :
- **Italiana** — wordmark KSPÉ, letter-spacing 0.24em
- **Playfair Display** — titres, CTA
- **Lora** — corps de texte, labels UI
