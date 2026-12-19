import { useState, type ChangeEvent } from 'react';
import { Check, Link2, Upload, X } from 'lucide-react';
import { api } from '../../lib/api.ts';
import { SafeImage } from '../SafeImage.tsx';
import type { MediaItem } from '../../types.ts';

interface MediaPickerModalProps {
  open: boolean;
  media: MediaItem[];
  currentUrl?: string;
  onClose: () => void;
  onSelect: (url: string) => void;
  onMediaChange: (nextMedia: MediaItem[]) => void;
}

export function MediaPickerModal({
  open,
  media,
  currentUrl,
  onClose,
  onSelect,
  onMediaChange,
}: MediaPickerModalProps) {
  const [uploading, setUploading] = useState(false);
  const [externalUrl, setExternalUrl] = useState('');
  const [externalName, setExternalName] = useState('');
  const [error, setError] = useState('');

  if (!open) return null;

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    if (file.size > 4 * 1024 * 1024) {
      setError('Image must be smaller than 4 MB.');
      return;
    }
    setUploading(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Failed to read image file.'));
        reader.readAsDataURL(file);
      });
      const baseName = file.name.replace(/\.[^.]+$/, '') || 'Uploaded Photo';
      const res = await api.uploadMedia(baseName, dataUrl);
      onMediaChange(res.media);
      onSelect(res.item.url);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleAddExternal = async () => {
    if (!externalUrl.trim()) return;
    setError('');
    setUploading(true);
    try {
      const res = await api.addMediaUrl(externalName.trim() || 'Linked Image', externalUrl.trim());
      onMediaChange(res.media);
      setExternalUrl('');
      setExternalName('');
      onSelect(res.item.url);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add URL.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/55 p-4 animate-rm-fade"
      role="dialog"
      aria-modal="true"
      aria-label="Choose Image from Media Library"
      onClick={onClose}
    >
      <div
        className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[var(--rm-border)] px-5 py-4">
          <h3 className="font-display text-lg font-bold text-[var(--rm-text)]">
            Select or Upload Image
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close media picker"
            className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-[var(--rm-surface-soft)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="border-b border-[var(--rm-border)] bg-[#FAF7F2] px-5 py-4 space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg bg-[var(--rm-primary)] px-4 text-xs font-semibold text-white hover:opacity-95">
              <Upload className="h-3.5 w-3.5" />
              <span>{uploading ? 'Uploading...' : 'Upload Photo (PNG/JPG/WebP)'}</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={handleFile}
                disabled={uploading}
                className="hidden"
              />
            </label>
            <span className="text-xs text-[var(--rm-muted)]">Max 4 MB</span>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={externalName}
              onChange={(e) => setExternalName(e.target.value)}
              placeholder="Label (optional)"
              className="h-9 sm:w-40 rounded-lg border border-[var(--rm-border)] bg-white px-3 text-xs focus:border-[var(--rm-primary)] focus:outline-none"
            />
            <input
              type="url"
              value={externalUrl}
              onChange={(e) => setExternalUrl(e.target.value)}
              placeholder="Or paste https:// image URL"
              className="h-9 flex-1 rounded-lg border border-[var(--rm-border)] bg-white px-3 text-xs focus:border-[var(--rm-primary)] focus:outline-none"
            />
            <button
              type="button"
              onClick={handleAddExternal}
              disabled={uploading || !externalUrl.trim()}
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-[var(--rm-border)] bg-white px-3.5 text-xs font-semibold text-[var(--rm-text)] hover:bg-[var(--rm-surface-soft)] disabled:opacity-50"
            >
              <Link2 className="h-3.5 w-3.5" />
              <span>Use URL</span>
            </button>
          </div>

          {error && (
            <p className="text-xs font-medium text-red-700">{error}</p>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {media.length === 0 ? (
            <p className="py-12 text-center text-sm text-[var(--rm-muted)]">
              No media images yet. Upload your first photo above.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {media.map((m) => {
                const selected = currentUrl === m.url;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      onSelect(m.url);
                      onClose();
                    }}
                    className={`group relative overflow-hidden rounded-xl border text-left transition-all ${
                      selected
                        ? 'border-[var(--rm-primary)] ring-2 ring-[var(--rm-primary)]/30'
                        : 'border-[var(--rm-border)] hover:border-[var(--rm-charcoal)]'
                    }`}
                  >
                    <div className="aspect-[4/3] w-full bg-[#EFE9DF] overflow-hidden">
                      <SafeImage
                        src={m.url}
                        alt={m.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    {selected && (
                      <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-[var(--rm-primary)] text-white">
                        <Check className="h-3 w-3" />
                      </span>
                    )}
                    <div className="truncate px-2.5 py-2 text-[11px] font-medium text-[var(--rm-text)] bg-white">
                      {m.name}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
