export interface ProductImage {
  url: string;
  label: string;
  angle: string;
}

export interface SiteSettings {
  id?: number;
  key: string;
  businessName: string;
  tagline: string;
  heroHeadline: string;
  heroSubheadline: string;
  city: string;
  fullAddress: string;
  phoneNumber: string;
  whatsappNumber: string;
  emailAddress: string;
  businessHours: string;
  mapLat: number;
  mapLng: number;
  currencySymbol: string;
  seoTitle: string;
  seoDescription: string;
  ga4MeasurementId: string;
  metaPixelId: string;
  googleAdsId: string;
  googleBusinessProfileUrl: string;
}

export interface CategoryItem {
  id: number;
  slug: string;
  name: string;
  groupName: string;
  description: string;
  imageUrl: string;
  displayOrder: number;
  isActive: boolean;
}

export interface BrandItem {
  id: number;
  name: string;
  origin: string | null;
  description: string | null;
  isActive: boolean;
}

export interface ProductItem {
  id: number;
  slug: string;
  name: string;
  categoryId: number;
  brandId: number;
  categoryName: string;
  categorySlug: string;
  categoryGroup: string;
  brandName: string;
  grade: string;
  thicknesses: string[];
  dimensions: string[];
  pricePerUnit: number;
  priceUnit: string;
  coreMaterial: string;
  surfaceFinish: string;
  moistureResistance: string;
  strengthRating: string;
  durabilityInfo: string;
  applications: string[];
  keyFeatures: string[];
  installationNotes: string;
  certifications: string[];
  images: ProductImage[];
  brochureContent: string | null;
  availability: string;
  isFeatured: boolean;
  isNewArrival: boolean;
  popularityScore: number;
  isSample: boolean;
  createdAt?: string;
}

export interface ProjectItem {
  id: number;
  title: string;
  applicationCategory: string;
  description: string;
  materialsUsed: string[];
  productCategories: string[];
  imageUrl: string;
  locationLabel: string | null;
  isIllustrative: boolean;
  createdAt?: string;
}

export interface GuideItem {
  id: number;
  slug: string;
  title: string;
  summary: string;
  topics: string[];
  contentBody: string;
  isActive: boolean;
}

export interface TestimonialItem {
  id: number;
  customerName: string;
  roleAndFirm: string;
  rating: number;
  reviewText: string;
  projectContext: string | null;
  isPublished: boolean;
  createdAt?: string;
}

export interface InquiryRecord {
  id: number;
  inquiryType: string;
  customerName: string;
  mobileNumber: string;
  email: string;
  city: string;
  productCategory: string | null;
  productName: string | null;
  brandPreference: string | null;
  thickness: string | null;
  quantity: string | null;
  projectType: string | null;
  requirements: string | null;
  status: string;
  followUpNotes: string | null;
  createdAt?: string;
}

export interface UserAccount {
  id: number;
  uid: string;
  email: string;
  displayName: string | null;
  role: string;
}

export interface ColorSwatchItem {
  id: number;
  code: string;
  name: string;
  hexColor: string;
  secondaryHex: string | null;
  colorFamily: string;
  surfaceType: string;
  finish: string;
  edgeBandCode: string | null;
  recommendedBase: string;
  applications: string[];
  pricePerSheet: number;
  availability: string;
  isFeatured: boolean;
  isSample: boolean;
  createdAt?: string;
}

export interface StoreBootstrap {
  settings: SiteSettings;
  categories: CategoryItem[];
  brands: BrandItem[];
  products: ProductItem[];
  projects: ProjectItem[];
  guides: GuideItem[];
  testimonials: TestimonialItem[];
  colors: ColorSwatchItem[];
}

export interface QuotePrefill {
  productCategory?: string;
  productName?: string;
  brandPreference?: string;
  thickness?: string;
  quantity?: string;
  projectType?: string;
  requirements?: string;
  inquiryType?: 'quote' | 'expert' | 'contact';
}
