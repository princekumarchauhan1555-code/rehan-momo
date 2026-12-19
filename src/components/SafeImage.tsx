import { useState } from 'react';
import { CupSoda, Flame } from 'lucide-react';
import { sanitizeSafeUrl } from '../lib/validation.ts';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  category?: string;
}

export function SafeImage({ src, alt, className = '', category = '' }: SafeImageProps) {
  const [failed, setFailed] = useState(false);
  const safeSrc = sanitizeSafeUrl(src, true);

  if (!safeSrc || failed) {
    const isBeverage = category.toLowerCase().includes('beverage');
    return (
      <div
        className={`relative flex flex-col items-center justify-center overflow-hidden select-none ${
          isBeverage
            ? 'bg-gradient-to-br from-[#F3E9DC] via-[#FAF7F2] to-[#E9DFCE] text-[#5B4D42]'
            : 'bg-gradient-to-br from-[#2B2421] via-[#1E1A18] to-[#3A211C] text-[#FAF7F2]'
        } ${className}`}
        role="img"
        aria-label={alt}
      >
        <div
          className={`flex h-12 w-12 items-center justify-center rounded-full mb-2.5 ${
            isBeverage ? 'bg-[#C8281E]/10 text-[#C8281E]' : 'bg-white/10 text-[#F5C6A5]'
          }`}
        >
          {isBeverage ? <CupSoda className="h-6 w-6" /> : <Flame className="h-6 w-6" />}
        </div>
        <span className="px-4 text-center font-display text-sm font-semibold leading-snug max-w-[200px]">
          {alt}
        </span>
        <span
          className={`mt-1 text-[11px] tracking-wide ${
            isBeverage ? 'text-[#7B6E64]' : 'text-[#C8BCB3]'
          }`}
        >
          {isBeverage ? 'Served Chilled · 300 ml' : 'Fresh Kitchen Special'}
        </span>
      </div>
    );
  }

  return (
    <img
      src={safeSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      loading="lazy"
    />
  );
}
