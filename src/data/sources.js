// Single registry of every listing source. Consumed by:
//   · the footer colophon and About modal (name + home)
//   · the event drawer's "Listing via" attribution (SOURCES_BY_ID)
//   · scripts/build-events.mjs (api/type/town/coords — keep plain JS, no imports)
//
// `id` becomes the event-id prefix (kept short and stable so curated.json keys
// keep matching). Order matters: earlier sources win on dedupe collisions.
//
// robots.txt review (verified 2026-05-09):
//   discovernepa.com         — User-agent: * allows /wp-json/. AI-training crawlers
//                              are blocked; we are not one. ✓
//   happeningsmagazinepa.com — Disallows specific /calendar/action~* views; the
//                              /wp-json/tribe/events/v1/events REST endpoint is
//                              not blocked. ✓
//   lclshome.org             — Only /wp-admin/ blocked. ✓
//   scrantonpa.gov           — Only /wp-admin/ blocked. ✓
//   events.scranton.edu      — no robots.txt at host root; standard public events feed. ✓
//   25livepub.collegenet.com — User-agent: * Disallow: (empty) → fully allowed. ✓
//   www.keystone.edu         — User-agent: * Disallow: (empty), Crawl-delay: 10 — we
//                              hit it once per daily run, well under that. ✓
// robots.txt review (verified 2026-09-17):
//   monroepl.org             — User-agent: * Disallow: (empty). ✓
//   osterhout.info           — User-agent: * Disallow: (empty). ✓
//   waverlycomm.org          — Only a WP-Optimize json file blocked. ✓
//   sccmt.org                — Only a WP-Optimize json file blocked. ✓
//   countrysideconservancy.org — Only /wp-admin/ blocked. ✓
//   news.wilkes.edu          — Disallow: (empty) plus one old post. ✓
//   www.kings.edu            — User-agent: * with no Disallow lines. ✓
//   www.northampton.edu      — Disallows /today/, /_move/ etc.; /events/_data/ not blocked. ✓
// robots.txt review (verified 2026-12-12):
//   events.dcnr.pa.gov       — Crawl-Delay: 1; disallows calendar/search HTML views
//                              but not /api/. We page the JSON API with a 1s gap. ✓
// Re-verify if you fork this and aim a new UA at any of them.
//
// `town`/`coords` on a source are the fallback location for events that carry
// no venue of their own (all college feeds; some Tribe feeds like Osterhout).
// `filter` (uos-json only) keeps just events whose fields match — NCC's feed is
// college-wide, so we take only the Pocono campus.
// `bbox` (optional) widens the area for one source past the shared BBOX — DCNR
// uses it to take in the state parks just outside it (Ricketts Glen to the
// west, Salt Springs to the north). Keep it inside the map's maxBounds.

export const SOURCES = [
  {
    id: 'dn',
    name: 'DiscoverNEPA',
    audience: 'community',
    type: 'tribe',
    home: 'https://discovernepa.com/events/',
    api: 'https://discovernepa.com/wp-json/tribe/events/v1/events',
  },
  {
    id: 'hm',
    name: 'Happenings Magazine',
    audience: 'community',
    type: 'tribe',
    home: 'https://www.happeningsmagazinepa.com/events/',
    api: 'https://www.happeningsmagazinepa.com/wp-json/tribe/events/v1/events',
  },
  {
    id: 'lcl',
    name: 'Lackawanna County Library System',
    audience: 'community',
    type: 'tribe',
    home: 'https://lclshome.org/events/',
    api: 'https://lclshome.org/wp-json/tribe/events/v1/events',
  },
  {
    id: 'scr',
    name: 'City of Scranton',
    audience: 'community',
    type: 'tribe',
    home: 'https://scrantonpa.gov/events/',
    api: 'https://scrantonpa.gov/wp-json/tribe/events/v1/events',
  },
  {
    id: 'empl',
    name: 'Eastern Monroe Public Library',
    audience: 'community',
    type: 'tribe',
    home: 'https://www.monroepl.org/events/',
    api: 'https://www.monroepl.org/wp-json/tribe/events/v1/events',
    town: 'Stroudsburg',
    coords: [40.9865, -75.1945],
  },
  {
    id: 'ost',
    name: 'Osterhout Free Library',
    audience: 'community',
    type: 'tribe',
    home: 'https://www.osterhout.info/events/',
    api: 'https://www.osterhout.info/wp-json/tribe/events/v1/events',
    town: 'Wilkes-Barre',
    coords: [41.2459, -75.8813],
  },
  {
    id: 'wch',
    name: 'Waverly Community House',
    audience: 'community',
    type: 'tribe',
    home: 'https://www.waverlycomm.org/events/',
    api: 'https://www.waverlycomm.org/wp-json/tribe/events/v1/events',
    town: 'Waverly',
    coords: [41.5262, -75.7118],
  },
  {
    id: 'scc',
    name: 'Scranton Cultural Center',
    audience: 'community',
    type: 'tribe',
    home: 'https://www.sccmt.org/events/',
    api: 'https://www.sccmt.org/wp-json/tribe/events/v1/events',
    town: 'Scranton',
    coords: [41.4088, -75.6642],
  },
  {
    id: 'ccon',
    name: 'Countryside Conservancy',
    audience: 'community',
    type: 'tribe',
    home: 'https://www.countrysideconservancy.org/events/',
    api: 'https://www.countrysideconservancy.org/wp-json/tribe/events/v1/events',
    town: 'La Plume',
    coords: [41.5868, -75.7825],
  },
  {
    id: 'dcnr',
    name: 'PA State Parks & Forests (DCNR)',
    audience: 'community',
    type: 'localist',
    home: 'https://events.dcnr.pa.gov/',
    api: 'https://events.dcnr.pa.gov/api/2/events',
    bbox: { latMin: 40.8, latMax: 41.95, lngMin: -76.4, lngMax: -75.05 },
  },
  {
    id: 'uosc',
    name: 'University of Scranton',
    audience: 'college',
    type: 'uos-json',
    home: 'https://events.scranton.edu/',
    api: 'https://events.scranton.edu/_data/current-live.json',
    town: 'Scranton',
    coords: [41.4044, -75.6601],
  },
  {
    id: 'mary',
    name: 'Marywood University',
    audience: 'college',
    type: 'rss-trumba',
    home: 'https://www.marywood.edu/community/news-events',
    api: 'https://25livepub.collegenet.com/calendars/marywood-calendar-month.rss?filterview=All+Events&filter2=_*Academic+Affairs_*Academics_*Alumni+Events_*Art+Dept.._*Art+Exhibits_*Athletic+Games_*Athletics_*Camps_*Campus+Ministry_*Career+Services_*Clinics_*Community+Event_*Conferences+and+Events_*CSD+Dept.._*Development_*Housing+and+Residence+Life_*Kresge+Gallery_*Mahady+Gallery_*Maslow+Gallery_*Military+and+Veteran+Services_*Music_*Nursing_*Physician+Assistant+Program_*Psychology+and+Counseling+Dept.._*Registrar_*School+of+Business+Dept.._*School+of+Humanities_*School+of+Visual+%26+Performing+Arts_*Social+Sciences+Dept.._*Social+Work+Dept.._*Student+Accounts_*Student+Engagement_*Student+Exhibition_*Student+Health+Services_*Suraci+Gallery_&filterfield2=25983',
    town: 'Scranton',
    coords: [41.4218, -75.6519],
  },
  {
    id: 'key',
    name: 'Keystone College',
    audience: 'college',
    type: 'rss-wp',
    home: 'https://www.keystone.edu/keystone-events/',
    api: 'https://www.keystone.edu/events/feed/',
    town: 'La Plume',
    coords: [41.5868, -75.7825],
  },
  {
    id: 'wilk',
    name: 'Wilkes University',
    audience: 'college',
    type: 'tribe',
    home: 'https://news.wilkes.edu/events/',
    api: 'https://news.wilkes.edu/wp-json/tribe/events/v1/events',
    town: 'Wilkes-Barre',
    coords: [41.2437, -75.8847],
  },
  {
    id: 'king',
    name: "King's College",
    audience: 'college',
    type: 'uos-json',
    home: 'https://www.kings.edu/events/',
    api: 'https://www.kings.edu/events/_data/current-live.json',
    town: 'Wilkes-Barre',
    coords: [41.2483, -75.8829],
  },
  {
    id: 'nccm',
    name: 'Northampton CC – Monroe Campus',
    audience: 'college',
    type: 'uos-json',
    home: 'https://www.northampton.edu/events/',
    api: 'https://www.northampton.edu/events/_data/current-live.json',
    filter: { filter2: 'Pocono' },
    town: 'Tannersville',
    coords: [41.057, -75.3145],
  },
];

export const COMMUNITY_SOURCES = SOURCES.filter(s => s.audience === 'community');
export const COLLEGE_SOURCES = SOURCES.filter(s => s.audience === 'college');
export const SOURCES_BY_ID = Object.fromEntries(SOURCES.map(s => [s.id, s]));

export const WEATHER_SOURCE = { name: 'Open-Meteo', home: 'https://open-meteo.com' };
