import { useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { SafeImage } from '../components/SafeImage.tsx';
import type { GalleryItem, SiteContent } from '../types.ts';

interface GalleryPageProps {
  site: SiteContent;
}

export function GalleryPage({ site }: GalleryPageProps) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [lightbox, setLightbox] = useState<GalleryItem | null>(null);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(site.gallery.map((g) => g.category).filter(Boolean)));
    return ['All', ...unique];
  }, [site.gallery]);

  const filtered = useMemo(
    () =>
      selectedCategory === 'All'
        ? site.gallery
        : site.gallery.filter((g) => g.category === selectedCategory),
    [site.gallery, selectedCategory]
  );

  return (
    <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <div className="max-w-2xl space-y-3 mb-8">
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-[var(--rm-text)]">
          Food &amp; Kitchen Gallery
        </h1>
        <p className="text-base leading-relaxed text-[var(--rm-muted)]">
          Steaming baskets, golden Kurkure crunch, smoky Tandoori plates, house chutneys, and behind-the-scenes pleating from Hirapur.
        </p>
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

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[var(--rm-border)] bg-white py-16 text-center text-sm text-[var(--rm-muted)]">
          No gallery photos in this category yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLightbox(item)}
              className="group overflow-hidden rounded-2xl border bg-white text-left transition-all hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rm-primary)]"
              style={{ borderColor: 'var(--rm-border)' }}
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#EFE8DE]">
                <SafeImage
                  src={item.imageUrl}
                  alt={item.title}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                />
              </div>
              <div className="p-4 space-y-1">
                <div className="text-xs text-[var(--rm-muted)]">{item.category}</div>
                <h2 className="font-display text-base font-bold text-[var(--rm-text)]">
                  {item.title}
                </h2>
                {item.caption && (
                  <p className="text-xs leading-relaxed text-[var(--rm-muted)] line-clamp-2">
                    {item.caption}
                  </p>
                )}
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Lightbox modal */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 animate-rm-fade"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightbox(null)}
        >
          <div
            className="relative w-full max-w-3xl overflow-hidden rounded-3xl bg-[#191615] text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightbox(null)}
              aria-label="Close photo preview"
              className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="max-h-[70vh] overflow-hidden bg-black">
              <SafeImage
                src={lightbox.imageUrl}
                alt={lightbox.title}
                className="h-full max-h-[70vh] w-full object-contain"
              />
            </div>
            <div className="p-5 space-y-1">
              <div className="text-xs text-[#E4A59D]">{lightbox.category}</div>
              <h3 className="font-display text-xl font-bold">{lightbox.title}</h3>
              {lightbox.caption && (
                <p className="text-sm text-[#CFC4BA]">{lightbox.caption}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
