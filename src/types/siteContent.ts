export type GuideTheme =
  | 'parents'
  | 'couple'
  | 'stress'
  | 'handicap'
  | 'maladies'
  | 'entreprise';

export type GuideType = 'Fiche PDF' | 'Check-list' | 'Guide pratique';

export interface PageBannerContent {
  badge: string;
  title: string;
  titleHighlight: string;
  description: string;
  bgImage: string;
}

export interface CabinetInfo {
  name: string;
  brandPrefix: string;
  brandAccent: string;
  devise: string;
  sousTitre: string;
  statut: string;
  logoUrl: string;
  brandBadge: string;
  praticien: {
    nom: string;
    titres: string;
    description: string;
    avatarUrl: string;
    citation: string;
  };
  adresse: string;
  telephone: string;
  telephoneRaw: string;
  whatsappNumber: string;
  whatsappDefaultMessage: string;
  email: string;
  horaires: string;
  horairesCourt: string;
  statutOuvert: string;
  googleMapsUrl: string;
  accessDescription: string;
  accessLandmark: string;
}

export interface NavigationContent {
  labels: {
    home: string;
    cabinet: string;
    prestations: string;
    astuces: string;
    contact: string;
  };
  mobileLabels: {
    home: string;
    cabinet: string;
    prestations: string;
    astuces: string;
    contact: string;
  };
  ctaWhatsapp: string;
  ctaRdv: string;
  footerCtaBadge: string;
  footerCtaTitle: string;
  footerCtaDescription: string;
  footerDescription: string;
  footerPagesTitle: string;
  footerAccessTitle: string;
  footerEthicsTitle: string;
  footerEthicsSubtitle: string;
  footerEthicsText: string;
  footerCopyright: string;
  footerTagline: string;
}

export interface HeroSlideContent {
  id: number;
  tag: string;
  title: string;
  highlight: string;
  subtitle: string;
  bgImage: string;
  badgeText: string;
  badgeSub: string;
  ctaPrimaryLabel: string;
  ctaSecondaryLabel: string;
  ctaLinkLabel: string;
  ctaLinkPage: string;
}

export interface VideoShowcaseContent {
  badge: string;
  title: string;
  titleHighlight: string;
  description: string;
  videoUrl: string;
  primaryCtaLabel: string;
  secondaryCtaLabel: string;
}

export interface CabinetPillar {
  title: string;
  description: string;
  footerLabel: string;
  iconName: 'UserCheck' | 'Users' | 'MapPin' | 'ShieldCheck';
}

export interface FaqItem {
  id: string;
  q: string;
  a: string;
}

export interface CabinetSectionContent {
  homeBadge: string;
  homeTitle: string;
  homeSubtitle: string;
  homeCtaLabel: string;
  pillars: CabinetPillar[];
  pageBanner: PageBannerContent;
  approche: {
    title: string;
    subtitle: string;
    steps: { number: string; title: string; description: string }[];
  };
  visite: {
    title: string;
    subtitle: string;
    image: string;
    points: { title: string; description: string }[];
  };
  ethique: {
    title: string;
    subtitle: string;
    cards: { title: string; description: string }[];
  };
  faqTitle: string;
  faqSubtitle: string;
  faqs: FaqItem[];
}

export interface PrestationItem {
  id: string;
  number: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  publicCible: string;
  deroulement: string;
  duree: string;
  lieux: string[];
  iconName: string;
  tag: string;
  badgeColor: string;
  image: string;
}

export interface PrestationsMeta {
  homeBadge: string;
  homeTitle: string;
  homeSubtitle: string;
  homeCtaLabel: string;
  pageBanner: PageBannerContent;
  bookingNote: string;
}

export interface PracticalGuideItem {
  id: string;
  title: string;
  theme: GuideTheme;
  themeLabel: string;
  readTime: string;
  type: GuideType;
  summary: string;
  points: string[];
  image: string;
  downloadUrl?: string;
}

export interface AstucesMeta {
  homeBadge: string;
  homeTitle: string;
  homeSubtitle: string;
  homeCtaLabel: string;
  pageBanner: PageBannerContent;
  bottomCtaTitle: string;
  bottomCtaDescription: string;
}

export interface RendezVousContent {
  wizardBadge: string;
  wizardTitle: string;
  wizardSubtitle: string;
  pageBanner: PageBannerContent;
  slots: string[];
  locations: {
    cabinetTitle: string;
    cabinetDesc: string;
    entrepriseTitle: string;
    entrepriseDesc: string;
    priveTitle: string;
    priveDesc: string;
  };
  reassuranceCards: { title: string; description: string }[];
  tipsTitle: string;
  tips: string[];
}

export interface BreathingContent {
  badge: string;
  title: string;
  subtitle: string;
  inspireSeconds: number;
  expireSeconds: number;
  inspireLabel: string;
  expireLabel: string;
  inspireCue: string;
  expireCue: string;
  inspireInstruction: string;
  expireInstruction: string;
  idleInstruction: string;
  benefitLabel: string;
}

export interface ContactPageContent {
  pageBanner: PageBannerContent;
  formTitle: string;
  formSubtitle: string;
  mapTitle: string;
  mapSubtitle: string;
  mapBgImage: string;
  mapButtonLabel: string;
}

export interface SiteContent {
  version: number;
  updatedAt: string;
  cabinet: CabinetInfo;
  navigation: NavigationContent;
  heroSlides: HeroSlideContent[];
  videoShowcase: VideoShowcaseContent;
  cabinetSection: CabinetSectionContent;
  prestationsMeta: PrestationsMeta;
  prestations: PrestationItem[];
  astucesMeta: AstucesMeta;
  guides: PracticalGuideItem[];
  rendezVous: RendezVousContent;
  breathing: BreathingContent;
  contactPage: ContactPageContent;
}

export function buildWhatsAppUrl(
  cabinet: Pick<CabinetInfo, 'whatsappNumber'>,
  message: string
): string {
  const digits = cabinet.whatsappNumber.replace(/\D/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
