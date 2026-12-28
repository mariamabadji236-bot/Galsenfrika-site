# GALSENFRIKA – site React

Site complet, sur ordinateur et mobile : parcours acheteur et espace vendeur, d'après les maquettes Figma.

## Lancer le site

Il faut [Node.js](https://nodejs.org) version 22 ou plus récente.

```bash
npm install
npm run dev      # ouvre le site en développement
npm run build    # prépare le dossier « dist » à mettre en ligne
```

## Mode démonstration et mode réel

Sans réglage, le site fonctionne en **démonstration** : produits d'exemple, commandes gardées dans le navigateur, aucun paiement réel.

Pour passer en réel, copiez `.env.example` en `.env`, remplissez `VITE_API_URL` avec l'adresse de votre serveur, puis relancez `npm run build`. Les mentions « Démonstration » disparaissent.

En démonstration :

- connexion acheteur ou vendeur : n'importe quel numéro sénégalais et n'importe quel mot de passe ;
- Orange Money : 4 chiffres au hasard, `0000` montre un paiement refusé ;
- carte de test : `4242 4242 4242 4242`, une date à venir, 3 chiffres.

## Où changer quoi

| Pour changer | Fichier |
| --- | --- |
| Couleurs, polices, formes | début de `src/styles.css` |
| Catégories, prix de livraison, régions | `src/data/references.js` |
| Produits d'exemple | `src/data/produits.js` |
| Marques et commandes d'exemple | `src/data/demo.js` |
| Mesures du guide des tailles | `src/data/references.js` |
| Photos | `public/images/` (gardez les mêmes noms de fichiers) |
| Appels au serveur | `src/services/serveur.js` |

## Ce que le serveur doit fournir

Réponses en JSON. En cas d'erreur : un code 4xx ou 5xx et `{ "message": "texte affiché au client" }`. La connexion est gardée dans un cookie `HttpOnly`, `Secure`, `SameSite`.

| Adresse | Rôle |
| --- | --- |
| `GET /produits`, `GET /produits/:id` | Produits |
| `GET /boutiques`, `GET /boutiques/:id` | Marques |
| `POST /messages` | Page Contact |
| `POST` et `DELETE /acheteur/session` | Connexion et déconnexion de l'acheteur |
| `GET /acheteur/commandes`, `GET /commandes/:numero` | Commandes de l'acheteur |
| `POST /commandes` | Crée la commande `{ client, livraison, lignes }` |
| `POST /commandes/:numero/paiement` | Lance le paiement `{ moyen, telephone }`, renvoie la commande ou `{ redirection }` |
| `POST /commandes/:numero/paiement/confirmation` | Renvoie la commande avec son statut de paiement |
| `DELETE /commandes/:numero/paiement` | Annule le paiement |
| `POST /vendeur/demandes`, `GET /vendeur/demandes/moi` | Demande d'ouverture : `statut` = `en-attente`, `validee` (avec `boutique`) ou `refusee` (avec `motifs`) |
| `POST` et `DELETE /vendeur/session` | Connexion et déconnexion du vendeur, renvoie la boutique |
| `GET`, `POST`, `PUT`, `DELETE /vendeur/produits` | Produits du vendeur |
| `GET /vendeur/commandes`, `PATCH /vendeur/commandes/:numero` | Commandes reçues, changement d'état `{ etat }` |
| `GET /vendeur/ventes` | `{ duMois, livrees, vues, meilleur, mois: [{ mois, montant }] }` |
| `PUT /vendeur/boutique` | Informations de la boutique |

Un produit peut avoir `couleurs` (liste) et `photosCouleurs` (une photo par couleur).

La forme exacte de chaque réponse se lit dans `src/services/demonstration.js`, qui imite le serveur.

**À respecter côté serveur**

- Recalculer les prix et le total à partir de la base : ne jamais croire un montant envoyé par le navigateur.
- Marquer une commande « payée » seulement après la confirmation envoyée par Wave, Orange Money ou le prestataire de carte (webhook signé), pas parce que le client a appuyé sur « J'ai validé ».
- Ne jamais recevoir de numéro de carte : renvoyer `{ redirection }` vers la page sécurisée du prestataire. En mode réel, le site n'affiche pas de champs de carte.
- Vérifier que chaque vendeur ne voit et ne modifie que ses propres produits et commandes.
- Une commande sans compte ne doit être visible qu'avec un lien secret ou une vérification par SMS, car les numéros de commande se suivent.
- Contrôler le type et la taille des photos envoyées.

## Mise en ligne

Mettez le contenu de `dist` chez un hébergeur de sites (Netlify, Vercel, OVH…). Réglez la redirection de toutes les adresses vers `index.html`. Si l'hébergeur ne le permet pas, mettez `VITE_ROUTEUR=hash` et `VITE_BASE=./`.

## À faire avant l'ouverture

1. Créer le serveur et la base de données.
2. Ouvrir les comptes marchands Wave, Orange Money et carte bancaire.
3. Remplacer les photos : celles du projet sont des captures des maquettes, avec un flou en haut là où se trouvaient l'étiquette « En stock » et le cœur.
4. Vérifier les droits : certains t-shirts montrent des personnages protégés (panthère rose, Hello Kitty), et plusieurs photos montrent d'autres marques ou un filigrane.
5. Compléter les conditions de vente (retours, remboursements, données personnelles, identité de l'entreprise).
