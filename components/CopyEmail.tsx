'use client';

import { CopyIcon } from 'lucide-react';
import { toast } from 'sonner';
import { profile } from '@/lib/content';
import { Button } from './ui/button';

/** Copies the address, for those whose browser opens no mail app. */
export default function CopyEmail() {
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      toast.success('Email address copied');
    } catch {
      toast.error('The browser did not allow copying. Select the address instead.');
    }
  };
  return (
    <Button type="button" variant="field" size="sm" aria-label="Copy the email address" className="noscript:hidden print:hidden" onClick={copy}>
      <CopyIcon /> Copy
    </Button>
  );
}
