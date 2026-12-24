'use client';

import type { CSSProperties } from 'react';
import { CircleCheckIcon, OctagonXIcon } from 'lucide-react';
import { useTheme } from 'next-themes';
import { Toaster as Sonner, type ToasterProps } from 'sonner';

/* shadcn/ui's toaster: the short notes at the edge of the window. */
export function Toaster(props: ToasterProps) {
  const { theme = 'system' } = useTheme();
  return (
    <Sonner
      theme={theme as ToasterProps['theme']}
      icons={{ success: <CircleCheckIcon className="size-4" />, error: <OctagonXIcon className="size-4" /> }}
      style={
        {
          '--normal-bg': 'var(--popover)',
          '--normal-text': 'var(--popover-foreground)',
          '--normal-border': 'var(--border)',
          '--border-radius': 'var(--radius)',
        } as CSSProperties
      }
      {...props}
    />
  );
}
