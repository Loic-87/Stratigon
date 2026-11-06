# Neon Defense

Tower defense au style néon/arcade, en **HTML, CSS et JavaScript vanilla** (modules ES, Canvas 2D), sans framework ni dépendance.

## Fonctionnalités

- **5 tours** avec 3 niveaux chacune : Tourelle, Canon, Sniper, Gel (ralentit), Mitrailleuse
- Amélioration et revente des tours (50 % de l'or investi)
- **5 types d'ennemis** : Basique, Rapide, Tank, Blindé (armure), Régénérant
- **10 vagues** à difficulté croissante, ennemis entrelacés dans une même vague
- **2 cartes** : Serpentin et Croisée
- Vitesse x1 / x2, écran de victoire et de défaite
- Jouable à la souris et au tactile (PC et mobile)

## Lancer le jeu

Le jeu utilise des modules ES : il doit être servi par un serveur HTTP (ouvrir `index.html` en double-clic ne fonctionne pas).

```bash
npx serve .
```

Ou l'extension Live Server de VS Code.

## Architecture

Tout le contenu est **data-driven** : ajouter une tour, un ennemi, une vague ou une carte revient à ajouter une entrée dans un objet, sans toucher au moteur.

| Fichier | Rôle |
| --- | --- |
| `js/main.js` | Point d'entrée : choix de carte puis boucle de jeu (`requestAnimationFrame`, pas de temps borné) |
| `js/game.js` | État du jeu (or, vies, entités), mise à jour et rendu |
| `js/towers.js` | Types de tours et leurs niveaux, ciblage de l'ennemi le plus avancé |
| `js/enemies.js` | Types d'ennemis, déplacement le long du chemin, armure, régénération, ralentissement |
| `js/projectiles.js` | Projectiles à tête chercheuse |
| `js/waves.js` | Définition des vagues et file d'apparition |
| `js/maps.js` | Cartes (chemins) et calcul des cases constructibles |
| `js/map.js` | Grille et conversions case ↔ pixel |
| `js/ui.js` | HUD, panneau de tours, entrées pointeur (souris + tactile) |
| `js/utils.js` | Fonctions géométriques partagées |

## Pistes d'évolution

- Nouvelles cartes et nouveaux ennemis (boss, volants)
- Aperçu de la prochaine vague
- Effets sonores et musique
- Sauvegarde du meilleur score
