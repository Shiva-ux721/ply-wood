import {
  DEFAULT_SITE_SETTINGS,
  SEED_BRANDS,
  SEED_CATEGORIES,
  SEED_COLOR_SWATCHES,
  SEED_GUIDES,
  SEED_PRODUCTS,
  SEED_PROJECTS,
} from '../db/seed-data.ts';
import type {
  BrandItem,
  CategoryItem,
  ColorSwatchItem,
  GuideItem,
  ProductItem,
  ProjectItem,
  StoreBootstrap,
} from '../types/store.ts';

/**
 * Builds a read-only storefront snapshot from the built-in catalog data.
 * Used automatically when the app is deployed as a static Vite build (e.g. Vercel
 * without a running Node/Express backend or database environment variables).
 */
export function buildFallbackBootstrap(): StoreBootstrap {
  const categories: CategoryItem[] = SEED_CATEGORIES.map((cat, index) => ({
    id: index + 1,
    slug: cat.slug,
    name: cat.name,
    groupName: cat.groupName,
    description: cat.description,
    imageUrl: cat.imageUrl,
    displayOrder: cat.displayOrder,
    isActive: true,
  }));

  const brands: BrandItem[] = SEED_BRANDS.map((brand, index) => ({
    id: index + 1,
    name: brand.name,
    origin: brand.origin ?? null,
    description: brand.description ?? null,
    isActive: true,
  }));

  const catBySlug = new Map(categories.map((c) => [c.slug, c]));
  const brandByName = new Map(brands.map((b) => [b.name, b]));

  const products: ProductItem[] = SEED_PRODUCTS.map((p, index) => {
    const cat = catBySlug.get(p.categorySlug) ?? categories[0];
    const brand = brandByName.get(p.brandName) ?? brands[0];
    return {
      id: index + 1,
      slug: p.slug,
      name: p.name,
      categoryId: cat.id,
      brandId: brand.id,
      categoryName: cat.name,
      categorySlug: cat.slug,
      categoryGroup: cat.groupName,
      brandName: brand.name,
      grade: p.grade,
      thicknesses: p.thicknesses,
      dimensions: p.dimensions,
      pricePerUnit: p.pricePerUnit,
      priceUnit: p.priceUnit,
      coreMaterial: p.coreMaterial,
      surfaceFinish: p.surfaceFinish,
      moistureResistance: p.moistureResistance,
      strengthRating: p.strengthRating,
      durabilityInfo: p.durabilityInfo,
      applications: p.applications,
      keyFeatures: p.keyFeatures,
      installationNotes: p.installationNotes,
      certifications: p.certifications,
      images: p.images,
      brochureContent: p.brochureContent ?? null,
      availability: p.availability,
      isFeatured: p.isFeatured,
      isNewArrival: p.isNewArrival,
      popularityScore: p.popularityScore,
      isSample: p.isSample,
    };
  });

  const projects: ProjectItem[] = SEED_PROJECTS.map((proj, index) => ({
    id: index + 1,
    title: proj.title,
    applicationCategory: proj.applicationCategory,
    description: proj.description,
    materialsUsed: proj.materialsUsed,
    productCategories: proj.productCategories,
    imageUrl: proj.imageUrl,
    locationLabel: proj.locationLabel ?? null,
    isIllustrative: proj.isIllustrative,
  }));

  const guides: GuideItem[] = SEED_GUIDES.map((guide, index) => ({
    id: index + 1,
    slug: guide.slug,
    title: guide.title,
    summary: guide.summary,
    topics: guide.topics,
    contentBody: guide.contentBody,
    isActive: true,
  }));

  const colors: ColorSwatchItem[] = SEED_COLOR_SWATCHES.map((swatch, index) => ({
    id: index + 1,
    code: swatch.code,
    name: swatch.name,
    hexColor: swatch.hexColor,
    secondaryHex: swatch.secondaryHex ?? null,
    colorFamily: swatch.colorFamily,
    surfaceType: swatch.surfaceType,
    finish: swatch.finish,
    edgeBandCode: swatch.edgeBandCode ?? null,
    recommendedBase: swatch.recommendedBase,
    applications: swatch.applications,
    pricePerSheet: swatch.pricePerSheet,
    availability: swatch.availability,
    isFeatured: swatch.isFeatured,
    isSample: swatch.isSample,
  }));

  return {
    settings: { ...DEFAULT_SITE_SETTINGS },
    categories,
    brands,
    products,
    projects,
    guides,
    testimonials: [],
    colors,
  };
}
