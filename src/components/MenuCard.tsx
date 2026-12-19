import { Minus, Plus } from 'lucide-react';
import { formatINR } from '../lib/validation.ts';
import { SafeImage } from './SafeImage.tsx';
import { VegBadge } from './VegBadge.tsx';
import type { MenuItem } from '../types.ts';

interface MenuCardProps {
  item: MenuItem;
  quantityInCart: number;
  onAdd: (item: MenuItem) => void;
  onUpdateQty: (productId: string, delta: number) => void;
}

export function MenuCard({ item, quantityInCart, onAdd, onUpdateQty }: MenuCardProps) {
  return (
    <article
      className="group flex flex-col overflow-hidden rounded-2xl border transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
      style={{
        backgroundColor: 'var(--rm-surface)',
        borderColor: 'var(--rm-border)',
      }}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F2ECE3]">
        <SafeImage
          src={item.imageUrl}
          alt={item.name}
          category={item.category}
          className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03] ${
            item.isAvailable ? '' : 'grayscale opacity-70'
          }`}
        />
        {item.isBestseller && item.isAvailable && (
          <span
            className="absolute top-3 left-3 rounded-md px-2.5 py-1 text-[11px] font-semibold text-white shadow-sm"
            style={{ backgroundColor: 'var(--rm-primary)' }}
          >
            Bestseller
          </span>
        )}
        {!item.isAvailable && (
          <span className="absolute inset-x-3 bottom-3 rounded-lg bg-[#191615]/85 py-1.5 text-center text-xs font-medium text-white">
            Currently Sold Out
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        {/* Clean unboxed metadata row */}
        <div className="flex items-center justify-between gap-2 text-xs text-[var(--rm-muted)]">
          <div className="flex items-center gap-1.5 min-w-0">
            <VegBadge isVeg={item.isVeg} />
            <span className="truncate">{item.category}</span>
          </div>
          <span className="shrink-0">{item.spiceLevel}</span>
        </div>

        <h3 className="mt-2 font-display text-[17px] font-bold leading-snug text-[var(--rm-text)]">
          {item.name}
        </h3>

        <p className="mt-1.5 text-sm leading-relaxed text-[var(--rm-muted)] line-clamp-2">
          {item.description}
        </p>

        <div className="mt-auto pt-4">
          <div className="text-[12px] text-[var(--rm-muted)] mb-3">
            {item.servingInfo}
          </div>
          <div className="flex items-center justify-between gap-3 pt-3 border-t border-[var(--rm-border)]">
            <span className="font-mono-num text-[17px] font-semibold text-[var(--rm-text)]">
              {formatINR(item.price)}
            </span>

            {!item.isAvailable ? (
              <span className="text-xs font-medium text-[var(--rm-muted)]">Unavailable</span>
            ) : quantityInCart > 0 ? (
              <div
                className="flex h-9 items-center rounded-full border p-0.5"
                style={{ borderColor: 'var(--rm-primary)', backgroundColor: '#FAF2F1' }}
              >
                <button
                  type="button"
                  onClick={() => onUpdateQty(item.id, -1)}
                  aria-label={`Remove one ${item.name}`}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--rm-primary)] hover:bg-white transition-colors"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-6 text-center text-xs font-bold tabular-nums text-[var(--rm-primary)]">
                  {quantityInCart}
                </span>
                <button
                  type="button"
                  onClick={() => onUpdateQty(item.id, 1)}
                  aria-label={`Add one more ${item.name}`}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--rm-primary)] hover:bg-white transition-colors"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => onAdd(item)}
                className="inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-xs font-semibold text-white transition-all hover:opacity-95 active:scale-[0.98] whitespace-nowrap shrink-0"
                style={{ backgroundColor: 'var(--rm-primary)' }}
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
