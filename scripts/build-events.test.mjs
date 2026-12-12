import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { normalizeLocalistPage } from './build-events.mjs';
import { SOURCES_BY_ID } from '../src/data/sources.js';

// Trimmed from real events.dcnr.pa.gov /api/2/events responses (Dec 2026),
// plus a few edge cases (virtual, canceled, all-day, out of area).
const page = JSON.parse(
  await readFile(new URL('./fixtures/dcnr-localist.json', import.meta.url), 'utf8'),
);
const dcnr = SOURCES_BY_ID.dcnr;
const events = normalizeLocalistPage(page, '2026-12-11', dcnr);
const byTitle = t => events.filter(e => e.title === t);

test('one event per instance, ids from the instance', () => {
  const hn = byTitle('Holidays Naturally');
  assert.deepEqual(
    hn.map(e => [e.id, e.day]),
    [
      ['dcnr-54445454953032', 0],
      ['dcnr-54445454953033', 1],
    ],
  );
});

test('maps fields into the app shape', () => {
  const [e] = byTitle('Holidays Naturally');
  assert.equal(e.start, '09:00');
  assert.equal(e.end, '12:00');
  assert.equal(e.venue, 'Nescopeck State Park');
  assert.equal(e.town, 'Mountain Top');
  assert.equal(e.price, 'Free');
  assert.equal(e.recurring, 'Recurring');
  assert.equal(e.category, 'outdoor'); // no rule matches → park default
  assert.equal(e.indoor, true);
  assert.equal(e.source, 'dcnr');
  assert.equal(e.url, 'https://events.dcnr.pa.gov/event/holidays-naturally-6178');
  assert.ok(e.coords.x >= 0 && e.coords.x <= 1 && e.coords.y >= 0 && e.coords.y <= 1);
});

test('widened area keeps Ricketts Glen; missing end gets 90 minutes', () => {
  const [e] = byTitle('First Day Hike');
  assert.equal(e.day, 21);
  assert.equal(e.start, '10:00');
  assert.equal(e.end, '11:30');
  assert.equal(e.price, 'See site');
  assert.equal(e.category, 'outdoor');
  assert.equal(e.indoor, false);
  assert.deepEqual(e.tags, ['Get Outdoors PA', 'Hiking and Walking']);
});

test('all-day instances span the day', () => {
  const [e] = byTitle('Winter Ice Fishing Days');
  assert.equal(e.start, '00:00');
  assert.equal(e.end, '23:59');
});

test('drops out-of-area, virtual and canceled events', () => {
  assert.equal(byTitle('First Day Hike - Plessinger Lakeshore Loop').length, 0);
  assert.equal(byTitle('Lake Lackawanna Uncovered').length, 0);
  assert.equal(events.filter(e => /canceled/i.test(e.title)).length, 0);
  assert.equal(events.length, 4);
});
