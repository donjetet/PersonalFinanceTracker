import { cn } from '@/lib/utils';
import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react';

type Tone = 'info' | 'success' | 'warning' | 'error';

const TONES = {
  info: { wrapper: 'border-accent-200 bg-accent-50 text-accent-800', Icon: Info },
  success: { wrapper: 'border-positive-200 bg-positive-50 text-positive-700', Icon: CheckCircle2 },
  warning: { wrapper: 'border-caution-200 bg-caution-50 text-caution-700', Icon: AlertTriangle },
  error: { wrapper: 'border-negative-200 bg-negative-50 text-negative-700', Icon: XCircle },
} as const;

interface AlertProps {
  tone?: Tone;
  title?: string;
  children?: React.ReactNode;
  className?: string;
}

export function Alert({ tone = 'info', title, children, className }: AlertProps) {
  const { wrapper, Icon } = TONES[tone];

  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn('flex gap-2.5 rounded-md border px-3 py-2.5', wrapper, className)}
    >
      <Icon className="mt-px h-4 w-4 shrink-0" aria-hidden="true" />
      <div className="min-w-0 flex-1 text-sm">
        {title && <p className="font-medium">{title}</p>}
        {children && <div className={cn(title && 'mt-0.5', 'opacity-90')}>{children}</div>}
      </div>
    </div>
  );
}
