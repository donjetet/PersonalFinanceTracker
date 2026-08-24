import { cn } from '@/lib/utils';
import { Loader2, type LucideIcon } from 'lucide-react';
import Link from 'next/link';
import { AnchorHTMLAttributes, ButtonHTMLAttributes, forwardRef } from 'react';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'link';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  isLoading?: boolean;
  /** Icon rendered before the label. Decorative — the label carries meaning. */
  icon?: LucideIcon;
  /** Icon rendered after the label, e.g. a chevron. */
  iconAfter?: LucideIcon;
  fullWidth?: boolean;
}

const VARIANTS: Record<Variant, string> = {
  primary:
    'bg-ink-900 text-white shadow-xs hover:bg-ink-800 active:bg-ink-900 disabled:bg-ink-400',
  secondary:
    'border border-ink-200 bg-white text-ink-700 shadow-xs hover:bg-ink-50 hover:text-ink-900 active:bg-ink-100',
  ghost: 'text-ink-600 hover:bg-ink-100 hover:text-ink-900 active:bg-ink-200',
  danger:
    'bg-negative-600 text-white shadow-xs hover:bg-negative-700 active:bg-negative-700 disabled:bg-negative-500/60',
  link: 'text-accent-600 underline-offset-4 hover:text-accent-700 hover:underline',
};

const SIZES: Record<Size, string> = {
  sm: 'h-8 gap-1.5 px-2.5 text-sm',
  md: 'h-9 gap-2 px-3.5 text-base',
  lg: 'h-11 gap-2 px-5 text-md',
};

const ICON_SIZES: Record<Size, string> = {
  sm: 'h-3.5 w-3.5',
  md: 'h-4 w-4',
  lg: 'h-4.5 w-4.5',
};

const BASE =
  'inline-flex shrink-0 select-none items-center justify-center whitespace-nowrap rounded-md font-medium transition-colors disabled:pointer-events-none disabled:opacity-60';

/** Shared class recipe, so a link can be styled exactly like a button. */
function buttonClasses(variant: Variant, size: Size, fullWidth?: boolean) {
  return cn(BASE, variant === 'link' ? 'h-auto px-0' : SIZES[size], VARIANTS[variant], fullWidth && 'w-full');
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    className,
    variant = 'primary',
    size = 'md',
    isLoading = false,
    icon: Icon,
    iconAfter: IconAfter,
    fullWidth,
    children,
    disabled,
    type = 'button',
    ...props
  },
  ref,
) {
  const iconClass = ICON_SIZES[size];

  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      className={cn(buttonClasses(variant, size, fullWidth), className)}
      {...props}
    >
      {isLoading ? (
        <Loader2 className={cn(iconClass, 'animate-spin')} aria-hidden="true" />
      ) : (
        Icon && <Icon className={iconClass} aria-hidden="true" />
      )}
      {children}
      {IconAfter && !isLoading && <IconAfter className={iconClass} aria-hidden="true" />}
    </button>
  );
});

interface LinkButtonProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  variant?: Variant;
  size?: Size;
  icon?: LucideIcon;
  iconAfter?: LucideIcon;
  fullWidth?: boolean;
}

/**
 * A link that looks like a button. Navigation stays an anchor so it keeps
 * middle-click, copy-link and keyboard behaviour.
 */
export function LinkButton({
  href,
  className,
  variant = 'secondary',
  size = 'md',
  icon: Icon,
  iconAfter: IconAfter,
  fullWidth,
  children,
  ...props
}: LinkButtonProps) {
  const iconClass = ICON_SIZES[size];

  return (
    <Link
      href={href}
      className={cn(buttonClasses(variant, size, fullWidth), className)}
      {...props}
    >
      {Icon && <Icon className={iconClass} aria-hidden="true" />}
      {children}
      {IconAfter && <IconAfter className={iconClass} aria-hidden="true" />}
    </Link>
  );
}

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Required: an icon-only control needs an accessible name. */
  label: string;
  icon: LucideIcon;
  variant?: 'ghost' | 'secondary' | 'danger-ghost';
  size?: 'sm' | 'md';
}

const ICON_BUTTON_VARIANTS = {
  ghost: 'text-ink-500 hover:bg-ink-100 hover:text-ink-900',
  secondary: 'border border-ink-200 bg-white text-ink-600 shadow-xs hover:bg-ink-50 hover:text-ink-900',
  'danger-ghost': 'text-ink-500 hover:bg-negative-50 hover:text-negative-600',
} as const;

/** Square, icon-only button. Always labelled for screen readers. */
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { className, label, icon: Icon, variant = 'ghost', size = 'md', type = 'button', ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-md transition-colors disabled:pointer-events-none disabled:opacity-50',
        size === 'sm' ? 'h-7 w-7' : 'h-9 w-9',
        ICON_BUTTON_VARIANTS[variant],
        className,
      )}
      {...props}
    >
      <Icon className={size === 'sm' ? 'h-4 w-4' : 'h-4.5 w-4.5'} aria-hidden="true" />
    </button>
  );
});
