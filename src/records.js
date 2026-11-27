// Parses data/world_records.csv. Fields contain no commas, so a plain split is enough.
export function parseRecords(csvText) {
  const [header, ...lines] = csvText.trim().split(/\r?\n/);
  const columns = header.split(',');
  return lines
    .filter((line) => line.trim() !== '')
    .map((line) => {
      const values = line.split(',');
      const row = Object.fromEntries(columns.map((column, index) => [column, values[index]]));
      return { ...row, distance_m: Number(row.distance_m), time_s: Number(row.time_s) };
    });
}
