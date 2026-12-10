// Results calendar: NSE companies holding the board meeting that approves their
// quarterly results in the next two weeks, from NSE's event calendar.
import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, CalendarDays } from 'lucide-react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import SEO from './SEO';
import PageHeader from './ui/PageHeader';
import SearchField from './ui/SearchField';

type Company = { symbol: string; company: string; purpose: string; popular?: boolean };
type Day = { date: string; count: number; companies: Company[] };
type Data = { status: 'ok' | 'unavailable'; from: string; to: string; days: Day[]; total: number; source?: string; source_url?: string };

const SHOW_PER_DAY = 40;

function dayLabel(iso: string) {
  const d = new Date(`${iso}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.round((d.getTime() - today.getTime()) / 86400000);
  const date = d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' });
  return diff === 0 ? `Today, ${date}` : diff === 1 ? `Tomorrow, ${date}` : date;
}

const tidy = (name: string) => name.replace(/\s+limited$/i, '').replace(/\s+ltd\.?$/i, '');

export default function ResultsCalendar() {
  const [data, setData] = useState<Data | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<Record<string, boolean>>({});

  useEffect(() => {
    api.get('/api/results-calendar')
      .then((res) => { setData(res.data); setState('ready'); })
      .catch(() => setState('error'));
  }, []);

  const days = useMemo(() => {
    const q = query.trim().toUpperCase();
    if (!data?.days) return [];
    if (!q) return data.days;
    return data.days
      .map((d) => ({ ...d, companies: d.companies.filter((c) => c.symbol.includes(q) || c.company.toUpperCase().includes(q)) }))
      .filter((d) => d.companies.length);
  }, [data, query]);

  return (
    <div className="min-h-[100dvh] bg-canvas">
      <SEO
        title="Results Calendar: NSE Quarterly Results This Week | Stock AI"
        description="Which NSE companies announce quarterly results in the next 30 days, from NSE's event calendar. Open any company for its results, filings and news, with sources."
        canonicalPath="/results"
      />
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
        <PageHeader
          eyebrow="Results calendar"
          icon={CalendarDays}
          title="Who reports results, and when"
          intro="Companies holding the board meeting that approves their quarterly results in the next 30 days. Open a company to see its numbers once they are filed, or follow it to get an email when it files something worth reading."
        />

        <SearchField value={query} onChange={setQuery} placeholder="Search symbol or company" className="sm:w-80" />

        {state === 'loading' && (
          <div aria-hidden="true" className="mt-6 space-y-3">
            {Array.from({ length: 4 }).map((_, i) => <span key={i} className="skeleton block h-24 rounded-card" />)}
          </div>
        )}

        {(state === 'error' || data?.status === 'unavailable') && (
          <p className="mt-6 rounded-card border border-line bg-surface p-6 text-sm text-muted">
            NSE&apos;s event calendar could not be read just now. Try again in a few minutes, or see it on{' '}
            <a href="https://www.nseindia.com/companies-listing/corporate-filings-event-calendar" target="_blank" rel="noopener noreferrer" className="font-medium text-accent hover:underline">NSE</a>.
          </p>
        )}

        {state === 'ready' && data?.status === 'ok' && (
          <>
            <p className="mb-4 mt-4 text-xs text-muted" aria-live="polite">
              {data.total.toLocaleString('en-IN')} results {data.total === 1 ? 'meeting' : 'meetings'} from {dayLabel(data.from).replace(/^Today, /, '')} to{' '}
              {new Date(`${data.to}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}.
              {' '}Large, widely followed companies are listed first each day.
            </p>
            {days.length === 0 ? (
              <p className="rounded-card border border-line bg-surface p-6 text-sm text-muted">
                {query ? `No results meeting matches “${query}” in the next 30 days.` : 'No company has announced a results meeting for the next 30 days yet. Results season runs from about the 10th of January, April, July and October.'}
              </p>
            ) : (
              <ol className="space-y-4">
                {days.map((d) => {
                  const all = open[d.date] || query;
                  const shown = all ? d.companies : d.companies.slice(0, SHOW_PER_DAY);
                  return (
                    <li key={d.date} className="rounded-card border border-line bg-surface">
                      <h2 className="flex items-baseline justify-between gap-3 border-b border-line px-4 py-3 sm:px-5">
                        <span className="text-base font-semibold text-ink">{dayLabel(d.date)}</span>
                        <span className="num text-xs text-muted">{d.companies.length} {d.companies.length === 1 ? 'company' : 'companies'}</span>
                      </h2>
                      <ul className="grid gap-px sm:grid-cols-2">
                        {shown.map((c) => (
                          <li key={c.symbol}>
                            <Link to={`/stock/${encodeURIComponent(c.symbol)}`} className="group flex items-center gap-3 px-4 py-2.5 hover:bg-ink/[0.03] sm:px-5">
                              <span className="min-w-0 flex-1">
                                <span className="num block text-sm font-semibold text-ink group-hover:text-accent">{c.symbol}</span>
                                <span className="block truncate text-xs text-muted">{tidy(c.company)}</span>
                              </span>
                              <ArrowRight className="h-4 w-4 shrink-0 text-muted group-hover:text-accent" aria-hidden="true" />
                            </Link>
                          </li>
                        ))}
                      </ul>
                      {!all && d.companies.length > SHOW_PER_DAY && (
                        <button type="button" onClick={() => setOpen((o) => ({ ...o, [d.date]: true }))} className="w-full border-t border-line py-2.5 text-sm font-medium text-ink hover:text-accent">
                          Show all {d.companies.length}
                        </button>
                      )}
                    </li>
                  );
                })}
              </ol>
            )}
            <p className="mt-6 text-xs text-muted">
              Dates are the board meeting dates companies gave NSE; results are usually filed that day or the next. Companies can change the date.{' '}
              {data.source_url && <a href={data.source_url} target="_blank" rel="noopener noreferrer" className="font-medium text-accent hover:underline">{data.source}</a>}
            </p>
          </>
        )}
      </div>
    </div>
  );
}
