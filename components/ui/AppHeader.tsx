import Link from "next/link";

interface AppHeaderProps {
  backHref?: string;
  title?: string;
  subtitle?: string;
  maxWidth?: "4xl" | "6xl";
  right?: React.ReactNode;
}

export function AppHeader({
  backHref,
  title,
  subtitle,
  maxWidth = "6xl",
  right,
}: AppHeaderProps) {
  const widthClass = maxWidth === "4xl" ? "max-w-4xl" : "max-w-6xl";

  return (
    <header className="bg-mkz-navy border-b border-white/10 sticky top-0 z-10">
      <div className={`${widthClass} mx-auto px-4 sm:px-6 h-14 flex items-center gap-3`}>
        {/* Back arrow */}
        {backHref && (
          <Link
            href={backHref}
            className="text-white/50 hover:text-white transition-colors flex-shrink-0 -ml-1"
            aria-label="Voltar"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </Link>
        )}

        {/* Title / subtitle */}
        {(title || subtitle) && (
          <div className="flex-1 min-w-0">
            {title && (
              <p className="text-sm font-semibold text-white truncate leading-tight">
                {title}
              </p>
            )}
            {subtitle && (
              <p className="text-[11px] text-white/40 leading-tight truncate">{subtitle}</p>
            )}
          </div>
        )}

        {!title && !backHref && <div className="flex-1" />}

        {/* Right slot */}
        {right && <div className="flex items-center gap-3 flex-shrink-0">{right}</div>}
      </div>
    </header>
  );
}
