import React, { useState } from 'react';
import {
  ArrowRight,
  GitCompareArrows,
  Menu,
  MessageCircle,
  Phone,
  X,
} from 'lucide-react';
import type { ProductItem, SiteSettings } from '../types/store.ts';
import { buildWhatsAppUrl, trackMarketingEvent } from '../lib/analytics.ts';

interface LayoutProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  settings: SiteSettings;
  compareItems: ProductItem[];
  onRemoveCompare: (id: number) => void;
  onClearCompare: () => void;
  children: React.ReactNode;
}

const NAV_LINKS = [
  { label: 'Catalog', path: '/catalog' },
  { label: 'Colours', path: '/colors' },
  { label: 'Calculator', path: '/calculator' },
  { label: 'Showroom', path: '/contact' },
  { label: 'Admin', path: '/admin' },
];

export function Layout({
  currentPath,
  onNavigate,
  settings,
  compareItems,
  onRemoveCompare,
  onClearCompare,
  children,
}: LayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    onNavigate(path);
  };

  const brandShort = settings.businessName.split(' ')[0] || 'VanaTimber';

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#1C1B18]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-[#FAF8F5]/95 backdrop-blur-sm border-b border-[#E2D9CC]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element Brand Wordmark */}
          <a
            href="/"
            onClick={(e) => handleLinkClick(e, '/')}
            className="font-display text-xl font-semibold tracking-tight text-[#3B2618] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1F4D36]"
          >
            {brandShort}
          </a>

          {/* Zone 2: 5 concise single-line text nav links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4D443C]"
          >
            {NAV_LINKS.map((item) => {
              const active =
                currentPath === item.path ||
                (item.path === '/catalog' && currentPath.startsWith('/product/'));
              return (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={(e) => handleLinkClick(e, item.path)}
                  className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1F4D36] ${
                    active
                      ? 'text-[#1C1B18] border-[#1F4D36]'
                      : 'border-transparent hover:text-[#1C1B18] hover:border-[#B58B5B]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action + mobile menu button */}
          <div className="flex items-center gap-3 shrink-0">
            <a
              href="/quote"
              onClick={(e) => handleLinkClick(e, '/quote')}
              className="inline-flex items-center justify-center px-5 py-2.5 text-sm font-medium text-white bg-[#1F4D36] hover:bg-[#163A28] rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F4D36]"
            >
              Get Quote
            </a>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-md border border-[#E2D9CC] text-[#3B2618] hover:bg-[#EFE9DF] transition-colors"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#E2D9CC] bg-[#FAF8F5] px-5 py-4 space-y-1">
            {[
              ...NAV_LINKS,
              { label: 'Projects', path: '/projects' },
              { label: 'Compare Materials', path: '/compare' },
              { label: 'Material Guides', path: '/guides' },
            ].map((item) => (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => handleLinkClick(e, item.path)}
                className={`block py-2.5 px-3 rounded-md text-sm font-medium transition-colors ${
                  currentPath === item.path
                    ? 'bg-[#EFE9DF] text-[#1C1B18]'
                    : 'text-[#4D443C] hover:bg-[#EFE9DF]/60'
                }`}
              >
                {item.label}
              </a>
            ))}
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Active Product Comparison Dock (only visible when user selects products to compare) */}
      {compareItems.length > 0 && currentPath !== '/compare' && (
        <div className="fixed bottom-4 inset-x-4 sm:inset-x-auto sm:right-6 z-40 max-w-xl bg-[#26180F] text-[#FAF8F5] rounded-lg shadow-xl border border-[#4D3728] p-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <GitCompareArrows className="w-5 h-5 text-[#D9C8B2] shrink-0" />
              <div className="min-w-0">
                <p className="text-sm font-medium">
                  Comparing {compareItems.length} of 3 materials
                </p>
                <p className="text-xs text-[#D9C8B2] truncate">
                  {compareItems.map((i) => i.name).join(' · ')}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onClearCompare}
                className="px-3 py-2 text-xs text-[#D9C8B2] hover:text-white transition-colors whitespace-nowrap"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/compare')}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#1F4D36] hover:bg-[#276144] text-white rounded-md transition-colors whitespace-nowrap"
              >
                Compare Now
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
          <div className="mt-2.5 pt-2.5 border-t border-white/10 flex flex-wrap gap-3 text-xs text-[#D9C8B2]">
            {compareItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onRemoveCompare(item.id)}
                className="inline-flex items-center gap-1 hover:text-white transition-colors"
              >
                <span>{item.name}</span>
                <X className="w-3 h-3" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Clean Architectural Footer */}
      <footer className="bg-[#26180F] text-[#EFE9DF] border-t border-[#3B2618]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
            <div>
              <p className="font-display text-lg font-semibold text-white">
                {settings.businessName}
              </p>
              <p className="mt-3 text-sm text-[#D9C8B2] leading-relaxed">
                {settings.tagline}
              </p>
              <p className="mt-4 text-xs text-[#B5A595] leading-relaxed">
                {settings.fullAddress}
              </p>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-white mb-4">Products</h3>
              <ul className="space-y-2.5 text-sm text-[#D9C8B2]">
                {[
                  { label: 'Marine & BWP Plywood', path: '/catalog?category=marine-plywood' },
                  { label: 'BWR & Commercial Ply', path: '/catalog?category=bwr-plywood' },
                  { label: 'MDF, HDHMR & Block Boards', path: '/catalog?category=mdf-boards' },
                  { label: 'Natural Kiln-Dried Timber', path: '/catalog?category=natural-timber' },
                  { label: 'Flush Doors & Frames', path: '/catalog?category=flush-doors' },
                  { label: 'Laminates & Natural Veneers', path: '/catalog?category=decorative-laminates' },
                ].map((link) => (
                  <li key={link.path}>
                    <a
                      href={link.path}
                      onClick={(e) => handleLinkClick(e, link.path)}
                      className="hover:text-white transition-colors"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-white mb-4">Tools & Resources</h3>
              <ul className="space-y-2.5 text-sm text-[#D9C8B2]">
                {[
                  { label: 'Colour & Surface Catalog', path: '/colors' },
                  { label: 'Smart Material Calculator', path: '/calculator' },
                  { label: 'Compare Products (Up to 3)', path: '/compare' },
                  { label: 'Downloadable Material Guides', path: '/guides' },
                  { label: 'Project Inspiration Gallery', path: '/projects' },
                  { label: 'Request a Project Quote', path: '/quote' },
                  { label: 'Store Visit & Showroom Map', path: '/contact' },
                ].map((link) => (
                  <li key={link.path}>
                    <a
                      href={link.path}
                      onClick={(e) => handleLinkClick(e, link.path)}
                      className="hover:text-white transition-colors"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-white mb-4">Direct Trade Desk</h3>
              <p className="text-sm text-[#D9C8B2] leading-relaxed">
                {settings.businessHours}
              </p>
              <div className="mt-4 space-y-2.5">
                <a
                  href={`tel:${settings.phoneNumber.replace(/\s+/g, '')}`}
                  onClick={() => trackMarketingEvent('phone_click', { location: 'footer' })}
                  className="flex items-center gap-2 text-sm text-white hover:text-[#D9C8B2] transition-colors tabular-nums"
                >
                  <Phone className="w-4 h-4 text-[#B58B5B]" />
                  <span>{settings.phoneNumber}</span>
                </a>
                <a
                  href={buildWhatsAppUrl(
                    settings,
                    `Hello ${settings.businessName}, I would like assistance selecting plywood/timber for my project.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackMarketingEvent('whatsapp_click', { location: 'footer' })}
                  className="inline-flex items-center gap-2 mt-2 px-4 py-2.5 text-sm font-medium bg-[#1F4D36] hover:bg-[#286346] text-white rounded-md transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>WhatsApp Inquiry</span>
                </a>
              </div>
            </div>
          </div>

          <div className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#B5A595]">
            <p>
              © {new Date().getFullYear()} {settings.businessName}. All rights reserved.
            </p>
            <div className="flex flex-wrap items-center gap-5">
              <a
                href="/sitemap.xml"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors"
              >
                XML Sitemap
              </a>
              <a
                href="/admin"
                onClick={(e) => handleLinkClick(e, '/admin')}
                className="hover:text-white transition-colors"
              >
                Store Owner Admin
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
