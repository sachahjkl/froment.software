# Sites produits

Chaque dépôt publie ses fichiers sur GitHub Pages à son rythme. La vitrine réserve un préfixe par produit.
Elle conserve le chemin interne, y compris les langues, les pages classiques et les fichiers de téléchargement.
Une copie dans la compilation de la vitrine imposerait de la republier à chaque changement de produit.

Avant la bascule, le serveur lit le site sur son ancien domaine. Après le retrait du domaine personnalisé,
`PAGES_PROJECTS` liste les produits qui utilisent directement les chemins de `sachahjkl.github.io`, séparés par des virgules.
Cette distinction évite de suivre une redirection de GitHub vers la vitrine. Le serveur ne suit aucune redirection externe.
Le routeur doit transmettre les anciens noms d’hôtes à la vitrine seulement après ce changement.

Les paramètres restent dans le navigateur, notamment au retour de paiement. GitHub reçoit uniquement le chemin du fichier.
La vitrine adapte les adresses publiques dans les documents. Chaque site garde son sitemap sous son préfixe.
Les scripts des produits partagent désormais l’origine de la vitrine. Seuls les dépôts approuvés peuvent figurer dans la liste.
