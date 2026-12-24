'use client';

import * as React from 'react';
import { Switch as SwitchPrimitive } from 'radix-ui';
import { cn } from '@/lib/utils';

/* shadcn/ui's switch, larger, and in the colours of the petrol field. */
function Switch({ className, ...props }: React.ComponentProps<typeof SwitchPrimitive.Root>) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        'peer inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-now data-[state=unchecked]:bg-field data-[state=unchecked]:inset-ring-2 data-[state=unchecked]:inset-ring-field-muted',
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className="pointer-events-none block size-5 rounded-full transition-transform data-[state=checked]:translate-x-5 data-[state=checked]:bg-field data-[state=unchecked]:translate-x-0 data-[state=unchecked]:scale-70 data-[state=unchecked]:bg-field-muted"
      />
    </SwitchPrimitive.Root>
  );
}

export { Switch };
