import { Instagram, Facebook, Youtube, Lock, MapPin, Phone } from 'lucide-react';
import { BrandLogo } from './BrandLogo.tsx';
import { buildWhatsAppUrl, sanitizeSafeUrl } from '../lib/validation.ts';
import type { SiteContent } from '../types.ts';

interface FooterProps {
  site: SiteContent;
  onNavigate: (path: string) => void;
}

export function Footer({ site, onNavigate }: FooterProps) {
  const { appearance, contact, footer } = site;
  const ig = sanitizeSafeUrl(contact.instagramUrl, false);
  const fb = sanitizeSafeUrl(contact.facebookUrl, false);
  const yt = sanitizeSafeUrl(contact.youtubeUrl, false);
  const waHref = buildWhatsAppUrl(
    contact.whatsappNumber,
    `Hello ${appearance.brandName}! I would like to place an order.`
  );

  return (
    <footer
      className="text-[#EDE7DF]"
      style={{ backgroundColor: 'var(--rm-charcoal)' }}
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 pt-16 pb-10">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand summary */}
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="text-left focus-visible:outline-none"
            >
              <BrandLogo
                brandName={appearance.brandName}
                logoUrl={appearance.logoUrl}
                inverted
              />
            </button>
            <p className="text-sm leading-relaxed text-[#B9AEA4] max-w-xs">
              {footer.description}
            </p>
            {footer.showSocials && (
              <div className="flex items-center gap-3 pt-1">
                {ig && (
                  <a
                    href={ig}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-[#DDD4CB] hover:border-white/40 hover:text-white transition-colors"
                  >
                    <Instagram className="h-4 w-4" />
                  </a>
                )}
                {fb && (
                  <a
                    href={fb}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Facebook"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-[#DDD4CB] hover:border-white/40 hover:text-white transition-colors"
                  >
                    <Facebook className="h-4 w-4" />
                  </a>
                )}
                {yt && (
                  <a
                    href={yt}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="YouTube"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-[#DDD4CB] hover:border-white/40 hover:text-white transition-colors"
                  >
                    <Youtube className="h-4 w-4" />
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Quick links */}
          <div>
            <h3 className="font-display text-sm font-semibold text-white mb-4">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm">
              {footer.quickLinks.map((link) => (
                <li key={link.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate(link.path)}
                    className="text-[#B9AEA4] hover:text-white transition-colors"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-display text-sm font-semibold text-white mb-4">
              Visit & Order
            </h3>
            <div className="space-y-3 text-sm text-[#B9AEA4]">
              <p className="flex items-start gap-2.5 leading-relaxed">
                <MapPin className="h-4 w-4 shrink-0 mt-0.5 text-[#E8665C]" />
                <span>
                  {contact.address}
                  <br />
                  {contact.cityLine}
                </span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#E8665C]" />
                <a
                  href={`tel:${contact.phone.replace(/\s+/g, '')}`}
                  className="hover:text-white transition-colors tabular-nums"
                >
                  {contact.phone}
                </a>
              </p>
              <p className="pt-1">
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-medium text-white underline underline-offset-4 decoration-white/30 hover:decoration-white transition-colors"
                >
                  Chat on WhatsApp
                </a>
              </p>
            </div>
          </div>

          {/* Opening Hours */}
          {footer.showHours && (
            <div>
              <h3 className="font-display text-sm font-semibold text-white mb-4">
                Opening Hours
              </h3>
              <ul className="space-y-3 text-sm">
                {contact.openingHours.map((row) => (
                  <li key={row.id} className="space-y-0.5">
                    <div className="text-[#EDE7DF] font-medium">{row.days}</div>
                    <div className="text-[#B9AEA4] tabular-nums">{row.hours}</div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#B9AEA4] sm:pr-44">
          <p>{footer.copyrightText}</p>
          <button
            type="button"
            onClick={() => onNavigate('/admin/login')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-white/5 px-3.5 py-2 text-xs font-medium text-[#EDE7DF] hover:bg-white/15 hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            <Lock className="h-3.5 w-3.5" />
            <span>{footer.adminLinkLabel || 'Admin Login'}</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
