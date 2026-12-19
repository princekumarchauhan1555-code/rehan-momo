export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Preparing'
  | 'Ready'
  | 'Completed'
  | 'Cancelled';

export type FulfillmentType = 'Delivery' | 'Takeaway';

export interface AppearanceSettings {
  brandName: string;
  tagline: string;
  logoUrl: string;
  primaryColor: string;
  primaryHoverColor: string;
  bgColor: string;
  surfaceColor: string;
  textColor: string;
  displayFont: string;
  bodyFont: string;
  announcementVisible: boolean;
  announcementText: string;
  announcementLink: string;
  heroSectionVisible: boolean;
  bestsellersVisible: boolean;
  whyChooseVisible: boolean;
  specialitiesVisible: boolean;
  testimonialsVisible: boolean;
  galleryVisible: boolean;
  locationVisible: boolean;
  floatingWhatsappVisible: boolean;
}

export interface NavLinkItem {
  id: string;
  label: string;
  path: string;
  visible: boolean;
}

export interface WhyChooseItem {
  id: string;
  title: string;
  description: string;
}

export interface SpecialityItem {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
}

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  quote: string;
  rating: number;
}

export interface HomeContent {
  heroHeadline: string;
  heroSubtitle: string;
  heroImage: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  bestsellersTitle: string;
  bestsellersSubtitle: string;
  whyChooseTitle: string;
  whyChooseSubtitle: string;
  whyChooseItems: WhyChooseItem[];
  specialitiesTitle: string;
  specialitiesSubtitle: string;
  specialities: SpecialityItem[];
  testimonialsTitle: string;
  testimonialsSubtitle: string;
  testimonials: TestimonialItem[];
  galleryTitle: string;
  gallerySubtitle: string;
  locationTitle: string;
  locationSubtitle: string;
}

export interface MenuPageContent {
  title: string;
  subtitle: string;
  bannerText: string;
  categories: string[];
  deliveryFee: number;
  freeDeliveryThreshold: number;
}

export interface MenuItem {
  id: string;
  name: string;
  category: string;
  description: string;
  price: number;
  isVeg: boolean;
  isBestseller: boolean;
  isAvailable: boolean;
  servingInfo: string;
  spiceLevel: 'Mild' | 'Medium' | 'Spicy';
  imageUrl: string;
}

export interface AboutValueItem {
  id: string;
  title: string;
  description: string;
}

export interface AboutContent {
  title: string;
  subtitle: string;
  heroImage: string;
  storyTitle: string;
  storyBody: string;
  passionTitle: string;
  passionBody: string;
  ingredientsTitle: string;
  ingredientsBody: string;
  hygieneTitle: string;
  hygieneBody: string;
  commitmentTitle: string;
  commitmentBody: string;
  values: AboutValueItem[];
}

export interface GalleryItem {
  id: string;
  title: string;
  category: string;
  caption: string;
  imageUrl: string;
  featured: boolean;
}

export interface OpeningHourRow {
  id: string;
  days: string;
  hours: string;
}

export interface ContactContent {
  businessName: string;
  address: string;
  cityLine: string;
  mapEmbedUrl: string;
  mapDirectionsUrl: string;
  phone: string;
  whatsappNumber: string;
  email: string;
  openingHours: OpeningHourRow[];
  instagramUrl: string;
  facebookUrl: string;
  youtubeUrl: string;
  formTitle: string;
  formSubtitle: string;
}

export interface FooterLinkItem {
  id: string;
  label: string;
  path: string;
}

export interface FooterContent {
  description: string;
  copyrightText: string;
  quickLinks: FooterLinkItem[];
  adminLinkLabel: string;
  showHours: boolean;
  showSocials: boolean;
}

export interface PageSeoOverride {
  path: string;
  title: string;
  description: string;
}

export interface SeoSettings {
  metaTitle: string;
  metaDescription: string;
  ogImage: string;
  canonicalBaseUrl: string;
  robotsDisallowPaths: string;
  sitemapEnabled: boolean;
  pageOverrides: PageSeoOverride[];
}

export interface MediaItem {
  id: string;
  name: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
  uploadedAt: string;
  source: 'brand' | 'upload' | 'external';
}

export interface SiteContent {
  appearance: AppearanceSettings;
  navigation: NavLinkItem[];
  home: HomeContent;
  menuPage: MenuPageContent;
  menuItems: MenuItem[];
  about: AboutContent;
  gallery: GalleryItem[];
  contact: ContactContent;
  footer: FooterContent;
  seo: SeoSettings;
  media: MediaItem[];
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  isVeg: boolean;
}

export interface Order {
  id: string;
  orderNumber: string;
  createdAt: string;
  updatedAt: string;
  status: OrderStatus;
  customerName: string;
  mobile: string;
  fulfillmentType: FulfillmentType;
  address: string;
  instructions: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
}

export interface ContactMessage {
  id: string;
  name: string;
  mobile: string;
  email: string;
  message: string;
  createdAt: string;
  read: boolean;
}

export interface AdminOverview {
  totalOrders: number;
  todayOrders: number;
  totalRevenue: number;
  totalProducts: number;
  unreadMessages: number;
  pendingOrders: number;
  recentOrders: Order[];
  popularProducts: Array<{
    productId: string;
    name: string;
    quantitySold: number;
    revenue: number;
  }>;
}

export interface CartEntry {
  item: MenuItem;
  quantity: number;
}

export interface AuthStatus {
  configured: boolean;
  setupRequired: boolean;
  envManaged: boolean;
  email: string;
}
