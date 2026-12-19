import { useCallback, useEffect, useState } from 'react';
import { api, getAdminToken, setAdminToken } from './lib/api.ts';
import { DEFAULT_SITE_CONTENT } from './lib/defaultData.ts';
import { Header } from './components/Header.tsx';
import { Footer } from './components/Footer.tsx';
import { CartDrawer } from './components/CartDrawer.tsx';
import { FloatingWhatsApp } from './components/FloatingWhatsApp.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { MenuPage } from './pages/MenuPage.tsx';
import { AboutPage } from './pages/AboutPage.tsx';
import { GalleryPage } from './pages/GalleryPage.tsx';
import { ContactPage } from './pages/ContactPage.tsx';
import { AdminLoginPage } from './pages/admin/AdminLoginPage.tsx';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage.tsx';
import type { CartEntry, MenuItem, SiteContent } from './types.ts';

const CART_STORAGE_KEY = 'rehan-momo-cart-v1';

function loadStoredCart(): CartEntry[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function normalizePath(pathname: string): string {
  if (!pathname || pathname === '/') return '/';
  const cleaned = pathname.replace(/\/+$/, '');
  return cleaned || '/';
}

function setMetaTag(selector: string, content: string, attr: 'name' | 'property' = 'name', key = '') {
  let el = document.querySelector<HTMLMetaElement>(selector);
  if (!el && key) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  if (el) el.content = content;
}

export default function App() {
  const [site, setSite] = useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [loadingSite, setLoadingSite] = useState(true);
  const [currentPath, setCurrentPath] = useState<string>(() =>
    normalizePath(window.location.pathname)
  );
  const [cart, setCart] = useState<CartEntry[]>(loadStoredCart);
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState('');

  // Admin auth lives strictly in JS memory
  const [adminEmail, setAdminEmail] = useState('');
  const [adminEnvManaged, setAdminEnvManaged] = useState(false);
  const [isAdminAuthed, setIsAdminAuthed] = useState(false);

  const navigate = useCallback((path: string) => {
    const target = normalizePath(path);
    if (target !== normalizePath(window.location.pathname)) {
      window.history.pushState({}, '', target);
    }
    setCurrentPath(target);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    const onPop = () => setCurrentPath(normalizePath(window.location.pathname));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Load live CMS content from backend database
  useEffect(() => {
    let active = true;
    api
      .getSite()
      .then((data) => {
        if (!active) return;
        setSite(data);
        // Reconcile stored cart prices with latest live DB menu prices
        setCart((prev) =>
          prev
            .map((entry) => {
              const latest = data.menuItems.find((m) => m.id === entry.item.id);
              if (!latest || !latest.isAvailable) return null;
              return { item: latest, quantity: Math.max(1, entry.quantity) };
            })
            .filter((x): x is CartEntry => Boolean(x))
        );
      })
      .catch(() => {
        // Fallback smoothly to defaults if transient network issue occurs
      })
      .finally(() => {
        if (active) setLoadingSite(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Persist customer cart locally (no tokens stored here)
  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  // Apply dynamic Appearance CSS variables whenever admin saves settings
  useEffect(() => {
    const a = site.appearance;
    const root = document.documentElement;
    root.style.setProperty('--rm-primary', a.primaryColor || '#C8281E');
    root.style.setProperty('--rm-primary-hover', a.primaryHoverColor || '#A61E16');
    root.style.setProperty('--rm-bg', a.bgColor || '#FAF7F2');
    root.style.setProperty('--rm-surface', a.surfaceColor || '#FFFFFF');
    root.style.setProperty('--rm-text', a.textColor || '#1F1B19');
    root.style.setProperty(
      '--rm-font-display',
      `'${a.displayFont || 'Bricolage Grotesque'}', system-ui, sans-serif`
    );
    root.style.setProperty(
      '--rm-font-body',
      `'${a.bodyFont || 'DM Sans'}', system-ui, sans-serif`
    );
  }, [site.appearance]);

  // Sync dynamic SEO tags per route
  useEffect(() => {
    if (currentPath.startsWith('/admin')) {
      document.title = `Admin Portal – ${site.appearance.brandName}`;
      return;
    }
    const override = site.seo.pageOverrides.find((o) => o.path === currentPath);
    const title = override?.title || site.seo.metaTitle || site.appearance.brandName;
    const desc = override?.description || site.seo.metaDescription || site.appearance.tagline;
    document.title = title;
    setMetaTag('meta[name="description"]', desc, 'name', 'description');
    setMetaTag('meta[property="og:title"]', title, 'property', 'og:title');
    setMetaTag('meta[property="og:description"]', desc, 'property', 'og:description');
    setMetaTag('meta[name="twitter:title"]', title, 'name', 'twitter:title');
    setMetaTag('meta[name="twitter:description"]', desc, 'name', 'twitter:description');
    if (site.seo.ogImage) {
      setMetaTag('meta[property="og:image"]', site.seo.ogImage, 'property', 'og:image');
    }
  }, [currentPath, site.seo, site.appearance.brandName, site.appearance.tagline]);

  // Guard /admin/dashboard in case user lands directly without an in-memory session
  useEffect(() => {
    if (currentPath === '/admin/dashboard' && (!isAdminAuthed || !getAdminToken())) {
      navigate('/admin/login');
    }
  }, [currentPath, isAdminAuthed, navigate]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 2200);
  }, []);

  const handleAddToCart = useCallback(
    (item: MenuItem) => {
      if (!item.isAvailable) return;
      setCart((prev) => {
        const idx = prev.findIndex((c) => c.item.id === item.id);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = { ...next[idx], item, quantity: next[idx].quantity + 1 };
          return next;
        }
        return [...prev, { item, quantity: 1 }];
      });
      showToast(`Added ${item.name}`);
    },
    [showToast]
  );

  const handleUpdateQty = useCallback((productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) =>
          c.item.id === productId ? { ...c, quantity: c.quantity + delta } : c
        )
        .filter((c) => c.quantity > 0)
    );
  }, []);

  const handleRemoveItem = useCallback((productId: string) => {
    setCart((prev) => prev.filter((c) => c.item.id !== productId));
  }, []);

  const handleClearCart = useCallback(() => {
    setCart([]);
  }, []);

  const totalCartCount = cart.reduce((sum, entry) => sum + entry.quantity, 0);

  // Admin Routes
  if (
    currentPath === '/admin/login' ||
    currentPath === '/admin' ||
    currentPath === '/admin-login' ||
    currentPath === '/admin-panel' ||
    currentPath === '/login'
  ) {
    return (
      <AdminLoginPage
        site={site}
        onAuthenticated={(email, envManaged) => {
          setAdminEmail(email);
          setAdminEnvManaged(envManaged);
          setIsAdminAuthed(true);
          navigate('/admin/dashboard');
        }}
        onNavigate={navigate}
      />
    );
  }

  if (currentPath === '/admin/dashboard' && isAdminAuthed) {
    return (
      <AdminDashboardPage
        site={site}
        adminEmail={adminEmail}
        envManaged={adminEnvManaged}
        onSiteChange={setSite}
        onLogout={() => {
          setAdminToken('');
          setIsAdminAuthed(false);
          setAdminEmail('');
          navigate('/admin/login');
        }}
        onNavigate={navigate}
      />
    );
  }

  // Public Storefront Layout
  let pageContent;
  switch (currentPath) {
    case '/menu':
      pageContent = (
        <MenuPage
          site={site}
          cart={cart}
          onAddToCart={handleAddToCart}
          onUpdateQty={handleUpdateQty}
        />
      );
      break;
    case '/about':
      pageContent = <AboutPage site={site} onNavigate={navigate} />;
      break;
    case '/gallery':
      pageContent = <GalleryPage site={site} />;
      break;
    case '/contact':
      pageContent = <ContactPage site={site} />;
      break;
    default:
      pageContent = (
        <HomePage
          site={site}
          cart={cart}
          onNavigate={navigate}
          onAddToCart={handleAddToCart}
          onUpdateQty={handleUpdateQty}
        />
      );
  }

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: 'var(--rm-bg)', color: 'var(--rm-text)' }}
    >
      <Header
        site={site}
        currentPath={currentPath}
        cartCount={totalCartCount}
        onNavigate={navigate}
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="flex-1">
        {loadingSite ? (
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-24 text-center text-sm text-[var(--rm-muted)]">
            Loading {site.appearance.brandName}...
          </div>
        ) : (
          pageContent
        )}
      </main>

      <Footer site={site} onNavigate={navigate} />

      <CartDrawer
        open={cartOpen}
        site={site}
        cart={cart}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        onNavigateMenu={() => navigate('/menu')}
      />

      <FloatingWhatsApp
        visible={site.appearance.floatingWhatsappVisible && !cartOpen}
        brandName={site.appearance.brandName}
        whatsappNumber={site.contact.whatsappNumber}
      />

      {toast && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full bg-[#191615] px-5 py-2.5 text-xs font-semibold text-white shadow-xl animate-rm-up whitespace-nowrap"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
