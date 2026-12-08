// Feedback relay: takes a form post from the site and files it as a GitHub
// issue. The GitHub token lives here as a secret, never in the site's code.

const KINDS = {
  correction: { label: 'correction', title: 'Correction' },
  bug: { label: 'bug', title: 'Bug' },
  feature: { label: 'enhancement', title: 'Idea' },
};

function cors(origin, env) {
  const allowed = env.ALLOWED_ORIGINS.split(',').map(s => s.trim());
  return {
    'Access-Control-Allow-Origin': allowed.includes(origin) ? origin : allowed[0],
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    Vary: 'Origin',
  };
}

function reply(status, body, headers) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...headers },
  });
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const headers = cors(origin, env);

    if (request.method === 'OPTIONS') return new Response(null, { headers });
    if (request.method !== 'POST') return reply(405, { error: 'POST only' }, headers);

    const allowed = env.ALLOWED_ORIGINS.split(',').map(s => s.trim());
    if (!allowed.includes(origin)) return reply(403, { error: 'Unknown origin' }, headers);

    let data;
    try {
      data = await request.json();
    } catch {
      return reply(400, { error: 'Bad JSON' }, headers);
    }

    // Honeypot: a hidden field people never fill in. Pretend success to bots.
    if (data.website) return reply(200, { ok: true }, headers);

    const kind = KINDS[data.kind];
    const message = String(data.message || '').trim();
    const page = String(data.page || '').slice(0, 300);
    if (!kind) return reply(400, { error: 'Pick a type' }, headers);
    if (message.length < 5) return reply(400, { error: 'Message is too short' }, headers);
    if (message.length > 4000) return reply(400, { error: 'Message is too long' }, headers);

    const firstLine = message.split('\n')[0].slice(0, 70);
    const res = await fetch(`https://api.github.com/repos/${env.GITHUB_REPO}/issues`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.GITHUB_TOKEN}`,
        Accept: 'application/vnd.github+json',
        'User-Agent': 'almanac-feedback',
      },
      body: JSON.stringify({
        title: `${kind.title}: ${firstLine}`,
        body: `${message}\n\n---\n_Sent from the site's feedback form${page ? ` on ${page}` : ''}._`,
        labels: [kind.label, 'from-site'],
      }),
    });

    if (!res.ok) return reply(502, { error: 'Could not file it right now' }, headers);
    return reply(200, { ok: true }, headers);
  },
};
