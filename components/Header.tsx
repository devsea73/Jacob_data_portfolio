'use client';

import { FileTextIcon, MenuIcon } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { profile } from '@/lib/content';
import { cn } from '@/lib/utils';
import { LogoMark } from './Marks';
import ThemeToggle from './ThemeToggle';
import { Button } from './ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from './ui/dropdown-menu';

const SECTIONS = [
  { id: 'experience', label: 'Experience' },
  { id: 'sql', label: 'SQL' },
  { id: 'skills', label: 'Skills' },
  { id: 'contact', label: 'Contact' },
];

/** The section crossing the upper part of the window; at the end of the page, the last one, which may be
    too short to get that far up. */
function useCurrentSection() {
  const [current, setCurrent] = useState('');
  const [atEnd, setAtEnd] = useState(false);
  useEffect(() => {
    const seen = new Set<string>();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => (e.isIntersecting ? seen.add(e.target.id) : seen.delete(e.target.id)));
        setCurrent([...seen].pop() ?? '');
      },
      { rootMargin: '-30% 0px -69% 0px' },
    );
    document.querySelectorAll('[data-section]').forEach((el) => io.observe(el));
    const end = new IntersectionObserver(([footer]) => setAtEnd(footer.isIntersecting));
    document.querySelectorAll('[data-section] > footer').forEach((el) => end.observe(el));
    return () => {
      io.disconnect();
      end.disconnect();
    };
  }, []);
  return atEnd ? SECTIONS[SECTIONS.length - 1].id : current;
}

/** The bar along the top: the name, the sections, the theme and the résumé. On a phone the sections are
    in a menu. */
export default function Header() {
  const current = useCurrentSection();
  const menu = useRef<HTMLButtonElement>(null);
  const chosen = useRef(false);
  const choose = () => {
    chosen.current = true;
  };
  return (
    <header className="pinned z-40 bg-field text-field-foreground print:hidden">
      <div className="wrap flex h-16 items-center gap-1 min-[20rem]:gap-2">
        <a href="#top" className="mr-auto inline-flex h-11 items-center gap-2.5 font-semibold whitespace-nowrap min-[20rem]:text-lg">
          <LogoMark className="size-7 max-[17rem]:hidden" />
          {profile.name}
          <span className="sr-only">, back to the top</span>
        </a>
        <nav aria-label="Sections" className="hidden items-center md:flex">
          {SECTIONS.map(({ id, label }) => (
            <a
              key={id}
              href={'#' + id}
              aria-current={current === id ? 'true' : undefined}
              className={cn(
                'relative inline-flex h-11 items-center px-4 text-field-muted transition-colors hover:text-field-foreground',
                'after:absolute after:inset-x-4 after:bottom-1.5 after:h-0.5 after:origin-left after:scale-x-0 after:bg-now after:transition-transform aria-[current]:text-field-foreground aria-[current]:after:scale-x-100',
                id === 'sql' && 'noscript:hidden',
              )}
            >
              {label}
            </a>
          ))}
        </nav>
        <ThemeToggle />
        <Button asChild variant="field" size="sm" className="hidden md:inline-flex">
          <Link href="/resume" prefetch={false}>
            Résumé
          </Link>
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button ref={menu} type="button" variant="field-ghost" size="icon" className="-mr-2 md:hidden noscript:hidden" aria-label="Menu">
              <MenuIcon className="size-5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            onCloseAutoFocus={(event) => {
              // The focus goes back to the button, without the scrolling that comes with it by default. After
              // a choice it stays where that led.
              event.preventDefault();
              if (!chosen.current) menu.current?.focus({ preventScroll: true });
              chosen.current = false;
            }}
          >
            {SECTIONS.map(({ id, label }) => (
              <DropdownMenuItem key={id} asChild onSelect={choose}>
                <a href={'#' + id}>{label}</a>
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild onSelect={choose}>
              <Link href="/resume" prefetch={false}>
                <FileTextIcon /> Résumé
              </Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
