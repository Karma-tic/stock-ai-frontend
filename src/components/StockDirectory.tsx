import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Coins, Filter, LayoutList } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getStockDirectory } from '../lib/api';
import SEO from './SEO';
import PageHeader from './ui/PageHeader';
import SearchField from './ui/SearchField';

type Row = { s: string; n: string; c?: string; x?: 1 };
type Scope = 'nifty' | 'all';

const PAGE = 60;
const ALL_SECTORS = 'All sectors';

export default function StockDirectory() {
  const [rows, setRows] = useState<Row[]>([]);
  const [hasNifty, setHasNifty] = useState(false);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [query, setQuery] = useState('');
  const [sector, setSector] = useState(ALL_SECTORS);
  const [scope, setScope] = useState<Scope>('nifty');
  const [shown, setShown] = useState(PAGE);

  useEffect(() => {
    let alive = true;
    getStockDirectory()
      .then((res) => {
        if (!alive) return;
        setRows(res.data?.stocks || []);
        setHasNifty(Boolean(res.data?.has_nifty500));
        setStatus('ready');
      })
      .catch(() => alive && setStatus('error'));
    return () => { alive = false; };
  }, []);

  // Without NSE's index list there is no Nifty 500 flag, so list every stock.
  const effectiveScope: Scope = hasNifty ? scope : 'all';

  const inScope = useMemo(
    () => (effectiveScope === 'nifty' ? rows.filter((r) => r.x) : rows),
    [rows, effectiveScope]
  );

  const sectors = useMemo(() => {
    const counts = new Map<string, number>();
    inScope.forEach((r) => r.c && counts.set(r.c, (counts.get(r.c) || 0) + 1));
    return Array.from(counts.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [inScope]);

  const filtered = useMemo(() => {
    const q = query.trim().toUpperCase();
    const list = inScope.filter((r) => {
      if (sector !== ALL_SECTORS && r.c !== sector) return false;
      if (!q) return true;
      return r.s.includes(q) || r.n.toUpperCase().includes(q);
    });
    if (!q) return list;
    // Symbol matches first, so "TCS" finds TCS before companies whose name contains it.
    const rank = (r: Row) => (r.s === q ? 0 : r.s.startsWith(q) ? 1 : r.n.toUpperCase().startsWith(q) ? 2 : 3);
    return [...list].sort((a, b) => rank(a) - rank(b) || a.s.localeCompare(b.s));
  }, [inScope, query, sector]);

  useEffect(() => { setShown(PAGE); }, [query, sector, effectiveScope]);
  useEffect(() => {
    if (sector !== ALL_SECTORS && !sectors.some(([name]) => name === sector)) setSector(ALL_SECTORS);
  }, [sectors, sector]);

  const visible = filtered.slice(0, shown);

  return (
    <div className="min-h-[100dvh] bg-canvas">
      <SEO
        title="All NSE Stocks by Sector | Stock AI"
        description="Browse every NSE-listed stock, with the Nifty 500 grouped by sector. Open any stock for its filings, results and news, each linked to its source."
        canonicalPath="/stocks"
      />
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
        <PageHeader
          eyebrow="Stock directory"
          icon={LayoutList}
          title={hasNifty && effectiveScope === 'nifty' ? 'Nifty 500 stocks by sector' : 'Every NSE stock'}
          intro="Find a company, then open its page for filings, results and news, each linked to the source. A list to research from, not a recommendation."
        />

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <SearchField value={query} onChange={setQuery} placeholder="Search symbol or company" className="sm:w-80" />
          <div className="flex flex-wrap items-center gap-2">
            {hasNifty && (
              <div role="radiogroup" aria-label="Which stocks" className="inline-flex rounded-control border border-line bg-surface p-0.5 text-sm">
                {(['nifty', 'all'] as Scope[]).map((v) => (
                  <button
                    key={v}
                    type="button"
                    role="radio"
                    aria-checked={scope === v}
                    onClick={() => setScope(v)}
                    className={`rounded-control px-3 py-1.5 font-medium transition ${scope === v ? 'bg-accent text-white' : 'text-ink/75 hover:text-ink'}`}
                  >
                    {v === 'nifty' ? 'Nifty 500' : 'All NSE'}
                  </button>
                ))}
              </div>
            )}
            {sectors.length > 0 && (
              <label className="text-sm">
                <span className="sr-only">Sector</span>
                <select
                  value={sector}
                  onChange={(e) => setSector(e.target.value)}
                  className="h-10 rounded-control border border-line bg-surface px-3 text-sm text-ink outline-none focus:border-accent focus:ring-2 focus:ring-accent/25"
                >
                  <option value={ALL_SECTORS}>{ALL_SECTORS}</option>
                  {sectors.map(([name, n]) => (
                    <option key={name} value={name}>{name} ({n})</option>
                  ))}
                </select>
              </label>
            )}
          </div>
        </div>

        {sectors.length > 0 && (
          <div className="-mx-1 mt-4 flex gap-2 overflow-x-auto px-1 pb-1" aria-label="Quick sector filters">
            {[[ALL_SECTORS, inScope.length] as [string, number], ...sectors].map(([name, n]) => (
              <button
                key={name}
                type="button"
                aria-pressed={sector === name}
                onClick={() => setSector(name)}
                className={`shrink-0 rounded-full border px-3 py-1 text-xs font-medium transition ${sector === name ? 'border-accent bg-accent/10 text-accent' : 'border-line text-ink/75 hover:border-accent/40 hover:text-ink'}`}
              >
                {name} <span className="num text-muted">{n}</span>
              </button>
            ))}
          </div>
        )}

        <p className="mb-3 mt-4 text-xs text-muted" aria-live="polite">
          {status === 'loading' ? 'Loading the list…' : status === 'error' ? '' : `${filtered.length.toLocaleString('en-IN')} stocks`}
        </p>

        <section className="overflow-hidden rounded-card border border-line bg-surface">
          {status === 'loading' ? (
            <div aria-hidden="true" className="space-y-px">
              {Array.from({ length: 10 }).map((_, i) => <span key={i} className="skeleton block h-14 rounded-none" />)}
            </div>
          ) : status === 'error' ? (
            <p className="p-8 text-center text-sm text-muted">
              The list could not load. Check your connection and refresh, or use the search at the top of the page.
            </p>
          ) : filtered.length === 0 ? (
            <p className="p-8 text-center text-sm text-muted">
              No stock matches{query ? ` “${query}”` : ''}{sector !== ALL_SECTORS ? ` in ${sector}` : ''}.
              {effectiveScope === 'nifty' && ' Try "All NSE" for smaller companies.'}
            </p>
          ) : (
            <ul className="divide-y divide-line">
              {visible.map((r) => (
                <li key={r.s}>
                  <Link to={`/stock/${encodeURIComponent(r.s)}`} className="group flex items-center gap-3 px-4 py-3 hover:bg-ink/[0.03] sm:px-5">
                    <span className="min-w-0 flex-1">
                      <span className="num block font-semibold text-ink group-hover:text-accent">{r.s}</span>
                      <span className="block truncate text-xs text-muted">{r.n}</span>
                    </span>
                    {r.c && <span className="hidden shrink-0 text-xs text-ink/70 sm:inline">{r.c}</span>}
                    <ArrowRight className="h-4 w-4 shrink-0 text-muted group-hover:text-accent" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        {status === 'ready' && filtered.length > shown && (
          <button
            type="button"
            onClick={() => setShown((n) => n + PAGE * 2)}
            className="mt-4 w-full rounded-control border border-line bg-surface py-2.5 text-sm font-medium text-ink hover:border-accent/40"
          >
            Show more ({(filtered.length - shown).toLocaleString('en-IN')} left)
          </button>
        )}

        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          <Link to="/stocks/screener" className="group flex items-center justify-between gap-4 rounded-card border border-line bg-surface p-5 transition hover:border-accent/40">
            <span className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-control bg-accent/10 text-accent"><Filter className="h-5 w-5" strokeWidth={1.75} /></span>
              <span>
                <span className="block font-semibold text-ink">Quick filters</span>
                <span className="mt-0.5 block text-sm text-muted">Live price, P/E and dividend yield for 18 widely followed stocks.</span>
              </span>
            </span>
            <ArrowRight className="h-4 w-4 shrink-0 text-muted group-hover:text-accent" />
          </Link>
          <Link to="/stocks/dividends" className="group flex items-center justify-between gap-4 rounded-card border border-line bg-surface p-5 transition hover:border-accent/40">
            <span className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-control bg-accent/10 text-accent"><Coins className="h-5 w-5" strokeWidth={1.75} /></span>
              <span>
                <span className="block font-semibold text-ink">Dividend tracker</span>
                <span className="mt-0.5 block text-sm text-muted">Yield, cash paid and year-by-year consistency, with the payment source.</span>
              </span>
            </span>
            <ArrowRight className="h-4 w-4 shrink-0 text-muted group-hover:text-accent" />
          </Link>
        </div>
      </div>
    </div>
  );
}
