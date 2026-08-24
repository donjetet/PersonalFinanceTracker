import { cn } from '@/lib/utils';
import { resolveCategoryIcon } from '@/lib/categoryIcons';

interface CategoryIconProps {
  icon?: string | null;
  name: string;
  color?: string | null;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const BOX = {
  sm: 'h-6 w-6 rounded',
  md: 'h-8 w-8 rounded-md',
  lg: 'h-10 w-10 rounded-md',
} as const;

const GLYPH = {
  sm: 'h-3.5 w-3.5',
  md: 'h-4 w-4',
  lg: 'h-5 w-5',
} as const;

const FALLBACK_COLOR = '#6b7382';

/**
 * Category avatar: the category's icon on a tint of its own colour. The colour
 * is decoration only, the name always travels with it in the surrounding UI.
 */
export function CategoryIcon({
  icon,
  name,
  color,
  size = 'md',
  className,
}: CategoryIconProps) {
  const Icon = resolveCategoryIcon(icon, name);
  const base = color || FALLBACK_COLOR;

  return (
    <span
      aria-hidden="true"
      className={cn('flex shrink-0 items-center justify-center', BOX[size], className)}
      style={{ backgroundColor: `${base}1f`, color: base }}
    >
      <Icon className={GLYPH[size]} strokeWidth={2} />
    </span>
  );
}
