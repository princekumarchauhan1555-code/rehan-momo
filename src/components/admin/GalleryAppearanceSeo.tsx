import { useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Image as ImageIcon,
  MailOpen,
  Plus,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import { api } from '../../lib/api.ts';
import { BODY_FONT_OPTIONS, DISPLAY_FONT_OPTIONS } from '../../lib/defaultData.ts';
import { SafeImage } from '../SafeImage.tsx';
import { MediaPickerModal } from './MediaPickerModal.tsx';
import type { ContactMessage, GalleryItem, SiteContent } from '../../types.ts';

/* ---------------- GALLERY MANAGER ---------------- */
export function GalleryManager({
  site,
  onSiteChange,
  onNotify,
}: {
  site: SiteContent;
  onSiteChange: (next: SiteContent) => void;
  onNotify: (msg: string) => void;
}) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Steamed Momos');
  const [caption, setCaption] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !imageUrl.trim()) return;
    setSaving(true);
    try {
      const res = await api.createGalleryItem({
        title: title.trim(),
        category: category.trim() || 'Gallery',
        caption: caption.trim(),
        imageUrl: imageUrl.trim(),
        featured: true,
      });
      onSiteChange({ ...site, gallery: res.gallery });
      setTitle('');
      setCaption('');
      setImageUrl('');
      onNotify('Gallery photo added.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to add photo.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: GalleryItem) => {
    try {
      const res = await api.deleteGalleryItem(item.id);
      onSiteChange({ ...site, gallery: res.gallery });
      onNotify(`Removed "${item.title}".`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to remove.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-[var(--rm-text)]">
          Gallery Manager
        </h2>
        <p className="text-sm text-[var(--rm-muted)]">
          Upload or reuse brand photography shown on the Homepage strip and Gallery page.
        </p>
      </div>

      <form
        onSubmit={handleAdd}
        className="rounded-2xl border border-[var(--rm-border)] bg-white p-5 space-y-4"
      >
        <h3 className="font-display text-sm font-bold text-[var(--rm-text)]">Add New Photo</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Photo title (e.g. Spicy Red Chutney)"
            className="h-10 rounded-lg border border-[var(--rm-border)] px-3 text-sm"
          />
          <input
            type="text"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Category (e.g. Kurkure Momos)"
            className="h-10 rounded-lg border border-[var(--rm-border)] px-3 text-sm"
          />
        </div>
        <input
          type="text"
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder="Short caption (optional)"
          className="h-10 w-full rounded-lg border border-[var(--rm-border)] px-3 text-sm"
        />
        <div className="flex flex-wrap items-center gap-3">
          {imageUrl && (
            <SafeImage
              src={imageUrl}
              alt="Selected"
              className="h-14 w-20 rounded-lg border border-[var(--rm-border)] object-cover"
            />
          )}
          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-[var(--rm-border)] bg-[#FAF7F2] px-4 text-xs font-semibold hover:bg-[var(--rm-surface-soft)]"
          >
            <ImageIcon className="h-4 w-4" />
            <span>{imageUrl ? 'Change Photo' : 'Pick / Upload Photo'}</span>
          </button>
          <button
            type="submit"
            disabled={saving || !imageUrl || !title.trim()}
            className="inline-flex h-10 items-center gap-2 rounded-lg px-5 text-xs font-semibold text-white disabled:opacity-50"
            style={{ backgroundColor: 'var(--rm-primary)' }}
          >
            <Plus className="h-4 w-4" />
            <span>{saving ? 'Adding...' : 'Add to Gallery'}</span>
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {site.gallery.map((item) => (
          <div
            key={item.id}
            className="overflow-hidden rounded-2xl border border-[var(--rm-border)] bg-white flex flex-col"
          >
            <div className="aspect-[4/3] w-full overflow-hidden">
              <SafeImage
                src={item.imageUrl}
                alt={item.title}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="p-4 flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[11px] text-[var(--rm-muted)]">{item.category}</div>
                <div className="font-display text-sm font-bold text-[var(--rm-text)] truncate">
                  {item.title}
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleDelete(item)}
                aria-label={`Delete ${item.title}`}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <MediaPickerModal
        open={pickerOpen}
        media={site.media}
        currentUrl={imageUrl}
        onClose={() => setPickerOpen(false)}
        onSelect={setImageUrl}
        onMediaChange={(media) => onSiteChange({ ...site, media })}
      />
    </div>
  );
}

/* ---------------- APPEARANCE & FOOTER ---------------- */
export function AppearanceFooterEditor({
  site,
  onSiteChange,
  onNotify,
}: {
  site: SiteContent;
  onSiteChange: (next: SiteContent) => void;
  onNotify: (msg: string) => void;
}) {
  const [appDraft, setAppDraft] = useState(site.appearance);
  const [footerDraft, setFooterDraft] = useState(site.footer);
  const [saving, setSaving] = useState(false);
  const [logoPickerOpen, setLogoPickerOpen] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.updateSiteSection('appearance', appDraft);
      const res = await api.updateSiteSection('footer', footerDraft);
      onSiteChange(res.site);
      onNotify('Appearance & Footer settings updated live.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-[var(--rm-text)]">
          Appearance &amp; Footer
        </h2>
        <p className="text-sm text-[var(--rm-muted)]">
          Control logo, colors, typography, homepage section visibility, banners, and footer links.
        </p>
      </div>

      <div className="rounded-2xl border border-[var(--rm-border)] bg-white p-6 space-y-5">
        <h3 className="font-display text-base font-bold">Brand Identity &amp; Logo</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Brand Name</label>
            <input
              type="text"
              value={appDraft.brandName}
              onChange={(e) => setAppDraft({ ...appDraft, brandName: e.target.value })}
              className="h-10 w-full rounded-lg border border-[var(--rm-border)] px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Brand Tagline</label>
            <input
              type="text"
              value={appDraft.tagline}
              onChange={(e) => setAppDraft({ ...appDraft, tagline: e.target.value })}
              className="h-10 w-full rounded-lg border border-[var(--rm-border)] px-3 text-sm"
            />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {appDraft.logoUrl ? (
            <SafeImage
              src={appDraft.logoUrl}
              alt="Custom logo"
              className="h-12 w-12 rounded-xl border border-[var(--rm-border)] object-cover"
            />
          ) : (
            <span className="text-xs text-[var(--rm-muted)]">Using original geometric REHAN MOMO mark</span>
          )}
          <button
            type="button"
            onClick={() => setLogoPickerOpen(true)}
            className="h-9 rounded-lg border border-[var(--rm-border)] bg-[#FAF7F2] px-3.5 text-xs font-semibold"
          >
            Upload / Pick Custom Logo
          </button>
          {appDraft.logoUrl && (
            <button
              type="button"
              onClick={() => setAppDraft({ ...appDraft, logoUrl: '' })}
              className="text-xs font-medium text-red-600 hover:underline"
            >
              Reset to Default Emblem
            </button>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-[var(--rm-border)] bg-white p-6 space-y-5">
        <h3 className="font-display text-base font-bold">Colors &amp; Typography</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {(
            [
              ['primaryColor', 'Primary Accent'],
              ['bgColor', 'Canvas Cream'],
              ['surfaceColor', 'Card White'],
              ['textColor', 'Charcoal Text'],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="space-y-1.5 block">
              <span className="text-xs font-semibold text-[var(--rm-text)]">{label}</span>
              <div className="flex items-center gap-2 rounded-lg border border-[var(--rm-border)] p-1.5 bg-[#FAF7F2]">
                <input
                  type="color"
                  value={appDraft[key]}
                  onChange={(e) => setAppDraft({ ...appDraft, [key]: e.target.value })}
                  className="h-7 w-9 rounded border-0 bg-transparent cursor-pointer"
                />
                <span className="font-mono-num text-xs text-[var(--rm-muted)]">{appDraft[key]}</span>
              </div>
            </label>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Display Font</label>
            <select
              value={appDraft.displayFont}
              onChange={(e) => setAppDraft({ ...appDraft, displayFont: e.target.value })}
              className="h-10 w-full rounded-lg border border-[var(--rm-border)] bg-white px-3 text-sm"
            >
              {DISPLAY_FONT_OPTIONS.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Body Font</label>
            <select
              value={appDraft.bodyFont}
              onChange={(e) => setAppDraft({ ...appDraft, bodyFont: e.target.value })}
              className="h-10 w-full rounded-lg border border-[var(--rm-border)] bg-white px-3 text-sm"
            >
              {BODY_FONT_OPTIONS.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-[var(--rm-border)] bg-white p-6 space-y-4">
        <h3 className="font-display text-base font-bold">Announcement Bar &amp; Section Visibility</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold mb-1">Top Announcement Text</label>
            <input
              type="text"
              value={appDraft.announcementText}
              onChange={(e) => setAppDraft({ ...appDraft, announcementText: e.target.value })}
              className="h-10 w-full rounded-lg border border-[var(--rm-border)] px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Link Path</label>
            <input
              type="text"
              value={appDraft.announcementLink}
              onChange={(e) => setAppDraft({ ...appDraft, announcementLink: e.target.value })}
              className="h-10 w-full rounded-lg border border-[var(--rm-border)] px-3 text-sm font-mono-num"
            />
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2 text-sm">
          {(
            [
              ['announcementVisible', 'Announcement Bar'],
              ['heroSectionVisible', 'Hero Section'],
              ['bestsellersVisible', 'Bestselling Momos'],
              ['whyChooseVisible', 'Why Choose Section'],
              ['specialitiesVisible', 'Our Specialities'],
              ['testimonialsVisible', 'Testimonials'],
              ['galleryVisible', 'Homepage Gallery'],
              ['locationVisible', 'Location & Map'],
              ['floatingWhatsappVisible', 'Floating WhatsApp'],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={appDraft[key]}
                onChange={(e) => setAppDraft({ ...appDraft, [key]: e.target.checked })}
                className="h-4 w-4 accent-[#C8281E]"
              />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Footer editor */}
      <div className="rounded-2xl border border-[var(--rm-border)] bg-white p-6 space-y-4">
        <h3 className="font-display text-base font-bold">Footer Content &amp; Links</h3>
        <div>
          <label className="block text-xs font-semibold mb-1">Footer Brand Description</label>
          <textarea
            rows={2}
            value={footerDraft.description}
            onChange={(e) => setFooterDraft({ ...footerDraft, description: e.target.value })}
            className="w-full rounded-lg border border-[var(--rm-border)] px-3 py-2 text-sm"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Copyright Text</label>
            <input
              type="text"
              value={footerDraft.copyrightText}
              onChange={(e) => setFooterDraft({ ...footerDraft, copyrightText: e.target.value })}
              className="h-10 w-full rounded-lg border border-[var(--rm-border)] px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Admin Link Label</label>
            <input
              type="text"
              value={footerDraft.adminLinkLabel}
              onChange={(e) => setFooterDraft({ ...footerDraft, adminLinkLabel: e.target.value })}
              className="h-10 w-full rounded-lg border border-[var(--rm-border)] px-3 text-sm"
            />
          </div>
        </div>
        <div className="flex flex-wrap gap-6 text-sm">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={footerDraft.showHours}
              onChange={(e) => setFooterDraft({ ...footerDraft, showHours: e.target.checked })}
              className="h-4 w-4 accent-[#C8281E]"
            />
            <span>Show Opening Hours</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={footerDraft.showSocials}
              onChange={(e) => setFooterDraft({ ...footerDraft, showSocials: e.target.checked })}
              className="h-4 w-4 accent-[#C8281E]"
            />
            <span>Show Social Icons</span>
          </label>
        </div>

        <div className="space-y-2 pt-2 border-t border-[var(--rm-border)]">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold">Footer Menu Links</label>
            <button
              type="button"
              onClick={() =>
                setFooterDraft({
                  ...footerDraft,
                  quickLinks: [
                    ...footerDraft.quickLinks,
                    { id: `fl-${Date.now()}`, label: 'New Link', path: '/' },
                  ],
                })
              }
              className="text-xs font-semibold text-[var(--rm-primary)] hover:underline"
            >
              + Add link
            </button>
          </div>
          {footerDraft.quickLinks.map((l, idx) => (
            <div key={l.id} className="flex gap-2">
              <input
                type="text"
                value={l.label}
                onChange={(e) => {
                  const next = [...footerDraft.quickLinks];
                  next[idx] = { ...next[idx], label: e.target.value };
                  setFooterDraft({ ...footerDraft, quickLinks: next });
                }}
                className="h-9 flex-1 rounded-lg border border-[var(--rm-border)] px-3 text-sm"
              />
              <input
                type="text"
                value={l.path}
                onChange={(e) => {
                  const next = [...footerDraft.quickLinks];
                  next[idx] = { ...next[idx], path: e.target.value };
                  setFooterDraft({ ...footerDraft, quickLinks: next });
                }}
                className="h-9 flex-1 rounded-lg border border-[var(--rm-border)] px-3 text-sm font-mono-num"
              />
              <button
                type="button"
                onClick={() =>
                  setFooterDraft({
                    ...footerDraft,
                    quickLinks: footerDraft.quickLinks.filter((_, i) => i !== idx),
                  })
                }
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--rm-border)] text-red-600"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <button
        type="button"
        disabled={saving}
        onClick={handleSave}
        className="inline-flex h-11 items-center gap-2 rounded-xl px-6 text-sm font-semibold text-white disabled:opacity-60"
        style={{ backgroundColor: 'var(--rm-primary)' }}
      >
        <Save className="h-4 w-4" />
        <span>{saving ? 'Saving...' : 'Save Appearance & Footer'}</span>
      </button>

      <MediaPickerModal
        open={logoPickerOpen}
        media={site.media}
        currentUrl={appDraft.logoUrl}
        onClose={() => setLogoPickerOpen(false)}
        onSelect={(url) => setAppDraft({ ...appDraft, logoUrl: url })}
        onMediaChange={(media) => onSiteChange({ ...site, media })}
      />
    </div>
  );
}

/* ---------------- MEDIA LIBRARY ---------------- */
export function MediaLibraryManager({
  site,
  onSiteChange,
  onNotify,
}: {
  site: SiteContent;
  onSiteChange: (next: SiteContent) => void;
  onNotify: (msg: string) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [copiedId, setCopiedId] = useState('');
  const [externalName, setExternalName] = useState('');
  const [externalUrl, setExternalUrl] = useState('');

  const handleUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      onNotify('Image must be smaller than 4 MB.');
      return;
    }
    setUploading(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Read failed'));
        reader.readAsDataURL(file);
      });
      const res = await api.uploadMedia(file.name.replace(/\.[^.]+$/, ''), dataUrl);
      onSiteChange({ ...site, media: res.media });
      onNotify('Image uploaded to media library.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleAddUrl = async () => {
    if (!externalUrl.trim()) return;
    try {
      const res = await api.addMediaUrl(externalName.trim() || 'Linked Image', externalUrl.trim());
      onSiteChange({ ...site, media: res.media });
      setExternalName('');
      setExternalUrl('');
      onNotify('Image URL added to library.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Invalid URL.');
    }
  };

  const handleCopy = async (id: string, url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      setTimeout(() => setCopiedId(''), 1500);
    } catch {
      onNotify('Copy failed.');
    }
  };

  const handleDelete = async (id: string, name: string) => {
    try {
      const res = await api.deleteMedia(id);
      onSiteChange({ ...site, media: res.media });
      onNotify(`Deleted "${name}".`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-[var(--rm-text)]">Media Library</h2>
        <p className="text-sm text-[var(--rm-muted)]">
          Upload photos once and reuse them across menu items, banners, gallery, and SEO cards.
        </p>
      </div>

      <div className="rounded-2xl border border-[var(--rm-border)] bg-white p-5 space-y-4">
        <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl px-5 text-sm font-semibold text-white" style={{ backgroundColor: 'var(--rm-primary)' }}>
          <Upload className="h-4 w-4" />
          <span>{uploading ? 'Uploading...' : 'Upload Image (max 4 MB)'}</span>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            onChange={handleUpload}
            className="hidden"
          />
        </label>

        <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-[var(--rm-border)]">
          <input
            type="text"
            value={externalName}
            onChange={(e) => setExternalName(e.target.value)}
            placeholder="Label"
            className="h-10 sm:w-44 rounded-lg border border-[var(--rm-border)] px-3 text-sm"
          />
          <input
            type="url"
            value={externalUrl}
            onChange={(e) => setExternalUrl(e.target.value)}
            placeholder="Or add https:// image URL"
            className="h-10 flex-1 rounded-lg border border-[var(--rm-border)] px-3 text-sm"
          />
          <button
            type="button"
            onClick={handleAddUrl}
            className="h-10 rounded-lg bg-[var(--rm-charcoal)] px-4 text-sm font-semibold text-white"
          >
            Add URL
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {site.media.map((m) => (
          <div
            key={m.id}
            className="overflow-hidden rounded-2xl border border-[var(--rm-border)] bg-white flex flex-col"
          >
            <div className="aspect-[4/3] w-full overflow-hidden bg-[#EFE8DE]">
              <SafeImage src={m.url} alt={m.name} className="h-full w-full object-cover" />
            </div>
            <div className="p-3 space-y-2">
              <div className="truncate text-xs font-semibold text-[var(--rm-text)]">{m.name}</div>
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => handleCopy(m.id, m.url)}
                  className="inline-flex h-7 items-center gap-1 rounded-md border border-[var(--rm-border)] px-2 text-[11px] font-medium hover:bg-[var(--rm-surface-soft)]"
                >
                  {copiedId === m.id ? <Check className="h-3 w-3 text-[#15803D]" /> : <Copy className="h-3 w-3" />}
                  <span>{copiedId === m.id ? 'Copied' : 'URL'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(m.id, m.name)}
                  aria-label={`Delete ${m.name}`}
                  className="flex h-7 w-7 items-center justify-center rounded-md text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------- SEO & INQUIRIES & SECURITY ---------------- */
export function SeoAndMessagesManager({
  site,
  messages,
  envManaged,
  onSiteChange,
  onMessagesChange,
  onNotify,
}: {
  site: SiteContent;
  messages: ContactMessage[];
  envManaged: boolean;
  onSiteChange: (next: SiteContent) => void;
  onMessagesChange: (next: ContactMessage[]) => void;
  onNotify: (msg: string) => void;
}) {
  const [seoDraft, setSeoDraft] = useState(site.seo);
  const [saving, setSaving] = useState(false);
  const [ogPickerOpen, setOgPickerOpen] = useState(false);
  const [curPass, setCurPass] = useState('');
  const [newPass, setNewPass] = useState('');

  const handleSaveSeo = async () => {
    setSaving(true);
    try {
      const res = await api.updateSiteSection('seo', seoDraft);
      onSiteChange(res.site);
      onNotify('SEO settings saved.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleMarkRead = async (msg: ContactMessage) => {
    try {
      await api.markMessageRead(msg.id, !msg.read);
      onMessagesChange(messages.map((m) => (m.id === msg.id ? { ...m, read: !m.read } : m)));
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const handleDeleteMsg = async (id: string) => {
    try {
      const res = await api.deleteMessage(id);
      onMessagesChange(res.messages);
      onNotify('Inquiry deleted.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  const handlePasswordChange = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await api.changePassword(curPass, newPass);
      setCurPass('');
      setNewPass('');
      onNotify('Admin password updated successfully.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Password change failed.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-[var(--rm-text)]">
          SEO, Inquiries &amp; Security
        </h2>
        <p className="text-sm text-[var(--rm-muted)]">
          Manage search metadata, sitemap/robots.txt, customer messages, and your admin password.
        </p>
      </div>

      {/* SEO Card */}
      <div className="rounded-2xl border border-[var(--rm-border)] bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-display text-base font-bold">Search Engine Optimization (SEO)</h3>
          <div className="flex items-center gap-3 text-xs">
            <a
              href="/sitemap.xml"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-[var(--rm-primary)] hover:underline"
            >
              <span>sitemap.xml</span>
              <ExternalLink className="h-3 w-3" />
            </a>
            <a
              href="/robots.txt"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-[var(--rm-primary)] hover:underline"
            >
              <span>robots.txt</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Default Meta Title</label>
            <input
              type="text"
              value={seoDraft.metaTitle}
              onChange={(e) => setSeoDraft({ ...seoDraft, metaTitle: e.target.value })}
              className="h-10 w-full rounded-lg border border-[var(--rm-border)] px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Default Meta Description</label>
            <textarea
              rows={2}
              value={seoDraft.metaDescription}
              onChange={(e) => setSeoDraft({ ...seoDraft, metaDescription: e.target.value })}
              className="w-full rounded-lg border border-[var(--rm-border)] px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Canonical Base URL (Optional)</label>
              <input
                type="url"
                value={seoDraft.canonicalBaseUrl}
                onChange={(e) => setSeoDraft({ ...seoDraft, canonicalBaseUrl: e.target.value })}
                placeholder="https://rehanmomo.in"
                className="h-10 w-full rounded-lg border border-[var(--rm-border)] px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">robots.txt Disallow Paths</label>
              <textarea
                rows={2}
                value={seoDraft.robotsDisallowPaths}
                onChange={(e) => setSeoDraft({ ...seoDraft, robotsDisallowPaths: e.target.value })}
                className="w-full rounded-lg border border-[var(--rm-border)] px-3 py-1.5 text-xs font-mono-num"
              />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <SafeImage
              src={seoDraft.ogImage}
              alt="Social share card preview"
              className="h-14 w-24 rounded-lg border border-[var(--rm-border)] object-cover"
            />
            <button
              type="button"
              onClick={() => setOgPickerOpen(true)}
              className="h-9 rounded-lg border border-[var(--rm-border)] bg-[#FAF7F2] px-3.5 text-xs font-semibold"
            >
              Change Social Share Image
            </button>
            <label className="inline-flex items-center gap-2 text-sm cursor-pointer ml-auto">
              <input
                type="checkbox"
                checked={seoDraft.sitemapEnabled}
                onChange={(e) => setSeoDraft({ ...seoDraft, sitemapEnabled: e.target.checked })}
                className="h-4 w-4 accent-[#C8281E]"
              />
              <span>Enable sitemap.xml</span>
            </label>
          </div>
        </div>

        <button
          type="button"
          disabled={saving}
          onClick={handleSaveSeo}
          className="inline-flex h-10 items-center gap-2 rounded-xl px-5 text-sm font-semibold text-white disabled:opacity-60"
          style={{ backgroundColor: 'var(--rm-primary)' }}
        >
          <Save className="h-4 w-4" />
          <span>{saving ? 'Saving...' : 'Save SEO Settings'}</span>
        </button>
      </div>

      {/* Customer Inquiries */}
      <div className="rounded-2xl border border-[var(--rm-border)] bg-white p-6 space-y-4">
        <h3 className="font-display text-base font-bold">
          Contact Form Inquiries ({messages.length})
        </h3>
        {messages.length === 0 ? (
          <p className="text-sm text-[var(--rm-muted)]">No messages received yet.</p>
        ) : (
          <div className="space-y-3">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`rounded-xl border p-4 space-y-2 ${
                  msg.read ? 'border-[var(--rm-border)] bg-[#FAF7F2]/40' : 'border-[var(--rm-primary)]/40 bg-[#FDF7F6]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-sm font-semibold text-[var(--rm-text)]">
                    {msg.name}{' '}
                    <span className="text-xs font-normal text-[var(--rm-muted)]">
                      {msg.mobile && `· ${msg.mobile}`} {msg.email && `· ${msg.email}`}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleMarkRead(msg)}
                      className="inline-flex h-7 items-center gap-1 rounded-md border border-[var(--rm-border)] bg-white px-2 text-[11px] font-medium"
                    >
                      <MailOpen className="h-3 w-3" />
                      <span>{msg.read ? 'Mark Unread' : 'Mark Read'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteMsg(msg.id)}
                      className="flex h-7 w-7 items-center justify-center rounded-md text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <p className="text-sm text-[var(--rm-text)] whitespace-pre-wrap">{msg.message}</p>
                <p className="text-[11px] text-[var(--rm-muted)]">
                  {new Date(msg.createdAt).toLocaleString('en-IN')}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Password change */}
      <div className="rounded-2xl border border-[var(--rm-border)] bg-white p-6 space-y-4">
        <h3 className="font-display text-base font-bold">Admin Password</h3>
        {envManaged ? (
          <p className="text-sm text-[var(--rm-muted)]">
            Admin login credentials are managed via the <code>ADMIN_EMAIL</code> and <code>ADMIN_PASSWORD</code> environment secrets.
          </p>
        ) : (
          <form onSubmit={handlePasswordChange} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="password"
              required
              value={curPass}
              onChange={(e) => setCurPass(e.target.value)}
              placeholder="Current password"
              className="h-10 rounded-lg border border-[var(--rm-border)] px-3 text-sm"
            />
            <input
              type="password"
              required
              minLength={8}
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
              placeholder="New password (min 8 chars)"
              className="h-10 rounded-lg border border-[var(--rm-border)] px-3 text-sm"
            />
            <button
              type="submit"
              className="h-10 rounded-lg bg-[var(--rm-charcoal)] px-4 text-sm font-semibold text-white"
            >
              Update Password
            </button>
          </form>
        )}
      </div>

      <MediaPickerModal
        open={ogPickerOpen}
        media={site.media}
        currentUrl={seoDraft.ogImage}
        onClose={() => setOgPickerOpen(false)}
        onSelect={(url) => setSeoDraft({ ...seoDraft, ogImage: url })}
        onMediaChange={(media) => onSiteChange({ ...site, media })}
      />
    </div>
  );
}
