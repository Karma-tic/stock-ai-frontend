// api/seo-html.js
// Serves the React app shell (build/index.html) with route-specific <title>,
// meta description, canonical and Open Graph / Twitter tags already in the raw
// HTML, so Googlebot and link-preview crawlers no longer see the homepage
// canonical on every URL. Unknown URLs get the same shell with HTTP 404 and
// noindex. Users still get the normal single-page app; only the <head> differs.

const fs = require('fs');
const path = require('path');

const SITE = 'https://www.byteplay.org';
const BACKEND = 'https://byteplay-backend-516340338766.asia-south1.run.app';

const HOME = {
  title: 'Stock AI | Research Indian Stocks, Sources Attached | BytePlay',
  description:
    'Stock AI: research any NSE-listed company in seconds, built from filings and trusted financial news with sources linked. Plus IPOs, dividends, market wraps and an investment explorer. Free to start.',
};

// Keep these in sync with the <SEO> props in the matching React components.
const STATIC = {
  '/stocks': ['All NSE Stocks by Sector | Stock AI', 'Browse every NSE-listed stock by sector. Open any stock for its filings, quarterly results, news and shareholding, with sources linked.'],
  '/stocks/screener': ['Popular Indian Stock Quick Filters | Stock AI', 'Quick filters across widely followed NSE stocks by valuation, dividend yield and price moves. Research, not investment advice.'],
  '/stocks/dividends': ['Indian Dividend Tracker | Stock AI', 'Compare dividend yield, cash paid, payment consistency and upcoming dividend events for widely followed Indian stocks.'],
  '/results': ['Results Calendar: NSE Quarterly Results This Week | Stock AI', 'Which NSE companies announce quarterly results in the next 30 days, with board-meeting dates from exchange filings.'],
  '/ipos': ['Upcoming IPOs India | Dates, Price Band, Subscription and IPO Briefs | Stock AI', 'Open and upcoming Indian IPOs with dates, price, minimum investment, subscription, and a plain-language brief of the points in favour and to check.'],
  '/invest': ['Invest Explorer: Every Investment Option in India | Stock AI', 'Compare FDs, PPF, SCSS, mutual funds, gold, REITs, bonds, NPS and global investing from India by return, risk, lock-in and tax, with current rates.'],
  '/studies': ['What Happened After Promoter Buying, Pledges and FII Stake Changes | Stock AI', 'Backtests on NSE stocks: how shares did 1, 3, 6 and 12 months after promoters bought, sold or pledged, and after FIIs or DIIs changed their stake, versus the Nifty 500.'],
  '/market-wrap': ['Daily Market Wrap India | Nifty, Sensex and Market News | Stock AI', 'A one-minute summary of the Indian market day: Nifty, Sensex, sector moves and the news behind them, with sources linked.'],
  '/tools': ['Free Financial Calculators for Indian Investors | Stock AI', 'Use free SIP, lumpsum, brokerage, F&O, and stock comparison tools built for Indian stock market investors.'],
  '/tools/sip-calculator': ['SIP Calculator India | Monthly Investment Return Calculator | Stock AI', 'Calculate future value, invested amount, and estimated returns for monthly SIP investments in India with a free SIP calculator.'],
  '/tools/lumpsum-calculator': ['Lumpsum Calculator India | One-Time Investment Return Calculator | Stock AI', 'Calculate the future value of a one-time lumpsum investment in India with a free lumpsum calculator.'],
  '/tools/brokerage-calculator': ['Brokerage Calculator India | STT, GST and Trading Charges | Stock AI', 'Calculate brokerage, STT, GST, exchange charges, stamp duty and SEBI charges for equity delivery and intraday trades in India.'],
  '/tools/fno-calculator': ['F&O Calculator India | Futures and Options Charges Calculator | Stock AI', 'Calculate true F&O profit and loss after brokerage, STT, GST, exchange charges, stamp duty, and SEBI charges for Indian derivatives.'],
  '/tools/stock-comparison': ['Stock Comparison Tool India | Compare NSE Stocks | Stock AI', 'Compare Indian NSE stocks by price, PE ratio, dividend yield, 52-week position, market cap, and a simple educational quality score.'],
  '/learn': ['Learn Stock Market Investing in India | Free Beginner Guide | Stock AI', 'A free, plain-English guide to investing in the Indian stock market, in nine short chapters.'],
  '/learn/what-is-stock-market': ['What is the Stock Market? | Learn Investing, Chapter 1 | Stock AI', 'Chapter 1 of the free Stock AI beginner guide: what a stock market is, how shares are bought and sold on NSE and BSE, and why companies list.'],
  '/learn/types-of-trading': ['Types of Trading in Indian Stock Market | Learn Investing, Chapter 2 | Stock AI', 'Chapter 2 of the free Stock AI beginner guide: the difference between investing, intraday trading, swing trading and derivatives in the Indian stock market.'],
  '/learn/essential-terms': ['Essential Stock Market Terms | Learn Investing, Chapter 3 | Stock AI', 'Chapter 3 of the free Stock AI beginner guide: essential stock market terms such as market cap, P/E ratio, EPS, dividend yield and volume, explained in plain English.'],
  '/learn/fundamental-vs-technical': ['Fundamental vs Technical Analysis | Learn Investing, Chapter 4 | Stock AI', 'Chapter 4 of the free Stock AI beginner guide: how fundamental analysis and technical analysis differ, and what each one looks at.'],
  '/learn/market-risks': ['Stock Market Risks | Learn Investing, Chapter 5 | Stock AI', 'Chapter 5 of the free Stock AI beginner guide: the main risks in the stock market, including market, company, liquidity and behavioural risk.'],
  '/learn/ai-in-markets': ['Role of AI in Stock Markets | Learn Investing, Chapter 6 | Stock AI', 'Chapter 6 of the free Stock AI beginner guide: how AI is used in stock markets, what it can and cannot do, and how to check AI-written research against its sources.'],
  '/learn/how-to-start': ['How to Start Investing Step by Step | Learn Investing, Chapter 7 | Stock AI', 'Chapter 7 of the free Stock AI beginner guide: how to start investing in India step by step, from a demat account to reading company filings.'],
  '/learn/dividend-investing': ['Dividend Investing | Learn Investing, Chapter 8 | Stock AI', 'Chapter 8 of the free Stock AI beginner guide: how dividend investing works in India, how dividend yield is calculated, and what a dividend trap is.'],
  '/learn/common-mistakes': ['10 Common Mistakes | Learn Investing, Chapter 9 | Stock AI', 'Chapter 9 of the free Stock AI beginner guide: ten common mistakes new investors make in the Indian stock market and how to avoid them.'],
  '/blog': ['Indian Stock Market Blog | Investing Guides | Stock AI', 'Read practical guides on PE ratio, NSE announcements, dividend yield, penny stocks, and Indian stock market basics.'],
  '/about': ['About Stock AI | How BytePlay Researches NSE Stocks', 'What Stock AI by BytePlay does: source-linked NSE stock research built from exchange filings and financial news, with Evidence Boards, alerts and calculators. Not investment advice.'],
  '/contact': ['Contact Stock AI | BytePlay Technologies', 'Contact the Stock AI team at BytePlay Technologies for general enquiries, payment and billing, privacy requests or technical support.'],
  '/privacy': ['Privacy Policy | Stock AI by BytePlay', 'How Stock AI by BytePlay Technologies collects, uses and protects your information, including sign-in details, email subscriptions, cookies, Google AdSense and analytics.'],
  '/terms': ['Terms & Conditions | Stock AI by BytePlay', 'The terms and conditions for using Stock AI by BytePlay Technologies, an educational research tool for NSE-listed companies. Not investment advice.'],
  '/refund': ['Refund Policy | Stock AI by BytePlay', 'Refund and cancellation policy for paid Stock AI plans from BytePlay Technologies, including how to request a refund.'],
  '/disclaimer': ['Disclaimer | Stock AI by BytePlay', 'Stock AI is an educational research tool, not investment advice, and is not registered with SEBI. Read the full disclaimer on AI-generated content and investment risk.'],
  '/beta': ['Beta: Portfolio Event Radar | Stock AI', 'Apply to test the Stock AI Portfolio Event Radar beta: filings, results and news for the stocks you hold or watch, with sources linked.'],
};

const BLOG = {
  'what-is-pe-ratio': 'What is PE Ratio and Why It Matters',
  'how-to-read-nse-announcements': 'How to Read NSE Stock Announcements',
  'dividend-yield-india': 'Understanding Dividend Yield in Indian Stocks',
  'penny-stocks-india': 'What are Penny Stocks in NSE/BSE?',
};

// Signed-in or utility pages: served normally, but kept out of search results.
const PRIVATE = {
  '/login': 'Sign in | Stock AI',
  '/today': 'Today | Stock AI',
  '/alerts': 'Alerts | Stock AI',
  '/invite': 'Invite friends | Stock AI',
};

const ARTICLE = new Set(['/blog/what-is-pe-ratio', '/blog/how-to-read-nse-announcements', '/blog/dividend-yield-india', '/blog/penny-stocks-india']);

let shellCache = null;
function readShell() {
  if (shellCache) return shellCache;
  const candidates = [
    path.join(process.cwd(), 'build', 'index.html'),
    path.join(__dirname, '..', 'build', 'index.html'),
  ];
  for (const file of candidates) {
    try {
      shellCache = fs.readFileSync(file, 'utf8');
      return shellCache;
    } catch (_) {}
  }
  return null;
}

async function fetchShell(req) {
  const local = readShell();
  if (local) return local;
  // Fallback: the static shell is a real file, so Vercel serves it directly
  // without passing through this function again.
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  const proto = req.headers['x-forwarded-proto'] || 'https';
  const r = await fetch(proto + '://' + host + '/index.html');
  if (!r.ok) throw new Error('shell ' + r.status);
  return r.text();
}

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function setTitle(html, title) {
  return html.replace(/<title>[\s\S]*?<\/title>/i, '<title>' + esc(title) + '</title>');
}

function setMeta(html, attr, key, value) {
  const re = new RegExp('<meta\\s+' + attr + '="' + key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '"[^>]*>', 'i');
  const tag = '<meta ' + attr + '="' + key + '" content="' + esc(value) + '" />';
  return re.test(html) ? html.replace(re, tag) : html.replace('</head>', tag + '\n</head>');
}

function setCanonical(html, href) {
  const re = /<link\s+rel="canonical"[^>]*>/i;
  const tag = '<link rel="canonical" href="' + esc(href) + '" />';
  return re.test(html) ? html.replace(re, tag) : html.replace('</head>', tag + '\n</head>');
}

function applyMeta(html, meta) {
  const url = meta.canonical ? SITE + (meta.canonical === '/' ? '/' : meta.canonical) : null;
  html = setTitle(html, meta.title);
  html = setMeta(html, 'name', 'description', meta.description);
  html = setMeta(html, 'property', 'og:title', meta.title);
  html = setMeta(html, 'property', 'og:description', meta.description);
  html = setMeta(html, 'name', 'twitter:title', meta.title);
  html = setMeta(html, 'name', 'twitter:description', meta.description);
  html = setMeta(html, 'property', 'og:type', meta.type || 'website');
  if (url) {
    html = setCanonical(html, url);
    html = setMeta(html, 'property', 'og:url', url);
  } else {
    // 404: no canonical, so the homepage is not claimed for a missing page.
    html = html.replace(/\s*<link\s+rel="canonical"[^>]*>/i, '');
    html = html.replace(/\s*<meta\s+property="og:url"[^>]*>/i, '');
  }
  html = setMeta(html, 'name', 'robots', meta.noindex ? 'noindex, follow' : 'index, follow');
  return html;
}

async function fetchJson(url, timeoutMs) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs || 8000);
  try {
    const r = await fetch(url, { signal: ctrl.signal });
    if (r.status === 404) return { notFound: true };
    if (!r.ok) return null;
    return await r.json();
  } catch (_) {
    return null;
  } finally {
    clearTimeout(t);
  }
}

async function fetchText(url, timeoutMs) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs || 8000);
  try {
    const r = await fetch(url, { signal: ctrl.signal });
    if (r.status === 404) return { notFound: true };
    if (!r.ok) return null;
    return await r.text();
  } catch (_) {
    return null;
  } finally {
    clearTimeout(t);
  }
}

const pick = (html, re) => {
  const m = html && html.match(re);
  return m ? m[1].replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>') : null;
};

/** Resolve a path to { status, meta }. */
async function resolve(pathname) {
  let p = pathname || '/';
  try { p = decodeURIComponent(p); } catch (_) {}
  if (p.length > 1) p = p.replace(/\/+$/, '');
  if (!p.startsWith('/')) p = '/' + p;

  if (p === '/') return { status: 200, meta: { ...HOME, canonical: '/' } };

  if (STATIC[p]) {
    const [title, description] = STATIC[p];
    return { status: 200, meta: { title, description, canonical: p, type: ARTICLE.has(p) || p.startsWith('/learn/') ? 'article' : 'website' } };
  }

  if (PRIVATE[p]) {
    return { status: 200, meta: { title: PRIVATE[p], description: HOME.description, canonical: null, noindex: true } };
  }

  let m = p.match(/^\/blog\/([^/]+)$/);
  if (m) {
    const t = BLOG[m[1]];
    // The app redirects unknown slugs to /blog; tell crawlers the page is missing.
    if (!t) return notFound(p);
    return { status: 200, meta: { title: t + ' | Stock AI', description: 'Learn: ' + t + '. A practical Indian stock market guide for retail investors.', canonical: p, type: 'article' } };
  }

  m = p.match(/^\/stock\/([^/]+)$/);
  if (m) {
    const symbol = m[1].toUpperCase();
    const canonical = '/stock/' + encodeURIComponent(symbol);
    const seo = await fetchText(BACKEND + '/seo/stock/' + encodeURIComponent(symbol));
    if (seo && seo.notFound) return notFound(p);
    const title = (typeof seo === 'string' && pick(seo, /<title>([^<]*)<\/title>/i)) || symbol + ' Share Price, Filings and Results | Stock AI';
    const description =
      (typeof seo === 'string' && pick(seo, /<meta name="description" content="([^"]*)"/i)) ||
      symbol + ' (NSE): quarterly results, exchange filings, news, shareholding and a 12-month filing check, with sources linked. Not investment advice.';
    return { status: 200, meta: { title, description, canonical } };
  }

  m = p.match(/^\/ipos\/([^/]+)$/);
  if (m) {
    const data = await fetchJson(BACKEND + '/api/market/ipos/' + encodeURIComponent(m[1]));
    if (data && data.notFound) return notFound(p);
    const name = data && data.ipo && data.ipo.company_name;
    if (!name && data && data.status && data.status !== 'success') return notFound(p);
    return {
      status: 200,
      meta: {
        title: (name ? name + ' IPO' : 'IPO') + ' Research, Ownership and Details | Stock AI',
        description: 'Evidence-led company, ownership, demand and schedule research for ' + (name ? name + ' IPO' : 'this IPO') + ', with dates, price band and source documents.',
        canonical: p,
      },
    };
  }

  return notFound(p);
}

function notFound(p) {
  return {
    status: 404,
    meta: {
      title: 'Page not found | Stock AI',
      description: 'This page does not exist on Stock AI. Browse NSE stocks, IPOs, the results calendar and calculators instead.',
      canonical: null,
      noindex: true,
    },
  };
}

module.exports = async function handler(req, res) {
  const q = req.query || {};
  let requested = Array.isArray(q.path) ? '/' + q.path.join('/') : q.path;
  if (requested == null) {
    requested = new URL(req.url, 'http://x').pathname.replace(/^\/api\/seo-html/, '') || '/';
  }
  let shell;
  try {
    shell = await fetchShell(req);
  } catch (_) {
    res.statusCode = 302;
    res.setHeader('Location', '/index.html');
    return res.end();
  }
  let result;
  try {
    result = await resolve(requested);
  } catch (_) {
    result = { status: 200, meta: { ...HOME, canonical: null } };
  }
  const html = applyMeta(shell, result.meta);
  res.statusCode = result.status;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', result.status === 200 ? 'public, max-age=0, s-maxage=600, stale-while-revalidate=86400' : 'public, max-age=0, s-maxage=60');
  res.end(html);
};

module.exports.resolve = resolve;
module.exports.applyMeta = applyMeta;
