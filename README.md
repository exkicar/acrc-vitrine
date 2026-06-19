# ✈ Aéroclub Royal de Casablanca — Site vitrine (Étape 1)

Version visuelle de validation : design, identité, animations, storytelling et expérience
utilisateur du futur site public de l'ACRC. **Aucun back-office, aucune base de données,
aucune dépendance** — uniquement des fichiers statiques HTML / CSS / JS.

---

## 🚀 Ouvrir le site

### Méthode la plus simple (double-clic)
1. Ouvrez le dossier `acrc`.
2. Double-cliquez sur **`index.html`**.
3. Le site s'ouvre dans votre navigateur (Chrome, Safari, Edge, Firefox…). C'est tout.

### Méthode recommandée (petit serveur local)
Certains navigateurs limitent légèrement les sites ouverts en `file://`.
Pour un rendu 100 % fidèle, lancez un mini-serveur **(aucune installation si vous avez
Python, présent par défaut sur macOS)** :

```bash
cd "le/chemin/vers/acrc"
python3 -m http.server 8000
```

Puis ouvrez **http://localhost:8000** dans votre navigateur.

> Aucun Node, npm, Docker ou build n'est nécessaire.

---

## 📁 Structure du projet

```
acrc/
├── index.html            ← toute la page (10 sections)
├── css/
│   └── styles.css        ← design system + animations + responsive
├── js/
│   ├── vendor/
│   │   └── motion.min.js ← Motion (ex-Framer Motion), copié en local : zéro CDN requis
│   ├── main.js           ← interactions de base (vanilla JS)
│   └── motion-fx.js      ← patterns scroll avancés pilotés par Motion
├── assets/
│   ├── img/              ← visuels générés via Higgsfield (web-optimisés)
│   │   └── seq/cockpit/  ← 64 frames de la séquence scrubée au scroll
│   └── video/            ← vidéos hero + cockpit (fallback image automatique)
├── tools/
│   └── extract-frames.swift ← extrait les frames d'une vidéo (macOS, sans ffmpeg)
├── xfield-prompts/
│   └── prompts.md        ← tous les prompts Higgsfield utilisés + futurs
├── assets-manifest.md    ← liste détaillée des visuels et de leurs usages
└── README.md             ← ce fichier
```

---

## 🎬 Ce que contient cette version

| Section | Contenu |
|---|---|
| **Hero** | Plein écran, vidéo de décollage (fallback image Ken Burns), nuages parallax, 3 CTA |
| **À propos** | Storytelling du club + 4 cartes valeurs (Passion, Sécurité, Formation, Excellence) |
| **Compteurs** | Années, élèves, heures de vol, avions — animés au scroll |
| **Activités** | 5 cartes immersives avec hover premium |
| **Formation PPL** | Timeline animée en 8 étapes + avion qui traverse au scroll, sur fond vidéo : croisière au-dessus de la mer de nuages (desktop) |
| **Flotte** | 5 cartes avions (exemples modifiables) + survol animé |
| **Expérience** | Section émotionnelle cockpit plein écran |
| **Tarifs** | 4 formules « sur demande » (aucun montant, aucun paiement) |
| **Blog** | 3 articles d'exemple (maquette statique) |
| **Galerie** | Grille premium + visionneuse plein écran |
| **Contact** | Coordonnées placeholder + formulaire de démonstration (non connecté) |
| **Atterrissage** | Section **plein écran immersive** : vidéo en vue cockpit (POV) de l'approche finale du CN-TCP, titre et badge en surimpression, juste avant le footer |

### Animations incluses
Avion au décollage (hero), avion qui traverse les sections au scroll, nuages parallax,
compteurs animés, timeline progressive, loader « horizon artificiel », hovers premium,
transitions douces — avec **version allégée automatique sur mobile** et respect de
`prefers-reduced-motion`.

### Patterns scroll avancés (Motion)
Propulsés par **Motion** (ex-Framer Motion, version vanilla, embarquée en local dans
`js/vendor/` — aucun CDN ni connexion nécessaires) :

| Pattern | Où le voir |
|---|---|
| **splittext-reveal** | Titre du hero et tous les titres de section (mot à mot) |
| **horizontal-on-vertical** | Activités (desktop) : la section s'épingle, les cartes défilent horizontalement, petit avion de progression |
| **image-sequence-scrub** | Expérience de vol (desktop) : 64 images du vol cockpit scrubées sur canvas, façon Apple |
| **pinned-scrub** | Expérience de vol : citation karaoké révélée mot à mot pendant la séquence |
| **sticky-stack** | Tarifs (mobile/tablette) : les cartes s'empilent l'une sur l'autre |

Chaque pattern se désactive proprement : sans JavaScript, avec `prefers-reduced-motion`,
ou sur mobile pour les effets lourds — le site garde alors sa mise en page de base.

---

## ✏️ Éléments à personnaliser plus tard

- **Chiffres des compteurs** : `index.html`, attributs `data-target` (section `stats`).
- **Coordonnées de contact** : section `#contact` (adresse, téléphone, email placeholder).
- **Avions de la flotte** : exemples visuels — noms, usages et photos à valider par le club.
- **Tarifs** : volontairement « sur demande », aucun montant codé.
- **Vidéo hero** : déposez un fichier `assets/video/hero-takeoff.mp4` (16:9, muet) et elle
  se lancera automatiquement ; sans elle, l'image animée prend le relais.
- **Logo officiel** : l'emblème fourni (ailes, couronne, écusson à l'étoile) a été
  redessiné en SVG vectoriel — symbole `#acrcEmblem` en haut de `index.html`, utilisé
  dans la navbar, le loader et le footer. Pour le modifier, éditez ce seul symbole.

## 🔜 Étapes suivantes (hors périmètre actuel)
Comptes utilisateurs, réservations réelles, back-office, paiements, CMS blog, emails —
prévus pour les phases ultérieures. Tous les boutons « Réserver », « Demander les
informations », « Lire l'article » sont déjà en place visuellement et seront connectés
à ce moment-là.
