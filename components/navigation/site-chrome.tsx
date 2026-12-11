"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { brand } from "@/config/brand";
import { primaryNav } from "@/config/navigation";
import { ThemeToggle } from "@/components/navigation/theme-toggle";
import { Arrow, Button, Wordmark } from "@/components/ui/primitives";
import { cn } from "@/lib/cn";
import { usePathname } from "next/navigation";

export function SiteHeader({ signInEnabled }: { signInEnabled: boolean }) {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background">
      <div className="mx-auto flex min-h-16 max-w-[1320px] items-center gap-4 px-5 md:px-10 xl:px-20">
        <Link href="/" className="mr-auto text-[15px]" aria-label={`${brand.name}, home`}>
          <Wordmark />
        </Link>
        <nav aria-label="Primary" className="hidden items-center gap-6 lg:flex">
          <NavLinks />
        </nav>
        <div className="hidden md:block">
          <ThemeToggle />
        </div>
        {signInEnabled ? (
          <Link href="/staff/sign-in" className="hidden text-[14px] lg:inline">
            Sign in
          </Link>
        ) : null}
        <Button href="/start" className="hidden sm:inline-flex">
          Start a project <Arrow />
        </Button>
        <MobileMenu signInEnabled={signInEnabled} />
      </div>
    </header>
  );
}

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <>
      {primaryNav.map((item) => {
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            onClick={onNavigate}
            className={cn("min-h-11 text-[14px] leading-[2.75rem]", active ? "text-foreground" : "text-muted")}
          >
            {item.label}
          </Link>
        );
      })}
    </>
  );
}

function MobileMenu({ signInEnabled }: { signInEnabled: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="btn btn-secondary lg:hidden" aria-expanded={open} aria-controls="mobile-nav" onClick={() => setOpen(true)}>
        <Menu aria-hidden size={16} strokeWidth={1.4} />
        Menu
      </button>
      {open ? (
        <button type="button" aria-label="Close menu" className="fixed inset-0 z-50 bg-black/40 lg:hidden" onClick={() => setOpen(false)} />
      ) : null}
      <div id="mobile-nav" hidden={!open} className={cn("fixed inset-y-0 right-0 z-50 w-[min(100%,22rem)] border-l border-border bg-background p-5 lg:hidden", !open && "hidden")}>
        <div className="mb-6 flex items-center justify-between">
          <Wordmark />
          <button type="button" className="btn btn-ghost" onClick={() => setOpen(false)}>
            <X aria-hidden size={16} strokeWidth={1.4} />
            Close
          </button>
        </div>
        <nav aria-label="Mobile" className="flex flex-col">
          <NavLinks onNavigate={() => setOpen(false)} />
        </nav>
        <div className="mt-6">
          <ThemeToggle />
        </div>
        <div className="mt-6 flex flex-col gap-3">
          {signInEnabled ? (
            <Link href="/staff/sign-in" onClick={() => setOpen(false)}>
              Sign in
            </Link>
          ) : null}
          <Button href="/start" className="w-full">
            Start a project <Arrow />
          </Button>
        </div>
      </div>
    </>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto grid max-w-[1320px] gap-8 px-5 py-12 md:grid-cols-12 md:px-10 xl:px-20">
        <div className="md:col-span-5">
          <Wordmark />
          <p className="mt-4 max-w-sm text-[14px] leading-6 text-muted">
            A production record for documentary teams. The station episode on this site is an illustration, not a client.
          </p>
          <p className="mt-3">
            <a className="text-[14px] text-foreground underline decoration-border underline-offset-4" href={`mailto:${brand.email}`}>
              {brand.email}
            </a>
          </p>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-3 md:col-span-7 md:grid-cols-3">
          {[
            ["Workflow", "/workflow"],
            ["Sample project", "/sample"],
            ["About", "/about"],
            ["Contact", "/contact"],
            ["Start a project", "/start"],
            ["Privacy", "/privacy"],
            ["Terms", "/terms"],
          ].map(([label, href]) => (
            <Link key={href} href={href!} className="min-h-11 text-[14px] leading-[2.75rem]">
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}

export function SkipLink() {
  return (
    <a href="#main" className="skip-link">
      Skip to content
    </a>
  );
}
