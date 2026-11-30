export interface Link {
  label: string;
  href: string;
  external?: boolean;
}

export interface Badge {
  image: string;
  alt: string;
  href: string;
}

export interface HeroFact {
  label: string;
  value: string;
}

export interface ServiceItem {
  image: string;
  imageAlt: string;
  title: string;
  text: string;
  tags: string[];
}

export interface Step {
  number: string;
  title: string;
  text: string;
}

export interface WorkImage {
  image: string;
  alt: string;
}

export interface Testimonial {
  quote: string;
  name: string;
  role: string;
}

export interface AboutBlock {
  title: string;
  paragraphs: string[];
  list: string[];
}

export interface Article {
  image: string;
  imageAlt: string;
  title: string;
  text: string;
  href: string;
}

export interface FaqItem {
  question: string;
  answerHtml: string;
}

export interface SocialLink {
  label: string;
  href: string;
  icon: "linkedin" | "instagram" | "facebook";
}

export interface HomeContent {
  seo: {
    title: string;
    description: string;
    ogImage: string;
    ogImageAlt: string;
  };
  nav: {
    logo: string;
    logoAlt: string;
    links: Link[];
    cta: Link;
  };
  hero: {
    eyebrow: string;
    title: string;
    lead: string;
    text: string;
    image: string;
    imageAlt: string;
    facts: HeroFact[];
    badges: Badge[];
    primaryCta: Link;
    secondaryCta: Link;
  };
  services: {
    title: string;
    intro: string;
    items: ServiceItem[];
    cta: Link;
  };
  approach: {
    title: string;
    intro: string;
    steps: Step[];
  };
  work: {
    title: string;
    intro: string;
    images: WorkImage[];
    cta: Link;
  };
  testimonials: {
    title: string;
    intro: string;
    items: Testimonial[];
    cta: Link;
  };
  about: {
    title: string;
    image: string;
    imageAlt: string;
    logo: string;
    logoAlt: string;
    blocks: AboutBlock[];
    credit: Link;
  };
  articles: {
    title: string;
    intro: string;
    items: Article[];
    cta: Link;
  };
  faq: {
    title: string;
    intro: string;
    items: FaqItem[];
    cta: Link;
  };
  cta: {
    title: string;
    text: string;
    button: Link;
  };
  footer: {
    logo: string;
    logoAlt: string;
    siteTitle: string;
    links: Link[];
    contactTitle: string;
    contact: Array<Link & { prefix?: string }>;
    aboutTitle: string;
    aboutText: string;
    socialTitle: string;
    socials: SocialLink[];
    legal: Link[];
    badges: Badge[];
    copyright: string;
  };
}
