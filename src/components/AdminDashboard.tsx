import React, { useCallback, useEffect, useState } from 'react';
import {
  Download,
  Lock,
  LogOut,
  Plus,
  RefreshCw,
  Save,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import type {
  BrandItem,
  CategoryItem,
  ColorSwatchItem,
  GuideItem,
  InquiryRecord,
  ProductItem,
  ProjectItem,
  SiteSettings,
  TestimonialItem,
  UserAccount,
} from '../types/store.ts';

interface AdminDashboardProps {
  onDataMutated: () => Promise<void>;
}

type AdminTab = 'inquiries' | 'products' | 'colors' | 'website' | 'roles';

interface AdminOverviewData {
  inquiries: InquiryRecord[];
  categories: CategoryItem[];
  brands: BrandItem[];
  products: ProductItem[];
  colors: ColorSwatchItem[];
  projects: ProjectItem[];
  testimonials: TestimonialItem[];
  guides: GuideItem[];
  settings: SiteSettings;
  users: UserAccount[];
}

const IMAGE_PRESETS = [
  {
    label: 'Marine & Hardwood Plywood',
    url: '/src/assets/images/product_marine_plywood_1796468138494.jpg',
  },
  {
    label: 'Natural Teak, Walnut & Oak Timber',
    url: '/src/assets/images/product_natural_timber_1796468138570.jpg',
  },
  {
    label: 'Veneers, Laminates & HDHMR',
    url: '/src/assets/images/product_decorative_veneers_1796468140707.jpg',
  },
  {
    label: 'Modern Modular Kitchen',
    url: '/src/assets/images/project_modern_kitchen_1796468143173.jpg',
  },
  {
    label: 'Oak Wardrobe & Flush Door',
    url: '/src/assets/images/project_luxury_wardrobe_1796468141138.jpg',
  },
  {
    label: 'Architectural Showroom',
    url: '/src/assets/images/hero_plywood_architectural_1796468137615.jpg',
  },
];

export function AdminDashboard({ onDataMutated }: AdminDashboardProps) {
  const { firebaseUser, dbUser, loading, authError, signInWithGoogle, logout, getIdToken } =
    useAuth();
  const [activeTab, setActiveTab] = useState<AdminTab>('inquiries');
  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [fetching, setFetching] = useState(false);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  // Inquiry edit buffers
  const [inquiryEdits, setInquiryEdits] = useState<
    Record<number, { status: string; notes: string }>
  >({});

  // Product form state (Create / Edit)
  const [editingProductId, setEditingProductId] = useState<number | null>(null);
  const [prodName, setProdName] = useState('');
  const [prodSlug, setProdSlug] = useState('');
  const [prodCategoryId, setProdCategoryId] = useState<number>(1);
  const [prodBrandId, setProdBrandId] = useState<number>(1);
  const [prodGrade, setProdGrade] = useState('IS:710 Marine Grade');
  const [prodPrice, setProdPrice] = useState(120);
  const [prodPriceUnit, setProdPriceUnit] = useState('per sq.ft');
  const [prodThicknesses, setProdThicknesses] = useState('6mm, 12mm, 16mm, 19mm');
  const [prodDimensions, setProdDimensions] = useState('8x4 ft, 7x4 ft');
  const [prodCore, setProdCore] = useState('Selected Hardwood Veneer Core');
  const [prodFinish, setProdFinish] = useState('Calibrated Sanded Face');
  const [prodMoisture, setProdMoisture] = useState('High (Grade-Dependent)');
  const [prodStrength, setProdStrength] = useState('Heavy Structural');
  const [prodAvailability, setProdAvailability] = useState('In Stock');
  const [prodImageUrl, setProdImageUrl] = useState(IMAGE_PRESETS[0].url);
  const [prodDurability, setProdDurability] = useState(
    'Engineered with phenolic resin for structural dependability when installed and edge-sealed properly.'
  );
  const [prodFeatured, setProdFeatured] = useState(false);

  // Quick Brand & Category forms
  const [newBrandName, setNewBrandName] = useState('');
  const [newCatName, setNewCatName] = useState('');
  const [newCatGroup, setNewCatGroup] = useState('Plywood');

  // Website / Project / Testimonial forms
  const [settingsForm, setSettingsForm] = useState<SiteSettings | null>(null);
  const [newProjTitle, setNewProjTitle] = useState('');
  const [newProjCategory, setNewProjCategory] = useState('Modern Kitchens');
  const [newProjDesc, setNewProjDesc] = useState('');
  const [newProjMaterials, setNewProjMaterials] = useState('');
  const [newProjImage, setNewProjImage] = useState(IMAGE_PRESETS[3].url);

  const [revName, setRevName] = useState('');
  const [revRole, setRevRole] = useState('');
  const [revRating, setRevRating] = useState(5);
  const [revText, setRevText] = useState('');
  const [revContext, setRevContext] = useState('');

  // Colour Swatch form state
  const [swatchCode, setSwatchCode] = useState('');
  const [swatchName, setSwatchName] = useState('');
  const [swatchHex, setSwatchHex] = useState('#B58B5B');
  const [swatchSecondaryHex, setSwatchSecondaryHex] = useState('');
  const [swatchFamily, setSwatchFamily] = useState('Woodgrains');
  const [swatchSurfaceType, setSwatchSurfaceType] = useState('1.0mm HPL Laminate');
  const [swatchFinish, setSwatchFinish] = useState('Super Matte Suede');
  const [swatchEdgeBand, setSwatchEdgeBand] = useState('');
  const [swatchBase, setSwatchBase] = useState('IS:710 Marine Plywood / HDHMR');
  const [swatchApplications, setSwatchApplications] = useState(
    'Modular Kitchens, Wardrobes, Wall Paneling'
  );
  const [swatchPrice, setSwatchPrice] = useState(2150);
  const [swatchAvailability, setSwatchAvailability] = useState('In Stock');
  const [swatchFeatured, setSwatchFeatured] = useState(true);

  const authFetch = useCallback(
    async (url: string, options: RequestInit = {}) => {
      const token = await getIdToken();
      if (!token) throw new Error('Not signed in');
      return fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
          ...(options.headers || {}),
        },
      });
    },
    [getIdToken]
  );

  const loadOverview = useCallback(async () => {
    if (!dbUser || (dbUser.role !== 'admin' && dbUser.role !== 'manager')) return;
    setFetching(true);
    setErrorBanner(null);
    try {
      const res = await authFetch('/api/admin/overview');
      const data = await res.json();
      if (!res.ok) {
        setErrorBanner(data.error || 'Could not load admin data.');
      } else {
        setOverview(data);
        setSettingsForm(data.settings);
        if (data.categories.length > 0 && !editingProductId) {
          setProdCategoryId(data.categories[0].id);
        }
        if (data.brands.length > 0 && !editingProductId) {
          setProdBrandId(data.brands[0].id);
        }
        const editMap: Record<number, { status: string; notes: string }> = {};
        for (const inq of data.inquiries as InquiryRecord[]) {
          editMap[inq.id] = {
            status: inq.status,
            notes: inq.followUpNotes || '',
          };
        }
        setInquiryEdits(editMap);
      }
    } catch (err: any) {
      setErrorBanner(err?.message || 'Failed to load admin overview.');
    } finally {
      setFetching(false);
    }
  }, [authFetch, dbUser, editingProductId]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const showNotice = (msg: string) => {
    setStatusBanner(msg);
    setTimeout(() => setStatusBanner(null), 4000);
  };

  const handleSaveInquiry = async (id: number) => {
    const edit = inquiryEdits[id];
    if (!edit) return;
    const res = await authFetch(`/api/admin/inquiries/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: edit.status, followUpNotes: edit.notes }),
    });
    if (res.ok) {
      showNotice(`Inquiry #INQ-${id} updated to ${edit.status}.`);
      await loadOverview();
    } else {
      setErrorBanner('Could not update inquiry.');
    }
  };

  const handleExportCsv = async () => {
    const token = await getIdToken();
    if (!token) return;
    const res = await fetch('/api/admin/inquiries/export', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      setErrorBanner('Failed to export CSV.');
      return;
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'customer-inquiries.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showNotice('Customer inquiries exported to CSV.');
  };

  const resetProductForm = () => {
    setEditingProductId(null);
    setProdName('');
    setProdSlug('');
    setProdGrade('IS:710 Marine Grade');
    setProdPrice(120);
    setProdPriceUnit('per sq.ft');
    setProdThicknesses('6mm, 12mm, 16mm, 19mm');
    setProdDimensions('8x4 ft, 7x4 ft');
    setProdAvailability('In Stock');
    setProdFeatured(false);
  };

  const startEditProduct = (p: ProductItem) => {
    setEditingProductId(p.id);
    setProdName(p.name);
    setProdSlug(p.slug);
    setProdCategoryId(p.categoryId);
    setProdBrandId(p.brandId);
    setProdGrade(p.grade);
    setProdPrice(p.pricePerUnit);
    setProdPriceUnit(p.priceUnit);
    setProdThicknesses(p.thicknesses.join(', '));
    setProdDimensions(p.dimensions.join(', '));
    setProdCore(p.coreMaterial);
    setProdFinish(p.surfaceFinish);
    setProdMoisture(p.moistureResistance);
    setProdStrength(p.strengthRating);
    setProdAvailability(p.availability);
    setProdImageUrl(p.images[0]?.url || IMAGE_PRESETS[0].url);
    setProdDurability(p.durabilityInfo);
    setProdFeatured(p.isFeatured);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorBanner(null);
    const computedSlug =
      prodSlug.trim() ||
      prodName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

    const payload = {
      name: prodName,
      slug: computedSlug,
      categoryId: Number(prodCategoryId),
      brandId: Number(prodBrandId),
      grade: prodGrade,
      pricePerUnit: Number(prodPrice),
      priceUnit: prodPriceUnit,
      thicknesses: prodThicknesses
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      dimensions: prodDimensions
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      coreMaterial: prodCore,
      surfaceFinish: prodFinish,
      moistureResistance: prodMoisture,
      strengthRating: prodStrength,
      durabilityInfo: prodDurability,
      applications: ['Modular Kitchens', 'Wardrobes', 'Furniture Manufacturing'],
      keyFeatures: [
        'Verified architectural grade construction',
        'Calibrated panel thickness for precision carpentry',
      ],
      installationNotes:
        'Store flat in a dry room and seal cut edges prior to wet-zone installation.',
      certifications: ['Store Batch Verified'],
      images: [{ url: prodImageUrl, label: prodName, angle: 'Primary Angle' }],
      availability: prodAvailability,
      isFeatured: prodFeatured,
      isNewArrival: !editingProductId,
      isSample: false,
    };

    const url = editingProductId
      ? `/api/admin/products/${editingProductId}`
      : '/api/admin/products';
    const method = editingProductId ? 'PUT' : 'POST';

    const res = await authFetch(url, { method, body: JSON.stringify(payload) });
    const data = await res.json();
    if (!res.ok) {
      setErrorBanner(data.error || 'Could not save product.');
    } else {
      showNotice(editingProductId ? 'Product updated.' : 'New product published.');
      resetProductForm();
      await Promise.all([loadOverview(), onDataMutated()]);
    }
  };

  const handleDeleteProduct = async (id: number) => {
    const res = await authFetch(`/api/admin/products/${id}`, { method: 'DELETE' });
    if (res.ok) {
      showNotice('Product removed from catalog.');
      await Promise.all([loadOverview(), onDataMutated()]);
    } else {
      setErrorBanner('Could not delete product.');
    }
  };

  const handleAddBrand = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBrandName.trim()) return;
    const res = await authFetch('/api/admin/brands', {
      method: 'POST',
      body: JSON.stringify({ name: newBrandName.trim(), origin: 'India' }),
    });
    if (res.ok) {
      setNewBrandName('');
      showNotice('Brand added.');
      await Promise.all([loadOverview(), onDataMutated()]);
    } else {
      setErrorBanner('Could not add brand (name may already exist).');
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    const slug = newCatName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const res = await authFetch('/api/admin/categories', {
      method: 'POST',
      body: JSON.stringify({
        name: newCatName.trim(),
        slug,
        groupName: newCatGroup,
        description: `Curated ${newCatName.trim()} range available in custom thicknesses and grades.`,
        imageUrl: IMAGE_PRESETS[0].url,
      }),
    });
    if (res.ok) {
      setNewCatName('');
      showNotice('Category created.');
      await Promise.all([loadOverview(), onDataMutated()]);
    } else {
      setErrorBanner('Could not create category.');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settingsForm) return;
    const res = await authFetch('/api/admin/settings', {
      method: 'PUT',
      body: JSON.stringify(settingsForm),
    });
    if (res.ok) {
      showNotice('Storefront settings, banners, contact info, and SEO metadata saved.');
      await Promise.all([loadOverview(), onDataMutated()]);
    } else {
      setErrorBanner('Could not save website settings.');
    }
  };

  const handleAddProject = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await authFetch('/api/admin/projects', {
      method: 'POST',
      body: JSON.stringify({
        title: newProjTitle,
        applicationCategory: newProjCategory,
        description: newProjDesc,
        materialsUsed: newProjMaterials
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        productCategories: [newProjCategory],
        imageUrl: newProjImage,
        isIllustrative: false,
      }),
    });
    if (res.ok) {
      setNewProjTitle('');
      setNewProjDesc('');
      setNewProjMaterials('');
      showNotice('Project added to gallery.');
      await Promise.all([loadOverview(), onDataMutated()]);
    } else {
      setErrorBanner('Could not add project. Fill all fields with at least 10 characters in description.');
    }
  };

  const handleAddTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await authFetch('/api/admin/testimonials', {
      method: 'POST',
      body: JSON.stringify({
        customerName: revName,
        roleAndFirm: revRole,
        rating: Number(revRating),
        reviewText: revText,
        projectContext: revContext,
        isPublished: true,
      }),
    });
    if (res.ok) {
      setRevName('');
      setRevRole('');
      setRevText('');
      setRevContext('');
      showNotice('Verified customer review published.');
      await Promise.all([loadOverview(), onDataMutated()]);
    } else {
      setErrorBanner('Could not publish review.');
    }
  };

  const handleAddColorSwatch = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorBanner(null);
    const cleanedHex = swatchHex.trim().toUpperCase();
    const cleanedSecondary = swatchSecondaryHex.trim()
      ? swatchSecondaryHex.trim().toUpperCase()
      : null;
    const res = await authFetch('/api/admin/colors', {
      method: 'POST',
      body: JSON.stringify({
        code: swatchCode.trim().toUpperCase(),
        name: swatchName.trim(),
        hexColor: cleanedHex,
        secondaryHex: cleanedSecondary,
        colorFamily: swatchFamily,
        surfaceType: swatchSurfaceType,
        finish: swatchFinish,
        edgeBandCode: swatchEdgeBand.trim(),
        recommendedBase: swatchBase.trim(),
        applications: swatchApplications
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean),
        pricePerSheet: Number(swatchPrice),
        availability: swatchAvailability,
        isFeatured: swatchFeatured,
        isSample: false,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setErrorBanner(data.error || 'Could not add colour swatch. Verify shade code and #RRGGBB hex format.');
    } else {
      setSwatchCode('');
      setSwatchName('');
      setSwatchEdgeBand('');
      setSwatchSecondaryHex('');
      showNotice(`Colour swatch ${cleanedHex} added to catalog.`);
      await Promise.all([loadOverview(), onDataMutated()]);
    }
  };

  const handleDeleteColorSwatch = async (id: number) => {
    const res = await authFetch(`/api/admin/colors/${id}`, { method: 'DELETE' });
    if (res.ok) {
      showNotice('Colour swatch removed from catalog.');
      await Promise.all([loadOverview(), onDataMutated()]);
    } else {
      setErrorBanner('Could not delete colour swatch.');
    }
  };

  if (loading) {
    return (
      <div className="max-w-lg mx-auto px-5 py-24 text-center text-sm text-[#574E45]">
        Verifying administrator session...
      </div>
    );
  }

  if (!firebaseUser) {
    return (
      <div className="max-w-lg mx-auto px-5 py-20">
        <div className="bg-white rounded-lg border border-[#E2D9CC] p-8 text-center">
          <div className="w-12 h-12 rounded-md bg-[#EFE9DF] text-[#3B2618] mx-auto flex items-center justify-center mb-4">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="font-display text-2xl font-semibold text-[#1C1B18]">
            Store Owner Admin Dashboard
          </h1>
          <p className="mt-2.5 text-sm text-[#574E45] leading-relaxed">
            Sign in with Google to manage product inventory, customer quotation inquiries, CSV exports, project gallery items, verified reviews, and storefront SEO settings.
          </p>
          {authError && (
            <p className="mt-4 text-xs text-red-700 bg-red-50 border border-red-200 rounded-md p-3">
              {authError}
            </p>
          )}
          <button
            type="button"
            onClick={signInWithGoogle}
            className="mt-6 w-full py-3 px-5 text-sm font-medium bg-[#1F4D36] hover:bg-[#163A28] text-white rounded-md transition-colors"
          >
            Sign in with Google
          </button>
        </div>
      </div>
    );
  }

  if (!dbUser || (dbUser.role !== 'admin' && dbUser.role !== 'manager')) {
    return (
      <div className="max-w-lg mx-auto px-5 py-20">
        <div className="bg-white rounded-lg border border-[#E2D9CC] p-8 text-center">
          <h1 className="font-display text-xl font-semibold text-[#1C1B18]">
            Administrator Access Required
          </h1>
          <p className="mt-2 text-sm text-[#574E45]">
            Signed in as <span className="font-medium text-[#1C1B18]">{firebaseUser.email}</span>{' '}
            (role: {dbUser?.role || 'viewer'}). Ask the primary store owner to grant Manager or Admin access.
          </p>
          <button
            type="button"
            onClick={logout}
            className="mt-6 px-5 py-2.5 text-sm font-medium border border-[#E2D9CC] rounded-md hover:bg-[#EFE9DF]"
          >
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E2D9CC]">
        <div>
          <p className="text-xs text-[#7A6A58]">
            Signed in as {dbUser.email} · Role: {dbUser.role}
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-[#1C1B18]">
            Store Management Portal
          </h1>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={loadOverview}
            disabled={fetching}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-[#E2D9CC] bg-white rounded-md hover:bg-[#EFE9DF]"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${fetching ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-[#E2D9CC] bg-white rounded-md hover:bg-[#EFE9DF]"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {statusBanner && (
        <div className="mt-5 p-3.5 rounded-md bg-[#1F4D36]/10 border border-[#1F4D36]/30 text-sm text-[#1F4D36] font-medium">
          {statusBanner}
        </div>
      )}
      {errorBanner && (
        <div className="mt-5 p-3.5 rounded-md bg-red-50 border border-red-200 text-sm text-red-800">
          {errorBanner}
        </div>
      )}

      {/* Admin Section Tabs */}
      <div className="mt-6 flex flex-wrap gap-1.5 p-1 bg-[#EFE9DF] rounded-lg">
        {(
          [
            { key: 'inquiries', label: `Inquiries & Quotes (${overview?.inquiries.length ?? 0})` },
            { key: 'products', label: `Catalog & Inventory (${overview?.products.length ?? 0})` },
            { key: 'colors', label: `Colours (${overview?.colors?.length ?? 0})` },
            { key: 'website', label: 'Website, Gallery & SEO' },
            { key: 'roles', label: `Accounts (${overview?.users.length ?? 0})` },
          ] as { key: AdminTab; label: string }[]
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              activeTab === tab.key
                ? 'bg-white text-[#1C1B18] shadow-sm'
                : 'text-[#574E45] hover:text-[#1C1B18]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {!overview ? (
        <div className="py-16 text-center text-sm text-[#574E45]">Loading store records...</div>
      ) : (
        <div className="mt-8">
          {/* TAB 1: INQUIRIES */}
          {activeTab === 'inquiries' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="font-display text-xl font-semibold text-[#1C1B18]">
                  Customer Inquiries &amp; Quotation Requests
                </h2>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium bg-[#1F4D36] hover:bg-[#163A28] text-white rounded-md"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export Inquiries CSV
                </button>
              </div>

              {overview.inquiries.length === 0 ? (
                <div className="bg-white rounded-lg border border-[#E2D9CC] p-10 text-center text-sm text-[#574E45]">
                  No customer quotation requests submitted yet. Inquiries from the Quote, Ask an Expert, and Contact forms will appear here securely.
                </div>
              ) : (
                <div className="space-y-4">
                  {overview.inquiries.map((inq) => {
                    const edit = inquiryEdits[inq.id] || {
                      status: inq.status,
                      notes: inq.followUpNotes || '',
                    };
                    return (
                      <div
                        key={inq.id}
                        className="bg-white rounded-lg border border-[#E2D9CC] p-6"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#EFE9DF]">
                          <div>
                            <p className="text-xs font-mono text-[#7A6A58]">
                              #INQ-{inq.id} · {inq.inquiryType.toUpperCase()} ·{' '}
                              {inq.createdAt
                                ? new Date(inq.createdAt).toLocaleString()
                                : ''}
                            </p>
                            <h3 className="mt-1 font-display text-lg font-semibold text-[#1C1B18]">
                              {inq.customerName}{' '}
                              <span className="text-sm font-normal text-[#574E45]">
                                · {inq.city}
                              </span>
                            </h3>
                            <p className="mt-1 text-xs text-[#4D443C] font-mono tabular-nums">
                              {inq.mobileNumber} · {inq.email}
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            <select
                              value={edit.status}
                              onChange={(e) =>
                                setInquiryEdits((prev) => ({
                                  ...prev,
                                  [inq.id]: { ...edit, status: e.target.value },
                                }))
                              }
                              className="px-3 py-2 text-xs bg-[#FAF8F5] border border-[#E2D9CC] rounded-md font-medium"
                            >
                              {['New', 'Contacted', 'Quoted', 'Converted', 'Closed'].map(
                                (st) => (
                                  <option key={st} value={st}>
                                    {st}
                                  </option>
                                )
                              )}
                            </select>
                            <button
                              type="button"
                              onClick={() => handleSaveInquiry(inq.id)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#1F4D36] text-white rounded-md hover:bg-[#163A28]"
                            >
                              <Save className="w-3.5 h-3.5" />
                              Save
                            </button>
                          </div>
                        </div>

                        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-[#4D443C]">
                          <div className="space-y-1">
                            <p>
                              <span className="font-semibold text-[#1C1B18]">Category / Product:</span>{' '}
                              {[inq.productCategory, inq.productName].filter(Boolean).join(' — ') || 'General'}
                            </p>
                            <p>
                              <span className="font-semibold text-[#1C1B18]">Brand / Thickness / Qty:</span>{' '}
                              {[inq.brandPreference, inq.thickness, inq.quantity].filter(Boolean).join(' · ') || 'Not specified'}
                            </p>
                            <p>
                              <span className="font-semibold text-[#1C1B18]">Project:</span>{' '}
                              {inq.projectType || 'General'}
                            </p>
                            {inq.requirements && (
                              <p className="pt-1 text-[#1C1B18] leading-relaxed">
                                {inq.requirements}
                              </p>
                            )}
                          </div>

                          <div>
                            <label className="block font-semibold text-[#1C1B18] mb-1">
                              Internal Follow-Up Notes
                            </label>
                            <textarea
                              rows={3}
                              value={edit.notes}
                              onChange={(e) =>
                                setInquiryEdits((prev) => ({
                                  ...prev,
                                  [inq.id]: { ...edit, notes: e.target.value },
                                }))
                              }
                              placeholder="Log quote sent, callback date, or sample dispatch notes..."
                              className="w-full px-3 py-2 text-xs bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: PRODUCTS, CATEGORIES & BRANDS */}
          {activeTab === 'products' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left: Create / Edit Product Form */}
              <div className="lg:col-span-5 bg-white rounded-lg border border-[#E2D9CC] p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-display text-lg font-semibold text-[#1C1B18]">
                    {editingProductId ? 'Edit Product' : 'Add New Product'}
                  </h2>
                  {editingProductId && (
                    <button
                      type="button"
                      onClick={resetProductForm}
                      className="text-xs text-[#1F4D36] hover:underline"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>

                <form onSubmit={handleSaveProduct} className="space-y-3.5 text-sm">
                  <div>
                    <label className="block text-xs font-medium text-[#574E45] mb-1">
                      Product Name *
                    </label>
                    <input
                      required
                      type="text"
                      value={prodName}
                      onChange={(e) => setProdName(e.target.value)}
                      className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[#574E45] mb-1">
                        Category
                      </label>
                      <select
                        value={prodCategoryId}
                        onChange={(e) => setProdCategoryId(Number(e.target.value))}
                        className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                      >
                        {overview.categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#574E45] mb-1">
                        Brand
                      </label>
                      <select
                        value={prodBrandId}
                        onChange={(e) => setProdBrandId(Number(e.target.value))}
                        className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                      >
                        {overview.brands.map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[#574E45] mb-1">
                        Indicative Price *
                      </label>
                      <input
                        required
                        type="number"
                        min={1}
                        value={prodPrice}
                        onChange={(e) => setProdPrice(Number(e.target.value))}
                        className="w-full px-3 py-2 font-mono bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#574E45] mb-1">
                        Unit
                      </label>
                      <input
                        required
                        type="text"
                        value={prodPriceUnit}
                        onChange={(e) => setProdPriceUnit(e.target.value)}
                        className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[#574E45] mb-1">
                        Grade
                      </label>
                      <input
                        required
                        type="text"
                        value={prodGrade}
                        onChange={(e) => setProdGrade(e.target.value)}
                        className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#574E45] mb-1">
                        Availability
                      </label>
                      <select
                        value={prodAvailability}
                        onChange={(e) => setProdAvailability(e.target.value)}
                        className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                      >
                        <option>In Stock</option>
                        <option>Limited Stock</option>
                        <option>Made to Order</option>
                        <option>Out of Stock</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#574E45] mb-1">
                      Thicknesses (comma-separated)
                    </label>
                    <input
                      required
                      type="text"
                      value={prodThicknesses}
                      onChange={(e) => setProdThicknesses(e.target.value)}
                      className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#574E45] mb-1">
                      Dimensions (comma-separated)
                    </label>
                    <input
                      required
                      type="text"
                      value={prodDimensions}
                      onChange={(e) => setProdDimensions(e.target.value)}
                      className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#574E45] mb-1">
                      Product Image
                    </label>
                    <select
                      value={prodImageUrl}
                      onChange={(e) => setProdImageUrl(e.target.value)}
                      className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                    >
                      {IMAGE_PRESETS.map((img) => (
                        <option key={img.url} value={img.url}>
                          {img.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#574E45] mb-1">
                      Durability &amp; Description
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={prodDurability}
                      onChange={(e) => setProdDurability(e.target.value)}
                      className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                    />
                  </div>
                  <label className="flex items-center gap-2 text-xs text-[#1C1B18]">
                    <input
                      type="checkbox"
                      checked={prodFeatured}
                      onChange={(e) => setProdFeatured(e.target.checked)}
                      className="accent-[#1F4D36]"
                    />
                    Feature on Homepage
                  </label>
                  <button
                    type="submit"
                    className="w-full py-2.5 text-sm font-medium bg-[#1F4D36] hover:bg-[#163A28] text-white rounded-md"
                  >
                    {editingProductId ? 'Update Product' : 'Publish Product'}
                  </button>
                </form>

                {/* Quick Brand & Category Management */}
                <div className="mt-8 pt-6 border-t border-[#EFE9DF] space-y-4">
                  <form onSubmit={handleAddBrand} className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Add new brand name..."
                      value={newBrandName}
                      onChange={(e) => setNewBrandName(e.target.value)}
                      className="flex-1 px-3 py-2 text-xs bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium bg-[#3B2618] text-white rounded-md"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Brand
                    </button>
                  </form>

                  <form onSubmit={handleAddCategory} className="flex flex-wrap gap-2">
                    <input
                      type="text"
                      placeholder="New category..."
                      value={newCatName}
                      onChange={(e) => setNewCatName(e.target.value)}
                      className="flex-1 min-w-[130px] px-3 py-2 text-xs bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                    />
                    <select
                      value={newCatGroup}
                      onChange={(e) => setNewCatGroup(e.target.value)}
                      className="px-2.5 py-2 text-xs bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                    >
                      <option>Plywood</option>
                      <option>Boards</option>
                      <option>Timber and Wood</option>
                      <option>Doors</option>
                      <option>Decorative Materials</option>
                    </select>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium bg-[#3B2618] text-white rounded-md"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Category
                    </button>
                  </form>
                </div>
              </div>

              {/* Right: Product Inventory List */}
              <div className="lg:col-span-7 bg-white rounded-lg border border-[#E2D9CC] overflow-hidden">
                <div className="p-5 border-b border-[#EFE9DF]">
                  <h2 className="font-display text-lg font-semibold text-[#1C1B18]">
                    Active Inventory ({overview.products.length})
                  </h2>
                </div>
                <div className="divide-y divide-[#EFE9DF]">
                  {overview.products.map((p) => (
                    <div
                      key={p.id}
                      className="p-4 flex flex-wrap items-center justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#1C1B18]">
                          {p.name}
                        </p>
                        <p className="text-xs text-[#7A6A58] tabular-nums">
                          {p.brandName} · {p.categoryName} · {overview.settings.currencySymbol}
                          {p.pricePerUnit} {p.priceUnit} · {p.availability}
                          {p.isSample ? ' · Sample' : ''}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEditProduct(p)}
                          className="px-3 py-1.5 text-xs font-medium border border-[#E2D9CC] rounded-md hover:bg-[#EFE9DF]"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(p.id)}
                          aria-label={`Delete ${p.name}`}
                          className="p-1.5 text-red-700 hover:bg-red-50 rounded-md"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2B: COLOUR & SURFACE SWATCHES */}
          {activeTab === 'colors' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left: Create Swatch Form */}
              <div className="lg:col-span-5 bg-white rounded-lg border border-[#E2D9CC] p-6">
                <h2 className="font-display text-lg font-semibold text-[#1C1B18] mb-4">
                  Add New Colour Swatch
                </h2>
                <form onSubmit={handleAddColorSwatch} className="space-y-3.5 text-sm">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[#574E45] mb-1">
                        Shade Code *
                      </label>
                      <input
                        required
                        type="text"
                        placeholder="e.g. VT-701"
                        value={swatchCode}
                        onChange={(e) => setSwatchCode(e.target.value)}
                        className="w-full px-3 py-2 font-mono uppercase bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#574E45] mb-1">
                        Shade Name *
                      </label>
                      <input
                        required
                        type="text"
                        placeholder="e.g. Smoked Teak"
                        value={swatchName}
                        onChange={(e) => setSwatchName(e.target.value)}
                        className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[#574E45] mb-1">
                        Primary Hex *
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={/^#[0-9A-Fa-f]{6}$/.test(swatchHex) ? swatchHex : '#B58B5B'}
                          onChange={(e) => setSwatchHex(e.target.value.toUpperCase())}
                          aria-label="Pick primary swatch hex colour"
                          className="w-10 h-9 p-0.5 bg-white border border-[#E2D9CC] rounded cursor-pointer shrink-0"
                        />
                        <input
                          required
                          type="text"
                          value={swatchHex}
                          onChange={(e) => setSwatchHex(e.target.value)}
                          placeholder="#B58B5B"
                          className="w-full px-2.5 py-2 font-mono text-xs bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#574E45] mb-1">
                        Grain / Tone Hex (Optional)
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={
                            /^#[0-9A-Fa-f]{6}$/.test(swatchSecondaryHex)
                              ? swatchSecondaryHex
                              : '#6E4F32'
                          }
                          onChange={(e) => setSwatchSecondaryHex(e.target.value.toUpperCase())}
                          aria-label="Pick secondary grain tone hex colour"
                          className="w-10 h-9 p-0.5 bg-white border border-[#E2D9CC] rounded cursor-pointer shrink-0"
                        />
                        <input
                          type="text"
                          value={swatchSecondaryHex}
                          onChange={(e) => setSwatchSecondaryHex(e.target.value)}
                          placeholder="Optional"
                          className="w-full px-2.5 py-2 font-mono text-xs bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[#574E45] mb-1">
                        Colour Family
                      </label>
                      <select
                        value={swatchFamily}
                        onChange={(e) => setSwatchFamily(e.target.value)}
                        className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                      >
                        <option>Whites &amp; Neutrals</option>
                        <option>Warm Beiges &amp; Stones</option>
                        <option>Woodgrains</option>
                        <option>Greens &amp; Botanicals</option>
                        <option>Blues &amp; Slates</option>
                        <option>Earth &amp; Terracotta</option>
                        <option>Darks &amp; Charcoals</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#574E45] mb-1">
                        Surface Type
                      </label>
                      <select
                        value={swatchSurfaceType}
                        onChange={(e) => setSwatchSurfaceType(e.target.value)}
                        className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                      >
                        <option>1.0mm HPL Laminate</option>
                        <option>Natural Crown Veneer</option>
                        <option>Acrylic Sheet</option>
                        <option>Pre-Laminated Board</option>
                        <option>Fluted Wall Louver</option>
                        <option>Natural Timber Finish</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[#574E45] mb-1">
                        Surface Finish *
                      </label>
                      <input
                        required
                        type="text"
                        value={swatchFinish}
                        onChange={(e) => setSwatchFinish(e.target.value)}
                        className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#574E45] mb-1">
                        Edge Band Code
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. EB-701 (22x2mm)"
                        value={swatchEdgeBand}
                        onChange={(e) => setSwatchEdgeBand(e.target.value)}
                        className="w-full px-3 py-2 font-mono text-xs bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[#574E45] mb-1">
                        Indicative Sheet Rate *
                      </label>
                      <input
                        required
                        type="number"
                        min={1}
                        value={swatchPrice}
                        onChange={(e) => setSwatchPrice(Number(e.target.value))}
                        className="w-full px-3 py-2 font-mono bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#574E45] mb-1">
                        Availability
                      </label>
                      <select
                        value={swatchAvailability}
                        onChange={(e) => setSwatchAvailability(e.target.value)}
                        className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                      >
                        <option>In Stock</option>
                        <option>Limited Stock</option>
                        <option>Made to Order</option>
                        <option>Out of Stock</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#574E45] mb-1">
                      Recommended Base Substrate *
                    </label>
                    <input
                      required
                      type="text"
                      value={swatchBase}
                      onChange={(e) => setSwatchBase(e.target.value)}
                      className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#574E45] mb-1">
                      Applications (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={swatchApplications}
                      onChange={(e) => setSwatchApplications(e.target.value)}
                      className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                    />
                  </div>

                  <label className="flex items-center gap-2 text-xs text-[#1C1B18]">
                    <input
                      type="checkbox"
                      checked={swatchFeatured}
                      onChange={(e) => setSwatchFeatured(e.target.checked)}
                      className="accent-[#1F4D36]"
                    />
                    Feature on Homepage Swatch Preview
                  </label>

                  <button
                    type="submit"
                    className="w-full py-2.5 text-sm font-medium bg-[#1F4D36] hover:bg-[#163A28] text-white rounded-md"
                  >
                    Publish Colour Swatch
                  </button>
                </form>
              </div>

              {/* Right: Active Colour Swatches List */}
              <div className="lg:col-span-7 bg-white rounded-lg border border-[#E2D9CC] overflow-hidden">
                <div className="p-5 border-b border-[#EFE9DF]">
                  <h2 className="font-display text-lg font-semibold text-[#1C1B18]">
                    Active Colour &amp; Surface Swatches ({overview.colors?.length ?? 0})
                  </h2>
                </div>
                <div className="divide-y divide-[#EFE9DF]">
                  {(overview.colors || []).map((swatch) => (
                    <div
                      key={swatch.id}
                      className="p-4 flex flex-wrap items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div
                          className="w-11 h-11 rounded-md border border-[#E2D9CC] shrink-0"
                          style={{
                            backgroundColor: swatch.hexColor,
                            backgroundImage: swatch.secondaryHex
                              ? `linear-gradient(135deg, ${swatch.hexColor} 0%, ${swatch.secondaryHex} 100%)`
                              : undefined,
                          }}
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#1C1B18]">
                            <span className="font-mono text-xs text-[#7A6A58] mr-1.5">
                              {swatch.code}
                            </span>
                            {swatch.name}
                          </p>
                          <p className="text-xs text-[#7A6A58] tabular-nums">
                            {swatch.surfaceType} · {swatch.finish} · {swatch.colorFamily} ·{' '}
                            {overview.settings.currencySymbol}
                            {swatch.pricePerSheet.toLocaleString()}/sheet · {swatch.availability}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteColorSwatch(swatch.id)}
                        aria-label={`Delete ${swatch.code} ${swatch.name}`}
                        className="p-1.5 text-red-700 hover:bg-red-50 rounded-md shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: WEBSITE, GALLERY, REVIEWS & SEO */}
          {activeTab === 'website' && settingsForm && (
            <div className="space-y-8">
              {/* Storefront & SEO Settings */}
              <form
                onSubmit={handleSaveSettings}
                className="bg-white rounded-lg border border-[#E2D9CC] p-7 space-y-5"
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-xl font-semibold text-[#1C1B18]">
                    Storefront Identity, Showroom &amp; SEO Metadata
                  </h2>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-medium bg-[#1F4D36] text-white rounded-md hover:bg-[#163A28]"
                  >
                    <Save className="w-3.5 h-3.5" />
                    Save Changes
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <label className="block text-xs font-medium text-[#574E45] mb-1">
                      Business Name
                    </label>
                    <input
                      type="text"
                      value={settingsForm.businessName}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, businessName: e.target.value })
                      }
                      className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#574E45] mb-1">
                      City (Local SEO Target)
                    </label>
                    <input
                      type="text"
                      value={settingsForm.city}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, city: e.target.value })
                      }
                      className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#574E45] mb-1">
                      Homepage Hero Headline
                    </label>
                    <input
                      type="text"
                      value={settingsForm.heroHeadline}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, heroHeadline: e.target.value })
                      }
                      className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#574E45] mb-1">
                      Hero Supporting Text
                    </label>
                    <input
                      type="text"
                      value={settingsForm.heroSubheadline}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, heroSubheadline: e.target.value })
                      }
                      className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-medium text-[#574E45] mb-1">
                      Full Showroom Address
                    </label>
                    <input
                      type="text"
                      value={settingsForm.fullAddress}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, fullAddress: e.target.value })
                      }
                      className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#574E45] mb-1">
                      Phone Number
                    </label>
                    <input
                      type="text"
                      value={settingsForm.phoneNumber}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, phoneNumber: e.target.value })
                      }
                      className="w-full px-3 py-2 font-mono bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#574E45] mb-1">
                      WhatsApp Number (Country Code + Digits)
                    </label>
                    <input
                      type="text"
                      value={settingsForm.whatsappNumber}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, whatsappNumber: e.target.value })
                      }
                      className="w-full px-3 py-2 font-mono bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#574E45] mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={settingsForm.emailAddress}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, emailAddress: e.target.value })
                      }
                      className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#574E45] mb-1">
                      Business Hours
                    </label>
                    <input
                      type="text"
                      value={settingsForm.businessHours}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, businessHours: e.target.value })
                      }
                      className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#574E45] mb-1">
                      Showroom Latitude
                    </label>
                    <input
                      type="number"
                      step="any"
                      value={settingsForm.mapLat}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, mapLat: Number(e.target.value) })
                      }
                      className="w-full px-3 py-2 font-mono bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#574E45] mb-1">
                      Showroom Longitude
                    </label>
                    <input
                      type="number"
                      step="any"
                      value={settingsForm.mapLng}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, mapLng: Number(e.target.value) })
                      }
                      className="w-full px-3 py-2 font-mono bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#574E45] mb-1">
                      SEO Meta Title
                    </label>
                    <input
                      type="text"
                      value={settingsForm.seoTitle}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, seoTitle: e.target.value })
                      }
                      className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#574E45] mb-1">
                      Google Business Profile URL
                    </label>
                    <input
                      type="url"
                      value={settingsForm.googleBusinessProfileUrl}
                      onChange={(e) =>
                        setSettingsForm({
                          ...settingsForm,
                          googleBusinessProfileUrl: e.target.value,
                        })
                      }
                      placeholder="https://g.page/..."
                      className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-medium text-[#574E45] mb-1">
                      SEO Meta Description
                    </label>
                    <textarea
                      rows={2}
                      value={settingsForm.seoDescription}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, seoDescription: e.target.value })
                      }
                      className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                    />
                  </div>
                </div>
              </form>

              {/* Project Gallery & Genuine Reviews Management */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Projects */}
                <div className="bg-white rounded-lg border border-[#E2D9CC] p-6 space-y-5">
                  <h2 className="font-display text-lg font-semibold text-[#1C1B18]">
                    Manage Project Gallery ({overview.projects.length})
                  </h2>
                  <form onSubmit={handleAddProject} className="space-y-3 text-xs">
                    <input
                      required
                      type="text"
                      placeholder="Project title"
                      value={newProjTitle}
                      onChange={(e) => setNewProjTitle(e.target.value)}
                      className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={newProjCategory}
                        onChange={(e) => setNewProjCategory(e.target.value)}
                        className="px-3 py-2 bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                      >
                        <option>Modern Kitchens</option>
                        <option>Luxury Wardrobes</option>
                        <option>Bedroom Furniture</option>
                        <option>Office Interiors</option>
                        <option>Wooden Doors</option>
                        <option>Commercial Interiors</option>
                        <option>Custom Woodworking</option>
                      </select>
                      <select
                        value={newProjImage}
                        onChange={(e) => setNewProjImage(e.target.value)}
                        className="px-3 py-2 bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                      >
                        {IMAGE_PRESETS.map((img) => (
                          <option key={img.url} value={img.url}>
                            {img.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <input
                      required
                      type="text"
                      placeholder="Materials used (comma-separated)"
                      value={newProjMaterials}
                      onChange={(e) => setNewProjMaterials(e.target.value)}
                      className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                    />
                    <textarea
                      required
                      rows={2}
                      placeholder="Short project description..."
                      value={newProjDesc}
                      onChange={(e) => setNewProjDesc(e.target.value)}
                      className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 bg-[#1F4D36] text-white rounded-md font-medium"
                    >
                      Add Project
                    </button>
                  </form>

                  <div className="divide-y divide-[#EFE9DF] pt-2">
                    {overview.projects.map((proj) => (
                      <div key={proj.id} className="py-2.5 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-[#1C1B18] truncate">
                            {proj.title}
                          </p>
                          <p className="text-xs text-[#7A6A58]">{proj.applicationCategory}</p>
                        </div>
                        <button
                          type="button"
                          onClick={async () => {
                            await authFetch(`/api/admin/projects/${proj.id}`, {
                              method: 'DELETE',
                            });
                            await Promise.all([loadOverview(), onDataMutated()]);
                          }}
                          className="p-1.5 text-red-700 hover:bg-red-50 rounded-md"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Genuine Customer Testimonials */}
                <div className="bg-white rounded-lg border border-[#E2D9CC] p-6 space-y-5">
                  <div>
                    <h2 className="font-display text-lg font-semibold text-[#1C1B18]">
                      Verified Customer Reviews ({overview.testimonials.length})
                    </h2>
                    <p className="text-xs text-[#7A6A58] mt-0.5">
                      Add genuine client reviews received in-store or via project handovers.
                    </p>
                  </div>
                  <form onSubmit={handleAddTestimonial} className="space-y-3 text-xs">
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        required
                        type="text"
                        placeholder="Customer full name"
                        value={revName}
                        onChange={(e) => setRevName(e.target.value)}
                        className="px-3 py-2 bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                      />
                      <input
                        required
                        type="text"
                        placeholder="Role / Firm (e.g. Architect)"
                        value={revRole}
                        onChange={(e) => setRevRole(e.target.value)}
                        className="px-3 py-2 bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={revRating}
                        onChange={(e) => setRevRating(Number(e.target.value))}
                        className="px-3 py-2 bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                      >
                        <option value={5}>5 Stars</option>
                        <option value={4}>4 Stars</option>
                        <option value={3}>3 Stars</option>
                      </select>
                      <input
                        type="text"
                        placeholder="Project context (optional)"
                        value={revContext}
                        onChange={(e) => setRevContext(e.target.value)}
                        className="px-3 py-2 bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                      />
                    </div>
                    <textarea
                      required
                      rows={3}
                      placeholder="Verified client review text..."
                      value={revText}
                      onChange={(e) => setRevText(e.target.value)}
                      className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 bg-[#1F4D36] text-white rounded-md font-medium"
                    >
                      Publish Verified Review
                    </button>
                  </form>

                  <div className="divide-y divide-[#EFE9DF] pt-2">
                    {overview.testimonials.map((rev) => (
                      <div key={rev.id} className="py-2.5 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-[#1C1B18]">
                            {rev.customerName} · {rev.rating}/5
                          </p>
                          <p className="text-xs text-[#7A6A58] truncate">{rev.reviewText}</p>
                        </div>
                        <button
                          type="button"
                          onClick={async () => {
                            await authFetch(`/api/admin/testimonials/${rev.id}`, {
                              method: 'DELETE',
                            });
                            await Promise.all([loadOverview(), onDataMutated()]);
                          }}
                          className="p-1.5 text-red-700 hover:bg-red-50 rounded-md"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: ACCOUNTS & ROLES */}
          {activeTab === 'roles' && (
            <div className="bg-white rounded-lg border border-[#E2D9CC] overflow-hidden">
              <div className="p-6 border-b border-[#EFE9DF]">
                <h2 className="font-display text-lg font-semibold text-[#1C1B18]">
                  Role-Based Access Control
                </h2>
                <p className="text-xs text-[#7A6A58] mt-1">
                  Manage which authenticated Google accounts can administer inventory, inquiries, and website settings.
                </p>
              </div>
              <div className="divide-y divide-[#EFE9DF]">
                {overview.users.map((u) => (
                  <div
                    key={u.id}
                    className="p-4 flex flex-wrap items-center justify-between gap-4"
                  >
                    <div>
                      <p className="text-sm font-medium text-[#1C1B18]">
                        {u.displayName || u.email}
                      </p>
                      <p className="text-xs text-[#7A6A58]">{u.email}</p>
                    </div>
                    <select
                      disabled={dbUser.role !== 'admin' || u.uid === dbUser.uid}
                      value={u.role}
                      onChange={async (e) => {
                        const res = await authFetch(`/api/admin/users/${u.id}/role`, {
                          method: 'PATCH',
                          body: JSON.stringify({ role: e.target.value }),
                        });
                        if (res.ok) {
                          showNotice(`Updated ${u.email} role to ${e.target.value}.`);
                          await loadOverview();
                        }
                      }}
                      className="px-3 py-1.5 text-xs bg-[#FAF8F5] border border-[#E2D9CC] rounded-md disabled:opacity-60"
                    >
                      <option value="admin">Admin</option>
                      <option value="manager">Manager</option>
                      <option value="viewer">Viewer</option>
                    </select>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
