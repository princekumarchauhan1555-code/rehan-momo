interface VegBadgeProps {
  isVeg: boolean;
  showLabel?: boolean;
}

export function VegBadge({ isVeg, showLabel = false }: VegBadgeProps) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0">
      <span
        className={`inline-flex h-3.5 w-3.5 items-center justify-center rounded-[3px] border ${
          isVeg ? 'border-[#15803D]' : 'border-[#B91C1C]'
        }`}
        title={isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
        aria-label={isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
      >
        <span
          className={`h-1.5 w-1.5 rounded-full ${isVeg ? 'bg-[#15803D]' : 'bg-[#B91C1C]'}`}
        />
      </span>
      {showLabel && (
        <span className="text-xs font-medium text-[var(--rm-muted)]">
          {isVeg ? 'Veg' : 'Non-Veg'}
        </span>
      )}
    </span>
  );
}
