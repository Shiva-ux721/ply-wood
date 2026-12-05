import { relations } from 'drizzle-orm';
import {
  boolean,
  doublePrecision,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export interface ProductImageItem {
  url: string;
  label: string;
  angle: string;
}

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name').default(''),
  role: text('role').notNull().default('viewer'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const categories = pgTable('categories', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  groupName: text('group_name').notNull(),
  description: text('description').notNull(),
  imageUrl: text('image_url').notNull(),
  displayOrder: integer('display_order').notNull().default(0),
  isActive: boolean('is_active').notNull().default(true),
});

export const brands = pgTable('brands', {
  id: serial('id').primaryKey(),
  name: text('name').notNull().unique(),
  origin: text('origin').default('India'),
  description: text('description').default(''),
  isActive: boolean('is_active').notNull().default(true),
});

export const products = pgTable('products', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  categoryId: integer('category_id')
    .references(() => categories.id)
    .notNull(),
  brandId: integer('brand_id')
    .references(() => brands.id)
    .notNull(),
  grade: text('grade').notNull(),
  thicknesses: jsonb('thicknesses').$type<string[]>().notNull(),
  dimensions: jsonb('dimensions').$type<string[]>().notNull(),
  pricePerUnit: integer('price_per_unit').notNull(),
  priceUnit: text('price_unit').notNull().default('per sq.ft'),
  coreMaterial: text('core_material').notNull(),
  surfaceFinish: text('surface_finish').notNull(),
  moistureResistance: text('moisture_resistance').notNull(),
  strengthRating: text('strength_rating').notNull(),
  durabilityInfo: text('durability_info').notNull(),
  applications: jsonb('applications').$type<string[]>().notNull(),
  keyFeatures: jsonb('key_features').$type<string[]>().notNull(),
  installationNotes: text('installation_notes').notNull(),
  certifications: jsonb('certifications').$type<string[]>().notNull(),
  images: jsonb('images').$type<ProductImageItem[]>().notNull(),
  brochureContent: text('brochure_content').default(''),
  availability: text('availability').notNull().default('In Stock'),
  isFeatured: boolean('is_featured').notNull().default(false),
  isNewArrival: boolean('is_new_arrival').notNull().default(false),
  popularityScore: integer('popularity_score').notNull().default(50),
  isSample: boolean('is_sample').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow(),
});

export const projects = pgTable('projects', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  applicationCategory: text('application_category').notNull(),
  description: text('description').notNull(),
  materialsUsed: jsonb('materials_used').$type<string[]>().notNull(),
  productCategories: jsonb('product_categories').$type<string[]>().notNull(),
  imageUrl: text('image_url').notNull(),
  locationLabel: text('location_label').default(''),
  isIllustrative: boolean('is_illustrative').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow(),
});

export const inquiries = pgTable('inquiries', {
  id: serial('id').primaryKey(),
  inquiryType: text('inquiry_type').notNull().default('quote'),
  customerName: text('customer_name').notNull(),
  mobileNumber: text('mobile_number').notNull(),
  email: text('email').notNull(),
  city: text('city').notNull(),
  productCategory: text('product_category').default(''),
  productName: text('product_name').default(''),
  brandPreference: text('brand_preference').default(''),
  thickness: text('thickness').default(''),
  quantity: text('quantity').default(''),
  projectType: text('project_type').default(''),
  requirements: text('requirements').default(''),
  status: text('status').notNull().default('New'),
  followUpNotes: text('follow_up_notes').default(''),
  submissionHash: text('submission_hash').unique(),
  createdAt: timestamp('created_at').defaultNow(),
});

export const testimonials = pgTable('testimonials', {
  id: serial('id').primaryKey(),
  customerName: text('customer_name').notNull(),
  roleAndFirm: text('role_and_firm').notNull(),
  rating: integer('rating').notNull().default(5),
  reviewText: text('review_text').notNull(),
  projectContext: text('project_context').default(''),
  isPublished: boolean('is_published').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow(),
});

export const guides = pgTable('guides', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  summary: text('summary').notNull(),
  topics: jsonb('topics').$type<string[]>().notNull(),
  contentBody: text('content_body').notNull(),
  isActive: boolean('is_active').notNull().default(true),
});

export const siteSettings = pgTable('site_settings', {
  id: serial('id').primaryKey(),
  key: text('key').notNull().unique(),
  businessName: text('business_name').notNull(),
  tagline: text('tagline').notNull(),
  heroHeadline: text('hero_headline').notNull(),
  heroSubheadline: text('hero_subheadline').notNull(),
  city: text('city').notNull(),
  fullAddress: text('full_address').notNull(),
  phoneNumber: text('phone_number').notNull(),
  whatsappNumber: text('whatsapp_number').notNull(),
  emailAddress: text('email_address').notNull(),
  businessHours: text('business_hours').notNull(),
  mapLat: doublePrecision('map_lat').notNull(),
  mapLng: doublePrecision('map_lng').notNull(),
  currencySymbol: text('currency_symbol').notNull().default('₹'),
  seoTitle: text('seo_title').notNull(),
  seoDescription: text('seo_description').notNull(),
  ga4MeasurementId: text('ga4_measurement_id').default(''),
  metaPixelId: text('meta_pixel_id').default(''),
  googleAdsId: text('google_ads_id').default(''),
  googleBusinessProfileUrl: text('google_business_profile_url').default(''),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const colorSwatches = pgTable('color_swatches', {
  id: serial('id').primaryKey(),
  code: text('code').notNull().unique(),
  name: text('name').notNull(),
  hexColor: text('hex_color').notNull(),
  secondaryHex: text('secondary_hex').default(''),
  colorFamily: text('color_family').notNull(),
  surfaceType: text('surface_type').notNull(),
  finish: text('finish').notNull(),
  edgeBandCode: text('edge_band_code').default(''),
  recommendedBase: text('recommended_base').notNull(),
  applications: jsonb('applications').$type<string[]>().notNull(),
  pricePerSheet: integer('price_per_sheet').notNull(),
  availability: text('availability').notNull().default('In Stock'),
  isFeatured: boolean('is_featured').notNull().default(false),
  isSample: boolean('is_sample').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow(),
});

export const categoriesRelations = relations(categories, ({ many }) => ({
  products: many(products),
}));

export const brandsRelations = relations(brands, ({ many }) => ({
  products: many(products),
}));

export const productsRelations = relations(products, ({ one }) => ({
  category: one(categories, {
    fields: [products.categoryId],
    references: [categories.id],
  }),
  brand: one(brands, {
    fields: [products.brandId],
    references: [brands.id],
  }),
}));
