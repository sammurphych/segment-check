# segment-check

A browser userscript that flags Strava running-segment times no human could run. On a segment page you open, it
compares each leaderboard time, grade-adjusted, with the world-record pace for the official distances on either
side of the segment's length.

It reads only the page you're viewing. It never clicks, submits or reports anything. When a time looks wrong it
links to the activity, and you decide whether to use Strava's own **Flag**.

## Why

You run a segment well and think you've taken the KOM. Then you look at the leaderboard and find a completely
ridiculous mark sitting at the top: a 150 m climb in 8 seconds, which is 67 km/h uphill. It was probably a watch
left running in a car, and Strava left the time up. How Strava doesn't flag these automatically, I don't know.

segment-check shows you those marks the moment you open a segment. Each time gets a label: red **Impossible**
when it beats grade-adjusted world-record pace, amber **Review** when it's close, green **OK** otherwise. Next to
each suspicious time is a link to the activity, so you can take matters into your own hands and flag it.

## Install

1. Install [Violentmonkey](https://violentmonkey.github.io/) or Tampermonkey.
2. `npm install && npm run build`
3. Open `userscript/segment-check.user.js` in the extension (drag it into the dashboard, or open the raw file
   from GitHub) and install it.

## The rule

For a segment of length `L` and time `t`:

1. **Grade-adjust the speed.** The flat-equivalent speed is `v_flat = (L / t) × C(g) / C(0)`, where `C` is
   Minetti's energy cost of running,
   `C(i) = 155.4i⁵ − 30.4i⁴ − 43.3i³ + 46.3i² + 19.5i + 3.6`, and the grade `g` is clamped to ±0.45, where the
   model is valid. Downhill `C(g) < C(0)`, so a fast downhill time adjusts to a slower flat speed. The cost is
   summed slice by slice along the segment's elevation profile, which the page includes, so a segment that
   climbs and then drops costs more than its net slope suggests. Without a profile it uses the average grade.
2. **Pick the brackets.** `below` is the longest record distance ≤ `L`, and `above` is the shortest ≥ `L`. Under
   100 m, `below` is 100 m. Beyond the marathon there's no `above`.
3. **Give the verdict.**
   - **Impossible:** `v_flat` is faster than the world-record speed at `below`.
   - **Review:** `v_flat` is faster than the world-record speed at `above`.
   - **OK:** neither.

KOM times are checked against men's records and QOM times against women's. The CR and the leaderboard rows
don't say the athlete's sex, so they are checked against men's records, and only times impossible for anyone
are flagged.

### Flying starts on short segments

A segment is timed from a moving start, but the 100 m record starts from blocks, so a real sprinter can beat
100 m record *average* pace over 150 m. Under 200 m, **Impossible** means faster than 12.5 m/s, just above the
fastest speed ever measured (Bolt's 12.42 m/s split in Berlin, 2009). Beating record pace there is only
**Review**.

## What it can't do

- It uses no Strava API. Since June 2026 the API needs a paid subscription, has no leaderboard or KOM/QOM data,
  and has no way to report an effort.
- It checks only the pages you open. Open a segment again to re-check it.
- It reads the leaderboard the page loaded with. After changing a leaderboard filter or page, reload to check
  the new rows.
- GPS errors, a wrong activity type (a ride logged as a run) and a mis-drawn segment all look like impossible
  times. The badge tells you where to look; it doesn't prove anything.

## The log

Each segment you open is logged in userscript storage: every checked time with its verdict. The **Download
segment-check CSV** button at the bottom right of a segment page saves the whole log.

## Updating a record

The records live in [data/world_records.csv](data/world_records.csv), one row per sex and distance. Every row has
its World Athletics source URL and an `as_of` date. When a record falls, edit that row's `time_s`, `holder`,
`date` and `as_of`, run `npm test` and `npm run build`, and reinstall the userscript.

## Development

```sh
npm test        # node --test
npm run build   # writes userscript/segment-check.user.js
```

| Path | What it is |
|---|---|
| `src/gap.js` | Minetti cost and the flat-equivalent speed |
| `src/verdict.js` | Bracket lookup and the verdict, with no browser code |
| `src/page.js` | Reads a strava.com segment page from the data it embeds (`__NEXT_DATA__`), so it works in any display language or units |
| `src/badge.js`, `src/main.js` | The in-page badges, the log and the CSV download |
| `test/fixtures/` | Saved Strava segment pages the parser is tested against |
| `scripts/sanitise-fixture.mjs` | Removes names, your athlete id and session tokens from a saved page |

### Adding a fixture

1. Open the segment on strava.com, signed in, and wait for the leaderboard to load.
2. In the browser console, run `copy(document.documentElement.outerHTML)`.
3. `LANG=en_US.UTF-8 pbpaste > test/fixtures/<name>.html`
4. `node scripts/sanitise-fixture.mjs test/fixtures/<name>.html` before committing it.
