// Removes personal data from a saved Strava segment page before it is committed as a fixture:
// athlete names, the viewing athlete, session data and the CSRF token.
// Usage: node scripts/sanitise-fixture.mjs test/fixtures/<page>.html
import { readFileSync, writeFileSync } from 'node:fs';

const path = process.argv[2];
let html = readFileSync(path, 'utf8');

const nextData = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
if (!nextData) throw new Error(`${path} has no __NEXT_DATA__`);
const props = JSON.parse(nextData[1]).props.pageProps;

const names = new Set();
const viewer = props.viewingAthlete;
const addAthlete = ({ firstName, lastName } = {}) => {
  if (!firstName) return;
  names.add(`${firstName} ${lastName}`.trim()).add(firstName).add(lastName);
  // The sidebar shows some athletes as "First L."
  if (lastName) names.add(`${firstName} ${lastName[0]}.`);
};
addAthlete(viewer);
addAthlete(props.localLegend?.athlete);
for (const { leaderboardEffort } of props.topSegmentEfforts ?? []) addAthlete(leaderboardEffort?.athlete);
for (const row of props.initialLeaderboard?.leaderboard ?? []) names.add(row.displayName);

const escapeHtml = (text) => text.replace(/&/g, '&amp;').replace(/'/g, '&#x27;').replace(/"/g, '&quot;');
const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Longest first, so "Ann Lee" is replaced before "Ann".
[...names]
  .filter((name) => name && name.length > 1)
  .sort((a, b) => b.length - a.length)
  .forEach((name, index) => {
    const placeholder = `Athlete ${index + 1}`;
    for (const form of new Set([name, escapeHtml(name), JSON.stringify(name).slice(1, -1)])) {
      html = html.replace(new RegExp(`(?<![\\p{L}\\p{N}])${escapeRegExp(form)}(?![\\p{L}\\p{N}])`, 'gu'), placeholder);
    }
  });

const viewerIds = [viewer?.id, props.athletePrEffort?.id, props.athletePrEffort?.activity?.id].filter(Boolean);
for (const id of viewerIds) html = html.replace(new RegExp(`\\b${id}\\b`, 'g'), '1');
html = html
  .replace(/(<meta name="csrf" content=")[^"]*/g, '$1redacted')
  .replace(/("_csrf_token","value":")[^"]*/g, '$1redacted')
  .replace(/("sessionData":)\[[^\]]*\]/g, '$1[]');

writeFileSync(path, html);
console.log(`${path}: replaced ${names.size} names`);
