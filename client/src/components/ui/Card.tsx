import { cn } from '@/lib/utils';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  /** Removes the default padding so headers/tables can sit flush. */
  flush?: boolean;
  as?: 'div' | 'section' | 'article';
}

export function Card({ children, className, flush, as: Tag = 'div', ...props }: CardProps) {
  return (
    <Tag
      className={cn(
        'rounded-lg border border-ink-200 bg-white shadow-xs',
        !flush && 'p-4 sm:p-5',
        className,
      )}
      {...props}
    >
      {children}
    </Tag>
  );
}

interface CardHeaderProps {
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  /** Heading level, so each page keeps a sane document outline. */
  as?: 'h2' | 'h3';
  className?: string;
  id?: string;
}

export function CardHeader({
  title,
  description,
  action,
  as: Heading = 'h3',
  className,
  id,
}: CardHeaderProps) {
  return (
    <div className={cn('flex items-start justify-between gap-3', className)}>
      <div className="min-w-0">
        <Heading id={id} className="text-md font-semibold tracking-tight">
          {title}
        </Heading>
        {description && <p className="mt-0.5 text-sm text-ink-500">{description}</p>}
      </div>
      {action && <div className="flex shrink-0 items-center gap-1.5">{action}</div>}
    </div>
  );
}
