# segment-check

A browser userscript that flags suspicious Strava running-segment times. On a segment page you open, it
grade-adjusts each time and rates it as a percentage of world-record pace for the segment's length. Each time
gets a label on a scale from **OK** through **National class** and **World class** to **Impossible**.

It reads only the page you're viewing, and it never submits anything. For a suspicious time it opens Strava's
own **Report Activity** box with the reasons chosen, and you decide whether to click **Submit**.

## Why

You run a segment well and think you've taken the KOM. Then you look at the leaderboard and find an absolutely
outrageous mark sitting at the top: a 150 m climb in 8 seconds, which is 67 km/h uphill. It was probably a watch
left running in a car, and Strava left the time up. How Strava doesn't flag these automatically, I don't know.

segment-check shows you those marks the moment you open a segment. Each time gets a label on a scale, from red
**Impossible** to green **OK**, by how close it comes to grade-adjusted world-record pace. Next to every
suspicious time is a **Report** link, so you can take matters into your own hands and report it.

Here it is on a 150 m climb at 4.9%:

<img src="docs/screenshots/segment.png" alt="The Short climb to cafe segment on Strava: 0.15 km at 4.9% average grade" width="640">

<img src="docs/screenshots/leaderboard.png" alt="The segment's leaderboard with labels: an 8 second time marked Impossible, 19 and 20 second times marked World class at 98% and 93%, and 21 second times marked National class at 89%, each with a Report link" width="640">

## What it does

When you open a running segment on strava.com, the script:

- **Labels every time** on the page, the CR, KOM and QOM in the sidebar and each row of the leaderboard, on
  this scale:

  | Label | Grade-adjusted speed |
  |---|---|
  | 🟥 **Impossible** | Faster than the world record |
  | 🟧 **World class** | 90% of world-record pace or faster |
  | 🟨 **National class** | 80–90% of world-record pace |
  | 🟩 **OK** | Under 80% of world-record pace |

  The labels show the percentage, for example **World class 98%**. The bands are age-grading's: in race
  results, 90% is world class and 80% national class. Times like that are rare on a local segment.
- **Explains each label** when you hover over it. It shows the time's raw and grade-adjusted speed, its
  percentage of world-record pace, and the records it was checked against.

  <img src="docs/screenshots/hover.png" alt="Hover text on an Impossible label: 18.75 m/s raw, 24.40 m/s flat-equivalent, 233% of world-record pace, checked against Usain Bolt's 150 m in 14.35 seconds" width="420">
- **Reports a suspicious time in two clicks.** **Report** next to any label above OK opens the activity in a new
  tab. It opens Strava's **Report Activity** box and chooses **Questionable activity data → Bad GPS data**, then
  stops at Strava's review screen. You check it and click **Submit**.
- **Reports every impossible time on the page.** **Report all Impossible** at the bottom right opens one tab per
  activity, each stopped at the review screen. An activity that holds the CR, the KOM and a leaderboard row gets
  one tab. World class and national class times aren't included, because a real fast runner can set them.
  Report those one at a time, after looking at the activity.
- **Keeps a log** of every segment you've opened and its verdicts. Download it as a CSV with the button at the
  bottom right of the page.

It works on any Strava display language and units, and it never sends your data anywhere.

## Set it up yourself

You need a desktop browser: Chrome, Edge, Firefox or Safari. It takes about two minutes.

1. **Install Violentmonkey**, a free extension that runs userscripts. Get it from
   [violentmonkey.github.io](https://violentmonkey.github.io/) or your browser's extension store. Tampermonkey
   works too.
2. **Install the script.** Open
   [segment-check.user.js](https://raw.githubusercontent.com/sammurphych/segment-check/main/userscript/segment-check.user.js).
   Violentmonkey shows an install page, so click **Install**. It checks this link for updates, so you get new
   records and fixes automatically.
3. **Chrome and Edge only:** open `chrome://extensions` (or `edge://extensions`) and turn on **Developer mode** at
   the top right. Recent versions of Chrome won't run userscripts without it.
4. **Try it.** Sign in to strava.com and open a running segment, for example
   [Short climb to cafe](https://www.strava.com/segments/5788776), which has an 8 second KOM. Reload the page, and
   you should see coloured labels next to the times: red for the 8 second KOM, and orange and yellow for the
   others.
5. **Try a report.** Click **Report** next to the 8 second KOM. A new tab opens on Strava's review screen with
   a green note at the top. Click **Submit** if you agree, or close the tab.

If no labels appear, click the Violentmonkey icon in your toolbar. "Segment check" should be listed and turned
on for the page.

## The rule

For a segment of length `L` and time `t`:

1. **Grade-adjust the speed.** The flat-equivalent speed is `v_flat = (L / t) × C(g) / C(0)`, where `C` is
   Minetti's energy cost of running,
   `C(i) = 155.4i⁵ − 30.4i⁴ − 43.3i³ + 46.3i² + 19.5i + 3.6`, and the grade `g` is clamped to ±0.45, where the
   model is valid. Downhill `C(g) < C(0)`, so a fast downhill time adjusts to a slower flat speed. The cost is
   summed slice by slice along the segment's elevation profile, which the page includes, so a segment that
   climbs and then drops costs more than its net slope suggests. Without a profile it uses the average grade.
2. **Find world-record pace at `L`.** `below` is the longest record distance ≤ `L`, and `above` is the shortest
   ≥ `L`. Record speed is interpolated between them on log speed against log distance, which is how record speed
   falls off with distance. When `L` is itself a record distance, `below` and `above` are the same record and
   its speed is used. Under 100 m, the 100 m record is used, and beyond the marathon, the marathon record.

   No distance's record pace is taken as slower than a longer record's. Records at rarely raced distances
   are soft: the men's 10-mile record averages 6.09 m/s, while Kiplimo's 20 km averages 6.21 m/s. Anyone who
   averages a speed over 20 km has covered some 10-mile stretch of it at least that fast. So the 10-mile pace
   is raised to the 20 km pace, and the hover text says so. The same applies to the men's 30 km and the
   women's 2 miles and 10 miles.
3. **Work out the percentage:** `v_flat` ÷ world-record pace at `L` × 100.
4. **Give the label.**
   - **Impossible:** `v_flat` is faster than the world-record pace at `below`. Under 200 m the line is 12.5 m/s
     instead (see below).
   - **World class:** 90% or more.
   - **National class:** 80% to 90%.
   - **OK:** under 80%.

For example, a flat 180 m in 22 s is 8.18 m/s. World-record pace at 180 m, between Bolt's 150 m and 200 m, is
10.43 m/s, so the time is 78%: **OK**. The same time up a 5% climb adjusts to 10.65 m/s, which is 102%: **World
class**, not Impossible, because it is under 12.5 m/s.

KOM times are checked against men's records and QOM times against women's. The CR and the leaderboard rows
don't say the athlete's sex, so they are checked against men's records. A woman's time there scores a lower
percentage than it would against women's records, so the scale errs towards not flagging her.

### Flying starts on short segments

A segment is timed from a moving start, but the 100 m record starts from blocks, so a real sprinter can beat
100 m record *average* pace over 150 m. Under 200 m, **Impossible** means faster than 12.5 m/s, just above the
fastest speed ever measured (Bolt's 12.42 m/s split in Berlin, 2009). Beating record pace there is only
**World class**.

### Short steep climbs

On short uphill segments the scale runs hot. Minetti's model measures the energy cost of steady running, and an
all-out sprint up a short climb loses less speed than the model allows for. On a 150 m climb at 5%, a 21 second
time comes out at 89% of world-record pace, though it is 68% on the flat. Look at the activity before you report
a national class time on a short climb.

## Reporting

Every label above OK has a **Report** link. It opens the activity in a new tab and walks Strava's **Report
Activity** box for you:

1. It clicks **Report Activity** in the activity's **…** menu.
2. It chooses **Questionable activity data**.
3. It chooses **Bad GPS data**.
4. It stops on **Review before submitting**, with a green note at the top of the page.

<img src="docs/screenshots/report-review.png" alt="Strava's Review before submitting screen with Questionable activity data and Bad GPS data chosen, and a green segment-check note at the top saying to check the reasons and click Submit" width="520">

**Report all Impossible**, at the bottom right of a segment page, does the same for every impossible time at
once, one tab per activity. It leaves out world class and national class times, because a real fast runner can
set them. Look at those activities first, and report them one at a time.

<img src="docs/screenshots/report-all.png" alt="The Report all Impossible (1) button" width="260">

You click **Submit**. The script never submits a report itself. Strava's terms don't allow automated actions on
the site, and a report you've read and sent yourself is the one Strava should act on. For the same reason there
is no comment and no bulk submit: **Report all Impossible** only opens the tabs.

If Strava changes its report box and the script can't find a step, the tab shows a red note instead, with the
steps to follow by hand. Reloading the tab doesn't open the box again.

## What it can't do

- It uses no Strava API. Since June 2026 the API needs a paid subscription, has no leaderboard or KOM/QOM data,
  and has no way to report an effort.
- It checks only the pages you open. Open a segment again to re-check it.
- It reads the leaderboard the page loaded with. After changing a leaderboard filter or page, reload to check
  the new rows.
- It can't tell a cheat from a fast runner. GPS errors, a ride logged as a run, a mis-drawn segment and a
  genuinely quick local all push a time up the scale. The label tells you where to look; it doesn't prove
  anything. Look at the activity before you submit a report, especially for world class and national class
  times.

## The log

Each segment you open is logged in userscript storage. Every checked time is saved with its grade-adjusted
speed, its percentage of world-record pace, its label and a link to the activity. The **Download segment-check
CSV** button at the bottom right of a segment page saves the whole log. Opening a segment again replaces its
entries with the new check.

## Updating a record

The records live in [data/world_records.csv](data/world_records.csv), one row per sex and distance. Every row has
its World Athletics source URL and an `as_of` date. When a record falls, edit that row's `time_s`, `holder`,
`date` and `as_of`. Then raise `version` in `package.json`, run `npm test` and `npm run build`, and push.
Violentmonkey installs an update only when the version goes up.

## Development

```sh
npm test        # node --test
npm run build   # writes userscript/segment-check.user.js
```

| Path | What it is |
|---|---|
| `src/gap.js` | Minetti cost and the flat-equivalent speed |
| `src/verdict.js` | Record pace at any distance, the percentage and the scale, with no browser code |
| `src/page.js` | Reads a strava.com segment page from the data it embeds (`__NEXT_DATA__`), so it works in any display language or units |
| `src/badge.js` | The labels, the hover text and the Report links |
| `src/main.js` | Puts the labels on the page, and adds the log, the CSV download and Report all |
| `src/log.js` | The log and its CSV |
| `src/report.js` | Opens Strava's report box on an activity page and chooses the reasons, without submitting |
| `test/fixtures/` | Saved Strava segment pages the parser is tested against |
| `test/fixtures/report/` | Strava's report box at each step, saved from a live page |
| `scripts/sanitise-fixture.mjs` | Removes names, your athlete id and session tokens from a saved page |

### Adding a fixture

1. Open the segment on strava.com, signed in, and wait for the leaderboard to load.
2. In the browser console, run `copy(document.documentElement.outerHTML)`.
3. `LANG=en_US.UTF-8 pbpaste > test/fixtures/<name>.html`
4. `node scripts/sanitise-fixture.mjs test/fixtures/<name>.html` before committing it.
