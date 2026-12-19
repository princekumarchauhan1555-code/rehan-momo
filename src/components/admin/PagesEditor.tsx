import { useState } from 'react';
import { Image as ImageIcon, Plus, Save, Trash2 } from 'lucide-react';
import { api } from '../../lib/api.ts';
import { SafeImage } from '../SafeImage.tsx';
import { MediaPickerModal } from './MediaPickerModal.tsx';
import type { SiteContent } from '../../types.ts';

interface PagesEditorProps {
  site: SiteContent;
  onSiteChange: (next: SiteContent) => void;
  onNotify: (msg: string) => void;
}

type EditorTab = 'home' | 'navigation' | 'about' | 'menuPage' | 'contact' | 'testimonials';

export function PagesEditor({ site, onSiteChange, onNotify }: PagesEditorProps) {
  const [tab, setTab] = useState<EditorTab>('home');
  const [saving, setSaving] = useState(false);

  const [homeDraft, setHomeDraft] = useState(site.home);
  const [navDraft, setNavDraft] = useState(site.navigation);
  const [aboutDraft, setAboutDraft] = useState(site.about);
  const [menuDraft, setMenuDraft] = useState(site.menuPage);
  const [contactDraft, setContactDraft] = useState(site.contact);

  const [pickerTarget, setPickerTarget] = useState<
    null | { kind: 'hero' } | { kind: 'about' } | { kind: 'spec'; idx: number }
  >(null);

  const saveSection = async (section: string, payload: unknown, label: string) => {
    setSaving(true);
    try {
      const res = await api.updateSiteSection(section, payload);
      onSiteChange(res.site);
      onNotify(`${label} saved and published live.`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const tabs: Array<{ id: EditorTab; label: string }> = [
    { id: 'home', label: 'Homepage' },
    { id: 'testimonials', label: 'Testimonials' },
    { id: 'navigation', label: 'Navigation' },
    { id: 'about', label: 'About Us' },
    { id: 'menuPage', label: 'Menu & Delivery' },
    { id: 'contact', label: 'Contact & Hours' },
  ];

  const handlePickerSelect = (url: string) => {
    if (!pickerTarget) return;
    if (pickerTarget.kind === 'hero') {
      setHomeDraft({ ...homeDraft, heroImage: url });
    } else if (pickerTarget.kind === 'about') {
      setAboutDraft({ ...aboutDraft, heroImage: url });
    } else if (pickerTarget.kind === 'spec') {
      const next = [...homeDraft.specialities];
      next[pickerTarget.idx] = { ...next[pickerTarget.idx], imageUrl: url };
      setHomeDraft({ ...homeDraft, specialities: next });
    }
    setPickerTarget(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-[var(--rm-text)]">
          Complete Page Editor
        </h2>
        <p className="text-sm text-[var(--rm-muted)]">
          Edit every heading, image, story paragraph, navigation label, review, and contact detail without coding.
        </p>
      </div>

      {/* Sub-tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 border-b border-[var(--rm-border)]">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`h-9 rounded-full px-4 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
              tab === t.id
                ? 'text-white'
                : 'bg-white border border-[var(--rm-border)] text-[var(--rm-text)] hover:bg-[var(--rm-surface-soft)]'
            }`}
            style={tab === t.id ? { backgroundColor: 'var(--rm-charcoal)' } : undefined}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* HOME TAB */}
      {tab === 'home' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-[var(--rm-border)] bg-white p-6 space-y-4">
            <h3 className="font-display text-base font-bold text-[var(--rm-text)]">Hero Section</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Hero Headline</label>
                <input
                  type="text"
                  value={homeDraft.heroHeadline}
                  onChange={(e) => setHomeDraft({ ...homeDraft, heroHeadline: e.target.value })}
                  className="h-10 w-full rounded-lg border border-[var(--rm-border)] px-3 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Primary Button</label>
                  <input
                    type="text"
                    value={homeDraft.heroPrimaryCta}
                    onChange={(e) => setHomeDraft({ ...homeDraft, heroPrimaryCta: e.target.value })}
                    className="h-10 w-full rounded-lg border border-[var(--rm-border)] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">WhatsApp Button</label>
                  <input
                    type="text"
                    value={homeDraft.heroSecondaryCta}
                    onChange={(e) => setHomeDraft({ ...homeDraft, heroSecondaryCta: e.target.value })}
                    className="h-10 w-full rounded-lg border border-[var(--rm-border)] px-3 text-sm"
                  />
                </div>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Hero Subtitle</label>
              <textarea
                rows={2}
                value={homeDraft.heroSubtitle}
                onChange={(e) => setHomeDraft({ ...homeDraft, heroSubtitle: e.target.value })}
                className="w-full rounded-lg border border-[var(--rm-border)] px-3 py-2 text-sm"
              />
            </div>
            <div className="flex items-center gap-4">
              <SafeImage
                src={homeDraft.heroImage}
                alt="Hero preview"
                className="h-20 w-32 rounded-xl border border-[var(--rm-border)] object-cover shrink-0"
              />
              <button
                type="button"
                onClick={() => setPickerTarget({ kind: 'hero' })}
                className="inline-flex h-9 items-center gap-2 rounded-lg border border-[var(--rm-border)] bg-[#FAF7F2] px-3.5 text-xs font-semibold hover:bg-[var(--rm-surface-soft)]"
              >
                <ImageIcon className="h-3.5 w-3.5" />
                <span>Change Hero Image</span>
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--rm-border)] bg-white p-6 space-y-4">
            <h3 className="font-display text-base font-bold text-[var(--rm-text)]">Section Headings</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Bestsellers Heading</label>
                <input
                  type="text"
                  value={homeDraft.bestsellersTitle}
                  onChange={(e) => setHomeDraft({ ...homeDraft, bestsellersTitle: e.target.value })}
                  className="h-10 w-full rounded-lg border border-[var(--rm-border)] px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Bestsellers Subtitle</label>
                <input
                  type="text"
                  value={homeDraft.bestsellersSubtitle}
                  onChange={(e) => setHomeDraft({ ...homeDraft, bestsellersSubtitle: e.target.value })}
                  className="h-10 w-full rounded-lg border border-[var(--rm-border)] px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Why Choose Heading</label>
                <input
                  type="text"
                  value={homeDraft.whyChooseTitle}
                  onChange={(e) => setHomeDraft({ ...homeDraft, whyChooseTitle: e.target.value })}
                  className="h-10 w-full rounded-lg border border-[var(--rm-border)] px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Gallery Section Heading</label>
                <input
                  type="text"
                  value={homeDraft.galleryTitle}
                  onChange={(e) => setHomeDraft({ ...homeDraft, galleryTitle: e.target.value })}
                  className="h-10 w-full rounded-lg border border-[var(--rm-border)] px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Location Section Heading</label>
                <input
                  type="text"
                  value={homeDraft.locationTitle}
                  onChange={(e) => setHomeDraft({ ...homeDraft, locationTitle: e.target.value })}
                  className="h-10 w-full rounded-lg border border-[var(--rm-border)] px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Location Subtitle</label>
                <input
                  type="text"
                  value={homeDraft.locationSubtitle}
                  onChange={(e) => setHomeDraft({ ...homeDraft, locationSubtitle: e.target.value })}
                  className="h-10 w-full rounded-lg border border-[var(--rm-border)] px-3 text-sm"
                />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--rm-border)] bg-white p-6 space-y-4">
            <h3 className="font-display text-base font-bold text-[var(--rm-text)]">Our Specialities Cards</h3>
            <div className="space-y-4">
              {homeDraft.specialities.map((spec, idx) => (
                <div
                  key={spec.id}
                  className="flex flex-col sm:flex-row gap-4 rounded-xl border border-[var(--rm-border)] p-4 bg-[#FAF7F2]/50"
                >
                  <div className="space-y-2 shrink-0">
                    <SafeImage
                      src={spec.imageUrl}
                      alt={spec.title}
                      className="h-20 w-28 rounded-lg object-cover border border-[var(--rm-border)]"
                    />
                    <button
                      type="button"
                      onClick={() => setPickerTarget({ kind: 'spec', idx })}
                      className="text-[11px] font-semibold text-[var(--rm-primary)] hover:underline"
                    >
                      Change photo
                    </button>
                  </div>
                  <div className="flex-1 space-y-2">
                    <input
                      type="text"
                      value={spec.title}
                      onChange={(e) => {
                        const next = [...homeDraft.specialities];
                        next[idx] = { ...next[idx], title: e.target.value };
                        setHomeDraft({ ...homeDraft, specialities: next });
                      }}
                      className="h-9 w-full rounded-lg border border-[var(--rm-border)] bg-white px-3 text-sm font-semibold"
                    />
                    <textarea
                      rows={2}
                      value={spec.description}
                      onChange={(e) => {
                        const next = [...homeDraft.specialities];
                        next[idx] = { ...next[idx], description: e.target.value };
                        setHomeDraft({ ...homeDraft, specialities: next });
                      }}
                      className="w-full rounded-lg border border-[var(--rm-border)] bg-white px-3 py-2 text-xs"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={() => saveSection('home', homeDraft, 'Homepage content')}
            className="inline-flex h-11 items-center gap-2 rounded-xl px-6 text-sm font-semibold text-white disabled:opacity-60"
            style={{ backgroundColor: 'var(--rm-primary)' }}
          >
            <Save className="h-4 w-4" />
            <span>{saving ? 'Saving...' : 'Save Homepage'}</span>
          </button>
        </div>
      )}

      {/* TESTIMONIALS TAB */}
      {tab === 'testimonials' && (
        <div className="rounded-2xl border border-[var(--rm-border)] bg-white p-6 space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h3 className="font-display text-base font-bold text-[var(--rm-text)]">
                Customer Testimonials
              </h3>
              <p className="text-xs text-[var(--rm-muted)]">Shown on the homepage reviews band.</p>
            </div>
            <button
              type="button"
              onClick={() =>
                setHomeDraft({
                  ...homeDraft,
                  testimonials: [
                    ...homeDraft.testimonials,
                    {
                      id: `test-${Date.now()}`,
                      name: 'Happy Guest',
                      role: 'Dhanbad Customer',
                      quote: '',
                      rating: 5,
                    },
                  ],
                })
              }
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--rm-charcoal)] px-3.5 text-xs font-semibold text-white"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Review</span>
            </button>
          </div>

          <div className="space-y-4">
            {homeDraft.testimonials.map((rev, idx) => (
              <div
                key={rev.id}
                className="rounded-xl border border-[var(--rm-border)] bg-[#FAF7F2]/50 p-4 space-y-3"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    value={rev.name}
                    placeholder="Customer Name"
                    onChange={(e) => {
                      const next = [...homeDraft.testimonials];
                      next[idx] = { ...next[idx], name: e.target.value };
                      setHomeDraft({ ...homeDraft, testimonials: next });
                    }}
                    className="h-9 rounded-lg border border-[var(--rm-border)] bg-white px-3 text-sm"
                  />
                  <input
                    type="text"
                    value={rev.role}
                    placeholder="Area / Role"
                    onChange={(e) => {
                      const next = [...homeDraft.testimonials];
                      next[idx] = { ...next[idx], role: e.target.value };
                      setHomeDraft({ ...homeDraft, testimonials: next });
                    }}
                    className="h-9 rounded-lg border border-[var(--rm-border)] bg-white px-3 text-sm"
                  />
                  <div className="flex items-center gap-2">
                    <select
                      value={rev.rating}
                      onChange={(e) => {
                        const next = [...homeDraft.testimonials];
                        next[idx] = { ...next[idx], rating: Number(e.target.value) };
                        setHomeDraft({ ...homeDraft, testimonials: next });
                      }}
                      className="h-9 flex-1 rounded-lg border border-[var(--rm-border)] bg-white px-3 text-sm"
                    >
                      {[5, 4, 3, 2, 1].map((n) => (
                        <option key={n} value={n}>
                          {n} Stars
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() =>
                        setHomeDraft({
                          ...homeDraft,
                          testimonials: homeDraft.testimonials.filter((_, i) => i !== idx),
                        })
                      }
                      aria-label="Remove review"
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--rm-border)] bg-white text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <textarea
                  rows={2}
                  value={rev.quote}
                  placeholder="Review quote..."
                  onChange={(e) => {
                    const next = [...homeDraft.testimonials];
                    next[idx] = { ...next[idx], quote: e.target.value };
                    setHomeDraft({ ...homeDraft, testimonials: next });
                  }}
                  className="w-full rounded-lg border border-[var(--rm-border)] bg-white px-3 py-2 text-sm"
                />
              </div>
            ))}
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={() => saveSection('home', homeDraft, 'Testimonials')}
            className="inline-flex h-10 items-center gap-2 rounded-xl px-5 text-sm font-semibold text-white disabled:opacity-60"
            style={{ backgroundColor: 'var(--rm-primary)' }}
          >
            <Save className="h-4 w-4" />
            <span>{saving ? 'Saving...' : 'Save Testimonials'}</span>
          </button>
        </div>
      )}

      {/* NAVIGATION TAB */}
      {tab === 'navigation' && (
        <div className="rounded-2xl border border-[var(--rm-border)] bg-white p-6 space-y-5">
          <h3 className="font-display text-base font-bold text-[var(--rm-text)]">
            Top Navigation Labels
          </h3>
          <div className="space-y-3">
            {navDraft.map((link, idx) => (
              <div
                key={link.id}
                className="flex flex-wrap items-center gap-3 rounded-xl border border-[var(--rm-border)] p-3 bg-[#FAF7F2]/40"
              >
                <input
                  type="text"
                  value={link.label}
                  onChange={(e) => {
                    const next = [...navDraft];
                    next[idx] = { ...next[idx], label: e.target.value };
                    setNavDraft(next);
                  }}
                  className="h-9 w-40 rounded-lg border border-[var(--rm-border)] bg-white px-3 text-sm font-medium"
                />
                <input
                  type="text"
                  value={link.path}
                  onChange={(e) => {
                    const next = [...navDraft];
                    next[idx] = { ...next[idx], path: e.target.value };
                    setNavDraft(next);
                  }}
                  className="h-9 flex-1 min-w-[140px] rounded-lg border border-[var(--rm-border)] bg-white px-3 text-sm font-mono-num"
                />
                <label className="inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={link.visible}
                    onChange={(e) => {
                      const next = [...navDraft];
                      next[idx] = { ...next[idx], visible: e.target.checked };
                      setNavDraft(next);
                    }}
                    className="h-4 w-4 accent-[#C8281E]"
                  />
                  <span>Visible</span>
                </label>
              </div>
            ))}
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={() => saveSection('navigation', { links: navDraft }, 'Navigation links')}
            className="inline-flex h-10 items-center gap-2 rounded-xl px-5 text-sm font-semibold text-white disabled:opacity-60"
            style={{ backgroundColor: 'var(--rm-primary)' }}
          >
            <Save className="h-4 w-4" />
            <span>{saving ? 'Saving...' : 'Save Navigation'}</span>
          </button>
        </div>
      )}

      {/* ABOUT TAB */}
      {tab === 'about' && (
        <div className="rounded-2xl border border-[var(--rm-border)] bg-white p-6 space-y-5">
          <div className="flex items-center gap-4">
            <SafeImage
              src={aboutDraft.heroImage}
              alt="About preview"
              className="h-20 w-28 rounded-xl border border-[var(--rm-border)] object-cover shrink-0"
            />
            <button
              type="button"
              onClick={() => setPickerTarget({ kind: 'about' })}
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-[var(--rm-border)] bg-[#FAF7F2] px-3.5 text-xs font-semibold"
            >
              <ImageIcon className="h-3.5 w-3.5" />
              <span>Change About Photo</span>
            </button>
          </div>
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Page Title</label>
              <input
                type="text"
                value={aboutDraft.title}
                onChange={(e) => setAboutDraft({ ...aboutDraft, title: e.target.value })}
                className="h-10 w-full rounded-lg border border-[var(--rm-border)] px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Page Subtitle</label>
              <textarea
                rows={2}
                value={aboutDraft.subtitle}
                onChange={(e) => setAboutDraft({ ...aboutDraft, subtitle: e.target.value })}
                className="w-full rounded-lg border border-[var(--rm-border)] px-3 py-2 text-sm"
              />
            </div>
            {(
              [
                ['storyTitle', 'storyBody', 'Our Story'],
                ['passionTitle', 'passionBody', 'Passion for Momos'],
                ['ingredientsTitle', 'ingredientsBody', 'Fresh Ingredients'],
                ['hygieneTitle', 'hygieneBody', 'Quality & Hygiene'],
                ['commitmentTitle', 'commitmentBody', 'Commitment to Customers'],
              ] as const
            ).map(([tKey, bKey, label]) => (
              <div key={tKey} className="rounded-xl border border-[var(--rm-border)] p-4 bg-[#FAF7F2]/40 space-y-2">
                <label className="block text-xs font-semibold text-[var(--rm-muted)]">{label}</label>
                <input
                  type="text"
                  value={aboutDraft[tKey]}
                  onChange={(e) => setAboutDraft({ ...aboutDraft, [tKey]: e.target.value })}
                  className="h-9 w-full rounded-lg border border-[var(--rm-border)] bg-white px-3 text-sm font-semibold"
                />
                <textarea
                  rows={3}
                  value={aboutDraft[bKey]}
                  onChange={(e) => setAboutDraft({ ...aboutDraft, [bKey]: e.target.value })}
                  className="w-full rounded-lg border border-[var(--rm-border)] bg-white px-3 py-2 text-sm"
                />
              </div>
            ))}
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={() => saveSection('about', aboutDraft, 'About page')}
            className="inline-flex h-10 items-center gap-2 rounded-xl px-5 text-sm font-semibold text-white disabled:opacity-60"
            style={{ backgroundColor: 'var(--rm-primary)' }}
          >
            <Save className="h-4 w-4" />
            <span>{saving ? 'Saving...' : 'Save About Page'}</span>
          </button>
        </div>
      )}

      {/* MENU PAGE TAB */}
      {tab === 'menuPage' && (
        <div className="rounded-2xl border border-[var(--rm-border)] bg-white p-6 space-y-4">
          <h3 className="font-display text-base font-bold text-[var(--rm-text)]">
            Menu Page Copy &amp; Delivery Settings
          </h3>
          <div>
            <label className="block text-xs font-semibold mb-1">Menu Page Heading</label>
            <input
              type="text"
              value={menuDraft.title}
              onChange={(e) => setMenuDraft({ ...menuDraft, title: e.target.value })}
              className="h-10 w-full rounded-lg border border-[var(--rm-border)] px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Menu Page Subtitle</label>
            <textarea
              rows={2}
              value={menuDraft.subtitle}
              onChange={(e) => setMenuDraft({ ...menuDraft, subtitle: e.target.value })}
              className="w-full rounded-lg border border-[var(--rm-border)] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Delivery Notice Banner</label>
            <input
              type="text"
              value={menuDraft.bannerText}
              onChange={(e) => setMenuDraft({ ...menuDraft, bannerText: e.target.value })}
              className="h-10 w-full rounded-lg border border-[var(--rm-border)] px-3 text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Delivery Fee (INR)</label>
              <input
                type="number"
                min={0}
                value={menuDraft.deliveryFee}
                onChange={(e) => setMenuDraft({ ...menuDraft, deliveryFee: Number(e.target.value) })}
                className="h-10 w-full rounded-lg border border-[var(--rm-border)] px-3 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Free Delivery Above (INR)</label>
              <input
                type="number"
                min={0}
                value={menuDraft.freeDeliveryThreshold}
                onChange={(e) =>
                  setMenuDraft({ ...menuDraft, freeDeliveryThreshold: Number(e.target.value) })
                }
                className="h-10 w-full rounded-lg border border-[var(--rm-border)] px-3 text-sm tabular-nums"
              />
            </div>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={() => saveSection('menuPage', menuDraft, 'Menu page settings')}
            className="inline-flex h-10 items-center gap-2 rounded-xl px-5 text-sm font-semibold text-white disabled:opacity-60"
            style={{ backgroundColor: 'var(--rm-primary)' }}
          >
            <Save className="h-4 w-4" />
            <span>{saving ? 'Saving...' : 'Save Menu Settings'}</span>
          </button>
        </div>
      )}

      {/* CONTACT TAB */}
      {tab === 'contact' && (
        <div className="rounded-2xl border border-[var(--rm-border)] bg-white p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Business Name</label>
              <input
                type="text"
                value={contactDraft.businessName}
                onChange={(e) => setContactDraft({ ...contactDraft, businessName: e.target.value })}
                className="h-10 w-full rounded-lg border border-[var(--rm-border)] px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Email</label>
              <input
                type="email"
                value={contactDraft.email}
                onChange={(e) => setContactDraft({ ...contactDraft, email: e.target.value })}
                className="h-10 w-full rounded-lg border border-[var(--rm-border)] px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Display Phone Number</label>
              <input
                type="text"
                value={contactDraft.phone}
                onChange={(e) => setContactDraft({ ...contactDraft, phone: e.target.value })}
                className="h-10 w-full rounded-lg border border-[var(--rm-border)] px-3 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">WhatsApp Number (with country code)</label>
              <input
                type="text"
                value={contactDraft.whatsappNumber}
                onChange={(e) => setContactDraft({ ...contactDraft, whatsappNumber: e.target.value })}
                placeholder="919876543210"
                className="h-10 w-full rounded-lg border border-[var(--rm-border)] px-3 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Street Address</label>
              <input
                type="text"
                value={contactDraft.address}
                onChange={(e) => setContactDraft({ ...contactDraft, address: e.target.value })}
                className="h-10 w-full rounded-lg border border-[var(--rm-border)] px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">City, State &amp; PIN</label>
              <input
                type="text"
                value={contactDraft.cityLine}
                onChange={(e) => setContactDraft({ ...contactDraft, cityLine: e.target.value })}
                className="h-10 w-full rounded-lg border border-[var(--rm-border)] px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Instagram URL</label>
              <input
                type="url"
                value={contactDraft.instagramUrl}
                onChange={(e) => setContactDraft({ ...contactDraft, instagramUrl: e.target.value })}
                className="h-10 w-full rounded-lg border border-[var(--rm-border)] px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Facebook URL</label>
              <input
                type="url"
                value={contactDraft.facebookUrl}
                onChange={(e) => setContactDraft({ ...contactDraft, facebookUrl: e.target.value })}
                className="h-10 w-full rounded-lg border border-[var(--rm-border)] px-3 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold mb-1">YouTube URL</label>
              <input
                type="url"
                value={contactDraft.youtubeUrl}
                onChange={(e) => setContactDraft({ ...contactDraft, youtubeUrl: e.target.value })}
                className="h-10 w-full rounded-lg border border-[var(--rm-border)] px-3 text-sm"
              />
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-[var(--rm-border)]">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold">Opening Hours</label>
              <button
                type="button"
                onClick={() =>
                  setContactDraft({
                    ...contactDraft,
                    openingHours: [
                      ...contactDraft.openingHours,
                      { id: `hr-${Date.now()}`, days: 'Everyday', hours: '4:00 PM – 10:30 PM' },
                    ],
                  })
                }
                className="text-xs font-semibold text-[var(--rm-primary)] hover:underline"
              >
                + Add row
              </button>
            </div>
            {contactDraft.openingHours.map((h, idx) => (
              <div key={h.id} className="flex gap-2">
                <input
                  type="text"
                  value={h.days}
                  onChange={(e) => {
                    const next = [...contactDraft.openingHours];
                    next[idx] = { ...next[idx], days: e.target.value };
                    setContactDraft({ ...contactDraft, openingHours: next });
                  }}
                  className="h-9 flex-1 rounded-lg border border-[var(--rm-border)] px-3 text-sm"
                />
                <input
                  type="text"
                  value={h.hours}
                  onChange={(e) => {
                    const next = [...contactDraft.openingHours];
                    next[idx] = { ...next[idx], hours: e.target.value };
                    setContactDraft({ ...contactDraft, openingHours: next });
                  }}
                  className="h-9 flex-1 rounded-lg border border-[var(--rm-border)] px-3 text-sm tabular-nums"
                />
                <button
                  type="button"
                  onClick={() =>
                    setContactDraft({
                      ...contactDraft,
                      openingHours: contactDraft.openingHours.filter((_, i) => i !== idx),
                    })
                  }
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--rm-border)] text-red-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={() => saveSection('contact', contactDraft, 'Contact details')}
            className="inline-flex h-10 items-center gap-2 rounded-xl px-5 text-sm font-semibold text-white disabled:opacity-60"
            style={{ backgroundColor: 'var(--rm-primary)' }}
          >
            <Save className="h-4 w-4" />
            <span>{saving ? 'Saving...' : 'Save Contact Details'}</span>
          </button>
        </div>
      )}

      <MediaPickerModal
        open={Boolean(pickerTarget)}
        media={site.media}
        onClose={() => setPickerTarget(null)}
        onSelect={handlePickerSelect}
        onMediaChange={(media) => onSiteChange({ ...site, media })}
      />
    </div>
  );
}
