# J'Y SERAI — AEBM Mohammédia

Mini-site statique pour générer un badge **"J'Y SERAI"** pour le Dîner du Nouvel An de l'AEBM Mohammédia.

## Utilisation

1. Ouvre `index.html` dans un navigateur (ou visite le site une fois hébergé).
2. Entre ton prénom (optionnel) et ajoute ta photo.
3. Ajuste le zoom et glisse la photo pour la repositionner.
4. Clique sur **Télécharger mon badge** et partage-le.

> La photo reste sur ton appareil : tout se fait dans le navigateur, sans envoi sur un serveur.

## Mise en ligne sur GitHub Pages

1. Crée un nouveau dépôt sur GitHub (par exemple `jy-serai-aebm`).
2. Ajoute les fichiers de ce dossier dans le dépôt (`index.html`, `style.css`, `script.js`).
3. Dans le dépôt GitHub : **Settings → Pages → Build and deployment**.
4. Choisis la source **Deploy from a branch**, puis la branche `main` et le dossier `/ (root)`.
5. Enregistre. Ton site sera disponible à l'adresse `https://<ton-pseudo>.github.io/<nom-du-depot>/`.

## Fichiers

- `index.html` — structure de la page
- `style.css` — styles
- `script.js` — génération du badge (canvas)
- `assets/` — images de référence (affiche / exemple)
