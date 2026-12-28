import Link from "next/link";

export default function Footer() {
  const year = new Date().getUTCFullYear();

  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto flex flex-col gap-4 px-4 py-5 sm:px-6 lg:px-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-blue text-text-inverse">
            <span className="text-xs font-bold">H</span>
          </div>
          <div>
            <Link href="/" className="hover:text-brand-blue-dark transition-colors">
              <p className="font-serif text-sm font-semibold tracking-tight text-text-deep">
                HealthTrack
              </p>
            </Link>
            <p className="text-[11px] text-text-muted">
              Your wellness, in clear numbers.
            </p>
          </div>
        </div>

        <nav className="flex flex-wrap items-center gap-4 text-[11px] text-text-muted">
          <Link
            href="/goals"
            className="transition-colors hover:text-brand-blue-dark"
          >
            Goals
          </Link>
          <Link
            href="/profile"
            className="transition-colors hover:text-brand-blue-dark"
          >
            Profile
          </Link>
          <Link
            href="/settings"
            className="transition-colors hover:text-brand-blue-dark"
          >
            Settings
          </Link>
          <span>© {year} HealthTrack</span>
        </nav>
      </div>
    </footer>
  );
}
