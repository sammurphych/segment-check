import { build } from 'esbuild';
import { readFileSync } from 'node:fs';

const { version } = JSON.parse(readFileSync('package.json', 'utf8'));

const banner = `// ==UserScript==
// @name         Segment check
// @namespace    https://github.com/sammurphych/segment-check
// @version      ${version}
// @description  Flags Strava segment times faster than grade-adjusted world-record pace
// @match        https://www.strava.com/segments/*
// @match        https://www.strava.com/activities/*
// @downloadURL  https://raw.githubusercontent.com/sammurphych/segment-check/main/userscript/segment-check.user.js
// @updateURL    https://raw.githubusercontent.com/sammurphych/segment-check/main/userscript/segment-check.user.js
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_openInTab
// @run-at       document-idle
// ==/UserScript==`;

await build({
  entryPoints: ['src/main.js'],
  bundle: true,
  format: 'iife',
  loader: { '.csv': 'text' },
  banner: { js: banner },
  outfile: 'userscript/segment-check.user.js',
});
