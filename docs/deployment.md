# Déploiement

Ce document décrit le déploiement de Froment Software.

Le guide de plateforme se trouve dans `nixconfig/docs/hosting-and-deployment.md`.

## Environnements

L’application utilise trois environnements :

| Environnement | Adresse                            | Exécution   | Données |
| ------------- | ---------------------------------- | ----------- | ------- |
| développement | `http://localhost:4200`            | poste local | aucune  |
| staging       | `https://staging.froment.software` | Nomad       | aucune  |
| production    | `https://froment.software`         | Nomad       | aucune  |

`APP_ENV` identifie l’environnement.

`SITE_PHASE` contrôle le message public `construction` ou `live`.

Ces deux valeurs restent indépendantes.

Staging et production utilisent `NODE_ENV=production`.

## Chaîne de déploiement

```mermaid
flowchart LR
  Commit[Commit accepté sur master] --> Check[Checks Nix]
  Check --> Image[Image OCI]
  Image --> Evidence[SBOM, provenance et signature]
  Evidence --> Registry[Digest immuable dans GHCR]
  Registry --> Staging[Job Nomad staging]
  Staging --> Approval[Approbation production]
  Approval --> Verify[Vérification des preuves]
  Verify --> Production[Job Nomad production]
```

Chaque commit accepté sur `master` produit une image.

La CI publie l’image dans GitHub Container Registry (GHCR).

Les checks et la publication utilisent des runners GitHub hébergés.

Le serveur cible n’héberge aucun runner GitHub Actions.

La CI déploie ensuite son digest sur staging.

La promotion production reprend le digest actif sur staging.

Elle ne reconstruit pas l’image.

## Contrôles de branche

Le projet utilise le développement trunk-based.

Créez une branche courte pour chaque changement.

Ouvrez une pull request vers `master`.

Fusionnez uniquement après la réussite du check `check`.

Chaque commit accepté sur `master` déclenche staging.

L’environnement GitHub `production` exige une approbation.

## Accès privé au plan de contrôle

Les runners GitHub rejoignent temporairement le réseau Tailscale.

La fédération utilise GitHub OpenID Connect (OIDC).

Elle n’utilise pas de clé Tailscale persistante.

Le sujet autorisé est `repo:sachahjkl@32895534/*:environment:*`.

Le tag `tag:github-actions-deploy` accède uniquement à `tag:nixconfig-server` sur `tcp:4646`.

L’API Nomad écoute sur l’adresse Tailscale du serveur.

Elle n’est pas exposée par nginx.

```mermaid
sequenceDiagram
  participant G as GitHub Actions
  participant O as GitHub OIDC
  participant T as Tailscale
  participant N as Nomad
  G->>O: Demande un jeton lié au job
  G->>T: Échange le jeton OIDC
  T-->>G: Identité éphémère avec tag
  G->>N: Soumet le job sur tcp:4646
  N-->>G: Retourne le résultat du déploiement
```

## Vitrine indépendante

Le job `froment-software` lance `froment-software-marketing`.
Il sert les pages publiques, `/runtime-config.js` et `/api/health` sans ouvrir la base métier.
Il ne lance aucun worker métier et ne monte aucun volume.
Les anciennes URL `/backoffice/*` et `/quote/*` redirigent vers `backoffice.froment.software`.
La vitrine ne sert pas les anciennes routes API métier.

`/runtime-config.js` contient uniquement `APP_ENV`, `SITE_PHASE`, `GITHUB_REPOSITORY_URL` et le commit déployé.
Gardez les secrets métier dans le job `backoffice` défini dans `backoffice/`.

## Backoffice réel

`backoffice/` assemble la version npm publiée de `@sachahjkl/backoffice` pour `backoffice.froment.software`.
Le dépôt générique `backoffice` ne contient aucun job Nomad de cette instance.
Le workflow manuel `backoffice-production.yml` vérifie, publie et déploie l’assemblage avec les actions partagées.
Consultez [la procédure de transfert](../backoffice/README.md) avant de lancer ce workflow.

## Spécifications Nomad

Le Nomad Pack dans `deploy` décrit les deux charges de travail.

`application.yaml` déclare les domaines, le port et la santé.

GitHub OIDC fournit un jeton Nomad temporaire pour l’environnement demandé.

## Vérification staging

Après un déploiement staging, vérifiez les points suivants :

1. Vérifiez que le déploiement Nomad est réussi.
2. Vérifiez que le digest prévu est actif.
3. Vérifiez que `/api/health` retourne HTTP 200.
4. Vérifiez que le site public retourne HTTP 200.
5. Vérifiez l’en-tête `X-Robots-Tag: noindex, nofollow`.
6. Vérifiez que le bandeau identifie staging.
7. Vérifiez que `/api/auth/account` ne sert plus l’API métier.

Staging reste public.

Il ne doit pas retourner `WWW-Authenticate`.

## Promotion production

Déclenchez `.github/workflows/deploy-production.yml`.

Approuvez le job dans l’environnement GitHub `production`.

Le workflow vérifie la signature et la provenance du digest staging.

Avant de promouvoir cette version en production, préparez le transfert de la base métier vers le job `backoffice`.
La promotion arrête les workers de l’ancien job.
Consultez la procédure de migration dans le dépôt `backoffice`.

Après le déploiement, vérifiez les points suivants :

1. Vérifiez que les digests staging et production sont identiques.
2. Vérifiez que `/api/health` retourne HTTP 200.
3. Vérifiez les redirections `/backoffice/login` et `/quote`.
4. Vérifiez que l’ancienne API métier est inaccessible.
5. Vérifiez le libellé lié à `SITE_PHASE`.

`SITE_PHASE=live` affiche la vitrine publique.

## Sites produits

Chaque dépôt garde son déploiement GitHub Pages. Ivoire publie la branche `main` de `ivoire.froment.software`.
Les autres dépôts utilisent `.github/workflows/pages.yml`. La liste des préfixes se trouve dans `packages/marketing/src/products.ts`.

### Avant la bascule

1. Vérifiez que `/api/health` répond sur la vitrine et en préproduction.
2. Gardez les domaines personnalisés de GitHub Pages.
3. Vérifiez les scripts de chaque produit. Ils partagent désormais l’origine de la vitrine.
4. Déployez les autorisations CORS des services de licence. Conservez les anciennes origines.
5. Pour chaque boutique active, vérifiez `OPTIONS /licence` avec `Origin: https://froment.software`.
   La réponse doit contenir `Access-Control-Allow-Origin: https://froment.software`.
6. Après la CI, comparez `/api/version` en préproduction au commit prévu.
7. Testez `/tower/`, `/tower/classic/changelog/`, les images, le flux Atom et le sitemap.
8. Vérifiez les autres préfixes, les liens des accueils `/fr` et `/en` et les sitemaps de `robots.txt`.
9. Après validation, lancez `Deploy production`. Vérifiez les mêmes URL publiques avant de déplacer les domaines.

### Paddle

Les boutiques actives sont Classeur, Cliche, Feuille, Inspecteur, Ivoire, Papier et Wren.
Les cinq premières configurations hors Ivoire et Wren sont dans `trame/licence-worker/products`.
Wren utilise `licence/worker/wrangler.jsonc`. Le générateur `ivoire/tools/shop` produit la configuration d’Ivoire.

1. Vérifiez l’approbation de `froment.software` dans Paddle.
   Tant que l’approbation manque, gardez `PADDLE_DOMAIN_APPROVED` à `false` (valeur par défaut).
   Excluez `/pricing`, `/pricing/` et `/pricing/index.html` des redirections des sept boutiques actives.
   Pour Ivoire, excluez aussi les trois formes de `/checkout/`.
   Après approbation, déployez `PADDLE_DOMAIN_APPROVED=true` avant de supprimer ces exceptions.
2. Vérifiez les adresses de vente, des conditions, des remboursements et de la confidentialité pour chaque produit.
3. Testez `/<produit>/pricing/` et `/<produit>/thanks/?txn=…` avec une transaction de test.
4. Vérifiez la reprise sur `/ivoire/checkout/?_ptxn=…`. Elle doit conserver la transaction.
5. Après approbation du domaine, configurez `https://froment.software/checkout/` comme lien de paiement par défaut.
   Lors d’un changement de tarif, vérifiez la correspondance avec le produit dans `packages/web/public/checkout/index.html`.
6. Conservez les webhooks `/paddle/webhook` des services de licence. Les chemins de la vitrine concernent le navigateur.

Tower utilise son propre tarif et le service `tower-licence`. Conservez le tarif OpenCode Native pour les anciennes commandes.
Avant de publier le bouton d’achat, vérifiez l’approbation du domaine, le format `TWR1` et la livraison du fichier `.towerlicence`.

### Anciens domaines

**Attention :** sans l’exception pour `X-Froment-Pages: origin`, la redirection empêche la vitrine de lire les fichiers.

1. Commencez par Tower. Activez le proxy Cloudflare sur son CNAME vers `sachahjkl.github.io`.
2. Vérifiez le CNAME dans `nixconfig/hosts/homelab/routes.mod.nix`. Gardez les domaines personnalisés sur GitHub.
3. Créez une règle de redirection Cloudflare pour les seuls domaines des produits.
   Excluez les requêtes qui portent `X-Froment-Pages: origin`. Conservez le chemin et les paramètres.
4. Vérifiez que `https://tower.froment.software/classic/?a=1` redirige vers `https://froment.software/tower/classic/?a=1`.
5. Avec l’en-tête, vérifiez que le même domaine sert directement le fichier.
6. Vérifiez le site public. Si les contrôles passent, étendez la règle aux autres domaines.
7. Conservez les alias `ocn` vers Tower et `desktop` vers Paravent.

En cas d’échec, désactivez la règle avant de restaurer la version précédente de la vitrine.
Conservez les deux origines de licence pendant le retour arrière.

## Retour arrière

Pour une erreur applicative sans migration, restaurez la version Nomad précédente.

```sh
nomad job history froment-software-production
nomad job revert froment-software-production VERSION
```

La base métier relève de la procédure de restauration du dépôt `backoffice`.
Ne réactivez pas les anciens workers si le nouveau job traite déjà ces données.
