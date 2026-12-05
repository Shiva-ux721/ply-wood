import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { z } from 'zod';
import {
  createBrand,
  createCategory,
  createColorSwatch,
  createGuide,
  createInquiry,
  createProduct,
  createProject,
  createTestimonial,
  deleteColorSwatch,
  deleteGuide,
  deleteProduct,
  deleteProject,
  deleteTestimonial,
  escapeCsvCell,
  getAdminUsers,
  getAllInquiries,
  getAllProductsWithRelations,
  getBrands,
  getCategories,
  getColorSwatches,
  getGuides,
  getProductBySlug,
  getProjects,
  getSiteSettings,
  getTestimonials,
  updateCategory,
  updateInquiryStatus,
  updateProduct,
  updateSiteSettings,
  updateUserRole,
} from './src/db/repository.ts';
import {
  requireAdmin,
  requireAuth,
  type AuthRequest,
} from './src/middleware/auth.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const isSafeUrl = (val: string) => {
  if (!val) return true;
  if (val.startsWith('/src/assets/images/')) return true;
  try {
    const parsed = new URL(val);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
};

const safeUrlSchema = z
  .string()
  .max(500)
  .refine(isSafeUrl, 'URL must use http(s) or a valid local asset path');

const inquirySchema = z.object({
  inquiryType: z.enum(['quote', 'expert', 'contact']).default('quote'),
  customerName: z.string().trim().min(2).max(120),
  mobileNumber: z.string().trim().min(7).max(25),
  email: z.string().trim().email().max(160),
  city: z.string().trim().min(2).max(100),
  productCategory: z.string().trim().max(120).optional().default(''),
  productName: z.string().trim().max(180).optional().default(''),
  brandPreference: z.string().trim().max(120).optional().default(''),
  thickness: z.string().trim().max(60).optional().default(''),
  quantity: z.string().trim().max(80).optional().default(''),
  projectType: z.string().trim().max(120).optional().default(''),
  requirements: z.string().trim().max(2000).optional().default(''),
  websiteHoneypot: z.string().max(0).optional(),
});

const productSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(140)
    .regex(/^[a-z0-9-]+$/, 'Slug must be lowercase alphanumeric with hyphens'),
  name: z.string().trim().min(2).max(160),
  categoryId: z.coerce.number().int().positive(),
  brandId: z.coerce.number().int().positive(),
  grade: z.string().trim().min(1).max(120),
  thicknesses: z.array(z.string().trim().min(1).max(40)).min(1),
  dimensions: z.array(z.string().trim().min(1).max(60)).min(1),
  pricePerUnit: z.coerce.number().int().min(1).max(1000000),
  priceUnit: z.string().trim().min(1).max(40).default('per sq.ft'),
  coreMaterial: z.string().trim().min(2).max(200),
  surfaceFinish: z.string().trim().min(2).max(200),
  moistureResistance: z.string().trim().min(2).max(100),
  strengthRating: z.string().trim().min(2).max(100),
  durabilityInfo: z.string().trim().min(5).max(1200),
  applications: z.array(z.string().trim().min(1).max(80)).min(1),
  keyFeatures: z.array(z.string().trim().min(1).max(240)).min(1),
  installationNotes: z.string().trim().min(5).max(1200),
  certifications: z.array(z.string().trim().min(1).max(160)).default([]),
  images: z
    .array(
      z.object({
        url: safeUrlSchema,
        label: z.string().trim().max(120),
        angle: z.string().trim().max(80),
      })
    )
    .min(1),
  brochureContent: z.string().max(4000).optional().default(''),
  availability: z
    .enum(['In Stock', 'Limited Stock', 'Made to Order', 'Out of Stock'])
    .default('In Stock'),
  isFeatured: z.boolean().default(false),
  isNewArrival: z.boolean().default(false),
  popularityScore: z.coerce.number().int().min(0).max(100).default(70),
  isSample: z.boolean().default(false),
});

const categorySchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9-]+$/),
  name: z.string().trim().min(2).max(100),
  groupName: z.enum([
    'Plywood',
    'Boards',
    'Timber and Wood',
    'Doors',
    'Decorative Materials',
  ]),
  description: z.string().trim().min(5).max(600),
  imageUrl: safeUrlSchema,
  displayOrder: z.coerce.number().int().min(0).max(999).default(20),
});

const brandSchema = z.object({
  name: z.string().trim().min(2).max(100),
  origin: z.string().trim().max(80).optional().default('India'),
  description: z.string().trim().max(400).optional().default(''),
});

const projectSchema = z.object({
  title: z.string().trim().min(3).max(160),
  applicationCategory: z.string().trim().min(2).max(80),
  description: z.string().trim().min(10).max(1000),
  materialsUsed: z.array(z.string().trim().min(1).max(140)).min(1),
  productCategories: z.array(z.string().trim().min(1).max(100)).min(1),
  imageUrl: safeUrlSchema,
  locationLabel: z.string().trim().max(120).optional().default(''),
  isIllustrative: z.boolean().optional().default(false),
});

const testimonialSchema = z.object({
  customerName: z.string().trim().min(2).max(120),
  roleAndFirm: z.string().trim().min(2).max(160),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  reviewText: z.string().trim().min(10).max(1000),
  projectContext: z.string().trim().max(160).optional().default(''),
  isPublished: z.boolean().optional().default(true),
});

const guideSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/),
  title: z.string().trim().min(4).max(180),
  summary: z.string().trim().min(10).max(600),
  topics: z.array(z.string().trim().min(1).max(140)).min(1),
  contentBody: z.string().trim().min(20).max(10000),
});

const colorSwatchSchema = z.object({
  code: z
    .string()
    .trim()
    .min(2)
    .max(30)
    .regex(/^[A-Za-z0-9-]+$/, 'Shade code must be alphanumeric with optional hyphens'),
  name: z.string().trim().min(2).max(120),
  hexColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Hex color must be #RRGGBB'),
  secondaryHex: z
    .string()
    .regex(/^$|^#[0-9A-Fa-f]{6}$/, 'Secondary hex must be empty or #RRGGBB')
    .optional()
    .default(''),
  colorFamily: z.string().trim().min(2).max(80),
  surfaceType: z.string().trim().min(2).max(80),
  finish: z.string().trim().min(2).max(80),
  edgeBandCode: z.string().trim().max(80).optional().default(''),
  recommendedBase: z.string().trim().min(2).max(140),
  applications: z.array(z.string().trim().min(1).max(80)).min(1),
  pricePerSheet: z.coerce.number().int().min(1).max(500000),
  availability: z
    .enum(['In Stock', 'Limited Stock', 'Made to Order', 'Out of Stock'])
    .default('In Stock'),
  isFeatured: z.boolean().optional().default(false),
});

const settingsSchema = z.object({
  businessName: z.string().trim().min(2).max(140).optional(),
  tagline: z.string().trim().min(2).max(200).optional(),
  heroHeadline: z.string().trim().min(4).max(180).optional(),
  heroSubheadline: z.string().trim().min(10).max(400).optional(),
  city: z.string().trim().min(2).max(100).optional(),
  fullAddress: z.string().trim().min(5).max(400).optional(),
  phoneNumber: z.string().trim().min(6).max(40).optional(),
  whatsappNumber: z.string().trim().min(6).max(30).optional(),
  emailAddress: z.string().trim().email().max(140).optional(),
  businessHours: z.string().trim().min(3).max(200).optional(),
  mapLat: z.coerce.number().min(-90).max(90).optional(),
  mapLng: z.coerce.number().min(-180).max(180).optional(),
  currencySymbol: z.string().trim().min(1).max(6).optional(),
  seoTitle: z.string().trim().min(5).max(140).optional(),
  seoDescription: z.string().trim().min(10).max(320).optional(),
  ga4MeasurementId: z.string().trim().max(40).optional(),
  metaPixelId: z.string().trim().max(40).optional(),
  googleAdsId: z.string().trim().max(40).optional(),
  googleBusinessProfileUrl: safeUrlSchema.optional(),
});

// Simple IP-based sliding window rate limiter for public inquiry forms
const rateLimitMap = new Map<string, number[]>();
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX_REQUESTS = 12;

function inquiryRateLimiter(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction
) {
  const ip =
    (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
    req.socket.remoteAddress ||
    'unknown';
  const now = Date.now();
  const timestamps = (rateLimitMap.get(ip) || []).filter(
    (t) => now - t < RATE_WINDOW_MS
  );
  if (timestamps.length >= RATE_MAX_REQUESTS) {
    return res.status(429).json({
      error: 'Too many inquiry requests. Please wait a few minutes or contact us on WhatsApp.',
    });
  }
  timestamps.push(now);
  rateLimitMap.set(ip, timestamps);
  next();
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT || 3000);

  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // --- SEO Technical Routes ---
  app.get('/robots.txt', (_req, res) => {
    const baseUrl = process.env.APP_URL || 'https://example.com';
    res.type('text/plain').send(
      `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nSitemap: ${baseUrl.replace(/\/$/, '')}/sitemap.xml\n`
    );
  });

  app.get('/sitemap.xml', async (_req, res) => {
    try {
      const baseUrl = (process.env.APP_URL || 'https://example.com').replace(/\/$/, '');
      const catalog = await getAllProductsWithRelations();
      const staticPaths = [
        '/',
        '/catalog',
        '/colors',
        '/compare',
        '/calculator',
        '/projects',
        '/guides',
        '/quote',
        '/contact',
      ];
      const urls = [
        ...staticPaths.map((p) => `<url><loc>${baseUrl}${p}</loc><changefreq>weekly</changefreq></url>`),
        ...catalog.map(
          (item) =>
            `<url><loc>${baseUrl}/product/${encodeURIComponent(item.slug)}</loc><changefreq>weekly</changefreq></url>`
        ),
      ].join('\n');

      res
        .type('application/xml')
        .send(
          `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`
        );
    } catch (error) {
      console.error('Failed to generate sitemap:', error);
      res.status(500).type('text/plain').send('Sitemap temporarily unavailable');
    }
  });

  // --- Public Storefront API Routes ---
  app.get('/api/bootstrap', async (_req, res) => {
    try {
      const [
        settings,
        categoriesList,
        brandsList,
        productsList,
        projectsList,
        guidesList,
        reviewsList,
        colorsList,
      ] = await Promise.all([
        getSiteSettings(),
        getCategories(false),
        getBrands(),
        getAllProductsWithRelations(),
        getProjects(),
        getGuides(),
        getTestimonials(false),
        getColorSwatches(),
      ]);

      res.json({
        settings,
        categories: categoriesList,
        brands: brandsList,
        products: productsList,
        projects: projectsList,
        guides: guidesList,
        testimonials: reviewsList,
        colors: colorsList,
      });
    } catch (error: any) {
      console.error('GET /api/bootstrap error:', error);
      res.status(500).json({ error: error.message || 'Failed to load storefront data.' });
    }
  });

  app.get('/api/colors', async (_req, res) => {
    try {
      const data = await getColorSwatches();
      res.json(data);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to load colour catalog.' });
    }
  });

  app.get('/api/products', async (_req, res) => {
    try {
      const data = await getAllProductsWithRelations();
      res.json(data);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to load products.' });
    }
  });

  app.get('/api/products/:slug', async (req, res) => {
    try {
      const product = await getProductBySlug(req.params.slug);
      if (!product) {
        return res.status(404).json({ error: 'Product not found.' });
      }
      res.json(product);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to load product details.' });
    }
  });

  app.post('/api/inquiries', inquiryRateLimiter, async (req, res) => {
    const parsed = inquirySchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Please check all required inquiry fields.',
        details: parsed.error.flatten().fieldErrors,
      });
    }

    try {
      const { websiteHoneypot: _hp, ...cleanData } = parsed.data;
      const result = await createInquiry(cleanData);
      res.status(result.duplicate ? 200 : 201).json({
        id: result.inquiry.id,
        duplicate: result.duplicate,
        message: result.duplicate
          ? 'Your inquiry was already received moments ago. Our team has it on file.'
          : 'Thank you. Your quotation inquiry has been securely recorded and routed to our store specialists.',
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to submit inquiry.' });
    }
  });

  // --- Authenticated Profile & Admin API Routes ---
  app.get('/api/auth/me', requireAuth, async (req: AuthRequest, res) => {
    res.json({ user: req.dbUser });
  });

  app.get('/api/admin/overview', requireAuth, requireAdmin, async (_req, res) => {
    try {
      const [
        inquiriesList,
        allCategories,
        allBrands,
        allProducts,
        allProjects,
        allTestimonials,
        allGuides,
        allColors,
        settings,
        adminAccounts,
      ] = await Promise.all([
        getAllInquiries(),
        getCategories(true),
        getBrands(),
        getAllProductsWithRelations(),
        getProjects(),
        getTestimonials(true),
        getGuides(),
        getColorSwatches(),
        getSiteSettings(),
        getAdminUsers(),
      ]);

      res.json({
        inquiries: inquiriesList,
        categories: allCategories,
        brands: allBrands,
        products: allProducts,
        projects: allProjects,
        testimonials: allTestimonials,
        guides: allGuides,
        colors: allColors,
        settings,
        users: adminAccounts,
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to load admin overview.' });
    }
  });

  app.post('/api/admin/products', requireAuth, requireAdmin, async (req, res) => {
    const parsed = productSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Invalid product details.',
        details: parsed.error.flatten().fieldErrors,
      });
    }
    try {
      const created = await createProduct(parsed.data);
      res.status(201).json(created);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to create product.' });
    }
  });

  app.put('/api/admin/products/:id', requireAuth, requireAdmin, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid product ID.' });
    }
    const parsed = productSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Invalid product update payload.',
        details: parsed.error.flatten().fieldErrors,
      });
    }
    try {
      const updated = await updateProduct(id, parsed.data);
      if (!updated) return res.status(404).json({ error: 'Product not found.' });
      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to update product.' });
    }
  });

  app.delete('/api/admin/products/:id', requireAuth, requireAdmin, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid product ID.' });
    }
    try {
      const deleted = await deleteProduct(id);
      if (!deleted) return res.status(404).json({ error: 'Product not found.' });
      res.json({ deleted: true, id });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to delete product.' });
    }
  });

  app.post('/api/admin/categories', requireAuth, requireAdmin, async (req, res) => {
    const parsed = categorySchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid category payload.' });
    }
    try {
      const created = await createCategory(parsed.data);
      res.status(201).json(created);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to create category.' });
    }
  });

  app.patch('/api/admin/categories/:id', requireAuth, requireAdmin, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid category ID.' });
    }
    const parsed = categorySchema
      .partial()
      .extend({ isActive: z.boolean().optional() })
      .safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid category update.' });
    }
    try {
      const updated = await updateCategory(id, parsed.data);
      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to update category.' });
    }
  });

  app.post('/api/admin/brands', requireAuth, requireAdmin, async (req, res) => {
    const parsed = brandSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid brand payload.' });
    }
    try {
      const created = await createBrand(parsed.data);
      res.status(201).json(created);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to create brand.' });
    }
  });

  app.patch('/api/admin/inquiries/:id', requireAuth, requireAdmin, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid inquiry ID.' });
    }
    const parsed = z
      .object({
        status: z.enum(['New', 'Contacted', 'Quoted', 'Converted', 'Closed']),
        followUpNotes: z.string().max(2000).default(''),
      })
      .safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid status update.' });
    }
    try {
      const updated = await updateInquiryStatus(
        id,
        parsed.data.status,
        parsed.data.followUpNotes
      );
      if (!updated) return res.status(404).json({ error: 'Inquiry not found.' });
      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to update inquiry.' });
    }
  });

  app.get('/api/admin/inquiries/export', requireAuth, requireAdmin, async (_req, res) => {
    try {
      const rows = await getAllInquiries();
      const headers = [
        'ID',
        'Date',
        'Type',
        'Status',
        'Customer Name',
        'Mobile',
        'Email',
        'City',
        'Category',
        'Product',
        'Brand',
        'Thickness',
        'Quantity',
        'Project Type',
        'Requirements',
        'Follow-up Notes',
      ];
      const csvLines = [
        headers.map(escapeCsvCell).join(','),
        ...rows.map((r) =>
          [
            r.id,
            r.createdAt ? new Date(r.createdAt).toISOString() : '',
            r.inquiryType,
            r.status,
            r.customerName,
            r.mobileNumber,
            r.email,
            r.city,
            r.productCategory,
            r.productName,
            r.brandPreference,
            r.thickness,
            r.quantity,
            r.projectType,
            r.requirements,
            r.followUpNotes,
          ]
            .map(escapeCsvCell)
            .join(',')
        ),
      ].join('\n');

      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="customer-inquiries.csv"');
      res.send(csvLines);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to export CSV.' });
    }
  });

  app.post('/api/admin/projects', requireAuth, requireAdmin, async (req, res) => {
    const parsed = projectSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid project details.' });
    }
    try {
      const created = await createProject(parsed.data);
      res.status(201).json(created);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to create project.' });
    }
  });

  app.delete('/api/admin/projects/:id', requireAuth, requireAdmin, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid project ID.' });
    }
    try {
      await deleteProject(id);
      res.json({ deleted: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to delete project.' });
    }
  });

  app.post('/api/admin/testimonials', requireAuth, requireAdmin, async (req, res) => {
    const parsed = testimonialSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid testimonial details.' });
    }
    try {
      const created = await createTestimonial(parsed.data);
      res.status(201).json(created);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to save review.' });
    }
  });

  app.delete('/api/admin/testimonials/:id', requireAuth, requireAdmin, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid review ID.' });
    }
    try {
      await deleteTestimonial(id);
      res.json({ deleted: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to delete review.' });
    }
  });

  app.post('/api/admin/guides', requireAuth, requireAdmin, async (req, res) => {
    const parsed = guideSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid guide details.' });
    }
    try {
      const created = await createGuide(parsed.data);
      res.status(201).json(created);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to create guide.' });
    }
  });

  app.delete('/api/admin/guides/:id', requireAuth, requireAdmin, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid guide ID.' });
    }
    try {
      await deleteGuide(id);
      res.json({ deleted: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to delete guide.' });
    }
  });

  app.post('/api/admin/colors', requireAuth, requireAdmin, async (req, res) => {
    const parsed = colorSwatchSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Invalid colour swatch details.',
        details: parsed.error.flatten().fieldErrors,
      });
    }
    try {
      const created = await createColorSwatch(parsed.data);
      res.status(201).json(created);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to add colour swatch.' });
    }
  });

  app.delete('/api/admin/colors/:id', requireAuth, requireAdmin, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid colour swatch ID.' });
    }
    try {
      await deleteColorSwatch(id);
      res.json({ deleted: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to delete colour swatch.' });
    }
  });

  app.put('/api/admin/settings', requireAuth, requireAdmin, async (req, res) => {
    const parsed = settingsSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Invalid website settings payload.',
        details: parsed.error.flatten().fieldErrors,
      });
    }
    try {
      const updated = await updateSiteSettings(parsed.data);
      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to update settings.' });
    }
  });

  app.patch('/api/admin/users/:id/role', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
    if (req.dbUser?.role !== 'admin') {
      return res.status(403).json({ error: 'Only primary admins can change user roles.' });
    }
    const id = Number(req.params.id);
    const parsed = z
      .object({ role: z.enum(['admin', 'manager', 'viewer']) })
      .safeParse(req.body);
    if (!Number.isInteger(id) || id <= 0 || !parsed.success) {
      return res.status(400).json({ error: 'Invalid role update.' });
    }
    try {
      const updated = await updateUserRole(id, parsed.data.role);
      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to update user role.' });
    }
  });

  // --- Vite Dev / Production Static Serving ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
