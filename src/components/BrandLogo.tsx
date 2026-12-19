import { useState } from 'react';
import { sanitizeSafeUrl } from '../lib/validation.ts';

interface BrandLogoProps {
  brandName: string;
  logoUrl?: string;
  inverted?: boolean;
  compact?: boolean;
}

export function BrandLogo({ brandName, logoUrl, inverted = false, compact = false }: BrandLogoProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const safeLogo = sanitizeSafeUrl(logoUrl, true);
  const showCustom = Boolean(safeLogo) && !imgFailed;

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      {showCustom ? (
        <img
          src={safeLogo}
          alt={brandName}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className={`${compact ? 'h-7 w-7' : 'h-8 w-8'} rounded-md object-cover shrink-0`}
        />
      ) : (
        <svg
          width={compact ? 28 : 32}
          height={compact ? 28 : 32}
          viewBox="0 0 36 36"
          fill="none"
          aria-hidden="true"
          className="shrink-0"
        >
          <rect
            width="36"
            height="36"
            rx="10"
            fill={inverted ? '#C8281E' : 'var(--rm-primary)'}
          />
          {/* Subtle rising steam strokes */}
          <path
            d="M14.2 10.2C13.6 8.9 14.9 7.8 14.3 6.5"
            stroke="#FAF7F2"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeOpacity="0.9"
          />
          <path
            d="M18.2 9.4C17.6 8.1 18.9 7 18.3 5.7"
            stroke="#FAF7F2"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeOpacity="0.95"
          />
          <path
            d="M22.2 10.2C21.6 8.9 22.9 7.8 22.3 6.5"
            stroke="#FAF7F2"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeOpacity="0.9"
          />
          {/* Geometric hand-pleated momo dome */}
          <path
            d="M7.5 23.2C7.5 16.5 12.1 12.2 18 12.2C23.9 12.2 28.5 16.5 28.5 23.2C28.5 25.1 26.9 26.5 24.9 26.5H11.1C9.1 26.5 7.5 25.1 7.5 23.2Z"
            fill="#FAF7F2"
          />
          <path
            d="M18 12.4V20.5"
            stroke="var(--rm-primary)"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M13.2 14.1L15.4 20.8"
            stroke="var(--rm-primary)"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <path
            d="M22.8 14.1L20.6 20.8"
            stroke="var(--rm-primary)"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      )}
      <span
        className={`font-display font-bold tracking-tight leading-none ${
          compact ? 'text-base' : 'text-[19px]'
        } ${inverted ? 'text-white' : 'text-[var(--rm-text)]'}`}
      >
        {brandName}
      </span>
    </span>
  );
}
