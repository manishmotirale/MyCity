import Link from 'next/link';
import { Logo } from '@/components/Logo';

export function Footer({ isAuthenticated }: { isAuthenticated: boolean }) {
  return (
    <footer className="border-t border-border/60 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row items-center gap-3 text-center sm:text-left">
          <Logo size={26} />
          <span className="hidden sm:inline text-border">·</span>
          <p className="text-xs text-muted-foreground">
            Turning local civic problems into verified progress.
          </p>
        </div>

        <nav className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
          {isAuthenticated ? (
            <>
              <Link href="/" className="hover:text-foreground transition-colors">
                Feed
              </Link>
              <Link href="/dashboard" className="hover:text-foreground transition-colors">
                Dashboard
              </Link>
              <Link href="/report" className="hover:text-foreground transition-colors">
                Report
              </Link>
              <Link href="/leaderboard" className="hover:text-foreground transition-colors">
                Leaderboard
              </Link>
              <Link href="/profile" className="hover:text-foreground transition-colors">
                Profile
              </Link>
            </>
          ) : (
            <>
              <Link href="/#how-it-works" className="hover:text-foreground transition-colors">
                How it works
              </Link>
              <Link href="/#features" className="hover:text-foreground transition-colors">
                Features
              </Link>
              <Link href="/#rewards" className="hover:text-foreground transition-colors">
                Rewards
              </Link>
              <Link href="/leaderboard" className="hover:text-foreground transition-colors">
                Leaderboard
              </Link>
              <Link href="/login" className="hover:text-foreground transition-colors">
                Sign in
              </Link>
            </>
          )}
        </nav>
      </div>
    </footer>
  );
}
