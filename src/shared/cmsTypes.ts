export type SurfaceTheme = 'cream' | 'paper' | 'ink' | 'red';

export type UserRole = 'admin' | 'editor' | 'events_manager' | 'inbox_viewer';
export type UserStatus = 'active' | 'disabled';

export interface CmsUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  status: UserStatus;
  createdAt: string;
  updatedAt: string;
}

export interface SiteContent {
  brandName: string;
  estYear: string;
  heroCanvasPhrases: string[];
  heroTitle: string;
  heroLead: string;
  heroCtaPrimary: string;
  heroCtaSecondary: string;
  scheduleLabel: string;
  addressShort: string;
  whatsappDisplay: string;
  whatsappRaw: string;
  venueName: string;
  socialHandle: string;
  patioHandle: string;
  menuSectionTitle: string;
  menuSectionLead: string;
  menuAsideNote: string;
  promoBannerHours: string;
  promoBannerHoursSub: string;
  promoBannerText: string;
  promoFrequentText: string;
  patioSidebarSubtitle: string;
  patioSidebarDesc: string;
  patioSectionTitle: string;
  patioSectionLead: string;
  locationCoordinates: string;
  locationSectionTitle: string;
  locationFullAddress: string;
  locationGoogleMapsUrl: string;
  contactOperationText: string;
  contactSectionTitle: string;
  contactSectionLead: string;
  footerCopyright: string;
  footerRestaurantNote: string;
  footerPatioNote: string;
}

export type MenuCategory = 'burgers' | 'fries' | 'extras' | 'drinks';
export type MenuSprite = 'classic' | 'gran' | 'bacon' | 'especial' | 'chicken' | 'fries' | 'extra' | 'drink';

export interface MenuItem {
  id: string;
  category: MenuCategory;
  name: string;
  subtitle: string;
  description: string;
  priceSimple: number;
  pricePapas: number | null;
  sprite: MenuSprite;
  featuredRed: boolean;
  active: boolean;
  sortOrder: number;
}

export type EventDiscipline = 'tocadas' | 'lecturas' | 'arte' | 'mercaditos';

export interface PatioEvent {
  id: string;
  dateCode: string;
  isoDate: string;
  startMin: number;
  endMin: number;
  timeLabel: string;
  discipline: EventDiscipline;
  catLabel: string;
  catColor: string;
  title: string;
  description: string;
  cover: string;
  capacity: number;
  booked: number;
  published: boolean;
  sortOrder: number;
}

export type PageBlockType =
  | 'hero'
  | 'editorial_grid'
  | 'cards_grid'
  | 'menu_spotlight'
  | 'events_feed'
  | 'promo_banner'
  | 'contact_form'
  | 'checker_divider';

export interface PageBlockItem {
  id: string;
  title: string;
  subtitle?: string;
  price?: string;
  description?: string;
}

export interface PageBlockData {
  kicker?: string;
  title?: string;
  subtitle?: string;
  body?: string;
  ctaLabel?: string;
  ctaUrl?: string;
  accentColor?: string;
  categoryFilter?: 'all' | 'burgers' | 'fries';
  disciplineFilter?: 'all' | EventDiscipline;
  items?: PageBlockItem[];
  showStars?: boolean;
}

export interface PageBlock {
  id: string;
  type: PageBlockType;
  surface: SurfaceTheme;
  data: PageBlockData;
}

export type PageStatus = 'draft' | 'published';

export interface CustomPage {
  id: string;
  slug: string;
  title: string;
  seoDescription: string;
  status: PageStatus;
  showInNav: boolean;
  navLabel: string;
  navOrder: number;
  blocks: PageBlock[];
  createdAt: string;
  updatedAt: string;
}

export type MessageStatus = 'new' | 'in_review' | 'replied' | 'archived';

export interface ContactMessage {
  id: string;
  name: string;
  contact: string;
  reason: string;
  tentativeDate: string;
  message: string;
  status: MessageStatus;
  internalNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface PublicSiteBootstrap {
  siteContent: SiteContent;
  menuItems: MenuItem[];
  events: PatioEvent[];
  pages: CustomPage[];
}
