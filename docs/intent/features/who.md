# Qui

La page `/who` dit qui fait Froment Software : une personne, Sacha Froment. Elle relie l’entreprise à son site personnel, https://sacha.house, qui porte les projets, les écrits et le CV.

## Décisions

- **Une page, pas une section de l’accueil.** L’accueil vend les logiciels et les prestations. La personne derrière l’entreprise est une question à part : un client ou un recruteur la cherche, et un moteur de recherche doit pouvoir la trouver à une adresse stable.
- **Le CV reste sur sacha.house.** La page résume le métier en deux paragraphes et renvoie au site personnel pour le reste. Deux CV à deux endroits finiraient par se contredire.
- **Les liens portent `rel="me"`.** Ils déclarent que sacha.house, GitHub et LinkedIn appartiennent à la même personne. Le JSON-LD du site nomme déjà la même `Person` avec `sameAs: https://sacha.house`.
- **Le lien est dans le pied de page,** à côté des notes et des versions. L’en-tête ne porte que la marque.
