import { ArrowRight, Clock, MapPin, MessageCircle, Phone, Star } from 'lucide-react';
import { buildWhatsAppUrl } from '../lib/validation.ts';
import { MenuCard } from '../components/MenuCard.tsx';
import { SafeImage } from '../components/SafeImage.tsx';
import type { CartEntry, MenuItem, SiteContent } from '../types.ts';

interface HomePageProps {
  site: SiteContent;
  cart: CartEntry[];
  onNavigate: (path: string) => void;
  onAddToCart: (item: MenuItem) => void;
  onUpdateQty: (productId: string, delta: number) => void;
}

export function HomePage({
  site,
  cart,
  onNavigate,
  onAddToCart,
  onUpdateQty,
}: HomePageProps) {
  const { appearance, home, contact, menuItems, gallery } = site;
  const bestsellers = menuItems.filter((m) => m.isBestseller).slice(0, 6);
  const displayBestsellers = bestsellers.length > 0 ? bestsellers : menuItems.slice(0, 6);
  const qtyMap = new Map(cart.map((c) => [c.item.id, c.quantity]));
  const whatsappUrl = buildWhatsAppUrl(
    contact.whatsappNumber,
    `Hello ${appearance.brandName}! I would like to order fresh momos from your Hirapur, Dhanbad outlet.`
  );

  return (
    <div className="w-full">
      {/* 1. Hero Section */}
      {appearance.heroSectionVisible && (
        <section className="relative overflow-hidden bg-[#191615] text-white">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-stretch">
              <div className="flex flex-col justify-center lg:col-span-6 space-y-6">
                <p className="text-sm font-medium text-[#F1B7AE]">
                  Hirapur, Dhanbad · {appearance.tagline}
                </p>
                <h1 className="font-display text-[clamp(2.25rem,4.4vw,3.85rem)] font-extrabold leading-[1.06] tracking-tight text-white">
                  {home.heroHeadline}
                </h1>
                <p className="text-base sm:text-[17px] leading-relaxed text-[#D8CEC5] max-w-xl">
                  {home.heroSubtitle}
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => onNavigate('/menu')}
                    className="inline-flex h-12 items-center gap-2 rounded-full px-7 text-sm font-semibold text-white transition-all hover:opacity-95 active:scale-[0.98]"
                    style={{ backgroundColor: 'var(--rm-primary)' }}
                  >
                    <span>{home.heroPrimaryCta}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-12 items-center gap-2 rounded-full border border-white/25 bg-white/5 px-6 text-sm font-semibold text-white hover:bg-white/10 transition-colors"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>{home.heroSecondaryCta}</span>
                  </a>
                </div>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-3 text-xs text-[#C6BAB0] border-t border-white/10">
                  <span>Hand-pleated daily</span>
                  <span aria-hidden="true">·</span>
                  <span>3 house-made chutneys</span>
                  <span aria-hidden="true">·</span>
                  <span>Dine-in, takeaway &amp; delivery</span>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="relative h-full min-h-[300px] sm:min-h-[380px] overflow-hidden rounded-3xl shadow-2xl">
                  <SafeImage
                    src={home.heroImage}
                    alt={`${appearance.brandName} steaming bamboo basket momos`}
                    className="h-full w-full object-cover"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />
                  <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4 text-white">
                    <div>
                      <p className="text-xs text-[#E4D9D0]">Open Daily</p>
                      <p className="font-display text-base font-semibold tabular-nums">
                        {contact.openingHours[0]?.hours || '4:00 PM – 10:30 PM'}
                      </p>
                    </div>
                    <p className="text-xs text-[#E4D9D0] text-right">
                      {contact.cityLine}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 2. Bestselling Momos */}
      {appearance.bestsellersVisible && (
        <section className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="space-y-2 max-w-xl">
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[var(--rm-text)]">
                {home.bestsellersTitle}
              </h2>
              <p className="text-[15px] leading-relaxed text-[var(--rm-muted)]">
                {home.bestsellersSubtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/menu')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--rm-primary)] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              <span>View Full Menu</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {displayBestsellers.map((item) => (
              <MenuCard
                key={item.id}
                item={item}
                quantityInCart={qtyMap.get(item.id) || 0}
                onAdd={onAddToCart}
                onUpdateQty={onUpdateQty}
              />
            ))}
          </div>
        </section>
      )}

      {/* 3. Why Choose Rehan Momo */}
      {appearance.whyChooseVisible && (
        <section
          className="border-y py-16 lg:py-20"
          style={{
            backgroundColor: 'var(--rm-surface)',
            borderColor: 'var(--rm-border)',
          }}
        >
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-12 space-y-2">
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[var(--rm-text)]">
                {home.whyChooseTitle}
              </h2>
              <p className="text-[15px] leading-relaxed text-[var(--rm-muted)]">
                {home.whyChooseSubtitle}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
              {home.whyChooseItems.map((reason, idx) => (
                <div
                  key={reason.id}
                  className="pt-5 border-t"
                  style={{ borderColor: 'var(--rm-border)' }}
                >
                  <span
                    className="font-mono-num text-xs font-semibold"
                    style={{ color: 'var(--rm-primary)' }}
                  >
                    0{idx + 1}.
                  </span>
                  <h3 className="mt-2 font-display text-lg font-bold text-[var(--rm-text)]">
                    {reason.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--rm-muted)]">
                    {reason.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. Our Specialities */}
      {appearance.specialitiesVisible && (
        <section className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="max-w-2xl mb-10 space-y-2">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[var(--rm-text)]">
              {home.specialitiesTitle}
            </h2>
            <p className="text-[15px] leading-relaxed text-[var(--rm-muted)]">
              {home.specialitiesSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {home.specialities.map((spec) => (
              <div
                key={spec.id}
                className="overflow-hidden rounded-2xl border bg-white flex flex-col"
                style={{ borderColor: 'var(--rm-border)' }}
              >
                <div className="aspect-[4/3] w-full overflow-hidden">
                  <SafeImage
                    src={spec.imageUrl}
                    alt={spec.title}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-6 flex flex-col flex-1">
                  <h3 className="font-display text-xl font-bold text-[var(--rm-text)]">
                    {spec.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--rm-muted)]">
                    {spec.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 5. Customer Testimonials */}
      {appearance.testimonialsVisible && home.testimonials.length > 0 && (
        <section
          className="border-y py-16 lg:py-20"
          style={{
            backgroundColor: 'var(--rm-surface-soft)',
            borderColor: 'var(--rm-border)',
          }}
        >
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-10 space-y-2">
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[var(--rm-text)]">
                {home.testimonialsTitle}
              </h2>
              <p className="text-[15px] leading-relaxed text-[var(--rm-muted)]">
                {home.testimonialsSubtitle}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {home.testimonials.slice(0, 6).map((review) => (
                <blockquote
                  key={review.id}
                  className="flex flex-col justify-between rounded-2xl border bg-white p-6"
                  style={{ borderColor: 'var(--rm-border)' }}
                >
                  <div>
                    <div
                      className="flex items-center gap-0.5 text-[#D97706] mb-4"
                      aria-label={`${review.rating} out of 5 stars`}
                    >
                      {Array.from({ length: Math.min(5, Math.max(1, review.rating)) }).map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                    <p className="text-[15px] leading-relaxed text-[var(--rm-text)]">
                      “{review.quote}”
                    </p>
                  </div>
                  <footer className="mt-6 pt-4 border-t border-[var(--rm-border)]">
                    <div className="font-display text-sm font-bold text-[var(--rm-text)]">
                      {review.name}
                    </div>
                    <div className="text-xs text-[var(--rm-muted)]">{review.role}</div>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 6. Instagram-style Food Gallery */}
      {appearance.galleryVisible && gallery.length > 0 && (
        <section className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="space-y-2 max-w-xl">
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[var(--rm-text)]">
                {home.galleryTitle}
              </h2>
              <p className="text-[15px] leading-relaxed text-[var(--rm-muted)]">
                {home.gallerySubtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/gallery')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--rm-primary)] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              <span>Open Gallery</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
            {gallery.slice(0, 6).map((photo) => (
              <button
                key={photo.id}
                type="button"
                onClick={() => onNavigate('/gallery')}
                className="group relative aspect-square overflow-hidden rounded-2xl bg-[#EAE3D8] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rm-primary)]"
              >
                <SafeImage
                  src={photo.imageUrl}
                  alt={photo.title}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-end p-4">
                  <span className="text-sm font-semibold text-white">{photo.title}</span>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* 7. Location & Opening Hours */}
      {appearance.locationVisible && (
        <section
          className="border-t py-16 lg:py-20"
          style={{
            backgroundColor: 'var(--rm-surface)',
            borderColor: 'var(--rm-border)',
          }}
        >
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-5 flex flex-col justify-center space-y-6">
                <div className="space-y-2">
                  <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[var(--rm-text)]">
                    {home.locationTitle}
                  </h2>
                  <p className="text-[15px] leading-relaxed text-[var(--rm-muted)]">
                    {home.locationSubtitle}
                  </p>
                </div>

                <div className="space-y-4 text-sm">
                  <div className="flex items-start gap-3">
                    <MapPin className="h-5 w-5 shrink-0 mt-0.5 text-[var(--rm-primary)]" />
                    <div>
                      <div className="font-semibold text-[var(--rm-text)]">
                        {contact.businessName}
                      </div>
                      <div className="text-[var(--rm-muted)] leading-relaxed">
                        {contact.address}
                        <br />
                        {contact.cityLine}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Clock className="h-5 w-5 shrink-0 mt-0.5 text-[var(--rm-primary)]" />
                    <div className="space-y-1">
                      {contact.openingHours.map((h) => (
                        <div key={h.id} className="text-[var(--rm-muted)]">
                          <span className="font-medium text-[var(--rm-text)]">{h.days}:</span>{' '}
                          <span className="tabular-nums">{h.hours}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Phone className="h-5 w-5 shrink-0 text-[var(--rm-primary)]" />
                    <a
                      href={`tel:${contact.phone.replace(/\s+/g, '')}`}
                      className="font-medium text-[var(--rm-text)] hover:text-[var(--rm-primary)] tabular-nums"
                    >
                      {contact.phone}
                    </a>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 pt-2">
                  <a
                    href={contact.mapDirectionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 items-center gap-2 rounded-full px-6 text-sm font-semibold text-white transition-opacity hover:opacity-95"
                    style={{ backgroundColor: 'var(--rm-charcoal)' }}
                  >
                    <span>Get Directions</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => onNavigate('/contact')}
                    className="inline-flex h-11 items-center gap-2 rounded-full border border-[var(--rm-border)] px-6 text-sm font-semibold text-[var(--rm-text)] hover:bg-[var(--rm-surface-soft)] transition-colors"
                  >
                    <span>Contact Us</span>
                  </button>
                </div>
              </div>

              <div className="lg:col-span-7">
                <div className="overflow-hidden rounded-3xl border border-[var(--rm-border)] h-[320px] lg:h-full lg:min-h-[360px] bg-[#EFE9DF]">
                  <iframe
                    title={`${contact.businessName} Hirapur Dhanbad Map`}
                    src={contact.mapEmbedUrl}
                    className="h-full w-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    allowFullScreen
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
