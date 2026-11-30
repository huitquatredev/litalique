const text = (display_name, extra = {}) => ({ type: "text", display_name, ...extra });
const textarea = (display_name, extra = {}) => ({ type: "textarea", display_name, ...extra });
// Images are stored as URLs (Storyblok asset URL, CDN URL or a local filename
// from src/images, e.g. "hero.webp"). A text field keeps the seed portable and
// still lets editors paste an asset URL from the Storyblok asset library.
const asset = (display_name) => ({ type: "text", display_name: `${display_name} (URL ou fichier)` });
const boolean = (display_name) => ({ type: "boolean", display_name });
const link = (display_name, maximum) => ({
  type: "bloks",
  display_name,
  component_whitelist: ["link"],
  ...(maximum ? { maximum } : {}),
});
const blocks = (display_name, whitelist) => ({
  type: "bloks",
  display_name,
  component_whitelist: whitelist,
});

export const components = [
  {
    name: "link",
    display_name: "Lien",
    is_root: false,
    is_nestable: true,
    schema: {
      label: text("Libellé"),
      href: text("URL"),
      external: boolean("Lien externe"),
    },
  },
  {
    name: "badge",
    display_name: "Label / badge",
    is_root: false,
    is_nestable: true,
    schema: {
      image: asset("Image"),
      alt: text("Texte alternatif"),
      href: text("URL"),
    },
  },
  {
    name: "fact",
    display_name: "Information clé",
    is_root: false,
    is_nestable: true,
    schema: {
      label: text("Libellé"),
      value: text("Valeur"),
    },
  },
  {
    name: "hero",
    display_name: "Hero",
    is_root: false,
    is_nestable: true,
    schema: {
      eyebrow: text("Sur-titre"),
      title: textarea("Titre"),
      lead: textarea("Accroche"),
      text: textarea("Texte"),
      image: asset("Image"),
      image_alt: text("Texte alternatif de l’image"),
      facts: blocks("Informations clés", ["fact"]),
      badges: blocks("Labels", ["badge"]),
      primary_cta: link("Bouton principal", 1),
      secondary_cta: link("Bouton secondaire", 1),
    },
  },
  {
    name: "service_item",
    display_name: "Prestation",
    is_root: false,
    is_nestable: true,
    schema: {
      image: asset("Image"),
      image_alt: text("Texte alternatif de l’image"),
      title: text("Titre"),
      text: textarea("Texte"),
      tags: textarea("Mots-clés (un par ligne)"),
    },
  },
  {
    name: "services",
    display_name: "Prestations",
    is_root: false,
    is_nestable: true,
    schema: {
      title: text("Titre"),
      intro: textarea("Introduction"),
      items: blocks("Prestations", ["service_item"]),
      cta: link("Bouton", 1),
    },
  },
  {
    name: "step",
    display_name: "Étape",
    is_root: false,
    is_nestable: true,
    schema: {
      number: text("Numéro"),
      title: text("Titre"),
      text: textarea("Texte"),
    },
  },
  {
    name: "approach",
    display_name: "Approche",
    is_root: false,
    is_nestable: true,
    schema: {
      title: text("Titre"),
      intro: textarea("Introduction"),
      steps: blocks("Étapes", ["step"]),
    },
  },
  {
    name: "work_image",
    display_name: "Réalisation (image)",
    is_root: false,
    is_nestable: true,
    schema: {
      image: asset("Image"),
      alt: text("Texte alternatif"),
    },
  },
  {
    name: "work",
    display_name: "Réalisations",
    is_root: false,
    is_nestable: true,
    schema: {
      title: text("Titre"),
      intro: textarea("Introduction"),
      images: blocks("Images", ["work_image"]),
      cta: link("Bouton", 1),
    },
  },
  {
    name: "testimonial",
    display_name: "Témoignage",
    is_root: false,
    is_nestable: true,
    schema: {
      quote: textarea("Citation"),
      name: text("Nom"),
      role: text("Fonction / entreprise"),
    },
  },
  {
    name: "testimonials",
    display_name: "Témoignages",
    is_root: false,
    is_nestable: true,
    schema: {
      title: text("Titre"),
      intro: textarea("Introduction"),
      items: blocks("Témoignages", ["testimonial"]),
      cta: link("Bouton", 1),
    },
  },
  {
    name: "about_block",
    display_name: "Bloc À propos",
    is_root: false,
    is_nestable: true,
    schema: {
      title: text("Titre"),
      paragraphs: textarea("Paragraphes (un par ligne)"),
      list: textarea("Liste (un élément par ligne)"),
    },
  },
  {
    name: "about",
    display_name: "À propos",
    is_root: false,
    is_nestable: true,
    schema: {
      title: text("Titre"),
      image: asset("Portrait"),
      image_alt: text("Texte alternatif du portrait"),
      logo: asset("Logo"),
      logo_alt: text("Texte alternatif du logo"),
      blocks: blocks("Blocs de texte", ["about_block"]),
      credit: link("Crédit photo", 1),
    },
  },
  {
    name: "article",
    display_name: "Article",
    is_root: false,
    is_nestable: true,
    schema: {
      image: asset("Image"),
      image_alt: text("Texte alternatif de l’image"),
      title: text("Titre"),
      text: textarea("Texte"),
      href: text("URL"),
    },
  },
  {
    name: "articles",
    display_name: "Articles",
    is_root: false,
    is_nestable: true,
    schema: {
      title: text("Titre"),
      intro: textarea("Introduction"),
      items: blocks("Articles", ["article"]),
      cta: link("Bouton", 1),
    },
  },
  {
    name: "faq_item",
    display_name: "Question",
    is_root: false,
    is_nestable: true,
    schema: {
      question: text("Question"),
      answerHtml: textarea("Réponse (HTML)"),
    },
  },
  {
    name: "faq",
    display_name: "FAQ",
    is_root: false,
    is_nestable: true,
    schema: {
      title: text("Titre"),
      intro: textarea("Introduction"),
      items: blocks("Questions", ["faq_item"]),
      cta: link("Bouton", 1),
    },
  },
  {
    name: "cta",
    display_name: "Appel à l’action",
    is_root: false,
    is_nestable: true,
    schema: {
      title: text("Titre"),
      text: textarea("Texte"),
      button: link("Bouton", 1),
    },
  },
  {
    name: "nav",
    display_name: "Navigation",
    is_root: false,
    is_nestable: true,
    schema: {
      logo: asset("Logo"),
      logo_alt: text("Texte alternatif du logo"),
      links: blocks("Liens", ["link"]),
      cta: link("Bouton", 1),
    },
  },
  {
    name: "contact_line",
    display_name: "Coordonnée",
    is_root: false,
    is_nestable: true,
    schema: {
      label: text("Libellé"),
      href: text("URL"),
      prefix: text("Préfixe"),
      external: boolean("Lien externe"),
    },
  },
  {
    name: "social",
    display_name: "Réseau social",
    is_root: false,
    is_nestable: true,
    schema: {
      label: text("Libellé"),
      href: text("URL"),
      icon: {
        type: "option",
        display_name: "Icône",
        options: [
          { name: "LinkedIn", value: "linkedin" },
          { name: "Instagram", value: "instagram" },
          { name: "Facebook", value: "facebook" },
        ],
      },
    },
  },
  {
    name: "footer",
    display_name: "Pied de page",
    is_root: false,
    is_nestable: true,
    schema: {
      logo: asset("Logo"),
      logo_alt: text("Texte alternatif du logo"),
      siteTitle: text("Titre du plan du site"),
      links: blocks("Liens", ["link"]),
      contactTitle: text("Titre contact"),
      contact: blocks("Coordonnées", ["contact_line"]),
      aboutTitle: text("Titre de présentation"),
      aboutText: textarea("Texte de présentation"),
      socialTitle: text("Titre réseaux sociaux"),
      socials: blocks("Réseaux sociaux", ["social"]),
      legal: blocks("Liens légaux", ["link"]),
      badges: blocks("Labels", ["badge"]),
      copyright: text("Copyright"),
    },
  },
  {
    name: "seo",
    display_name: "SEO",
    is_root: false,
    is_nestable: true,
    schema: {
      title: text("Titre"),
      description: textarea("Description"),
      ogImage: asset("Image Open Graph"),
      ogImageAlt: text("Texte alternatif de l’image Open Graph"),
    },
  },
  {
    name: "home",
    display_name: "Accueil",
    is_root: true,
    is_nestable: false,
    schema: {
      seo: {
        type: "bloks",
        display_name: "SEO",
        component_whitelist: ["seo"],
        maximum: 1,
      },
      body: {
        type: "bloks",
        display_name: "Sections",
        component_whitelist: [
          "nav",
          "hero",
          "services",
          "approach",
          "work",
          "testimonials",
          "about",
          "articles",
          "faq",
          "cta",
          "footer",
        ],
      },
    },
  },
];

const linkBlock = (value) => ({ component: "link", ...value });
const linksBlock = (values) => values.map(linkBlock);

export function toStoryContent(home) {
  const body = [
    {
      component: "nav",
      ...home.nav,
      links: linksBlock(home.nav.links),
      cta: [linkBlock(home.nav.cta)],
    },
    {
      component: "hero",
      ...home.hero,
      facts: home.hero.facts.map((item) => ({ component: "fact", ...item })),
      badges: home.hero.badges.map((item) => ({ component: "badge", ...item })),
      primary_cta: [linkBlock(home.hero.primaryCta)],
      secondary_cta: [linkBlock(home.hero.secondaryCta)],
    },
    {
      component: "services",
      ...home.services,
      items: home.services.items.map((item) => ({
        component: "service_item",
        ...item,
        tags: item.tags.join("\n"),
      })),
      cta: [linkBlock(home.services.cta)],
    },
    {
      component: "approach",
      ...home.approach,
      steps: home.approach.steps.map((item) => ({ component: "step", ...item })),
    },
    {
      component: "work",
      ...home.work,
      images: home.work.images.map((item) => ({ component: "work_image", ...item })),
      cta: [linkBlock(home.work.cta)],
    },
    {
      component: "testimonials",
      ...home.testimonials,
      items: home.testimonials.items.map((item) => ({ component: "testimonial", ...item })),
      cta: [linkBlock(home.testimonials.cta)],
    },
    {
      component: "about",
      ...home.about,
      blocks: home.about.blocks.map((item) => ({
        component: "about_block",
        ...item,
        paragraphs: item.paragraphs.join("\n"),
        list: item.list.join("\n"),
      })),
      credit: [linkBlock(home.about.credit)],
    },
    {
      component: "articles",
      ...home.articles,
      items: home.articles.items.map((item) => ({ component: "article", ...item })),
      cta: [linkBlock(home.articles.cta)],
    },
    {
      component: "faq",
      ...home.faq,
      items: home.faq.items.map((item) => ({ component: "faq_item", ...item })),
      cta: [linkBlock(home.faq.cta)],
    },
    {
      component: "cta",
      ...home.cta,
      button: [linkBlock(home.cta.button)],
    },
    {
      component: "footer",
      ...home.footer,
      links: linksBlock(home.footer.links),
      contact: home.footer.contact.map((item) => ({ component: "contact_line", ...item })),
      socials: home.footer.socials.map((item) => ({ component: "social", ...item })),
      legal: linksBlock(home.footer.legal),
      badges: home.footer.badges.map((item) => ({ component: "badge", ...item })),
    },
  ];

  return {
    component: "home",
    seo: [{ component: "seo", ...home.seo }],
    body,
  };
}
