// ==UserScript==
// @name         Segment check
// @namespace    https://github.com/sammurphych/segment-check
// @version      0.3.2
// @description  Flags Strava segment times faster than grade-adjusted world-record pace
// @match        https://www.strava.com/segments/*
// @match        https://www.strava.com/activities/*
// @downloadURL  https://raw.githubusercontent.com/sammurphych/segment-check/main/userscript/segment-check.user.js
// @updateURL    https://raw.githubusercontent.com/sammurphych/segment-check/main/userscript/segment-check.user.js
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_openInTab
// @run-at       document-idle
// ==/UserScript==
(() => {
  // data/world_records.csv
  var world_records_default = "sex,distance_m,time_s,kind,venue,holder,date,source_url,as_of\nmen,100,9.58,record,track,Usain Bolt,2009-08-16,https://worldathletics.org/records/by-category/world-records,2026-11-27\nmen,150,14.35,best,track,Usain Bolt,2009-05-17,https://worldathletics.org/records/by-category/world-bests,2026-11-27\nmen,200,19.19,record,track,Usain Bolt,2009-08-20,https://worldathletics.org/records/by-category/world-records,2026-11-27\nmen,300,30.69,best,track,Letsile Tebogo,2024-02-17,https://worldathletics.org/records/by-category/world-bests,2026-11-27\nmen,400,43.03,record,track,Wayde van Niekerk,2016-08-14,https://worldathletics.org/records/by-category/world-records,2026-11-27\nmen,600,72.81,best,track,Johnny Gray,1986-05-24,https://worldathletics.org/records/by-category/world-bests,2026-11-27\nmen,800,100.91,record,track,David Rudisha,2012-08-09,https://worldathletics.org/records/by-category/world-records,2026-11-27\nmen,1000,131.83,record,track,Emmanuel Wanyonyi,2026-07-10,https://worldathletics.org/records/by-category/world-records,2026-11-27\nmen,1500,206,record,track,Hicham El Guerrouj,1998-07-14,https://worldathletics.org/records/by-category/world-records,2026-11-27\nmen,1609.344,222.66,record,track,Josh Kerr,2026-07-18,https://worldathletics.org/records/by-category/world-records,2026-11-27\nmen,2000,283.13,record,track,Jakob Ingebrigtsen,2023-09-08,https://worldathletics.org/records/by-category/world-records,2026-11-27\nmen,3000,437.55,record,track,Jakob Ingebrigtsen,2024-08-25,https://worldathletics.org/records/by-category/world-records,2026-11-27\nmen,3218.688,474.1,best,track,Jakob Ingebrigtsen,2023-06-09,https://worldathletics.org/records/by-category/world-bests,2026-11-27\nmen,5000,755.36,record,track,Joshua Cheptegei,2020-08-14,https://worldathletics.org/records/by-category/world-records,2026-11-27\nmen,10000,1571,record,track,Joshua Cheptegei,2020-10-07,https://worldathletics.org/records/by-category/world-records,2026-11-27\nmen,15000,2407,best,road,Jacob Kiplimo,2025-02-16,https://worldathletics.org/records/by-category/world-bests,2026-11-27\nmen,16093.44,2644,best,road,Benard Kibet,2022-12-04,https://worldathletics.org/records/by-category/world-bests,2026-11-27\nmen,20000,3222,best,road,Jacob Kiplimo,2025-02-16,https://worldathletics.org/records/by-category/world-bests,2026-11-27\nmen,21097.5,3411,record,road,Yomif Kejelcha,2026-08-23,https://worldathletics.org/records/by-category/world-records,2026-11-27\nmen,25000,4268,best,road,Eliud Kipchoge,2022-09-25,https://worldathletics.org/records/by-category/world-bests,2026-11-27\nmen,30000,5131,best,road,Jacob Kiplimo,2025-10-12,https://worldathletics.org/records/by-category/world-bests,2026-11-27\nmen,42195,7170,record,road,Sabastian Sawe,2026-04-26,https://worldathletics.org/records/by-category/world-records,2026-11-27\nwomen,100,10.49,record,track,Florence Griffith Joyner,1988-07-16,https://worldathletics.org/records/by-category/world-records,2026-11-27\nwomen,150,15.85,best,track,Favour Ofili,2025-05-17,https://worldathletics.org/records/by-category/world-bests,2026-11-27\nwomen,200,21.34,record,track,Florence Griffith Joyner,1988-09-29,https://worldathletics.org/records/by-category/world-records,2026-11-27\nwomen,300,34.41,best,track,Shaunae Miller-Uibo,2019-06-20,https://worldathletics.org/records/by-category/world-bests,2026-11-27\nwomen,400,47.6,record,track,Marita Koch,1985-10-06,https://worldathletics.org/records/by-category/world-records,2026-11-27\nwomen,600,81.63,best,track,Mary Moraa,2024-09-01,https://worldathletics.org/records/by-category/world-bests,2026-11-27\nwomen,800,113.28,record,track,Jarmila Kratochvilova,1983-07-26,https://worldathletics.org/records/by-category/world-records,2026-11-27\nwomen,1000,148.98,record,track,Svetlana Masterkova,1996-08-23,https://worldathletics.org/records/by-category/world-records,2026-11-27\nwomen,1500,228.68,record,track,Faith Kipyegon,2025-07-05,https://worldathletics.org/records/by-category/world-records,2026-11-27\nwomen,1609.344,247.64,record,track,Faith Kipyegon,2023-07-21,https://worldathletics.org/records/by-category/world-records,2026-11-27\nwomen,2000,319.7,record,track,Jessica Hull,2024-07-12,https://worldathletics.org/records/by-category/world-records,2026-11-27\nwomen,3000,486.11,record,track,Wang Junxia,1993-09-13,https://worldathletics.org/records/by-category/world-records,2026-11-27\nwomen,3218.688,538.58,best,track,Meseret Defar,2007-09-14,https://worldathletics.org/records/by-category/world-bests,2026-11-27\nwomen,5000,834,record,road,Beatrice Chebet,2024-12-31,https://worldathletics.org/records/by-category/world-records,2026-11-27\nwomen,10000,1726,record,road,Agnes Jebet Ngetich,2024-01-14,https://worldathletics.org/records/by-category/world-records,2026-11-27\nwomen,15000,2655,best,road,Agnes Jebet Ngetich,2024-10-27,https://worldathletics.org/records/by-category/world-bests,2026-11-27\nwomen,16093.44,2961,best,road,Tsigie Gebreselama,2026-01-11,https://worldathletics.org/records/by-category/world-bests,2026-11-27\nwomen,20000,3575,best,road,Letesenbet Gidey,2021-10-24,https://worldathletics.org/records/by-category/world-bests,2026-11-27\nwomen,21097.5,3772,record,road,Letesenbet Gidey,2021-10-24,https://worldathletics.org/records/by-category/world-records,2026-11-27\nwomen,25000,4577,best,road,Ruth Chepngetich,2024-10-13,https://worldathletics.org/records/by-category/world-bests,2026-11-27\nwomen,30000,5509,best,road,Ruth Chepngetich,2024-10-13,https://worldathletics.org/records/by-category/world-bests,2026-11-27\nwomen,42195,7796,record,road,Ruth Chepngetich,2024-10-13,https://worldathletics.org/records/by-category/world-records,2026-11-27\n";

  // src/records.js
  function parseRecords(csvText) {
    const [header, ...lines] = csvText.trim().split(/\r?\n/);
    const columns = header.split(",");
    return lines.filter((line) => line.trim() !== "").map((line) => {
      const values = line.split(",");
      const row = Object.fromEntries(columns.map((column, index) => [column, values[index]]));
      return { ...row, distance_m: Number(row.distance_m), time_s: Number(row.time_s) };
    });
  }

  // src/gap.js
  var MAX_GRADE = 0.45;
  function clampGrade(grade) {
    return Math.max(-MAX_GRADE, Math.min(MAX_GRADE, grade));
  }
  function energyCost(grade) {
    const i = clampGrade(grade);
    return 155.4 * i ** 5 - 30.4 * i ** 4 - 43.3 * i ** 3 + 46.3 * i ** 2 + 19.5 * i + 3.6;
  }
  function costFactor({ grade = 0, profile = null }) {
    const points = profile?.distance?.length ?? 0;
    if (points < 2) return energyCost(grade) / energyCost(0);
    let length = 0;
    let cost = 0;
    for (let k = 1; k < points; k++) {
      const run = profile.distance[k] - profile.distance[k - 1];
      if (run <= 0) continue;
      length += run;
      cost += run * energyCost((profile.elevation[k] - profile.elevation[k - 1]) / run);
    }
    return length > 0 ? cost / (length * energyCost(0)) : energyCost(grade) / energyCost(0);
  }

  // src/verdict.js
  var VERDICT = {
    IMPOSSIBLE: "impossible",
    WORLD_CLASS: "world_class",
    NATIONAL_CLASS: "national_class",
    OK: "ok"
  };
  var FLYING_START_MAX_SPEED_MPS = 12.5;
  var FLYING_START_DISTANCE_M = 200;
  var SCALE = [
    { verdict: VERDICT.WORLD_CLASS, minPercent: 90 },
    { verdict: VERDICT.NATIONAL_CLASS, minPercent: 80 }
  ];
  var recordSpeed = (record2) => record2.speed_mps;
  function withRecordPace(table) {
    const sorted = [...table].sort((a, b) => a.distance_m - b.distance_m);
    let fastest = null;
    for (let i = sorted.length - 1; i >= 0; i--) {
      const record2 = sorted[i];
      const ownSpeed = record2.distance_m / record2.time_s;
      if (!fastest || ownSpeed > fastest.speed) fastest = { speed: ownSpeed, record: record2 };
      sorted[i] = { ...record2, speed_mps: fastest.speed, paced_by: fastest.record };
    }
    return sorted;
  }
  function brackets(records2, distanceM) {
    const sorted = [...records2].sort((a, b) => a.distance_m - b.distance_m);
    const below = sorted.filter((r) => r.distance_m <= distanceM).at(-1) ?? sorted[0];
    const above = sorted.find((r) => r.distance_m >= distanceM) ?? null;
    return { below, above };
  }
  function recordSpeedAt({ below, above }, distanceM) {
    const belowSpeed = recordSpeed(below);
    if (!above || above.distance_m === below.distance_m || distanceM <= below.distance_m) return belowSpeed;
    const aboveSpeed = recordSpeed(above);
    const exponent = Math.log(aboveSpeed / belowSpeed) / Math.log(above.distance_m / below.distance_m);
    return belowSpeed * (distanceM / below.distance_m) ** exponent;
  }
  function checkTime({ records: records2, sex, distanceM, timeS, grade = 0, profile = null }) {
    const table = withRecordPace(records2.filter((r) => r.sex === (sex === "women" ? "women" : "men")));
    const rawSpeed = distanceM / timeS;
    const factor = costFactor({ grade, profile });
    const flatSpeed = rawSpeed * factor;
    const bracket = brackets(table, distanceM);
    const recordSpeedHere = recordSpeedAt(bracket, distanceM);
    const impossibleSpeed = distanceM < FLYING_START_DISTANCE_M ? FLYING_START_MAX_SPEED_MPS : recordSpeed(bracket.below);
    const percentOfRecord = 100 * flatSpeed / recordSpeedHere;
    const verdict = flatSpeed > impossibleSpeed ? VERDICT.IMPOSSIBLE : SCALE.find((band) => percentOfRecord >= band.minPercent)?.verdict ?? VERDICT.OK;
    return {
      verdict,
      rawSpeed,
      flatSpeed,
      costFactor: factor,
      ...bracket,
      recordSpeed: recordSpeedHere,
      percentOfRecord,
      impossibleSpeed
    };
  }

  // src/page.js
  var TOP_EFFORT_LABELS = {
    Overall: { label: "CR", sex: null },
    Kom: { label: "KOM", sex: "men" },
    Qom: { label: "QOM", sex: "women" }
  };
  var activityUrl = (id) => `https://www.strava.com/activities/${id}`;
  function readPageProps(doc) {
    const script = doc.getElementById("__NEXT_DATA__");
    if (!script) return null;
    try {
      return JSON.parse(script.textContent).props?.pageProps ?? null;
    } catch {
      return null;
    }
  }
  function parseSegmentPage(doc) {
    const props = readPageProps(doc);
    if (!props?.measurements || props.metadata?.activityType !== "Run") return null;
    const { distance, elevation } = props.streams ?? {};
    const profile = distance?.length >= 2 && distance.length === elevation?.length ? { distance, elevation } : null;
    const sidebar = doc.querySelector('[data-testid="segment-fastest-times"]');
    const topEfforts = (props.topSegmentEfforts ?? []).filter(({ leaderboardType, leaderboardEffort }) => TOP_EFFORT_LABELS[leaderboardType] && leaderboardEffort).map(({ leaderboardType, leaderboardEffort: effort }) => {
      const link = sidebar?.querySelector(`a[href*="/segments/${effort.segmentEffortId}"]`);
      return {
        ...TOP_EFFORT_LABELS[leaderboardType],
        timeS: effort.timing.elapsedTime,
        athlete: `${effort.athlete.firstName} ${effort.athlete.lastName}`.trim(),
        activityUrl: activityUrl(effort.activity.id),
        element: link?.parentElement ?? null
      };
    });
    const leaderboard = props.initialLeaderboard;
    const table = doc.querySelector('[data-testid="leaderboard-table"]');
    const rows = (leaderboard?.leaderboard ?? []).map((row) => {
      const link = table?.querySelector(`a[href="/activities/${row.activityIdStr}"]`);
      return {
        label: null,
        // Rows carry no sex, so they are checked against men's records.
        sex: null,
        timeS: row.elapsedTime,
        athlete: row.displayName,
        activityUrl: activityUrl(row.activityIdStr),
        element: link?.closest("tr")?.lastElementChild ?? null
      };
    });
    return {
      segmentId: String(props.segmentId),
      name: props.metadata.name,
      distanceM: props.measurements.distance,
      grade: props.measurements.avgGrade / 100,
      profile,
      efforts: [...topEfforts, ...rows]
    };
  }

  // src/duration.js
  function formatDuration(seconds) {
    const hundredths = Math.round(seconds * 100);
    const whole = Math.floor(hundredths / 100);
    const fraction = hundredths % 100;
    const h = Math.floor(whole / 3600);
    const m = Math.floor(whole % 3600 / 60);
    const s = String(whole % 60).padStart(2, "0") + (fraction ? `.${String(fraction).padStart(2, "0")}` : "");
    return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
  }

  // src/report.js
  var REPORT_HASH = "#segment-check-report";
  var REPORT_CHOICES = ["Questionable", "BadGpsData"];
  var MODAL = '[aria-label="Report Modal"]';
  var reportUrl = (activityUrl2) => `${activityUrl2}${REPORT_HASH}`;
  var findTrigger = (doc) => doc.querySelector('#report-activity-mfe button[aria-haspopup="dialog"]');
  var findChoice = (doc, value) => doc.querySelector(`${MODAL} input[type="radio"][value="${value}"]`);
  var findReview = (doc) => doc.querySelector(`${MODAL} [data-testid="report-entry"]`) ? doc.querySelector(MODAL) : null;
  function waitFor(doc, find, timeoutMs) {
    return new Promise((resolve, reject) => {
      const found = find(doc);
      if (found) return resolve(found);
      const observer = new doc.defaultView.MutationObserver(() => {
        const element = find(doc);
        if (!element) return;
        observer.disconnect();
        clearTimeout(timer);
        resolve(element);
      });
      const timer = setTimeout(() => {
        observer.disconnect();
        reject(new Error("Timed out waiting for Strava's report box"));
      }, timeoutMs);
      observer.observe(doc.body, { childList: true, subtree: true, attributes: true });
    });
  }
  async function openReport(doc, { timeoutMs = 15e3 } = {}) {
    (await waitFor(doc, findTrigger, timeoutMs)).click();
    for (const value of REPORT_CHOICES) {
      (await waitFor(doc, (d) => findChoice(d, value), timeoutMs)).click();
    }
    return waitFor(doc, findReview, timeoutMs);
  }

  // src/badge.js
  var STYLE = {
    [VERDICT.IMPOSSIBLE]: { text: "Impossible", background: "#c62828" },
    [VERDICT.WORLD_CLASS]: { text: "World class", background: "#e65100" },
    [VERDICT.NATIONAL_CLASS]: { text: "National class", background: "#f9a825" },
    [VERDICT.OK]: { text: "OK", background: "#2e7d32" }
  };
  var pace = (speed) => `${speed.toFixed(2)} m/s`;
  var DISTANCE_NAMES = {
    1609.344: "mile",
    3218.688: "2 miles",
    16093.44: "10 miles",
    21097.5: "half marathon",
    42195: "marathon"
  };
  var distanceName = (m) => DISTANCE_NAMES[m] ?? (m <= 5e3 ? `${m} m` : `${m / 1e3} km`);
  var record = (r) => {
    const own = `${distanceName(r.distance_m)} in ${formatDuration(r.time_s)} (${r.holder})`;
    const pacer = r.paced_by;
    return pacer && pacer.distance_m !== r.distance_m ? `${own}, raised to the faster ${distanceName(pacer.distance_m)} pace` : own;
  };
  function recordLine({ below, above }) {
    if (!above) return `Record: ${record(below)}, the longest record`;
    if (above.distance_m === below.distance_m) return `Record: ${record(below)}`;
    return `Between records:
  ${record(below)}
  ${record(above)}`;
  }
  function tooltip(segment, result) {
    const course = segment.profile ? "Elevation profile" : `Avg grade ${(segment.grade * 100).toFixed(1)}%`;
    const bands = SCALE.map(({ verdict, minPercent }) => `${STYLE[verdict].text.toLowerCase()} ${minPercent}%+`);
    return [
      `${course}: ${pace(result.rawSpeed)} raw \u2192 ${pace(result.flatSpeed)} flat-equivalent`,
      `${Math.round(result.percentOfRecord)}% of world-record pace (${pace(result.recordSpeed)})`,
      recordLine(result),
      `Scale: ${[...bands].reverse().join(", ")}, impossible above ${pace(result.impossibleSpeed)}`
    ].join("\n");
  }
  function reportLink(doc, effort, verdict) {
    if (verdict === VERDICT.OK || !effort.activityUrl) return null;
    const link = doc.createElement("a");
    link.href = reportUrl(effort.activityUrl);
    link.target = "_blank";
    link.rel = "noopener";
    link.textContent = "Report";
    link.title = "Opens the activity with Strava's report box filled in. You click Submit.";
    link.style.cssText = "margin-left:6px;font-size:11px;";
    return link;
  }
  function makeBadge(doc, segment, effort, result) {
    const { text, background } = STYLE[result.verdict];
    const wrapper = doc.createElement("span");
    wrapper.className = "segment-check";
    wrapper.style.cssText = "margin-left:6px;white-space:nowrap;";
    const badge = doc.createElement("span");
    badge.textContent = result.verdict === VERDICT.IMPOSSIBLE ? text : `${text} ${Math.round(result.percentOfRecord)}%`;
    badge.title = tooltip(segment, result);
    badge.style.cssText = `background:${background};color:#fff;border-radius:3px;padding:1px 5px;font-size:11px;font-weight:600;cursor:help;`;
    wrapper.append(badge);
    const link = reportLink(doc, effort, result.verdict);
    if (link) wrapper.append(link);
    return wrapper;
  }

  // src/log.js
  var LOG_KEY = "segment-check-log";
  var LOG_COLUMNS = [
    "checked_at",
    "segment_id",
    "segment_name",
    "distance_m",
    "grade",
    "label",
    "athlete",
    "time_s",
    "flat_speed_mps",
    "percent_of_record",
    "verdict",
    "activity_url"
  ];
  function logEntries(segment, results, checkedAt) {
    return results.map(({ effort, result }) => ({
      checked_at: checkedAt,
      segment_id: segment.segmentId,
      segment_name: segment.name,
      distance_m: segment.distanceM,
      grade: segment.grade,
      label: effort.label ?? "",
      athlete: effort.athlete ?? "",
      time_s: effort.timeS,
      flat_speed_mps: result.flatSpeed.toFixed(3),
      percent_of_record: result.percentOfRecord.toFixed(1),
      verdict: result.verdict,
      activity_url: effort.activityUrl ?? ""
    }));
  }
  var csvCell = (value) => {
    const text = String(value ?? "");
    return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  };
  function logToCsv(log) {
    const rows = Object.values(log).flat();
    return [LOG_COLUMNS.join(","), ...rows.map((row) => LOG_COLUMNS.map((c) => csvCell(row[c])).join(","))].join("\n");
  }

  // src/main.js
  var records = parseRecords(world_records_default);
  function downloadCsv(log) {
    const url = URL.createObjectURL(new Blob([logToCsv(log)], { type: "text/csv" }));
    const link = Object.assign(document.createElement("a"), { href: url, download: "segment-check-log.csv" });
    link.click();
    URL.revokeObjectURL(url);
  }
  function addToolbar(impossibleActivityUrls) {
    const toolbar = document.createElement("div");
    toolbar.style.cssText = "position:fixed;bottom:12px;right:12px;z-index:9999;display:flex;gap:6px;";
    const button = (text, onClick) => {
      const element = document.createElement("button");
      element.textContent = text;
      element.style.cssText = "padding:4px 8px;font-size:12px;";
      element.addEventListener("click", onClick);
      toolbar.append(element);
    };
    if (impossibleActivityUrls.length > 0) {
      const count = impossibleActivityUrls.length;
      button(`Report all Impossible (${count})`, () => {
        const message = `Open ${count} tab${count === 1 ? "" : "s"}, each with Strava's report box filled in? You click Submit in each one.`;
        if (!window.confirm(message)) return;
        for (const url of impossibleActivityUrls) GM_openInTab(reportUrl(url), { active: false });
      });
    }
    button("Download segment-check CSV", () => downloadCsv(GM_getValue(LOG_KEY, {})));
    document.body.append(toolbar);
  }
  function addBadges(segment, results) {
    const fresh = parseSegmentPage(document);
    results.forEach(({ effort, result }, index) => {
      const element = fresh?.efforts[index]?.element;
      if (element && !element.querySelector(".segment-check")) {
        element.append(makeBadge(document, segment, effort, result));
      }
    });
  }
  function checkSegmentPage() {
    const segment = parseSegmentPage(document);
    if (!segment) return;
    const results = segment.efforts.map((effort) => ({
      effort,
      result: checkTime({
        records,
        sex: effort.sex,
        distanceM: segment.distanceM,
        timeS: effort.timeS,
        grade: segment.grade,
        profile: segment.profile
      })
    }));
    addBadges(segment, results);
    let pending = false;
    new MutationObserver(() => {
      if (pending) return;
      pending = true;
      requestAnimationFrame(() => {
        pending = false;
        addBadges(segment, results);
      });
    }).observe(document.body, { childList: true, subtree: true });
    const log = GM_getValue(LOG_KEY, {});
    log[segment.segmentId] = logEntries(segment, results, (/* @__PURE__ */ new Date()).toISOString());
    GM_setValue(LOG_KEY, log);
    const impossible = results.filter(({ result }) => result.verdict === VERDICT.IMPOSSIBLE).map(({ effort }) => effort.activityUrl).filter(Boolean);
    addToolbar([...new Set(impossible)]);
  }
  function showNotice(text, background) {
    const notice = document.createElement("div");
    notice.textContent = text;
    notice.style.cssText = `position:fixed;top:12px;left:50%;transform:translateX(-50%);z-index:10000;background:${background};color:#fff;padding:8px 14px;border-radius:4px;font-size:13px;max-width:90vw;`;
    document.body.append(notice);
  }
  async function startReport() {
    history.replaceState(null, "", location.pathname + location.search);
    try {
      await openReport(document);
      showNotice("segment-check: reasons chosen. Check them and click Submit.", "#2e7d32");
    } catch {
      showNotice(
        "segment-check couldn't open the report box. Use \u2026 \u2192 Report Activity \u2192 Questionable activity data \u2192 Bad GPS data.",
        "#c62828"
      );
    }
  }
  if (location.pathname.startsWith("/segments/")) checkSegmentPage();
  else if (location.pathname.startsWith("/activities/") && location.hash === REPORT_HASH) startReport();
})();
