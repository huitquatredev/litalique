# L'italique - Studio graphique

Refonte de la page d'accueil de
[L'italique - Studio graphique](https://www.litalique-studio-graphique.fr/) avec
Astro, Tailwind CSS 4 et Storyblok, sur une base visuelle dérivée du thème
Astromax.

## Démarrer

```bash
npm install
npm run dev
```

Build de production :

```bash
npm run build
npm run preview
```

## Variables d'environnement

Copier `.env.example` vers `.env` :

```dotenv
IS_PREVIEW=FALSE
SITE_URL=https://www.litalique-studio-graphique.fr
STORYBLOK_TOKEN=
STORYBLOK_REGION=eu
```

`IS_PREVIEW` pilote le mode de rendu dans `astro.config.mjs` :

| Valeur  | Sortie Astro      | Comportement                                                                 |
| ------- | ----------------- | ---------------------------------------------------------------------------- |
| `FALSE` | `static` (SSG)    | Page rendue au build avec le contenu publié de Storyblok.                    |
| `TRUE`  | `server` (SSR)    | Page rendue à la requête avec le contenu brouillon + pont de l'éditeur.      |

Sans `STORYBLOK_TOKEN`, la page utilise le contenu versionné de
`src/data/home.json`. Un déploiement ne peut donc pas casser si l'API est
indisponible.

Sur Vercel, renseigner les mêmes variables dans les *Environment Variables* du
projet (`.env` n'est pas versionné). Le build de production doit avoir
`IS_PREVIEW=FALSE` ; le projet de prévisualisation peut utiliser
`IS_PREVIEW=TRUE`.

## Contenu Storyblok

Le modèle de contenu est décrit dans `storyblok/schema.mjs` et documenté dans
`storyblok/README.md`. Pour pousser le contenu :

```bash
# renseigner STORYBLOK_MANAGEMENT_TOKEN et STORYBLOK_SPACE_ID dans .env
npm run storyblok:assets   # images -> Storyblok, mapping dans src/data/storyblok-assets.json
npm run storyblok:seed     # composants + story home + publication
```

Le script crée les 25 composants, crée ou met à jour la story `home` et la
publie. Les images sont envoyées sur le CDN Storyblok ; le contenu de secours
local continue d'utiliser les fichiers de `src/images`.

## Structure

- `src/pages/index.astro` : la page d'accueil et le choix SSG/SSR.
- `src/pages/home.astro` : même page sur `/home`, URL utilisée par l'éditeur
  Storyblok (canonical `/`, `noindex`, hors sitemap).
- `src/middleware.ts` : stockage du payload live preview Storyblok.
- `src/components/home/` : les sections (hero, prestations, approche,
  réalisations, témoignages, à propos, articles, FAQ, contact). Chaque bloc
  porte les attributs `storyblokEditable` en mode preview.
- `src/components/global/` : navigation et pied de page.
- `src/components/fundations/` : boutons, titres de section, head SEO.
- `src/lib/content.ts` : lecture de Storyblok, repli local, normalisation des
  blocs et résolution des images.
- `src/data/home.json` : contenu de référence, identique au contenu de la
  story Storyblok.
- `src/styles/` : palette, police et tokens typographiques.

## Performance

- Zéro dépendance JS côté client : le menu mobile tient dans un script inline
  de moins de 500 octets, le reste est du HTML/CSS.
- Une seule police, auto-hébergée et préchargée (Didact Gothic, sous-ensemble
  latin).
- Images locales optimisées au build en WebP avec `srcset` et `sizes` ;
  `loading="lazy"` sous la ligne de flottaison, hero en `eager` +
  `fetchpriority="high"`.
- Animations d'apparition en CSS scroll-driven, désactivées avec
  `prefers-reduced-motion`.
- CSS compilé par Tailwind, une seule feuille.
- `Cache-Control` adapté en SSR, `no-store` en preview.

Score Lighthouse mobile mesuré sur le build statique : **99 perf / 100
accessibilité / 100 bonnes pratiques / 100 SEO**.

## Accessibilité

- Contrastes vérifiés (texte principal, texte secondaire, vert, orange, footer).
- `<dl>` valides : uniquement des groupes `<div>` contenant `<dt>` puis `<dd>`
  (hero et FAQ).
- Un seul `h1`, hiérarchie de titres continue, régions nommées par
  `aria-labelledby`.
- Lien d'évitement, focus visible, navigation clavier, dialogue mobile natif,
  textes alternatifs, `lang="fr"`.
- Liens externes en `rel="noopener noreferrer"`.

## Notes

Les pages « Articles », « Contact » et les pages légales ne font pas partie de
cette refonte : leurs liens pointent encore vers le site existant. Les remplacer
au fur et à mesure de leur migration.
