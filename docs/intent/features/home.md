# Accueil

L’accueil parle la même langue que les sites des logiciels (atelier, papier) : un hero centré, un titre en monospace, de gros boutons, une grande capture, puis des grilles de cartes. Une personne qui passe d’un site à l’autre reconnaît la même maison.

## Structure

1. **En-tête** : logo, nom et slogan.
2. **Actions** : le premier bouton ouvre la page de téléchargement d’atelier. Le second permet de contacter l’éditeur.
3. **Capture d’atelier** : la suite entière en une image.
4. **Suite de bureau** : Atelier et les neuf applications de son catalogue. Atelier propose leur téléchargement sur Mac et les installe sous Linux et Windows.
5. **Quoi de neuf** : les trois dernières versions, lues dans `CHANGELOG.md` (`app/releases.ts`, partagé avec la page des versions).

## Décisions

- **Périmètre.** L’accueil montre la suite de bureau et les dernières versions. Les autres logiciels conservent leurs pages et leurs plans de site.
- **Publication.** Le site est ouvert. Seul l’environnement de déploiement détermine si le pied de page indique la révision.

- **Un catalogue de logiciels.** Les achats Paddle concernent uniquement des licences de logiciels publiés. Les anciennes offres sont retirées. Leurs URL renvoient le statut 410, sans redirection vers le site personnel. Les devis privés conservent leur destination dans le backoffice.
- **Identité de l’éditeur.** Les mentions légales et les métadonnées conservent le nom du fondateur. Le site décrit l’organisation qui publie les logiciels.
- **Une seule police, celle du site.** L’accueil reprend la mise en page des sites des logiciels, pas leurs polices. Le mélange d’une police système pour le texte et d’une monospace pour les titres a été essayé puis refusé : deux polices sur une page, c’était une de trop.
- **Fira Sans, servie par le site.** Le site déclarait Trebuchet MS, absente de Linux et non servable sans licence : chaque système la remplaçait par autre chose (Liberation Sans, un clone d’Arial, sous Linux). Fira Sans est la police libre la plus proche de Trebuchet. Chaque graisse CSS prend la coupe Fira un cran plus légère (400 Book, 600 Medium, 700 SemiBold), et le titre de l’accueil est en Medium : les coupes normales étaient trop grasses. Les schémas Mermaid et l’image de partage utilisent la même police.
- **Le vert de la marque, texte blanc.** Le bouton principal est un dégradé vert profond avec un texte blanc : le texte sombre sur le vert vif était trop peu lisible.
- **« Now live » collé au logo.** L’étiquette est posée sur le coin bas droit du logo, légèrement inclinée, hors du flux : le hero ne bouge pas. Placée à côté du nom ou sous le slogan, elle ajoutait une ligne ou désaxait l’identité.
- **Sur mobile, rien n’est recadré.** La capture d’atelier est réduite à la largeur de l’écran, et les tuiles de la suite passent sur une colonne, l’icône à gauche du texte.
- **Une colonne de 60rem.** Les cartes et la capture demandent plus de place que les 48rem des autres pages. Le pied de page lit la même largeur par `--page-column`.

## Refusé

- **Une preuve chiffrée par la barre d’état de Wren.** La capture de Wren était obsolète, donc ses mesures aussi. Aucun chiffre n’apparaît tant qu’il n’existe pas de mesure à jour.
- **Une page épurée en liste.** Jugée trop nue : l’adresse seule à droite du nom ne faisait pas un appel à l’action.
- **Un classement « Logiciels / Outils / Expériences ».** « Expériences » était un jugement creux. Le catalogue d’Atelier définit la suite. La durée de l’essai apparaît une seule fois pour la suite. Les conditions propres aux autres logiciels restent sur leurs pages et dans `llms.txt`.

## Points ouverts

- La capture d’atelier montre la version 0.5.1. Il faudra la remplacer par une capture à jour.
