import { and, asc, desc, eq } from 'drizzle-orm';
import crypto from 'crypto';
import { db } from './index.ts';
import {
  brands,
  categories,
  colorSwatches,
  guides,
  inquiries,
  products,
  projects,
  siteSettings,
  testimonials,
  users,
  type ProductImageItem,
} from './schema.ts';
import {
  DEFAULT_SITE_SETTINGS,
  SEED_BRANDS,
  SEED_CATEGORIES,
  SEED_COLOR_SWATCHES,
  SEED_GUIDES,
  SEED_PRODUCTS,
  SEED_PROJECTS,
} from './seed-data.ts';

let seedPromise: Promise<void> | null = null;

export async function ensureSeeded(): Promise<void> {
  if (seedPromise) return seedPromise;

  seedPromise = (async () => {
    try {
      const existingSettings = await db
        .select()
        .from(siteSettings)
        .where(eq(siteSettings.key, 'default'))
        .limit(1);

      if (existingSettings.length === 0) {
        await db
          .insert(siteSettings)
          .values(DEFAULT_SITE_SETTINGS)
          .onConflictDoNothing();
      }

      const existingCategories = await db.select().from(categories).limit(1);
      if (existingCategories.length === 0) {
        for (const cat of SEED_CATEGORIES) {
          await db.insert(categories).values(cat).onConflictDoNothing();
        }
      }

      const existingBrands = await db.select().from(brands).limit(1);
      if (existingBrands.length === 0) {
        for (const brand of SEED_BRANDS) {
          await db.insert(brands).values(brand).onConflictDoNothing();
        }
      }

      const existingProducts = await db.select().from(products).limit(1);
      if (existingProducts.length === 0) {
        const allCats = await db.select().from(categories);
        const allBrands = await db.select().from(brands);
        const catMap = new Map(allCats.map((c) => [c.slug, c.id]));
        const brandMap = new Map(allBrands.map((b) => [b.name, b.id]));

        for (const item of SEED_PRODUCTS) {
          const categoryId = catMap.get(item.categorySlug);
          const brandId = brandMap.get(item.brandName);
          if (!categoryId || !brandId) continue;

          await db
            .insert(products)
            .values({
              slug: item.slug,
              name: item.name,
              categoryId,
              brandId,
              grade: item.grade,
              thicknesses: item.thicknesses,
              dimensions: item.dimensions,
              pricePerUnit: item.pricePerUnit,
              priceUnit: item.priceUnit,
              coreMaterial: item.coreMaterial,
              surfaceFinish: item.surfaceFinish,
              moistureResistance: item.moistureResistance,
              strengthRating: item.strengthRating,
              durabilityInfo: item.durabilityInfo,
              applications: item.applications,
              keyFeatures: item.keyFeatures,
              installationNotes: item.installationNotes,
              certifications: item.certifications,
              images: item.images,
              brochureContent: item.brochureContent,
              availability: item.availability,
              isFeatured: item.isFeatured,
              isNewArrival: item.isNewArrival,
              popularityScore: item.popularityScore,
              isSample: item.isSample,
            })
            .onConflictDoNothing();
        }
      }

      const existingProjects = await db.select().from(projects).limit(1);
      if (existingProjects.length === 0) {
        for (const proj of SEED_PROJECTS) {
          await db.insert(projects).values(proj);
        }
      }

      const existingGuides = await db.select().from(guides).limit(1);
      if (existingGuides.length === 0) {
        for (const guide of SEED_GUIDES) {
          await db.insert(guides).values(guide).onConflictDoNothing();
        }
      }

      const existingColors = await db.select().from(colorSwatches).limit(1);
      if (existingColors.length === 0) {
        for (const swatch of SEED_COLOR_SWATCHES) {
          await db.insert(colorSwatches).values(swatch).onConflictDoNothing();
        }
      }
    } catch (error) {
      seedPromise = null;
      console.error('Database seed check failed:', error);
      throw new Error('Failed to initialize catalog data.', { cause: error });
    }
  })();

  return seedPromise;
}

export async function getSiteSettings() {
  try {
    await ensureSeeded();
    const rows = await db
      .select()
      .from(siteSettings)
      .where(eq(siteSettings.key, 'default'))
      .limit(1);
    return rows[0] || DEFAULT_SITE_SETTINGS;
  } catch (error) {
    console.error('getSiteSettings failed:', error);
    throw new Error('Could not load store configuration.', { cause: error });
  }
}

export async function updateSiteSettings(payload: Partial<typeof DEFAULT_SITE_SETTINGS>) {
  try {
    await ensureSeeded();
    const { key: _ignored, ...safeFields } = payload;
    const rows = await db
      .update(siteSettings)
      .set({ ...safeFields, updatedAt: new Date() })
      .where(eq(siteSettings.key, 'default'))
      .returning();
    return rows[0];
  } catch (error) {
    console.error('updateSiteSettings failed:', error);
    throw new Error('Could not update store configuration.', { cause: error });
  }
}

export async function getCategories(includeInactive = false) {
  try {
    await ensureSeeded();
    if (includeInactive) {
      return await db
        .select()
        .from(categories)
        .orderBy(asc(categories.displayOrder), asc(categories.name));
    }
    return await db
      .select()
      .from(categories)
      .where(eq(categories.isActive, true))
      .orderBy(asc(categories.displayOrder), asc(categories.name));
  } catch (error) {
    console.error('getCategories failed:', error);
    throw new Error('Could not load product categories.', { cause: error });
  }
}

export async function createCategory(data: {
  slug: string;
  name: string;
  groupName: string;
  description: string;
  imageUrl: string;
  displayOrder?: number;
}) {
  try {
    const rows = await db.insert(categories).values(data).returning();
    return rows[0];
  } catch (error) {
    console.error('createCategory failed:', error);
    throw new Error('Could not create product category.', { cause: error });
  }
}

export async function updateCategory(
  id: number,
  data: Partial<{
    name: string;
    groupName: string;
    description: string;
    imageUrl: string;
    displayOrder: number;
    isActive: boolean;
  }>
) {
  try {
    const rows = await db
      .update(categories)
      .set(data)
      .where(eq(categories.id, id))
      .returning();
    return rows[0];
  } catch (error) {
    console.error('updateCategory failed:', error);
    throw new Error('Could not update product category.', { cause: error });
  }
}

export async function getBrands() {
  try {
    await ensureSeeded();
    return await db.select().from(brands).orderBy(asc(brands.name));
  } catch (error) {
    console.error('getBrands failed:', error);
    throw new Error('Could not load brands.', { cause: error });
  }
}

export async function createBrand(data: {
  name: string;
  origin?: string;
  description?: string;
}) {
  try {
    const rows = await db.insert(brands).values(data).returning();
    return rows[0];
  } catch (error) {
    console.error('createBrand failed:', error);
    throw new Error('Could not create brand.', { cause: error });
  }
}

export async function getAllProductsWithRelations() {
  try {
    await ensureSeeded();
    const rows = await db
      .select({
        product: products,
        category: categories,
        brand: brands,
      })
      .from(products)
      .innerJoin(categories, eq(products.categoryId, categories.id))
      .innerJoin(brands, eq(products.brandId, brands.id))
      .orderBy(desc(products.popularityScore), desc(products.createdAt));

    return rows.map((r) => ({
      ...r.product,
      categoryName: r.category.name,
      categorySlug: r.category.slug,
      categoryGroup: r.category.groupName,
      brandName: r.brand.name,
    }));
  } catch (error) {
    console.error('getAllProductsWithRelations failed:', error);
    throw new Error('Could not load product catalog.', { cause: error });
  }
}

export async function getProductBySlug(slug: string) {
  try {
    await ensureSeeded();
    const rows = await db
      .select({
        product: products,
        category: categories,
        brand: brands,
      })
      .from(products)
      .innerJoin(categories, eq(products.categoryId, categories.id))
      .innerJoin(brands, eq(products.brandId, brands.id))
      .where(eq(products.slug, slug))
      .limit(1);

    if (rows.length === 0) return null;
    const r = rows[0];
    return {
      ...r.product,
      categoryName: r.category.name,
      categorySlug: r.category.slug,
      categoryGroup: r.category.groupName,
      brandName: r.brand.name,
    };
  } catch (error) {
    console.error('getProductBySlug failed:', error);
    throw new Error('Could not load product details.', { cause: error });
  }
}

export interface ProductMutationPayload {
  slug: string;
  name: string;
  categoryId: number;
  brandId: number;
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
  images: ProductImageItem[];
  brochureContent?: string;
  availability: string;
  isFeatured: boolean;
  isNewArrival: boolean;
  popularityScore?: number;
  isSample?: boolean;
}

export async function createProduct(payload: ProductMutationPayload) {
  try {
    const rows = await db
      .insert(products)
      .values({
        ...payload,
        isSample: payload.isSample ?? false,
      })
      .returning();
    return rows[0];
  } catch (error) {
    console.error('createProduct failed:', error);
    throw new Error('Could not create product.', { cause: error });
  }
}

export async function updateProduct(
  id: number,
  payload: Partial<ProductMutationPayload>
) {
  try {
    const rows = await db
      .update(products)
      .set(payload)
      .where(eq(products.id, id))
      .returning();
    return rows[0];
  } catch (error) {
    console.error('updateProduct failed:', error);
    throw new Error('Could not update product.', { cause: error });
  }
}

export async function deleteProduct(id: number) {
  try {
    const rows = await db
      .delete(products)
      .where(eq(products.id, id))
      .returning();
    return rows[0];
  } catch (error) {
    console.error('deleteProduct failed:', error);
    throw new Error('Could not delete product.', { cause: error });
  }
}

export async function getProjects() {
  try {
    await ensureSeeded();
    return await db.select().from(projects).orderBy(desc(projects.createdAt));
  } catch (error) {
    console.error('getProjects failed:', error);
    throw new Error('Could not load project gallery.', { cause: error });
  }
}

export async function createProject(data: {
  title: string;
  applicationCategory: string;
  description: string;
  materialsUsed: string[];
  productCategories: string[];
  imageUrl: string;
  locationLabel?: string;
  isIllustrative?: boolean;
}) {
  try {
    const rows = await db
      .insert(projects)
      .values({
        ...data,
        isIllustrative: data.isIllustrative ?? false,
      })
      .returning();
    return rows[0];
  } catch (error) {
    console.error('createProject failed:', error);
    throw new Error('Could not create project.', { cause: error });
  }
}

export async function deleteProject(id: number) {
  try {
    const rows = await db
      .delete(projects)
      .where(eq(projects.id, id))
      .returning();
    return rows[0];
  } catch (error) {
    console.error('deleteProject failed:', error);
    throw new Error('Could not delete project.', { cause: error });
  }
}

export async function getGuides() {
  try {
    await ensureSeeded();
    return await db
      .select()
      .from(guides)
      .where(eq(guides.isActive, true))
      .orderBy(asc(guides.id));
  } catch (error) {
    console.error('getGuides failed:', error);
    throw new Error('Could not load material guides.', { cause: error });
  }
}

export async function createGuide(data: {
  slug: string;
  title: string;
  summary: string;
  topics: string[];
  contentBody: string;
}) {
  try {
    const rows = await db.insert(guides).values(data).returning();
    return rows[0];
  } catch (error) {
    console.error('createGuide failed:', error);
    throw new Error('Could not create material guide.', { cause: error });
  }
}

export async function deleteGuide(id: number) {
  try {
    const rows = await db.delete(guides).where(eq(guides.id, id)).returning();
    return rows[0];
  } catch (error) {
    console.error('deleteGuide failed:', error);
    throw new Error('Could not delete material guide.', { cause: error });
  }
}

export async function getTestimonials(includeUnpublished = false) {
  try {
    await ensureSeeded();
    if (includeUnpublished) {
      return await db
        .select()
        .from(testimonials)
        .orderBy(desc(testimonials.createdAt));
    }
    return await db
      .select()
      .from(testimonials)
      .where(eq(testimonials.isPublished, true))
      .orderBy(desc(testimonials.createdAt));
  } catch (error) {
    console.error('getTestimonials failed:', error);
    throw new Error('Could not load verified reviews.', { cause: error });
  }
}

export async function createTestimonial(data: {
  customerName: string;
  roleAndFirm: string;
  rating: number;
  reviewText: string;
  projectContext?: string;
  isPublished?: boolean;
}) {
  try {
    const rows = await db.insert(testimonials).values(data).returning();
    return rows[0];
  } catch (error) {
    console.error('createTestimonial failed:', error);
    throw new Error('Could not save verified customer review.', { cause: error });
  }
}

export async function deleteTestimonial(id: number) {
  try {
    const rows = await db
      .delete(testimonials)
      .where(eq(testimonials.id, id))
      .returning();
    return rows[0];
  } catch (error) {
    console.error('deleteTestimonial failed:', error);
    throw new Error('Could not delete review.', { cause: error });
  }
}

export async function createInquiry(data: {
  inquiryType: string;
  customerName: string;
  mobileNumber: string;
  email: string;
  city: string;
  productCategory?: string;
  productName?: string;
  brandPreference?: string;
  thickness?: string;
  quantity?: string;
  projectType?: string;
  requirements?: string;
}) {
  try {
    const timeBucket = Math.floor(Date.now() / (5 * 60 * 1000));
    const rawKey = `${data.mobileNumber.trim()}|${data.email.trim().toLowerCase()}|${data.productCategory || ''}|${data.productName || ''}|${(data.requirements || '').trim()}|${timeBucket}`;
    const submissionHash = crypto.createHash('sha256').update(rawKey).digest('hex');

    const existing = await db
      .select()
      .from(inquiries)
      .where(eq(inquiries.submissionHash, submissionHash))
      .limit(1);

    if (existing.length > 0) {
      return { inquiry: existing[0], duplicate: true };
    }

    const rows = await db
      .insert(inquiries)
      .values({
        ...data,
        submissionHash,
      })
      .returning();

    return { inquiry: rows[0], duplicate: false };
  } catch (error) {
    console.error('createInquiry failed:', error);
    throw new Error('Could not record your inquiry. Please try again.', { cause: error });
  }
}

export async function getAllInquiries() {
  try {
    return await db.select().from(inquiries).orderBy(desc(inquiries.createdAt));
  } catch (error) {
    console.error('getAllInquiries failed:', error);
    throw new Error('Could not load customer inquiries.', { cause: error });
  }
}

export async function updateInquiryStatus(
  id: number,
  status: string,
  followUpNotes: string
) {
  try {
    const rows = await db
      .update(inquiries)
      .set({ status, followUpNotes })
      .where(eq(inquiries.id, id))
      .returning();
    return rows[0];
  } catch (error) {
    console.error('updateInquiryStatus failed:', error);
    throw new Error('Could not update inquiry status.', { cause: error });
  }
}

export async function getAdminUsers() {
  try {
    return await db.select().from(users).orderBy(asc(users.id));
  } catch (error) {
    console.error('getAdminUsers failed:', error);
    throw new Error('Could not load admin accounts.', { cause: error });
  }
}

export async function updateUserRole(id: number, role: string) {
  try {
    const rows = await db
      .update(users)
      .set({ role })
      .where(and(eq(users.id, id)))
      .returning();
    return rows[0];
  } catch (error) {
    console.error('updateUserRole failed:', error);
    throw new Error('Could not update user role.', { cause: error });
  }
}

export function escapeCsvCell(value: unknown): string {
  const str = String(value ?? '');
  const neutralized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  const escaped = neutralized.replace(/"/g, '""');
  return `"${escaped}"`;
}

export async function getColorSwatches() {
  try {
    await ensureSeeded();
    return await db
      .select()
      .from(colorSwatches)
      .orderBy(asc(colorSwatches.code), asc(colorSwatches.name));
  } catch (error) {
    console.error('getColorSwatches failed:', error);
    throw new Error('Could not load colour catalog swatches.', { cause: error });
  }
}

export async function createColorSwatch(data: {
  code: string;
  name: string;
  hexColor: string;
  secondaryHex?: string;
  colorFamily: string;
  surfaceType: string;
  finish: string;
  edgeBandCode?: string;
  recommendedBase: string;
  applications: string[];
  pricePerSheet: number;
  availability: string;
  isFeatured?: boolean;
}) {
  try {
    const rows = await db
      .insert(colorSwatches)
      .values({
        ...data,
        isSample: false,
      })
      .returning();
    return rows[0];
  } catch (error) {
    console.error('createColorSwatch failed:', error);
    throw new Error('Could not add colour swatch (shade code may already exist).', {
      cause: error,
    });
  }
}

export async function deleteColorSwatch(id: number) {
  try {
    const rows = await db
      .delete(colorSwatches)
      .where(eq(colorSwatches.id, id))
      .returning();
    return rows[0];
  } catch (error) {
    console.error('deleteColorSwatch failed:', error);
    throw new Error('Could not delete colour swatch.', { cause: error });
  }
}
