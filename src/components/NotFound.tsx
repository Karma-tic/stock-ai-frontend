import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import SEO from './SEO';

const LINKS = [
  { to: '/stocks', label: 'All NSE stocks' },
  { to: '/ipos', label: 'IPOs' },
  { to: '/results', label: 'Results calendar' },
  { to: '/stocks/dividends', label: 'Dividend tracker' },
  { to: '/tools', label: 'Calculators' },
  { to: '/learn', label: 'Learn' },
];

/** Shown for any URL that is not a real page, instead of silently showing the homepage. */
export default function NotFound() {
  return (
    <div className="min-h-[70dvh] bg-canvas px-4 py-16 sm:px-6 sm:py-24">
      <SEO
        title="Page not found | Stock AI"
        description="This page does not exist on Stock AI. Browse NSE stocks, IPOs, the results calendar and calculators instead."
        noindex
        noCanonical
      />
      <div className="mx-auto max-w-2xl text-center">
        <p className="num text-sm font-semibold text-accent">404</p>
        <h1 className="mt-2 text-3xl font-bold tracking-[-0.025em] text-ink sm:text-4xl">This page does not exist</h1>
        <p className="mt-3 text-muted">The link may be old or mistyped. Here are some places to start.</p>
        <nav aria-label="Popular pages" className="mt-8 flex flex-wrap justify-center gap-2">
          {LINKS.map((l) => (
            <Link key={l.to} to={l.to} className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-line bg-surface px-4 text-sm font-medium text-ink transition hover:border-accent/40 hover:text-accent">
              <Compass className="h-3.5 w-3.5" aria-hidden="true" /> {l.label}
            </Link>
          ))}
        </nav>
        <Link to="/" className="mt-8 inline-flex min-h-[44px] items-center text-sm font-semibold text-accent hover:underline">
          Back to home
        </Link>
      </div>
    </div>
  );
}
