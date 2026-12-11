import Link from "next/link";
import { ArrowRight, Circle } from "lucide-react";
import type { ReactNode } from "react";
import { brand } from "@/config/brand";
import { cn } from "@/lib/cn";

export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("mx-auto w-full max-w-[1320px] px-5 md:px-10 xl:px-20", className)}>{children}</div>;
}

export function Wordmark({ inverted = false }: { inverted?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 font-medium tracking-tight", inverted && "text-viewer-foreground")}>
      <svg aria-hidden width="18" height="18" viewBox="0 0 32 32">
        <rect x="5" y="6" width="15" height="4.5" rx="1.2" fill="currentColor" />
        <rect x="12" y="13.75" width="15" height="4.5" rx="1.2" fill="currentColor" />
        <rect x="5" y="21.5" width="15" height="4.5" rx="1.2" fill="currentColor" />
      </svg>
      {brand.name}
    </span>
  );
}

export function Button({
  href,
  children,
  variant = "primary",
  type = "button",
  disabled,
  className,
}: {
  href?: string;
  children: ReactNode;
  variant?: "primary" | "secondary" | "ghost";
  type?: "button" | "submit";
  disabled?: boolean;
  className?: string;
}) {
  const classes = cn("btn", variant === "primary" && "btn-primary", variant === "secondary" && "btn-secondary", variant === "ghost" && "btn-ghost", className);
  if (href) {
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }
  return (
    <button type={type} className={classes} disabled={disabled}>
      {children}
    </button>
  );
}

export function Arrow() {
  return (
    <span className="btn-arrow" aria-hidden>
      <ArrowRight size={16} strokeWidth={1.4} />
    </span>
  );
}

export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="inline-flex items-center gap-1 text-accent underline decoration-border underline-offset-4 hover:decoration-accent">
      {children}
    </Link>
  );
}

export function StatusLabel({ tone, children }: { tone: "approved" | "review" | "danger" | "neutral"; children: ReactNode }) {
  return (
    <span className={cn("status", `status-${tone}`)}>
      <Circle aria-hidden size={8} fill="currentColor" strokeWidth={0} />
      {children}
    </span>
  );
}

export function SectionHeading({ index, eyebrow, title, children }: { index?: string; eyebrow?: string; title: string; children?: ReactNode }) {
  return (
    <div className="max-w-3xl">
      {index || eyebrow ? (
        <p className="mb-4 font-mono text-[12px] text-muted">
          {index ? <span>{index}</span> : null}
          {index && eyebrow ? <span aria-hidden> / </span> : null}
          {eyebrow}
        </p>
      ) : null}
      <h2 className="text-[clamp(2rem,4vw,3rem)] leading-[1.05] tracking-tight">{title}</h2>
      {children ? <div className="mt-5 max-w-[62ch] text-[17px] leading-7 text-muted">{children}</div> : null}
    </div>
  );
}

export function FormField({
  label,
  name,
  hint,
  error,
  children,
}: {
  label: string;
  name: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  const hintId = hint ? `${name}-hint` : undefined;
  const errorId = error ? `${name}-error` : undefined;
  return (
    <label className="block" htmlFor={name}>
      <span className="mb-2 block text-[14px] font-medium">{label}</span>
      <div aria-describedby={[hintId, errorId].filter(Boolean).join(" ") || undefined}>{children}</div>
      {hint ? (
        <span id={hintId} className="mt-2 block text-[13px] leading-5 text-muted">
          {hint}
        </span>
      ) : null}
      {error ? (
        <span id={errorId} className="mt-2 block text-[13px] text-danger" role="alert">
          {error}
        </span>
      ) : null}
    </label>
  );
}

export function EmptyState({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="border border-dashed border-border px-5 py-8">
      <h2 className="text-lg tracking-tight">{title}</h2>
      <div className="mt-2 max-w-[62ch] text-[15px] leading-6 text-muted">{children}</div>
    </div>
  );
}
