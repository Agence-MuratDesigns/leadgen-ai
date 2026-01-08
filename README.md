# LeadGen AI

Application de generation de leads qualifies pour travaux de renovation, alimentee par l'IA.

## Fonctionnalites

- **Conversation IA** : Description de projet par texte ou voix
- **Qualification automatique** : Scoring et tagging par IA
- **Micro-paiement** : Filtre anti-spam avec paiement de 2 euros
- **Dashboard client** : Suivi des demandes en temps reel
- **Back-office admin** : Gestion des leads et partenaires
- **Espace partenaire** : Reception et traitement des leads

## Stack Technique

- **Frontend**: Next.js 14 (App Router), React 18, TypeScript
- **Styling**: Tailwind CSS, Framer Motion
- **Base de donnees**: SQLite avec Prisma ORM
- **Authentification**: JWT (jose library)
- **Paiement**: Stripe

## Installation

```bash
# Cloner le repo
git clone https://github.com/Agence-MuratDesigns/leadgen-ai.git
cd leadgen-ai

# Installer les dependances
npm install

# Configurer les variables d'environnement
cp .env.example .env
# Editer .env avec vos cles

# Initialiser la base de donnees
npm run db:push
npm run db:seed

# Lancer le serveur de developpement
npm run dev
```

## Variables d'Environnement

```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="your-secret-key"
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_PUBLISHABLE_KEY="pk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."
OPENAI_API_KEY="sk-..."
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

## Comptes de Test

| Role | Email | Mot de passe |
|------|-------|--------------|
| Admin | admin@leadgen.fr | admin123 |
| Client | client@exemple.fr | client123 |
| Partner | partner@renovation.fr | partner123 |

## Scripts

```bash
npm run dev          # Serveur de developpement
npm run build        # Build production
npm run start        # Serveur production
npm run db:generate  # Generer client Prisma
npm run db:push      # Appliquer schema
npm run db:seed      # Donnees de test
npm run db:studio    # Interface Prisma Studio
```

## Structure du Projet

```
src/
├── app/                    # Pages Next.js (App Router)
│   ├── admin/             # Pages admin
│   ├── conversation/      # Interface conversation IA
│   ├── dashboard/         # Dashboard client
│   ├── payment/           # Page paiement
│   ├── summary/           # Recapitulatif projet
│   ├── success/           # Page succes
│   ├── login/             # Page connexion
│   ├── register/          # Page inscription
│   └── api/               # Routes API
├── components/            # Composants React
│   └── ui/               # Composants UI de base
├── lib/                   # Utilitaires et services
│   ├── prisma.ts         # Client Prisma
│   ├── auth.ts           # Authentification
│   ├── stripe.ts         # Integration Stripe
│   ├── ai-service.ts     # Service IA
│   └── utils.ts          # Utilitaires
└── hooks/                 # React hooks personnalises
```

## Parcours Utilisateur

1. **Landing** : Page d'accueil avec CTA
2. **Conversation** : Description du projet (texte/voix)
3. **Resume** : Validation du projet genere par l'IA
4. **Paiement** : Micro-paiement de 2 euros
5. **Confirmation** : Page de succes avec suivi

## API Endpoints

### Authentification
- `POST /api/auth/login` - Connexion
- `POST /api/auth/register` - Inscription
- `POST /api/auth/logout` - Deconnexion
- `GET /api/auth/me` - Utilisateur courant

### Leads
- `GET /api/leads` - Liste des leads
- `GET /api/leads/[id]` - Detail d'un lead

### Admin
- `GET /api/admin/leads` - Tous les leads
- `PATCH /api/admin/leads/[id]` - Mettre a jour un lead
- `GET /api/admin/partners` - Liste des partenaires
- `POST /api/admin/partners` - Creer un partenaire

### Paiement
- `POST /api/payment/create-intent` - Creer un payment intent
- `POST /api/payment/webhook` - Webhook Stripe

## Licence

MIT
