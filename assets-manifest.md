# Manifeste des assets — Site vitrine ACRC

Tous les visuels ont été générés via **Higgsfield** (images : modèle `nano_banana` /
vidéo : `kling3_0` pro). Optimisation web : JPEG qualité 72–80, largeur max 1920 px.
Les prompts complets sont dans [`xfield-prompts/prompts.md`](xfield-prompts/prompts.md).

> Poids total du dossier images : ≈ 3,6 Mo pour 27 fichiers — chargement rapide garanti.

## Images — `assets/img/`

| Fichier | Usage sur le site | Sujet | Prompt source |
|---|---|---|---|
| `hero-takeoff.jpg` | Hero plein écran (desktop) + poster vidéo | Avion léger au décollage, golden hour, palmiers | №1 |
| `hero-takeoff-mobile.jpg` | Variante allégée (mobile / connexions lentes) | Identique, 1000 px | №1 |
| `og-image.jpg` | Aperçu réseaux sociaux (Open Graph) | Identique, 1200 px | №1 |
| `about-hangar.jpg` | Section À propos (visuel principal) | Hangar à l'aube, avion à contre-jour | №4 |
| `activity-bapteme.jpg` | Carte activité « Baptême de l'air » | Côte atlantique vue du hublot | №5 |
| `activity-initiation.jpg` | Carte « Vol d'initiation » | Mains sur le manche + instructeur | №6 |
| `activity-ppl.jpg` | Carte « Formation PPL » | Pilote au casque vers l'horizon | №7 |
| `activity-perf.jpg` | Carte « Stage de perfectionnement » | Avion en virage au-dessus des champs | №11 |
| `activity-club.jpg` | Carte « Vie du club » | Silhouettes au coucher de soleil | №10 |
| `ppl-wing-clouds.jpg` | Fond parallax section Formation PPL | Aile au-dessus de la mer de nuages | №3 |
| `fleet-c150.jpg` | Carte flotte Cessna 150 *(illustration)* | Avion-école high-wing, liseré bleu | №8 |
| `fleet-c152.jpg` | Carte flotte Cessna 152 *(illustration)* | Avion-école devant le hangar | №8 |
| `fleet-c172.jpg` | Carte flotte Cessna 172 *(illustration)* | Quadriplace high-wing, liseré or | №8 (variante) |
| `fleet-c182.jpg` | Carte flotte Cessna 182 *(illustration)* | High-wing liseré rouge au couchant | №8 (variante) |
| `fleet-mooney.jpg` | Carte flotte Mooney M-20J *(illustration)* | Low-wing train rentrant | №9 |
| `experience-cockpit.jpg` | Section Expérience (plein écran parallax) | Cockpit face au soleil couchant, côte | №2 |
| `blog-premier-vol.jpg` | Couverture article 1 | Marche vers l'avion au lever du jour | №14 |
| `blog-ppl.jpg` | Couverture article 2 | Casque + carte de navigation | №15 |
| `blog-meteo.jpg` | Couverture article 3 | Cumulus dramatiques au crépuscule | №13 |
| `gallery-runway.jpg` | Galerie (format haut) | Piste dans la brume dorée | №12 |
| `gallery-wing.jpg` | Galerie | Avion incliné entre les nuages | №11 (variante) |
| `gallery-hangar.jpg` | Galerie | Hangar, lumière du matin | №4 (variante) |
| `gallery-coast.jpg` | Galerie (format haut) | Côte marocaine vue du ciel | №5 |
| `gallery-cockpit.jpg` | Galerie | Cockpit vers l'horizon | №2 |
| `gallery-club.jpg` | Galerie | Vie du club au crépuscule | №10 |
| `gallery-fleet-line.jpg` | Galerie (format large) | Flotte alignée à l'heure bleue | №16 |
| `gallery-hero.jpg` | Galerie | Décollage (variante du hero) | №1 (variante) |
| `landing-cntcp.jpg` | Poster vidéo atterrissage + fallback | Vue cockpit POV : piste face au soleil couchant | section dédiée |
| `ppl-cloud-cruise.jpg` | Fond section Formation PPL (fallback + poster vidéo) | Avion au-dessus de la mer de nuages dorée | section PPL |
| `favicon.svg` | Icône d'onglet | Écusson + couronne + étoile du logo officiel | dessiné en SVG (vectoriel) |

## Logo officiel (fichier fourni par le client)

Le logo officiel fourni par le club est utilisé **tel quel**, sans aucune retouche des
couleurs ni du dessin. Déclinaisons (toutes dérivées du même fichier source) :

| Fichier | Usage | Traitement |
|---|---|---|
| `logo-acrc-full.png` | source | Logo complet original (1254×1254, fond bleu nuit + texte). |
| `logo-acrc.png` | **loader + footer** | Logo complet, **fond bleu nuit rendu transparent** (le doré reste identique au pixel près) → s'intègre sans rectangle sur les sections bleu nuit. |
| `logo-emblem.png` | **navbar** | Emblème seul (ailes + couronne + écusson), recadré depuis le logo + fond transparent. |
| `favicon.png` | **onglet** | Écusson + couronne recadrés (128 px). |

Outils maison : `tools/crop-region.swift` (recadrage précis) et `tools/blue-to-alpha.swift`
(détourage du fond bleu nuit en conservant le doré intact — le doré a R>B, le fond B>R).
Le texte « ACRC / Aéroclub… » reste en HTML à côté de l'emblème navbar (accessibilité +
SEO) ; ailleurs le texte fait partie du logo. L'ancien emblème SVG `#acrcEmblem` n'est
plus utilisé (laissé dans `index.html`, inoffensif).

## Vidéos — `assets/video/`

| Fichier | Usage | Détail |
|---|---|---|
| `hero-takeoff.mp4` | Fond vidéo du hero (desktop uniquement) | Décollage animé 5 s, 16:9, muet, généré par Kling 3.0 pro à partir de l'image hero. **Optionnelle** : si absente, l'image Ken Burns prend le relais automatiquement. Sur mobile, la vidéo n'est jamais chargée (économie de données). |
| `hero-takeoff-1080.mp4` | Réserve qualité | Version 1080p originale du décollage (non référencée par le site). |
| `experience-cockpit.mp4` | Source de la séquence scrubée | Vol cockpit vers un coucher de soleil au-dessus d'une **mer de nuages**, pare-brise net sans parasite, généré par **Google Veo 3**. Non lue par le site : elle sert à générer les 64 frames ci-dessous. |
| `landing-cntcp-v3.mp4` | Section « Atterrissage » **plein écran** (avant le footer) | Vrai atterrissage **en plan large de profil**, généré par **Google Veo 3.1 Ultra** (le plus proche de Sora 2, non dispo chez Higgsfield) : avion déjà bas en finale, descente fluide dès la 1ʳᵉ image, toucher des roues puis roulage face au soleil, 8 s, rendu 4K ultra-réaliste. Aucun glitch, aucun « avion figé ». Section 100 vh, `scale(1.06)`. **Boucle en crossfade** (2 instances en fondu, `js/main.js`) + trim 0,1 s → raccord invisible. Nom de fichier versionné (`-v3`) pour casser le cache navigateur. Lecture auto quand visible ; `prefers-reduced-motion` → contrôles manuels. Poster : `landing-cntcp.jpg`. |

## Séquence d'images — `assets/img/seq/cockpit/`

`frame_000.jpg` → `frame_063.jpg` : 64 frames (1100 px, ≈ 4,5 Mo au total) extraites de
`experience-cockpit.mp4` (vol cockpit Veo 3 au-dessus des nuages) avec
`tools/extract-frames.swift`, scrubées sur canvas dans la section « Expérience de vol »
(desktop) — l'image avance au rythme du scroll. Chargées avec un cache-bust `?v=2`. Si
les frames manquent, le site retombe automatiquement sur l'image fixe
`experience-cockpit.jpg`.

Pour régénérer (autre vidéo, autre cadence) :
```bash
swift tools/extract-frames.swift assets/video/experience-cockpit.mp4 assets/img/seq/cockpit 64 1100
```

## Bibliothèque embarquée — `js/vendor/`

| Fichier | Rôle |
|---|---|
| `motion.min.js` | Motion (ex-Framer Motion) v12, build vanilla UMD (~132 Ko), copié en local pour fonctionner hors-ligne. Pilote les patterns scroll avancés via `js/motion-fx.js`. |

## Notes

- **Aucun texte ni logo** n'est incrusté dans les images (logo officiel à intégrer plus tard).
- Les avions de la flotte sont des **illustrations génériques** : à remplacer par les
  photos réelles des appareils du club.
- Les variantes non retenues restent disponibles dans l'historique Higgsfield du compte
  (et les originaux PNG dans `assets/_staging/`, supprimable sans risque).
- Direction artistique commune : golden hour marocain, étalonnage bleu nuit + or,
  photoréalisme cinématique.
