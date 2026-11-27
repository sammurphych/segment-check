// Formats seconds as m:ss or h:mm:ss, keeping hundredths when the time has them (1:12.81).
export function formatDuration(seconds) {
  const hundredths = Math.round(seconds * 100);
  const whole = Math.floor(hundredths / 100);
  const fraction = hundredths % 100;
  const h = Math.floor(whole / 3600);
  const m = Math.floor((whole % 3600) / 60);
  const s = String(whole % 60).padStart(2, '0') + (fraction ? `.${String(fraction).padStart(2, '0')}` : '');
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`;
}
