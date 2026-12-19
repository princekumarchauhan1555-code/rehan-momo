import { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo.tsx';
import type { SiteContent } from '../types.ts';

interface HeaderProps {
  site: SiteContent;
  currentPath: string;
  cartCount: number;
  onNavigate: (path: string) => void;
  onOpenCart: () => void;
}

export function Header({ site, currentPath, cartCount, onNavigate, onOpenCart }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(false);

  const visibleLinks = site.navigation.filter((l) => l.visible);
  const showAnnouncement =
    site.appearance.announcementVisible &&
    Boolean(site.appearance.announcementText.trim()) &&
    !bannerDismissed;

  const handleLink = (path: string) => {
    setMobileOpen(false);
    onNavigate(path);
  };

  return (
    <div className="sticky top-0 z-40">
      {showAnnouncement && (
        <div
          className="flex h-8 items-center justify-center px-8 text-[12px] font-medium text-white relative"
          style={{ backgroundColor: 'var(--rm-charcoal)' }}
        >
          <button
            type="button"
            onClick={() => handleLink(site.appearance.announcementLink || '/menu')}
            className="truncate hover:underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/60"
          >
            {site.appearance.announcementText}
          </button>
          <button
            type="button"
            onClick={() => setBannerDismissed(true)}
            aria-label="Dismiss announcement"
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-white/70 hover:text-white transition-colors"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <header
        className="border-b backdrop-blur-md transition-colors"
        style={{
          backgroundColor: 'rgba(250, 247, 242, 0.94)',
          borderColor: 'var(--rm-border)',
        }}
      >
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Brand mark */}
          <button
            type="button"
            onClick={() => handleLink('/')}
            className="whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rm-primary)] rounded-lg"
          >
            <BrandLogo
              brandName={site.appearance.brandName}
              logoUrl={site.appearance.logoUrl}
            />
          </button>

          {/* Zone 2: Clean single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-[14px] font-medium"
          >
            {visibleLinks.map((link) => {
              const active =
                link.path === '/'
                  ? currentPath === '/'
                  : currentPath.startsWith(link.path);
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => handleLink(link.path)}
                  className={`relative py-1 whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'text-[var(--rm-primary)] font-semibold'
                      : 'text-[var(--rm-muted)] hover:text-[var(--rm-text)]'
                  }`}
                >
                  {link.label}
                  {active && (
                    <span
                      className="absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full"
                      style={{ backgroundColor: 'var(--rm-primary)' }}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Primary Order Now action */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenCart}
              className="inline-flex h-10 items-center gap-2 rounded-full px-4 sm:px-5 text-[13px] font-semibold text-white whitespace-nowrap shrink-0 transition-all hover:opacity-95 active:scale-[0.98]"
              style={{ backgroundColor: 'var(--rm-primary)' }}
            >
              <ShoppingBag className="h-4 w-4 shrink-0" />
              <span>Order Now</span>
              {cartCount > 0 && (
                <span className="ml-0.5 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-white px-1.5 text-[11px] font-bold tabular-nums text-[var(--rm-primary)]">
                  {cartCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex md:hidden h-10 w-10 items-center justify-center rounded-full border border-[var(--rm-border)] text-[var(--rm-text)] bg-white"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile navigation drawer */}
        {mobileOpen && (
          <div
            className="md:hidden border-t animate-rm-fade px-4 py-4 space-y-1"
            style={{
              backgroundColor: 'var(--rm-surface)',
              borderColor: 'var(--rm-border)',
            }}
          >
            {visibleLinks.map((link) => {
              const active =
                link.path === '/'
                  ? currentPath === '/'
                  : currentPath.startsWith(link.path);
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => handleLink(link.path)}
                  className={`flex w-full items-center justify-between rounded-xl px-4 py-3 text-left text-[15px] font-medium transition-colors ${
                    active
                      ? 'bg-[#FAF2F1] text-[var(--rm-primary)] font-semibold'
                      : 'text-[var(--rm-text)] hover:bg-[var(--rm-surface-soft)]'
                  }`}
                >
                  <span>{link.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </header>
    </div>
  );
}
