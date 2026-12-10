import { useEffect, useState } from 'react';
import { Check, ChevronDown, ExternalLink } from 'lucide-react';
import { getFilingCheck } from '../../lib/api';
import Skeleton from '../ui/Skeleton';
import FollowFilings from './FollowFilings';

type Item = { title: string; category: string; date: string | null; url: string };
type Doc = { key: string; label: string; title: string; date: string | null; url: string };
type CheckRow = { key: string; label: string; meaning: string; count: number; items: Item[] };
type Data = {
  status: 'ok' | 'partial' | 'unavailable';
  recent?: { title: string; category: string; date: string | null; url: string }[];
  filings_read?: number;
  from?: string | null;
  to?: string | null;
  checks?: CheckRow[];
  documents?: Doc[];
  source?: string;
  source_url?: string;
  exchange?: string;
};

const day = (iso?: string | null) =>
  iso ? new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '';

// A year of the company's exchange filings, read for the disclosures that most often
// signal trouble. Facts only: each hit links to its filing, and a clean line says how
// many filings were read, so "none found" means something.
export default function FilingCheck({ ticker, user }: { ticker: string; user?: any }) {
  const [data, setData] = useState<Data | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    setState('loading');
    setOpen(null);
    getFilingCheck(ticker)
      .then((res) => {
        if (!alive) return;
        setData(res.data);
        setState('ready');
      })
      .catch(() => alive && setState('error'));
    return () => { alive = false; };
  }, [ticker]);

  if (state === 'loading') {
    return (
      <div aria-hidden="true" className="space-y-2">
        <Skeleton className="h-4 w-3/4" />
        {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}
      </div>
    );
  }
  if (state === 'ready' && data?.status === 'partial') {
    return (
      <div>
        <p className="text-sm text-ink/85">
          NSE and BSE are not answering our server just now, so the 12-month filing check is paused. These are the company&apos;s latest
          announcements and documents, as listed by Screener.in, each linked to the original.
        </p>
        {data.recent && data.recent.length > 0 && (
          <div className="mt-4">
            <p className="text-xs font-medium text-muted">Latest announcements</p>
            <ul className="mt-2 space-y-2">
              {data.recent.map((r, i) => (
                <li key={i} className="text-sm">
                  <a href={r.url} target="_blank" rel="noopener noreferrer" className="group inline-flex items-start gap-1.5 text-ink/90 hover:text-accent">
                    <span>{r.title}</span>
                    <ExternalLink className="mt-1 h-3.5 w-3.5 shrink-0 text-muted group-hover:text-accent" />
                  </a>
                  <span className="block text-xs text-muted">{r.category}{r.date ? ` · ${day(r.date)}` : ''}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        <Documents docs={data.documents} />
        <FollowFilings ticker={ticker} user={user} />
        <p className="mt-4 text-xs text-muted">
          {data.source_url && <a href={data.source_url} target="_blank" rel="noopener noreferrer" className="font-medium text-accent hover:underline">{data.source}</a>}
        </p>
      </div>
    );
  }

  if (state === 'error' || !data || data.status !== 'ok' || !data.checks) {
    return (
      <p className="text-sm text-muted">
        The NSE and BSE filing lists could not be read just now. Try again later, or read the filings on{' '}
        <a href={`https://www.nseindia.com/get-quotes/equity?symbol=${encodeURIComponent(ticker)}`} target="_blank" rel="noopener noreferrer" className="font-medium text-accent hover:underline">
          NSE
        </a>
        .
      </p>
    );
  }

  const flagged = data.checks.filter((c) => c.count > 0);
  const clean = data.checks.filter((c) => c.count === 0);

  return (
    <div>
      <p className="text-sm text-ink/85">
        We read <span className="num font-semibold text-ink">{data.filings_read}</span> filings {ticker} made on {data.exchange || 'NSE'}
        {data.from ? <> from {day(data.from)} to {day(data.to)}</> : ' in the last year'}.{' '}
        {flagged.length === 0
          ? 'None of them was about any of the issues below.'
          : `${flagged.length} of ${data.checks.length} checks found a filing worth reading.`}
      </p>

      {flagged.length > 0 && (
        <ul className="mt-4 divide-y divide-line rounded-control border border-line">
          {flagged.map((c) => {
            const isOpen = open === c.key;
            return (
              <li key={c.key}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpen(isOpen ? null : c.key)}
                  className="flex w-full items-center gap-3 px-3 py-3 text-left hover:bg-ink/[0.03]"
                >
                  <span className="num grid h-6 min-w-6 shrink-0 place-items-center rounded-full bg-caution/15 px-1.5 text-xs font-semibold text-caution">{c.count}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-ink">{c.label}</span>
                    <span className="block text-xs text-muted">{c.meaning}</span>
                  </span>
                  <ChevronDown className={`h-4 w-4 shrink-0 text-muted transition ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                {isOpen && (
                  <ul className="space-y-2 px-3 pb-3 pl-12">
                    {c.items.map((it, i) => (
                      <li key={i} className="text-sm">
                        <a href={it.url} target="_blank" rel="noopener noreferrer" className="group inline-flex items-start gap-1.5 text-ink/90 hover:text-accent">
                          <span>{it.title}</span>
                          <ExternalLink className="mt-1 h-3.5 w-3.5 shrink-0 text-muted group-hover:text-accent" />
                        </a>
                        <span className="block text-xs text-muted">{data.exchange || 'NSE'} filing{it.date ? ` · ${day(it.date)}` : ''}</span>
                      </li>
                    ))}
                    {c.count > c.items.length && (
                      <li className="text-xs text-muted">and {c.count - c.items.length} more on NSE</li>
                    )}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {clean.length > 0 && (
        <div className="mt-4">
          <p className="text-xs font-medium text-muted">No filing found about</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {clean.map((c) => (
              <li key={c.key} title={c.meaning} className="inline-flex items-center gap-1.5 rounded-full border border-line px-2.5 py-1 text-xs text-ink/80">
                <Check className="h-3.5 w-3.5 text-up" aria-hidden="true" /> {c.label}
              </li>
            ))}
          </ul>
        </div>
      )}

      <Documents docs={data.documents} />

      <FollowFilings ticker={ticker} user={user} />

      <p className="mt-4 text-xs leading-relaxed text-muted">
        A filing on one of these topics is a reason to read it, not a verdict; many are routine. Matched by the words in each filing&apos;s subject, so
        check the original.{' '}
        {data.source_url && (
          <a href={data.source_url} target="_blank" rel="noopener noreferrer" className="font-medium text-accent hover:underline">
            {data.source}
          </a>
        )}
      </p>
    </div>
  );
}

function Documents({ docs }: { docs?: Doc[] }) {
  if (!docs || docs.length === 0) return null;
  return (
    <div className="mt-5">
      <p className="text-xs font-medium text-muted">Latest company documents</p>
      <ul className="mt-2 divide-y divide-line rounded-control border border-line">
        {docs.map((d) => (
          <li key={d.key}>
            <a href={d.url} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-3 px-3 py-2.5 hover:bg-ink/[0.03]">
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium text-ink group-hover:text-accent">{d.label}</span>
                <span className="block truncate text-xs text-muted">{d.title}{d.date ? ` · ${day(d.date)}` : ''}</span>
              </span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0 text-muted group-hover:text-accent" aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
