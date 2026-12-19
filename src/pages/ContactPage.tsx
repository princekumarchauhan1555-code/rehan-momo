import { useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Clock,
  Facebook,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Youtube,
} from 'lucide-react';
import { api } from '../lib/api.ts';
import { buildWhatsAppUrl, sanitizeSafeUrl } from '../lib/validation.ts';
import type { SiteContent } from '../types.ts';

interface ContactPageProps {
  site: SiteContent;
}

export function ContactPage({ site }: ContactPageProps) {
  const { contact, appearance } = site;
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const waHref = buildWhatsAppUrl(
    contact.whatsappNumber,
    `Hello ${appearance.brandName}! I have a question about your menu or an order.`
  );
  const ig = sanitizeSafeUrl(contact.instagramUrl, false);
  const fb = sanitizeSafeUrl(contact.facebookUrl, false);
  const yt = sanitizeSafeUrl(contact.youtubeUrl, false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (name.trim().length < 2 || message.trim().length < 5) {
      setError('Please enter your name and a short message.');
      return;
    }
    setSending(true);
    try {
      await api.submitContact({
        name: name.trim(),
        mobile: mobile.trim(),
        email: email.trim(),
        message: message.trim(),
      });
      setSubmitted(true);
      setName('');
      setMobile('');
      setEmail('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send message right now.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-12">
      <div className="max-w-2xl space-y-3">
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-[var(--rm-text)]">
          Contact {contact.businessName}
        </h1>
        <p className="text-base leading-relaxed text-[var(--rm-muted)]">
          Find us in the heart of Hirapur, Dhanbad. Walk in for piping hot plates or message us on WhatsApp for quick takeaway and bulk party orders.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        {/* Details & Map */}
        <div className="lg:col-span-6 space-y-6">
          <div className="rounded-2xl border border-[var(--rm-border)] bg-white p-6 space-y-5">
            <div className="flex items-start gap-3">
              <MapPin className="h-5 w-5 shrink-0 mt-0.5 text-[var(--rm-primary)]" />
              <div>
                <h2 className="font-display text-base font-bold text-[var(--rm-text)]">
                  Address
                </h2>
                <p className="text-sm text-[var(--rm-muted)] leading-relaxed mt-0.5">
                  {contact.businessName}
                  <br />
                  {contact.address}
                  <br />
                  {contact.cityLine}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="h-5 w-5 shrink-0 mt-0.5 text-[var(--rm-primary)]" />
              <div>
                <h2 className="font-display text-base font-bold text-[var(--rm-text)]">
                  Phone &amp; WhatsApp
                </h2>
                <div className="mt-1 flex flex-wrap items-center gap-4 text-sm">
                  <a
                    href={`tel:${contact.phone.replace(/\s+/g, '')}`}
                    className="font-medium text-[var(--rm-text)] hover:text-[var(--rm-primary)] tabular-nums"
                  >
                    {contact.phone}
                  </a>
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-semibold text-[#15803D] hover:underline"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>WhatsApp Chat</span>
                  </a>
                </div>
              </div>
            </div>

            {contact.email && (
              <div className="flex items-start gap-3">
                <Mail className="h-5 w-5 shrink-0 mt-0.5 text-[var(--rm-primary)]" />
                <div>
                  <h2 className="font-display text-base font-bold text-[var(--rm-text)]">
                    Email
                  </h2>
                  <a
                    href={`mailto:${contact.email}`}
                    className="text-sm text-[var(--rm-muted)] hover:text-[var(--rm-primary)]"
                  >
                    {contact.email}
                  </a>
                </div>
              </div>
            )}

            <div className="flex items-start gap-3">
              <Clock className="h-5 w-5 shrink-0 mt-0.5 text-[var(--rm-primary)]" />
              <div>
                <h2 className="font-display text-base font-bold text-[var(--rm-text)]">
                  Opening Hours
                </h2>
                <ul className="mt-1 space-y-1 text-sm text-[var(--rm-muted)]">
                  {contact.openingHours.map((h) => (
                    <li key={h.id}>
                      <span className="font-medium text-[var(--rm-text)]">{h.days}:</span>{' '}
                      <span className="tabular-nums">{h.hours}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {(ig || fb || yt) && (
              <div className="pt-4 border-t border-[var(--rm-border)] flex items-center gap-3">
                <span className="text-xs font-medium text-[var(--rm-muted)] mr-1">Follow us</span>
                {ig && (
                  <a
                    href={ig}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--rm-border)] text-[var(--rm-text)] hover:border-[var(--rm-primary)] hover:text-[var(--rm-primary)] transition-colors"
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
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--rm-border)] text-[var(--rm-text)] hover:border-[var(--rm-primary)] hover:text-[var(--rm-primary)] transition-colors"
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
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--rm-border)] text-[var(--rm-text)] hover:border-[var(--rm-primary)] hover:text-[var(--rm-primary)] transition-colors"
                  >
                    <Youtube className="h-4 w-4" />
                  </a>
                )}
              </div>
            )}
          </div>

          <div className="overflow-hidden rounded-2xl border border-[var(--rm-border)] h-[300px] bg-[#EFE9DF]">
            <iframe
              title={`${contact.businessName} Map`}
              src={contact.mapEmbedUrl}
              className="h-full w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
          <div>
            <a
              href={contact.mapDirectionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center rounded-full border border-[var(--rm-border)] bg-white px-5 text-xs font-semibold text-[var(--rm-text)] hover:bg-[var(--rm-surface-soft)] transition-colors"
            >
              Open Directions in Google Maps
            </a>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-6">
          <div className="rounded-2xl border border-[var(--rm-border)] bg-white p-6 sm:p-8">
            <h2 className="font-display text-2xl font-bold text-[var(--rm-text)]">
              {contact.formTitle}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--rm-muted)]">
              {contact.formSubtitle}
            </p>

            {submitted ? (
              <div className="mt-6 rounded-2xl bg-[#ECFDF3] border border-[#BBF7D0] p-6 text-center space-y-2">
                <CheckCircle2 className="h-8 w-8 text-[#15803D] mx-auto" />
                <h3 className="font-display text-lg font-bold text-[#14532D]">
                  Message Sent
                </h3>
                <p className="text-sm text-[#166534]">
                  Thank you for writing to {contact.businessName}. Our team will get back to you shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-2 h-9 rounded-full bg-[#15803D] px-5 text-xs font-semibold text-white"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div>
                  <label htmlFor="c-name" className="block text-xs font-semibold text-[var(--rm-text)] mb-1.5">
                    Your Name *
                  </label>
                  <input
                    id="c-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full name"
                    className="h-11 w-full rounded-xl border border-[var(--rm-border)] bg-[#FAF7F2]/50 px-3.5 text-sm focus:bg-white focus:border-[var(--rm-primary)] focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="c-mobile" className="block text-xs font-semibold text-[var(--rm-text)] mb-1.5">
                      Mobile Number
                    </label>
                    <input
                      id="c-mobile"
                      type="tel"
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="h-11 w-full rounded-xl border border-[var(--rm-border)] bg-[#FAF7F2]/50 px-3.5 text-sm focus:bg-white focus:border-[var(--rm-primary)] focus:outline-none tabular-nums"
                    />
                  </div>
                  <div>
                    <label htmlFor="c-email" className="block text-xs font-semibold text-[var(--rm-text)] mb-1.5">
                      Email (Optional)
                    </label>
                    <input
                      id="c-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="h-11 w-full rounded-xl border border-[var(--rm-border)] bg-[#FAF7F2]/50 px-3.5 text-sm focus:bg-white focus:border-[var(--rm-primary)] focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="c-msg" className="block text-xs font-semibold text-[var(--rm-text)] mb-1.5">
                    Message *
                  </label>
                  <textarea
                    id="c-msg"
                    rows={5}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us how we can help..."
                    className="w-full rounded-xl border border-[var(--rm-border)] bg-[#FAF7F2]/50 px-3.5 py-2.5 text-sm focus:bg-white focus:border-[var(--rm-primary)] focus:outline-none"
                  />
                </div>
                {error && (
                  <p className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs font-medium text-red-800">
                    {error}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={sending}
                  className="h-12 w-full rounded-full text-sm font-semibold text-white transition-opacity hover:opacity-95 disabled:opacity-60"
                  style={{ backgroundColor: 'var(--rm-primary)' }}
                >
                  {sending ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
