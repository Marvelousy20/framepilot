"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { projectNav } from "@/config/navigation";
import { cn } from "@/lib/cn";

export function ProjectNav({ id }: { id: string }) {
  const pathname = usePathname();
  const base = `/app/projects/${id}`;
  return (
    <nav aria-label="Project sections" className="flex gap-1 overflow-x-auto border-b border-border px-4 py-2 md:block md:border-b-0 md:border-r md:px-3 md:py-6">
      {projectNav.map((item) => {
        const href = `${base}${item.href}`;
        const active = item.href === "" ? pathname === base : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "inline-flex min-h-11 items-center px-3 text-[14px] whitespace-nowrap md:flex",
              active ? "bg-elevated text-foreground" : "text-muted",
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
