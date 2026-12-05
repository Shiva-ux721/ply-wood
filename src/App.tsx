import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AuthProvider } from './context/AuthContext.tsx';
import { Layout } from './components/Layout.tsx';
import { HomePage } from './components/HomePage.tsx';
import { CatalogPage } from './components/CatalogPage.tsx';
import { ColorCatalogPage } from './components/ColorCatalogPage.tsx';
import { ProductDetailPage } from './components/ProductDetailPage.tsx';
import { ComparePage } from './components/ComparePage.tsx';
import { CalculatorPage } from './components/CalculatorPage.tsx';
import { ProjectsPage } from './components/ProjectsPage.tsx';
import { GuidesPage } from './components/GuidesPage.tsx';
import { QuotePage } from './components/QuotePage.tsx';
import { ContactPage } from './components/ContactPage.tsx';
import { AdminDashboard } from './components/AdminDashboard.tsx';
import type {
  ProductItem,
  QuotePrefill,
  StoreBootstrap,
} from './types/store.ts';
import { buildFallbackBootstrap } from './lib/staticStorefront.ts';

function AppShell() {
  const [route, setRoute] = useState(
    () => window.location.pathname + window.location.search
  );
  const [store, setStore] = useState<StoreBootstrap | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [compareIds, setCompareIds] = useState<number[]>([]);
  const [quotePrefill, setQuotePrefill] = useState<QuotePrefill | null>(null);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  useEffect(() => {
    const onQuota = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuota);
  }, []);

  const fetchStorefront = useCallback(async () => {
    try {
      setLoadError(null);
      const res = await fetch('/api/bootstrap');
      const contentType = res.headers.get('content-type') || '';
      if (res.ok && contentType.includes('application/json')) {
        const data: StoreBootstrap = await res.json();
        setStore(data);
        return;
      }
      // Static deployments (e.g. Vercel without Express backend) do not serve /api/bootstrap
      setStore(buildFallbackBootstrap());
    } catch {
      setStore(buildFallbackBootstrap());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStorefront();
  }, [fetchStorefront]);

  useEffect(() => {
    const onPopState = () => {
      setRoute(window.location.pathname + window.location.search);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((path: string) => {
    window.history.pushState({}, '', path);
    setRoute(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleRequestQuote = useCallback(
    (prefill: QuotePrefill) => {
      setQuotePrefill(prefill);
      navigate('/quote');
    },
    [navigate]
  );

  const handleToggleCompare = useCallback((product: ProductItem) => {
    setCompareIds((prev) => {
      if (prev.includes(product.id)) {
        return prev.filter((id) => id !== product.id);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), product.id];
      }
      return [...prev, product.id];
    });
  }, []);

  const { pathname, searchParams } = useMemo(() => {
    const url = new URL(route, window.location.origin);
    return { pathname: url.pathname, searchParams: url.searchParams };
  }, [route]);

  // Dynamic On-Page SEO Title, Meta Description & LocalBusiness/Organization JSON-LD
  useEffect(() => {
    if (!store?.settings) return;
    const s = store.settings;
    const baseTitle = s.seoTitle || `${s.businessName} — Plywood & Timber Store`;
    let pageTitle = baseTitle;
    if (pathname.startsWith('/catalog')) {
      pageTitle = `Plywood & Timber Catalog | ${s.businessName}`;
    } else if (pathname.startsWith('/colors')) {
      pageTitle = `Colour & Surface Catalog | ${s.businessName}`;
    } else if (pathname.startsWith('/calculator')) {
      pageTitle = `Smart Plywood Material Calculator | ${s.businessName}`;
    } else if (pathname.startsWith('/projects')) {
      pageTitle = `Project Gallery | ${s.businessName}`;
    } else if (pathname.startsWith('/guides')) {
      pageTitle = `Downloadable Material Guides | ${s.businessName}`;
    } else if (pathname.startsWith('/quote')) {
      pageTitle = `Request a Free Quote | ${s.businessName}`;
    } else if (pathname.startsWith('/contact')) {
      pageTitle = `Visit Our Showroom in ${s.city} | ${s.businessName}`;
    } else if (pathname.startsWith('/compare')) {
      pageTitle = `Compare Plywood Grades | ${s.businessName}`;
    } else if (pathname.startsWith('/product/')) {
      const slug = decodeURIComponent(pathname.replace('/product/', ''));
      const prod = store.products.find((p) => p.slug === slug);
      if (prod) pageTitle = `${prod.name} — ${prod.brandName} | ${s.businessName}`;
    }

    document.title = pageTitle;

    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && s.seoDescription) {
      metaDesc.setAttribute('content', s.seoDescription);
    }

    // Inject LocalBusiness + Organization JSON-LD
    const ldId = 'local-business-jsonld';
    document.getElementById(ldId)?.remove();
    const ldScript = document.createElement('script');
    ldScript.id = ldId;
    ldScript.type = 'application/ld+json';
    ldScript.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'HomeGoodsStore',
      name: s.businessName,
      description: s.seoDescription,
      telephone: s.phoneNumber,
      email: s.emailAddress,
      address: {
        '@type': 'PostalAddress',
        streetAddress: s.fullAddress,
        addressLocality: s.city,
      },
      geo: {
        '@type': 'GeoCoordinates',
        latitude: s.mapLat,
        longitude: s.mapLng,
      },
      openingHours: s.businessHours,
      url: window.location.origin,
    });
    document.head.appendChild(ldScript);
  }, [pathname, store]);

  const compareItems = useMemo(() => {
    if (!store) return [];
    return compareIds
      .map((id) => store.products.find((p) => p.id === id))
      .filter((p): p is ProductItem => Boolean(p));
  }, [compareIds, store]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF8F5] text-[#3B2618]">
        <div className="text-center space-y-3">
          <div className="w-8 h-8 border-2 border-[#3B2618]/20 border-t-[#1F4D36] rounded-full animate-spin mx-auto" />
          <p className="text-sm font-medium">Loading showroom catalog...</p>
        </div>
      </div>
    );
  }

  if (loadError || !store) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF8F5] p-6">
        <div className="bg-white border border-[#E2D9CC] rounded-lg p-8 max-w-md text-center">
          <h1 className="font-display text-xl font-semibold text-[#1C1B18]">
            Storefront Temporarily Unavailable
          </h1>
          <p className="mt-2 text-sm text-[#574E45]">
            {loadError || 'Unable to load catalog data.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              fetchStorefront();
            }}
            className="mt-5 px-5 py-2.5 text-sm font-medium bg-[#1F4D36] text-white rounded-md hover:bg-[#163A28]"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  const renderPage = () => {
    if (pathname === '/' || pathname === '') {
      return (
        <HomePage
          settings={store.settings}
          categories={store.categories}
          products={store.products}
          colors={store.colors || []}
          projects={store.projects}
          testimonials={store.testimonials}
          compareIds={compareIds}
          onToggleCompare={handleToggleCompare}
          onNavigate={navigate}
          onRequestQuote={handleRequestQuote}
        />
      );
    }

    if (pathname === '/colors') {
      return (
        <ColorCatalogPage
          colors={store.colors || []}
          settings={store.settings}
          onNavigate={navigate}
          onRequestQuote={handleRequestQuote}
        />
      );
    }

    if (pathname === '/catalog') {
      return (
        <CatalogPage
          key={route}
          settings={store.settings}
          categories={store.categories}
          brands={store.brands}
          products={store.products}
          initialCategorySlug={searchParams.get('category') || ''}
          initialApplication={searchParams.get('application') || ''}
          compareIds={compareIds}
          onToggleCompare={handleToggleCompare}
          onNavigate={navigate}
          onRequestQuote={handleRequestQuote}
        />
      );
    }

    if (pathname.startsWith('/product/')) {
      const slug = decodeURIComponent(pathname.replace('/product/', ''));
      const product = store.products.find((p) => p.slug === slug);
      if (product) {
        return (
          <ProductDetailPage
            product={product}
            allProducts={store.products}
            settings={store.settings}
            compareIds={compareIds}
            onToggleCompare={handleToggleCompare}
            onNavigate={navigate}
            onRequestQuote={handleRequestQuote}
          />
        );
      }
      return (
        <div className="max-w-xl mx-auto px-5 py-24 text-center">
          <h1 className="font-display text-2xl font-semibold text-[#1C1B18]">
            Material Not Found
          </h1>
          <p className="mt-2 text-sm text-[#574E45]">
            This product may have been archived or renamed by the store owner.
          </p>
          <button
            type="button"
            onClick={() => navigate('/catalog')}
            className="mt-5 px-5 py-2.5 text-sm font-medium bg-[#1F4D36] text-white rounded-md"
          >
            Browse Full Catalog
          </button>
        </div>
      );
    }

    if (pathname === '/compare') {
      return (
        <ComparePage
          allProducts={store.products}
          compareItems={compareItems}
          settings={store.settings}
          onToggleCompare={handleToggleCompare}
          onNavigate={navigate}
          onRequestQuote={handleRequestQuote}
        />
      );
    }

    if (pathname === '/calculator') {
      return (
        <CalculatorPage
          settings={store.settings}
          onNavigate={navigate}
          onRequestQuote={handleRequestQuote}
        />
      );
    }

    if (pathname === '/projects') {
      return (
        <ProjectsPage
          projects={store.projects}
          onNavigate={navigate}
          onRequestQuote={handleRequestQuote}
        />
      );
    }

    if (pathname === '/guides') {
      return (
        <GuidesPage
          guides={store.guides}
          settings={store.settings}
          onNavigate={navigate}
          onRequestQuote={handleRequestQuote}
        />
      );
    }

    if (pathname === '/quote') {
      return (
        <QuotePage
          settings={store.settings}
          categories={store.categories}
          brands={store.brands}
          prefill={quotePrefill}
          onNavigate={navigate}
        />
      );
    }

    if (pathname === '/contact') {
      return <ContactPage settings={store.settings} onNavigate={navigate} />;
    }

    if (pathname === '/admin') {
      return <AdminDashboard onDataMutated={fetchStorefront} />;
    }

    return (
      <HomePage
        settings={store.settings}
        categories={store.categories}
        products={store.products}
        colors={store.colors || []}
        projects={store.projects}
        testimonials={store.testimonials}
        compareIds={compareIds}
        onToggleCompare={handleToggleCompare}
        onNavigate={navigate}
        onRequestQuote={handleRequestQuote}
      />
    );
  };

  return (
    <>
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}
      <Layout
        currentPath={pathname}
        onNavigate={navigate}
        settings={store.settings}
        compareItems={compareItems}
        onRemoveCompare={(id) =>
          setCompareIds((prev) => prev.filter((item) => item !== id))
        }
        onClearCompare={() => setCompareIds([])}
      >
        {renderPage()}
      </Layout>
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}
