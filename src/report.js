// Opens Strava's Report Activity box on an activity page and picks
// Questionable activity data → Bad GPS data, stopping at the review screen so the user submits it.

export const REPORT_HASH = '#segment-check-report';

// Radio values in Strava's report box; they don't change with the display language.
export const REPORT_CHOICES = ['Questionable', 'BadGpsData'];

const MODAL = '[aria-label="Report Modal"]';

export const reportUrl = (activityUrl) => `${activityUrl}${REPORT_HASH}`;

export const findTrigger = (doc) =>
  doc.querySelector('#report-activity-mfe button[aria-haspopup="dialog"]');

export const findChoice = (doc, value) =>
  doc.querySelector(`${MODAL} input[type="radio"][value="${value}"]`);

// The review screen lists the chosen reasons as report entries above Back and Submit.
export const findReview = (doc) =>
  doc.querySelector(`${MODAL} [data-testid="report-entry"]`) ? doc.querySelector(MODAL) : null;

export function waitFor(doc, find, timeoutMs) {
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
      reject(new Error('Timed out waiting for Strava\'s report box'));
    }, timeoutMs);
    observer.observe(doc.body, { childList: true, subtree: true, attributes: true });
  });
}

// Resolves with the review screen once both reasons are chosen.
export async function openReport(doc, { timeoutMs = 15000 } = {}) {
  (await waitFor(doc, findTrigger, timeoutMs)).click();
  for (const value of REPORT_CHOICES) {
    (await waitFor(doc, (d) => findChoice(d, value), timeoutMs)).click();
  }
  return waitFor(doc, findReview, timeoutMs);
}
