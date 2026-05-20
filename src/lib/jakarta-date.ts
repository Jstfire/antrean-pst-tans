export function getJakartaDayBounds(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);

  const year = Number(parts.find((p) => p.type === 'year')?.value ?? '1970');
  const month = Number(parts.find((p) => p.type === 'month')?.value ?? '01');
  const day = Number(parts.find((p) => p.type === 'day')?.value ?? '01');

  const startUtc = Date.UTC(year, month - 1, day, -7, 0, 0, 0);
  const endUtc = Date.UTC(year, month - 1, day, 16, 59, 59, 999);

  return {
    start: new Date(startUtc),
    end: new Date(endUtc),
    dateFrom: new Date(startUtc).toISOString(),
    dateTo: new Date(endUtc).toISOString(),
  };
}
