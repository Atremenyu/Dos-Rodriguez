export type SurfaceTheme = 'cream' | 'paper' | 'red' | 'mustard' | 'ink';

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

export type HomeSectionKey = 'hero' | 'menu' | 'patio' | 'ubicacion' | 'contacto';

export interface HomeSectionConfig {
  key: HomeSectionKey;
  label: string;
  navLabel: string;
  visible: boolean;
  order: number;
}

export interface MapPoiConfig {
  key: string;
  label: string;
  badge: string;
  tag: string;
  title: string;
  desc: string;
  meta: string;
  x: number;
  y: number;
  color: string;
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
  extrasBoxTitle: string;
  drinksSectionLabel: string;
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
  contactReasons: string[];
  footerCopyright: string;
  footerRestaurantNote: string;
  footerPatioNote: string;
  sectionsConfig: HomeSectionConfig[];
  mapPois: MapPoiConfig[];
}

export type MenuCategory = 'burgers' | 'fries' | 'extras' | 'drinks';
export type MenuSprite = 'classic' | 'gran' | 'bacon' | 'especial' | 'chicken' | 'fries' | 'extra' | 'drink';
export type MenuCardStyle = 'cream' | 'paper' | 'red' | 'mustard' | 'mint' | 'custom';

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
  featuredBadge: string;
  cardStyle: MenuCardStyle;
  cardColor: string;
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
  organizer: string;
  stage: string;
  description: string;
  isFree: boolean;
  presalePrice: number | null;
  doorPrice: number | null;
  cover: string;
  ticketUrl: string;
  bannerUrl: string;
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
  ctaLabel?: string;
  ctaUrl?: string;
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
  showEmblem?: boolean;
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
