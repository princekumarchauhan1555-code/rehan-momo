import { useCallback, useEffect, useState } from 'react';
import {
  ExternalLink,
  FileEdit,
  Globe,
  Image as ImageIcon,
  Images,
  LayoutDashboard,
  LogOut,
  Menu,
  Palette,
  ShoppingBag,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { api, setAdminToken } from '../../lib/api.ts';
import { formatINR } from '../../lib/validation.ts';
import { BrandLogo } from '../../components/BrandLogo.tsx';
import { MenuManager } from '../../components/admin/MenuManager.tsx';
import { OrdersManager } from '../../components/admin/OrdersManager.tsx';
import { PagesEditor } from '../../components/admin/PagesEditor.tsx';
import {
  AppearanceFooterEditor,
  GalleryManager,
  MediaLibraryManager,
  SeoAndMessagesManager,
} from '../../components/admin/GalleryAppearanceSeo.tsx';
import type { AdminOverview, ContactMessage, Order, SiteContent } from '../../types.ts';

interface AdminDashboardPageProps {
  site: SiteContent;
  adminEmail: string;
  envManaged: boolean;
  onSiteChange: (next: SiteContent) => void;
  onLogout: () => void;
  onNavigate: (path: string) => void;
}

type AdminTab =
  | 'overview'
  | 'orders'
  | 'menu'
  | 'pages'
  | 'gallery'
  | 'appearance'
  | 'media'
  | 'seo';

export function AdminDashboardPage({
  site,
  adminEmail,
  envManaged,
  onSiteChange,
  onLogout,
  onNavigate,
}: AdminDashboardPageProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');

  const notify = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 3200);
  }, []);

  const loadDashboardData = useCallback(async () => {
    setLoading(true);
    try {
      const [ov, ordRes, msgRes] = await Promise.all([
        api.getOverview(),
        api.getOrders(),
        api.getMessages(),
      ]);
      setOverview(ov);
      setOrders(ordRes.orders);
      setMessages(msgRes.messages);
    } catch (err) {
      const status = (err as { status?: number }).status;
      if (status === 401) {
        setAdminToken('');
        onLogout();
        return;
      }
      notify(err instanceof Error ? err.message : 'Unable to load dashboard data.');
    } finally {
      setLoading(false);
    }
  }, [notify, onLogout]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const handleLogout = async () => {
    try {
      await api.logoutAdmin();
    } catch {
      // ignore network error on logout
    }
    setAdminToken('');
    onLogout();
  };

  const navItems: Array<{ id: AdminTab; label: string; icon: typeof LayoutDashboard; count?: number }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'orders', label: 'Orders', icon: ShoppingBag, count: overview?.pendingOrders || 0 },
    { id: 'menu', label: 'Menu & Prices', icon: UtensilsCrossed },
    { id: 'pages', label: 'Page Editor', icon: FileEdit },
    { id: 'gallery', label: 'Gallery', icon: Images },
    { id: 'appearance', label: 'Appearance & Footer', icon: Palette },
    { id: 'media', label: 'Media Library', icon: ImageIcon },
    { id: 'seo', label: 'SEO & Inquiries', icon: Globe, count: overview?.unreadMessages || 0 },
  ];

  const selectTab = (tab: AdminTab) => {
    setActiveTab(tab);
    setMobileNavOpen(false);
  };

  return (
    <div className="min-h-screen flex bg-[#F5F1EB]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col bg-[#191615] text-white">
        <div className="px-5 py-5 border-b border-white/10">
          <BrandLogo
            brandName={site.appearance.brandName}
            logoUrl={site.appearance.logoUrl}
            inverted
            compact
          />
          <p className="mt-2 text-[11px] text-[#9E9389] truncate">{adminEmail}</p>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectTab(item.id)}
                className={`flex w-full items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#C8281E] text-white font-semibold'
                    : 'text-[#CFC4BA] hover:bg-white/5 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {typeof item.count === 'number' && item.count > 0 && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                      active ? 'bg-white text-[#C8281E]' : 'bg-white/15 text-white'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/10 space-y-1">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm text-[#CFC4BA] hover:bg-white/5 hover:text-white transition-colors"
          >
            <ExternalLink className="h-4 w-4" />
            <span>View Live Site</span>
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm text-[#F28B82] hover:bg-white/5 transition-colors"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileNavOpen(false)} />
          <aside className="relative z-10 flex w-64 flex-col bg-[#191615] text-white h-full">
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
              <BrandLogo brandName={site.appearance.brandName} inverted compact />
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label="Close sidebar"
                className="p-1 text-[#CFC4BA]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectTab(item.id)}
                    className={`flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                      active ? 'bg-[#C8281E] text-white' : 'text-[#CFC4BA] hover:bg-white/5'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-3 border-t border-white/10 space-y-1">
              <button
                type="button"
                onClick={() => onNavigate('/')}
                className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm text-[#CFC4BA]"
              >
                <ExternalLink className="h-4 w-4" />
                <span>View Live Site</span>
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm text-[#F28B82]"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-[var(--rm-border)] bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--rm-border)]"
            >
              <Menu className="h-4 w-4" />
            </button>
            <span className="font-display text-sm sm:text-base font-bold text-[var(--rm-text)] truncate">
              {navItems.find((n) => n.id === activeTab)?.label}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--rm-border)] bg-[#FAF7F2] px-3 text-xs font-semibold text-[var(--rm-text)] hover:bg-[var(--rm-surface-soft)] whitespace-nowrap"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Open Website</span>
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1160px] w-full mx-auto">
          {activeTab === 'overview' && (
            <div className="space-y-8">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--rm-text)]">
                  Dashboard Overview
                </h1>
                <p className="text-sm text-[var(--rm-muted)]">
                  Live totals calculated directly from your persisted database records.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {[
                  { label: 'Total Orders', value: String(overview?.totalOrders ?? 0) },
                  { label: "Today's Orders", value: String(overview?.todayOrders ?? 0) },
                  { label: 'Total Revenue', value: formatINR(overview?.totalRevenue ?? 0) },
                  { label: 'Menu Products', value: String(site.menuItems.length) },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-[var(--rm-border)] bg-white p-5 space-y-1.5"
                  >
                    <p className="text-xs font-medium text-[var(--rm-muted)]">{stat.label}</p>
                    <p className="font-mono-num text-2xl sm:text-3xl font-bold text-[var(--rm-text)]">
                      {loading ? '—' : stat.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="lg:col-span-7 rounded-2xl border border-[var(--rm-border)] bg-white p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-base font-bold text-[var(--rm-text)]">
                      Recent Orders
                    </h2>
                    <button
                      type="button"
                      onClick={() => selectTab('orders')}
                      className="text-xs font-semibold text-[var(--rm-primary)] hover:underline"
                    >
                      Manage all
                    </button>
                  </div>
                  {!overview || overview.recentOrders.length === 0 ? (
                    <p className="py-8 text-center text-sm text-[var(--rm-muted)]">
                      No orders placed yet. New customer orders will appear here automatically.
                    </p>
                  ) : (
                    <div className="divide-y divide-[var(--rm-border)]">
                      {overview.recentOrders.map((ord) => (
                        <div
                          key={ord.id}
                          className="flex items-center justify-between gap-3 py-3 text-sm"
                        >
                          <div className="min-w-0">
                            <div className="font-semibold text-[var(--rm-text)] truncate">
                              {ord.orderNumber} · {ord.customerName}
                            </div>
                            <div className="text-xs text-[var(--rm-muted)]">
                              {ord.status} · {ord.fulfillmentType}
                            </div>
                          </div>
                          <span className="font-mono-num font-semibold text-[var(--rm-text)]">
                            {formatINR(ord.total)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="lg:col-span-5 rounded-2xl border border-[var(--rm-border)] bg-white p-5 space-y-4">
                  <h2 className="font-display text-base font-bold text-[var(--rm-text)]">
                    Popular Products
                  </h2>
                  {!overview || overview.popularProducts.length === 0 ? (
                    <p className="py-8 text-center text-sm text-[var(--rm-muted)]">
                      Popular dishes rank automatically once orders come in.
                    </p>
                  ) : (
                    <ul className="divide-y divide-[var(--rm-border)] text-sm">
                      {overview.popularProducts.map((p) => (
                        <li key={p.productId} className="flex items-center justify-between py-3 gap-2">
                          <span className="truncate font-medium text-[var(--rm-text)]">
                            {p.name}
                          </span>
                          <span className="shrink-0 font-mono-num text-xs text-[var(--rm-muted)]">
                            {p.quantitySold} sold
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'orders' && (
            <OrdersManager
              orders={orders}
              onRefresh={loadDashboardData}
              onOrderUpdated={(updated) => {
                setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
                loadDashboardData();
              }}
              onOrderDeleted={(next) => {
                setOrders(next);
                loadDashboardData();
              }}
              onNotify={notify}
            />
          )}

          {activeTab === 'menu' && (
            <MenuManager site={site} onSiteChange={onSiteChange} onNotify={notify} />
          )}

          {activeTab === 'pages' && (
            <PagesEditor site={site} onSiteChange={onSiteChange} onNotify={notify} />
          )}

          {activeTab === 'gallery' && (
            <GalleryManager site={site} onSiteChange={onSiteChange} onNotify={notify} />
          )}

          {activeTab === 'appearance' && (
            <AppearanceFooterEditor site={site} onSiteChange={onSiteChange} onNotify={notify} />
          )}

          {activeTab === 'media' && (
            <MediaLibraryManager site={site} onSiteChange={onSiteChange} onNotify={notify} />
          )}

          {activeTab === 'seo' && (
            <SeoAndMessagesManager
              site={site}
              messages={messages}
              envManaged={envManaged}
              onSiteChange={onSiteChange}
              onMessagesChange={(next) => {
                setMessages(next);
                loadDashboardData();
              }}
              onNotify={notify}
            />
          )}
        </main>
      </div>

      {/* Save toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-[80] rounded-xl bg-[#191615] px-4 py-3 text-xs font-medium text-white shadow-xl animate-rm-up"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
