export type HistoryPoint = {
  date: string;
  close: number;
};

export type HistorySlice = 'day' | 'week' | 'month';

export type ChartDateTick = {
  label: string;
  position: number;
};

export type ChartPriceTick = {
  value: number;
  position: number;
};

export function buildChartPriceTicks(min: number, max: number): ChartPriceTick[] {
  const lower = min === max ? min - 1 : min;
  const upper = min === max ? max + 1 : max;

  return Array.from({ length: 5 }, (_, index) => {
    const position = index / 4;
    return { value: upper - (upper - lower) * position, position };
  });
}

export function buildChartDateTicks(points: HistoryPoint[]): ChartDateTick[] {
  const count = Math.min(points.length, 5);
  if (count === 0) return [];

  return Array.from({ length: count }, (_, tickIndex) => {
    const index = count === 1 ? 0 : Math.round((tickIndex * (points.length - 1)) / (count - 1));
    const date = new Date(`${points[index].date}T00:00:00Z`);
    const label =
      count <= 2
        ? date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })
        : date.getUTCMonth() === 0
          ? String(date.getUTCFullYear())
          : date.toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' });

    return { label, position: count === 1 ? 0 : index / (points.length - 1) };
  });
}

export function sliceHistory(points: HistoryPoint[], slice: HistorySlice): HistoryPoint[] {
  if (slice === 'day') return points;
  const bucketKey = (date: string) => {
    if (slice === 'month') return date.slice(0, 7);
    const value = new Date(`${date}T00:00:00Z`);
    const mondayOffset = (value.getUTCDay() + 6) % 7;
    value.setUTCDate(value.getUTCDate() - mondayOffset);
    return value.toISOString().slice(0, 10);
  };
  const result: HistoryPoint[] = [];
  for (const point of points) {
    const key = bucketKey(point.date);
    if (result.length === 0 || bucketKey(result.at(-1)!.date) !== key) result.push(point);
    else result[result.length - 1] = point;
  }
  return result;
}
