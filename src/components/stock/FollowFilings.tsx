// Follow a stock by email: an alert when it files something on the Filing check list.
// Visitors: an email box (the server sends a confirmation link first).
// Signed in: one button, using the account's own address.
import { FormEvent, useEffect, useState } from 'react';
import { BellRing, Check, Loader2 } from 'lucide-react';
import { api } from '../../lib/api';
import { buttonClass } from '../ui/Button';

type State = { kind: 'idle' | 'sending' | 'done' | 'error'; message?: string };

const errorText = (err: any) => err?.response?.data?.detail || 'Could not sign you up. Please try again.';

export default function FollowFilings({ ticker, user }: { ticker: string; user?: any }) {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<State>({ kind: 'idle' });
  const [following, setFollowing] = useState<boolean | null>(null);

  useEffect(() => {
    setState({ kind: 'idle' });
    setFollowing(null);
    if (!user) return;
    let alive = true;
    api.get(`/api/stock-alerts/me/${encodeURIComponent(ticker)}`)
      .then((res) => alive && setFollowing(Boolean(res.data?.following)))
      .catch(() => alive && setFollowing(false));
    return () => { alive = false; };
  }, [ticker, user]);

  async function follow(e?: FormEvent) {
    e?.preventDefault();
    if (state.kind === 'sending') return;
    setState({ kind: 'sending' });
    try {
      const res = await api.post('/api/stock-alerts/subscribe', { email: email.trim(), ticker, source: `stock-${ticker}` });
      if (res.data?.following) setFollowing(true);
      setState({ kind: 'done', message: res.data?.message || 'Check your inbox and tap the link to confirm.' });
    } catch (err) {
      setState({ kind: 'error', message: errorText(err) });
    }
  }

  async function unfollow() {
    setState({ kind: 'sending' });
    try {
      await api.post(`/api/stock-alerts/me/${encodeURIComponent(ticker)}`, { on: false });
      setFollowing(false);
      setState({ kind: 'idle' });
    } catch (err) {
      setState({ kind: 'error', message: errorText(err) });
    }
  }

  return (
    <div className="mt-5 rounded-control border border-line bg-surface2/50 p-4">
      <div className="flex items-start gap-3">
        <BellRing className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-ink">Get an email when {ticker} files its results or something on this list</p>
          <p className="mt-0.5 text-xs text-muted">We check its NSE filings every two hours. No email when there is nothing new. Free; unsubscribe in one tap.</p>

          {user && following ? (
            <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink">
              <span className="inline-flex items-center gap-1.5 font-medium"><Check className="h-4 w-4 text-up" aria-hidden="true" /> You follow {ticker}</span>
              <button type="button" onClick={unfollow} disabled={state.kind === 'sending'} className="text-xs font-medium text-muted underline hover:text-ink">
                Stop alerts
              </button>
            </p>
          ) : state.kind === 'done' ? (
            <p role="status" className="mt-3 flex items-center gap-2 text-sm font-medium text-ink">
              <Check className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" /> {state.message}
            </p>
          ) : user ? (
            <button type="button" onClick={() => follow()} disabled={state.kind === 'sending' || following === null} className={`${buttonClass('ghost', 'sm')} mt-3`}>
              {state.kind === 'sending' ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null} Follow {ticker} by email
            </button>
          ) : (
            <form onSubmit={follow} className="mt-3 flex flex-col gap-2 sm:flex-row">
              <label htmlFor={`follow-email-${ticker}`} className="sr-only">Email address</label>
              <input
                id={`follow-email-${ticker}`}
                type="email"
                required
                autoComplete="email"
                inputMode="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-10 min-w-0 flex-1 rounded-control border border-line bg-canvas px-3 text-sm text-ink placeholder:text-muted focus:border-cobalt focus:outline-none"
              />
              <button type="submit" disabled={state.kind === 'sending'} className={buttonClass('primary', 'sm')}>
                {state.kind === 'sending' ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null} Follow {ticker}
              </button>
            </form>
          )}
          {state.kind === 'error' && <p role="alert" className="mt-2 text-xs text-down">{state.message}</p>}
        </div>
      </div>
    </div>
  );
}
