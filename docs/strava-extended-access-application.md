# Strava Extended Access application: segment-check

## What the app does

segment-check helps a local running community keep its segment leaderboards honest. It finds running segments
whose best times are physically impossible, such as a ride uploaded as a run or a GPS glitch, and points members
to Strava's own **Flag** feature. It never flags, reports or changes anything itself.

For each segment in our area it works out two time thresholds, for men and for women, from the segment's
elevation profile and the official world-record paces:

- **Impossible:** faster than the grade-adjusted world-record pace for the distance.
- **Review:** close enough to world-record pace that a person should look at the activity.

A browser extension then compares these thresholds with the times on the segment pages a member is already
viewing on strava.com.

## Why we need Extended Access

We need to find the running segments in our area, which only `/segments/explore` offers. The rest of the app
works within standard access.

## Data we use

| Endpoint | What for |
|---|---|
| `GET /segments/explore` (activity type running) | Find the running segments within our area's bounds |
| `GET /segments/{id}` | Distance, average grade and elevation of each segment |
| `GET /segments/{id}/streams` (`distance`, `altitude`, `latlng`) | Grade-adjust along the real elevation profile |

We don't request athlete data, activities, efforts or leaderboards, and we store no athlete information. We store
only segment ids, names, distances and the two computed thresholds. A segment is refreshed at most once a month,
about three calls per segment, which stays well inside the default rate limits.

## Who sees the data

The thresholds are shown only to the member using the browser extension, on the segment pages they open while
signed in to strava.com. Nothing is published, sold or shared with third parties.

## AI tools

The app sends no Strava data to any AI or machine-learning service. The thresholds come from a published
physiological model (Minetti et al., 2002) and the World Athletics records table.

## Contact

<!-- Fill in before submitting: your name, email, club or community name, and the area covered. -->
