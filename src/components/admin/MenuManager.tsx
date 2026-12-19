import { useMemo, useState, type FormEvent } from 'react';
import { Image as ImageIcon, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { api } from '../../lib/api.ts';
import { formatINR } from '../../lib/validation.ts';
import { SafeImage } from '../SafeImage.tsx';
import { VegBadge } from '../VegBadge.tsx';
import { MediaPickerModal } from './MediaPickerModal.tsx';
import type { MediaItem, MenuItem, SiteContent } from '../../types.ts';

interface MenuManagerProps {
  site: SiteContent;
  onSiteChange: (next: SiteContent) => void;
  onNotify: (msg: string) => void;
}

const EMPTY_FORM: Omit<MenuItem, 'id'> = {
  name: '',
  category: 'Steamed Momos',
  description: '',
  price: 90,
  isVeg: true,
  isBestseller: false,
  isAvailable: true,
  servingInfo: '8 pcs · Served with 2 chutneys',
  spiceLevel: 'Medium',
  imageUrl: '',
};

export function MenuManager({ site, onSiteChange, onNotify }: MenuManagerProps) {
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [editing, setEditing] = useState<MenuItem | null>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState<Omit<MenuItem, 'id'>>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [newCategory, setNewCategory] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return site.menuItems.filter((item) => {
      if (catFilter !== 'All' && item.category !== catFilter) return false;
      if (q && !item.name.toLowerCase().includes(q) && !item.category.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [site.menuItems, search, catFilter]);

  const openCreate = () => {
    setEditing(null);
    setForm({
      ...EMPTY_FORM,
      category: site.menuPage.categories[0] || 'Steamed Momos',
    });
    setError('');
    setCreating(true);
  };

  const openEdit = (item: MenuItem) => {
    setCreating(false);
    setEditing(item);
    setForm({
      name: item.name,
      category: item.category,
      description: item.description,
      price: item.price,
      isVeg: item.isVeg,
      isBestseller: item.isBestseller,
      isAvailable: item.isAvailable,
      servingInfo: item.servingInfo,
      spiceLevel: item.spiceLevel,
      imageUrl: item.imageUrl,
    });
    setError('');
  };

  const closeModal = () => {
    setCreating(false);
    setEditing(null);
    setError('');
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      if (editing) {
        const res = await api.updateMenuItem(editing.id, form);
        onSiteChange({
          ...site,
          menuItems: res.menuItems,
          menuPage: { ...site.menuPage, categories: res.categories },
        });
        onNotify(`Updated "${res.item.name}".`);
      } else {
        const res = await api.createMenuItem(form);
        onSiteChange({
          ...site,
          menuItems: res.menuItems,
          menuPage: { ...site.menuPage, categories: res.categories },
        });
        onNotify(`Added "${res.item.name}" to the menu.`);
      }
      closeModal();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save dish.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (item: MenuItem, field: 'isAvailable' | 'isBestseller') => {
    try {
      const res = await api.updateMenuItem(item.id, { ...item, [field]: !item[field] });
      onSiteChange({
        ...site,
        menuItems: res.menuItems,
        menuPage: { ...site.menuPage, categories: res.categories },
      });
      onNotify(`Updated ${item.name}.`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const handleDelete = async (item: MenuItem) => {
    try {
      const res = await api.deleteMenuItem(item.id);
      onSiteChange({ ...site, menuItems: res.menuItems });
      onNotify(`Deleted "${item.name}".`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  const handleAddCategory = async () => {
    const clean = newCategory.trim();
    if (!clean || site.menuPage.categories.includes(clean)) return;
    try {
      const nextCats = [...site.menuPage.categories, clean];
      const res = await api.updateSiteSection('menuPage', {
        ...site.menuPage,
        categories: nextCats,
      });
      onSiteChange(res.site);
      setNewCategory('');
      onNotify(`Category "${clean}" added.`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Could not add category.');
    }
  };

  const handleRemoveCategory = async (cat: string) => {
    if (site.menuItems.some((m) => m.category === cat)) {
      onNotify(`Move or delete dishes inside "${cat}" first.`);
      return;
    }
    try {
      const nextCats = site.menuPage.categories.filter((c) => c !== cat);
      const res = await api.updateSiteSection('menuPage', {
        ...site.menuPage,
        categories: nextCats,
      });
      onSiteChange(res.site);
      if (catFilter === cat) setCatFilter('All');
      onNotify(`Removed category "${cat}".`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Could not remove category.');
    }
  };

  const handleMediaChange = (media: MediaItem[]) => {
    onSiteChange({ ...site, media });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[var(--rm-text)]">
            Menu &amp; Categories
          </h2>
          <p className="text-sm text-[var(--rm-muted)]">
            Add, edit, price, mark bestsellers, or toggle stock for every item on the live menu.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-semibold text-white whitespace-nowrap shrink-0"
          style={{ backgroundColor: 'var(--rm-primary)' }}
        >
          <Plus className="h-4 w-4" />
          <span>Add Menu Item</span>
        </button>
      </div>

      {/* Category Manager */}
      <div className="rounded-2xl border border-[var(--rm-border)] bg-white p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="font-display text-sm font-bold text-[var(--rm-text)]">
            Categories ({site.menuPage.categories.length})
          </h3>
          <div className="flex gap-2">
            <input
              type="text"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              placeholder="New category name"
              className="h-8 rounded-lg border border-[var(--rm-border)] px-3 text-xs focus:border-[var(--rm-primary)] focus:outline-none"
            />
            <button
              type="button"
              onClick={handleAddCategory}
              className="h-8 rounded-lg bg-[var(--rm-charcoal)] px-3 text-xs font-semibold text-white hover:opacity-90"
            >
              Add
            </button>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {site.menuPage.categories.map((cat) => (
            <span
              key={cat}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--rm-border)] bg-[#FAF7F2] px-2.5 py-1 text-xs font-medium text-[var(--rm-text)]"
            >
              <span>{cat}</span>
              <button
                type="button"
                onClick={() => handleRemoveCategory(cat)}
                aria-label={`Remove ${cat}`}
                className="text-[var(--rm-muted)] hover:text-red-600"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--rm-muted)]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter dishes..."
            className="h-10 w-full rounded-xl border border-[var(--rm-border)] bg-white pl-9 pr-3 text-sm focus:border-[var(--rm-primary)] focus:outline-none"
          />
        </div>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="h-10 rounded-xl border border-[var(--rm-border)] bg-white px-3 text-sm focus:border-[var(--rm-primary)] focus:outline-none"
        >
          <option value="All">All Categories</option>
          {site.menuPage.categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {/* Product table */}
      <div className="overflow-x-auto rounded-2xl border border-[var(--rm-border)] bg-white">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-[var(--rm-border)] bg-[#FAF7F2] text-xs font-semibold text-[var(--rm-muted)]">
            <tr>
              <th className="px-4 py-3">Dish</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Bestseller</th>
              <th className="px-4 py-3">Availability</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--rm-border)]">
            {filtered.map((item) => (
              <tr key={item.id} className="hover:bg-[#FAF7F2]/60">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <SafeImage
                      src={item.imageUrl}
                      alt={item.name}
                      category={item.category}
                      className="h-11 w-14 rounded-lg object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <VegBadge isVeg={item.isVeg} />
                        <span className="font-semibold text-[var(--rm-text)] truncate">
                          {item.name}
                        </span>
                      </div>
                      <div className="text-xs text-[var(--rm-muted)] truncate max-w-[260px]">
                        {item.servingInfo}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-[var(--rm-muted)]">{item.category}</td>
                <td className="px-4 py-3 font-mono-num font-semibold text-[var(--rm-text)]">
                  {formatINR(item.price)}
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => handleToggle(item, 'isBestseller')}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                      item.isBestseller
                        ? 'bg-[#FDF0EE] text-[var(--rm-primary)]'
                        : 'bg-[var(--rm-surface-soft)] text-[var(--rm-muted)]'
                    }`}
                  >
                    {item.isBestseller ? 'Yes' : 'No'}
                  </button>
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => handleToggle(item, 'isAvailable')}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                      item.isAvailable
                        ? 'bg-[#ECFDF3] text-[#15803D]'
                        : 'bg-red-50 text-red-700'
                    }`}
                  >
                    {item.isAvailable ? 'Available' : 'Sold Out'}
                  </button>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(item)}
                      aria-label={`Edit ${item.name}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-[var(--rm-surface-soft)] text-[var(--rm-text)]"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item)}
                      aria-label={`Delete ${item.name}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-red-50 text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Modal */}
      {(creating || editing) && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 animate-rm-fade"
          role="dialog"
          aria-modal="true"
          onClick={closeModal}
        >
          <div
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-display text-xl font-bold text-[var(--rm-text)]">
                {editing ? 'Edit Menu Item' : 'Add Menu Item'}
              </h3>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close modal"
                className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-[var(--rm-surface-soft)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[var(--rm-text)] mb-1">
                    Dish Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="h-10 w-full rounded-lg border border-[var(--rm-border)] px-3 text-sm focus:border-[var(--rm-primary)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--rm-text)] mb-1">
                    Category *
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="h-10 w-full rounded-lg border border-[var(--rm-border)] bg-white px-3 text-sm focus:border-[var(--rm-primary)] focus:outline-none"
                  >
                    {site.menuPage.categories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--rm-text)] mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full rounded-lg border border-[var(--rm-border)] px-3 py-2 text-sm focus:border-[var(--rm-primary)] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[var(--rm-text)] mb-1">
                    Price (INR) *
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                    className="h-10 w-full rounded-lg border border-[var(--rm-border)] px-3 text-sm tabular-nums focus:border-[var(--rm-primary)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--rm-text)] mb-1">
                    Spice Level
                  </label>
                  <select
                    value={form.spiceLevel}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        spiceLevel: e.target.value as 'Mild' | 'Medium' | 'Spicy',
                      })
                    }
                    className="h-10 w-full rounded-lg border border-[var(--rm-border)] bg-white px-3 text-sm focus:border-[var(--rm-primary)] focus:outline-none"
                  >
                    <option value="Mild">Mild</option>
                    <option value="Medium">Medium</option>
                    <option value="Spicy">Spicy</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--rm-text)] mb-1">
                    Serving Info
                  </label>
                  <input
                    type="text"
                    value={form.servingInfo}
                    onChange={(e) => setForm({ ...form, servingInfo: e.target.value })}
                    placeholder="8 pcs"
                    className="h-10 w-full rounded-lg border border-[var(--rm-border)] px-3 text-sm focus:border-[var(--rm-primary)] focus:outline-none"
                  />
                </div>
              </div>

              {/* Photo selector */}
              <div>
                <label className="block text-xs font-semibold text-[var(--rm-text)] mb-1.5">
                  Food Photo
                </label>
                <div className="flex items-center gap-3">
                  <SafeImage
                    src={form.imageUrl}
                    alt={form.name || 'Preview'}
                    category={form.category}
                    className="h-16 w-20 rounded-xl border border-[var(--rm-border)] object-cover shrink-0"
                  />
                  <div className="flex-1 space-y-2">
                    <button
                      type="button"
                      onClick={() => setPickerOpen(true)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--rm-border)] bg-[#FAF7F2] px-3 text-xs font-semibold text-[var(--rm-text)] hover:bg-[var(--rm-surface-soft)]"
                    >
                      <ImageIcon className="h-3.5 w-3.5" />
                      <span>Choose / Upload from Media Library</span>
                    </button>
                    <input
                      type="text"
                      value={form.imageUrl}
                      onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                      placeholder="Or leave empty for styled card"
                      className="h-8 w-full rounded-lg border border-[var(--rm-border)] px-2.5 text-xs focus:border-[var(--rm-primary)] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Checkboxes */}
              <div className="flex flex-wrap gap-5 pt-1 text-sm">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isVeg}
                    onChange={(e) => setForm({ ...form, isVeg: e.target.checked })}
                    className="h-4 w-4 accent-[#15803D]"
                  />
                  <span>Vegetarian</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isBestseller}
                    onChange={(e) => setForm({ ...form, isBestseller: e.target.checked })}
                    className="h-4 w-4 accent-[#C8281E]"
                  />
                  <span>Bestseller</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isAvailable}
                    onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })}
                    className="h-4 w-4 accent-[#15803D]"
                  />
                  <span>Available</span>
                </label>
              </div>

              {error && (
                <p className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
                  {error}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-3 border-t border-[var(--rm-border)]">
                <button
                  type="button"
                  onClick={closeModal}
                  className="h-10 rounded-xl border border-[var(--rm-border)] px-4 text-sm font-medium text-[var(--rm-text)] hover:bg-[var(--rm-surface-soft)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="h-10 rounded-xl px-5 text-sm font-semibold text-white disabled:opacity-60"
                  style={{ backgroundColor: 'var(--rm-primary)' }}
                >
                  {saving ? 'Saving...' : editing ? 'Save Changes' : 'Add Dish'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <MediaPickerModal
        open={pickerOpen}
        media={site.media}
        currentUrl={form.imageUrl}
        onClose={() => setPickerOpen(false)}
        onSelect={(url) => setForm({ ...form, imageUrl: url })}
        onMediaChange={handleMediaChange}
      />
    </div>
  );
}
