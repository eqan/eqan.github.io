/* Cloudflare Worker: receives HC Webhook posts from the phone and records daily
   steps, distance and active calories in data/steps.json on GitHub.

   Secrets (set with `wrangler secret put`, never written in this repo):
     RELAY_SECRET  the phone sends it in the x-relay-secret header
     GITHUB_TOKEN  fine-grained token, this repository only, Contents read/write */

const FILE_URL = 'https://api.github.com/repos/eqan/eqan.github.io/contents/data/steps.json';
const KEEP_DAYS = 90;
const MAX_BODY = 1024 * 1024;
// payload array -> [field in the payload, field in steps.json]
const METRICS = {
  steps: ['count', 'steps'],
  distance: ['meters', 'distance'],
  active_calories: ['calories', 'calories']
};

const reply = (status, message) => new Response(message + '\n', { status });

async function sameSecret(given, expected) {
  if (!expected) return false;
  const hash = async (text) => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));
  const [a, b] = await Promise.all([hash(given), hash(expected)]);
  return a.reduce((diff, byte, i) => diff | (byte ^ b[i]), 0) === 0;
}

// { 'YYYY-MM-DD': { steps, distance, calories } } from one payload of daily totals.
export function dailyTotals(payload) {
  const days = {};
  for (const [array, [from, to]] of Object.entries(METRICS)) {
    for (const record of Array.isArray(payload[array]) ? payload[array] : []) {
      const date = String(record.start_time).slice(0, 10);
      const value = record[from];
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(value) || value < 0 || value > 1e6) continue;
      days[date] ??= {};
      days[date][to] = Math.max(days[date][to] ?? 0, Math.round(value));
    }
  }
  return days;
}

// A day's totals only grow, so keeping the larger value ignores partial re-sends.
export function merge(file, incoming) {
  const days = new Map(file.days.map(({ date, ...values }) => [date, values]));
  let changed = false;
  for (const [date, values] of Object.entries(incoming)) {
    const current = { ...days.get(date) };
    for (const [key, value] of Object.entries(values)) {
      if (current[key] === undefined || value > current[key]) {
        current[key] = value;
        changed = true;
      }
    }
    days.set(date, current);
  }
  if (!changed) return null;
  return {
    source: 'Samsung Health',
    updated: new Date().toISOString().slice(0, 10),
    days: [...days].sort(([a], [b]) => (a < b ? -1 : 1)).slice(-KEEP_DAYS).map(([date, values]) => ({ date, ...values }))
  };
}

export default {
  async fetch(request, env) {
    if (request.method !== 'POST') return reply(405, 'POST only');
    if (!(await sameSecret(request.headers.get('x-relay-secret') ?? '', env.RELAY_SECRET))) return reply(401, 'Wrong secret');

    const body = await request.text();
    if (body.length > MAX_BODY) return reply(413, 'Payload too large');
    let payload;
    try { payload = JSON.parse(body); } catch { return reply(400, 'Body is not JSON'); }
    // The app's Test button sends made-up numbers, marked "test": true.
    if (payload.test) return reply(200, 'Test received; nothing recorded');
    // In UTC, a day's start can fall on the previous date.
    if (payload.timezone === 'UTC') return reply(400, 'Set the time format in HC Webhook to Local time');

    // Shown only in `wrangler tail`: the shape of each delivery, to diagnose app settings.
    for (const [array, [field]] of Object.entries(METRICS)) {
      const records = Array.isArray(payload[array]) ? payload[array] : [];
      const values = records.map((r) => Number(r[field]) || 0);
      const dates = records.map((r) => String(r.start_time).slice(0, 10)).sort();
      const sum = Math.round(values.reduce((a, b) => a + b, 0));
      console.log(`${array}: ${records.length} records ${dates[0] ?? '-'}..${dates.at(-1) ?? '-'} sum ${sum} max ${Math.round(Math.max(0, ...values))}`);
    }
    console.log(`total_calories records: ${payload.total_calories?.length ?? 0}`);

    const incoming = dailyTotals(payload);
    if (!Object.keys(incoming).length) return reply(200, 'Nothing to record');

    const headers = {
      Authorization: `Bearer ${env.GITHUB_TOKEN}`,
      Accept: 'application/vnd.github+json',
      'User-Agent': 'steps-relay'
    };
    const current = await fetch(FILE_URL + '?ref=main', { headers, cache: 'no-store' });
    if (!current.ok) return reply(502, `GitHub read failed (${current.status})`);
    const { content, sha } = await current.json();

    const next = merge(JSON.parse(atob(content.replace(/\n/g, ''))), incoming);
    if (!next) return reply(200, 'Already up to date');

    const saved = await fetch(FILE_URL, {
      method: 'PUT',
      headers,
      body: JSON.stringify({ message: 'chore: sync daily activity', content: btoa(JSON.stringify(next) + '\n'), sha, branch: 'main' })
    });
    // A non-2xx answer makes the app keep the data and send it again.
    if (!saved.ok) return reply(502, `GitHub write failed (${saved.status})`);
    return reply(200, 'Saved');
  }
};
