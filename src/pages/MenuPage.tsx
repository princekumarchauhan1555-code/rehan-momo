import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { MenuCard } from '../components/MenuCard.tsx';
import type { CartEntry, MenuItem, SiteContent } from '../types.ts';

interface MenuPageProps {
  site: SiteContent;
  cart: CartEntry[];
  onAddToCart: (item: MenuItem) => void;
  onUpdateQty: (productId: string, delta: number) => void;
}

type DietFilter = 'all' | 'veg' | 'nonveg';

export function MenuPage({ site, cart, onAddToCart, onUpdateQty }: MenuPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [dietFilter, setDietFilter] = useState<DietFilter>('all');
  const [query, setQuery] = useState('');

  const categories = useMemo(
    () => ['All', ...site.menuPage.categories],
    [site.menuPage.categories]
  );

  const qtyMap = useMemo(
    () => new Map(cart.map((c) => [c.item.id, c.quantity])),
    [cart]
  );

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return site.menuItems.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
      if (dietFilter === 'veg' && !item.isVeg) return false;
      if (dietFilter === 'nonveg' && item.isVeg) return false;
      if (
        q &&
        !item.name.toLowerCase().includes(q) &&
        !item.description.toLowerCase().includes(q) &&
        !item.category.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [site.menuItems, selectedCategory, dietFilter, query]);

  return (
    <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      {/* Header */}
      <div className="max-w-2xl space-y-3 mb-8">
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-[var(--rm-text)]">
          {site.menuPage.title}
        </h1>
        <p className="text-base leading-relaxed text-[var(--rm-muted)]">
          {site.menuPage.subtitle}
        </p>
        {site.menuPage.bannerText && (
          <p className="text-xs font-medium text-[var(--rm-primary)] pt-1">
            {site.menuPage.bannerText}
          </p>
        )}
      </div>

      {/* Controls row */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--rm-muted)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search steamed, kurkure, paneer, tandoori..."
            aria-label="Search menu items"
            className="h-11 w-full rounded-full border border-[var(--rm-border)] bg-white pl-10 pr-9 text-sm text-[var(--rm-text)] placeholder:text-[var(--rm-muted)] focus:border-[var(--rm-primary)] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[var(--rm-muted)] hover:text-[var(--rm-text)]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="inline-flex items-center gap-1 rounded-full bg-[var(--rm-surface-soft)] p-1 self-start">
          {(
            [
              { id: 'all', label: 'All Items' },
              { id: 'veg', label: 'Veg Only' },
              { id: 'nonveg', label: 'Non-Veg' },
            ] as Array<{ id: DietFilter; label: string }>
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setDietFilter(opt.id)}
              className={`h-8 rounded-full px-4 text-xs font-semibold whitespace-nowrap transition-all ${
                dietFilter === opt.id
                  ? 'bg-white text-[var(--rm-text)] shadow-sm'
                  : 'text-[var(--rm-muted)] hover:text-[var(--rm-text)]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Category tabs */}
      <div className="flex gap-2 overflow-x-auto pb-3 mb-8 border-b border-[var(--rm-border)]">
        {categories.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`h-9 rounded-full px-4 text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'text-white font-semibold'
                  : 'bg-white border border-[var(--rm-border)] text-[var(--rm-text)] hover:bg-[var(--rm-surface-soft)]'
              }`}
              style={active ? { backgroundColor: 'var(--rm-charcoal)' } : undefined}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Result count */}
      <p className="text-xs text-[var(--rm-muted)] mb-5 tabular-nums">
        Showing {filteredItems.length} {filteredItems.length === 1 ? 'dish' : 'dishes'}
        {selectedCategory !== 'All' ? ` in ${selectedCategory}` : ''}
      </p>

      {/* Grid */}
      {filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-[var(--rm-border)] bg-white py-16 px-6 text-center space-y-3">
          <h2 className="font-display text-xl font-bold text-[var(--rm-text)]">
            No matching dishes found
          </h2>
          <p className="text-sm text-[var(--rm-muted)]">
            Try clearing your search or switching back to all categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setDietFilter('all');
              setSelectedCategory('All');
            }}
            className="mt-2 h-10 rounded-full px-5 text-xs font-semibold text-white"
            style={{ backgroundColor: 'var(--rm-primary)' }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => (
            <MenuCard
              key={item.id}
              item={item}
              quantityInCart={qtyMap.get(item.id) || 0}
              onAdd={onAddToCart}
              onUpdateQty={onUpdateQty}
            />
          ))}
        </div>
      )}
    </div>
  );
}
