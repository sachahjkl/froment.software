# Sites produits

Chaque dépôt publie ses fichiers sur GitHub Pages à son rythme. La vitrine réserve un préfixe par produit.
Le catalogue reprend les couleurs, les icônes et les captures de chaque logiciel. Une signature Froment dans la navigation du produit ramène au catalogue.
Chaque produit conserve son thème, ses boutons et ses démonstrations. La vitrine actualise les captures sans remplacer les commandes de téléchargement ni les sélecteurs de plateforme.
Les documents, les pages classiques et les liens profonds gardent leur contenu. Les pages de paiement conservent leur fonctionnement.
La liste des produits détermine les sites publiés sur le domaine principal. Un projet retiré garde son déploiement indépendant.
Elle conserve le chemin interne, y compris les langues, les pages classiques et les fichiers de téléchargement.
Une copie dans la compilation de la vitrine imposerait de la republier à chaque changement de produit.

Chaque site garde son domaine personnalisé sur GitHub Pages. Cloudflare redirige les visiteurs vers la vitrine.
La vitrine demande les fichiers avec `X-Froment-Pages: origin`. Cloudflare transmet ces requêtes à GitHub.
Cet en-tête évite une boucle de redirection. Il ne donne aucun droit : tous les fichiers sont publics.
Dans l’image Nix, Node utilise le fichier de certificats de `cacert` indiqué par `SSL_CERT_FILE`.
Sans ce chemin, la vérification TLS des sites échoue même si l’image contient les certificats.
La vitrine refuse les redirections externes. Le retrait des domaines personnalisés imposerait une interruption pendant la reconfiguration de GitHub Pages.

Les paramètres restent dans le navigateur, notamment au retour de paiement. GitHub reçoit uniquement le chemin du fichier.
La vitrine adapte les adresses publiques dans les documents. Chaque site garde son sitemap sous son préfixe.
Les scripts des produits partagent désormais l’origine de la vitrine. Seuls les dépôts approuvés peuvent figurer dans la liste.

## Reprise d’un paiement

Paddle approuve chaque domaine séparément. Tant que la vitrine attend cette approbation, elle renvoie les achats
vers les boutiques existantes. Cloudflare doit laisser passer ces chemins pour éviter une boucle.
Une redirection temporaire sans cache permet de déplacer les achats après approbation.
Tower conserve son sous-domaine pour la vérification de Paddle et pour sa boutique. La boutique reste fermée pendant la vérification.

Paddle associe un seul lien par défaut au compte. Les anciennes commandes pointent vers la page des prix de Wren.
Avec `_ptxn`, la vitrine ouvre la commande existante sur `/checkout/`. Sans ce paramètre, la page des prix garde son rôle.
La page commune laisse Paddle identifier le tarif. Elle refuse les tarifs inconnus et les commandes de plusieurs produits.
Elle ouvre la page de licence du produit uniquement si Paddle confirme la même transaction.
Chaque service de licence vérifie le paiement de son côté. La page commune ne crée ni commande ni licence.
Le tarif de Tower ouvre une licence `TWR1`. L’ancien tarif OpenCode Native reste exclu : il produit une licence `OCN1`.
