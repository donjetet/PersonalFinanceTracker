'use client';

import { CheckCircle2, XCircle } from 'lucide-react';
import { Toaster } from 'react-hot-toast';

/**
 * Toast styling kept in one place so feedback matches the rest of the system:
 * dark surface, small type, icon-led.
 */
export function AppToaster() {
  return (
    <Toaster
      position="bottom-right"
      gutter={8}
      toastOptions={{
        duration: 3500,
        className: 'tabular',
        style: {
          background: '#15181e',
          color: '#ffffff',
          borderRadius: '8px',
          padding: '8px 12px',
          fontSize: '13px',
          lineHeight: '20px',
          maxWidth: '22rem',
          boxShadow: '0 16px 40px -8px rgb(21 24 30 / 0.32)',
        },
        success: {
          icon: <CheckCircle2 className="h-4 w-4 shrink-0 text-positive-200" aria-hidden="true" />,
        },
        error: {
          icon: <XCircle className="h-4 w-4 shrink-0 text-negative-200" aria-hidden="true" />,
        },
      }}
    />
  );
}
