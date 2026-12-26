// The FindMyProduct mark, redrawn from the owner's screenshot: a magnifier with a tick over a price tag.
export function LogoMark({ className = "size-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M17 16 25 8h11a4 4 0 0 1 4 4v11l-8 8" className="stroke-primary-glow" strokeWidth="3.5" />
      <circle cx="34" cy="14" r="2.2" className="fill-cyan" />
      <circle cx="21" cy="27" r="9" className="stroke-primary" strokeWidth="3.5" />
      <path d="M14.5 33.5 8 40" className="stroke-primary" strokeWidth="4.5" />
      <path d="m16.8 27 3.2 3.2 5.6-6.4" className="stroke-cyan" strokeWidth="3" />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="inline-flex items-center gap-2">
      <LogoMark className="size-8 shrink-0" />
      <span className="font-display text-lg font-bold tracking-tight">
        FindMy<span className="text-primary">Product</span>
      </span>
    </span>
  );
}
