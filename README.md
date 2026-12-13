# Boutique en ligne et caisse

Application Next.js/TypeScript prévue pour une boutique en Côte d’Ivoire : site public, caisse, stock unique, rôles et audit.

## Prérequis

- Node.js 22+
- Docker Desktop ou PostgreSQL 16+
- npm

## Démarrage local

```powershell
Copy-Item .env.example .env
# Modifiez AUTH_SECRET dans .env avec une valeur aléatoire longue.

npm install
npm run db:up
npm run prisma:migrate
npm run db:seed
npm run dev
```

Si PostgreSQL est déjà installé localement, `npm run db:up` n’est pas nécessaire. Sur ce poste, une instance dédiée a été créée sur le port `5433` pour éviter de mélanger cette boutique avec les autres bases. Pour recréer une base dans votre serveur principal, utilisez `psql` :

```powershell
& "C:\Program Files\PostgreSQL\17\bin\psql.exe" -h localhost -U postgres
CREATE USER boutique_app WITH PASSWORD 'mot-de-passe-fort';
CREATE DATABASE boutique OWNER boutique_app;
```

Puis utilisez dans `.env` :

```dotenv
DATABASE_URL="postgresql://boutique_app:mot-de-passe-fort@localhost:5432/boutique?schema=public"
# ou, pour l’instance dédiée de ce poste :
# DATABASE_URL="postgresql://boutique_admin:mot-de-passe-fort@localhost:5433/boutique?schema=public"
```

Après un redémarrage, démarrez l’instance dédiée avec :

```powershell
& "C:\Program Files\PostgreSQL\17\bin\pg_ctl.exe" -D "C:\Users\abou.bako\AppData\Local\boutique-pgdata" -l "C:\Users\abou.bako\AppData\Local\boutique-pgdata\server.log" -o "-p 5433" start
```

Pour l’arrêter :

```powershell
& "C:\Program Files\PostgreSQL\17\bin\pg_ctl.exe" -D "C:\Users\abou.bako\AppData\Local\boutique-pgdata" stop
```

Le seed crée un compte administrateur. Définissez `ADMIN_INITIAL_PASSWORD` avant `npm run db:seed` pour choisir le mot de passe initial ; sinon il est généré et affiché une fois dans le terminal.

### Données de démonstration

`npm run db:demo` insère un catalogue complet (7 rayons, 14 articles avec images réelles, variantes couleur/taille), deux comptes de test et un historique de ventes sur l'année :

- `patron@boutique.local` / `Patron2026!` — voit le **Bilan des ventes** (jour/semaine/mois/année, par article, rayon, taille, couleur)
- `caisse@boutique.local` / `Caisse2026!` — caisse, commandes, articles — **pas** de bilan ni audit

## Vérification

```powershell
npm test
npm run typecheck
$env:DATABASE_URL="postgresql://boutique_admin:mot-de-passe-fort@localhost:5433/boutique?schema=public"
npm run build
```

## Lot 1 livré

- Authentification côté serveur avec sessions PostgreSQL révocables
- Cookies `HttpOnly`, `SameSite=Lax`, `Secure` en production
- Mots de passe hachés avec `scrypt`
- Limitation des tentatives : 5 échecs / 15 minutes
- Rôles `CAISSIERE`, `PATRON`, `ADMINISTRATEUR`
- Gestion des comptes réservée à l’administrateur
- Journal d’audit en ajout seul, renforcé par trigger PostgreSQL
- Suppression logique des comptes et révocation des sessions

## Fonctionnalités livrées

- Rayons administrables
- Articles avec images par couleur et variantes couleur/taille
- Quantités en stock et quantités réservées
- Réapprovisionnement transactionnel sans changer le QR de variante
- Planches d’étiquettes A4 à 9 étiquettes par page
- Catalogue public mobile avec badge Disponible/Rupture
- Panier et commande avec téléphone `+225` + 10 chiffres
- Retrait ou livraison ; adresse affichée uniquement pour la livraison
- Ticket SVG téléchargeable avec QR à jeton aléatoire
- Caisse avec scan caméra si le navigateur fournit `BarcodeDetector`, saisie manuelle sinon
- Ventes directes et encaissement des tickets de commande
- Refus d’un ticket déjà payé
- Annulation de commande avec remise en stock
- Reçu imprimable, monnaie et tableau de bord
- Audit des comptes, stocks, contenus, commandes et encaissements
- PWA installable avec service worker en production
- Point d’extension FNE/RNE dans `lib/fiscal.ts`, non activé sans validation

## Sauvegarde quotidienne

Le script `scripts/backup.ps1` sauvegarde PostgreSQL via `pg_dump` et archive `public/uploads` si ce dossier existe :

```powershell
$env:DATABASE_URL="postgresql://boutique_admin:motdepasse@localhost:5433/boutique?schema=public"
npm run backup
```

Le script lit aussi `DATABASE_URL` depuis `.env` si la variable n’est pas définie dans la session.

Pour une exécution quotidienne sous Windows, créez une tâche planifiée qui lance :

```powershell
powershell -ExecutionPolicy Bypass -File "D:\PROJETPERSO\boutique-en-ligne-caisse\scripts\backup.ps1"
```

## Déploiement Netlify + Neon

L’application Next.js peut être déployée entièrement sur Netlify : les pages, les API et l’authentification passent par l’adaptateur OpenNext. PostgreSQL local n’étant pas accessible depuis Netlify, créez une base Neon séparée :

1. Créez un projet Neon et copiez sa chaîne `DATABASE_URL` (`sslmode=require`).
2. Lancez une première fois localement :

   ```powershell
   $env:DATABASE_URL="postgresql://...neon.tech/boutique?sslmode=require"
   npx prisma migrate deploy
   npm run db:seed
   ```

   Notez puis changez le mot de passe administrateur affiché par le seed.
3. Poussez ce projet sur GitHub, puis créez un site Netlify depuis ce dépôt.
4. Dans Netlify, ajoutez les variables `DATABASE_URL`, `AUTH_SECRET` et éventuellement `APP_URL`.
5. Netlify utilise `netlify.toml` : `npm ci`, `prisma migrate deploy`, puis `next build`.
6. Configurez vos sauvegardes Neon/serveur indépendamment du déploiement Netlify.

## Déploiement sur serveur Node

- Servir l’application uniquement en HTTPS.
- Définir `DATABASE_URL`, `AUTH_SECRET` et `APP_URL`.
- Exécuter `npm run prisma:deploy`, puis `npm run build` et `npm run start`.
- Conserver les sauvegardes hors du serveur applicatif.
- Confirmer séparément le nom, le logo, les zones/frais de livraison, la durée de réservation et le régime fiscal FNE/RNE.
