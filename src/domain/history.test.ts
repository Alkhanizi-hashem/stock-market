import { buildChartDateTicks, buildChartPriceTicks, sliceHistory } from '@/domain/history';

const points = [
  { date: '2026-01-29', close: 10 },
  { date: '2026-01-30', close: 11 },
  { date: '2026-02-02', close: 12 },
  { date: '2026-02-03', close: 13 },
  { date: '2026-02-06', close: 14 },
  { date: '2026-02-09', close: 15 },
];

describe('sliceHistory', () => {
  test('keeps daily data unchanged', () => {
    expect(sliceHistory(points, 'day')).toEqual(points);
  });

  test('uses the last close in each calendar week', () => {
    expect(sliceHistory(points, 'week')).toEqual([points[1], points[4], points[5]]);
  });

  test('uses the last close in each calendar month', () => {
    expect(sliceHistory(points, 'month')).toEqual([points[1], points[5]]);
  });
});

describe('buildChartDateTicks', () => {
  test('distributes readable calendar labels across the chart', () => {
    const points = [
      { date: '2025-07-01', close: 10 },
      { date: '2025-09-01', close: 11 },
      { date: '2025-11-01', close: 12 },
      { date: '2026-01-02', close: 13 },
      { date: '2026-04-01', close: 14 },
    ];

    expect(buildChartDateTicks(points)).toEqual([
      { label: 'Jul', position: 0 },
      { label: 'Sep', position: 0.25 },
      { label: 'Nov', position: 0.5 },
      { label: '2026', position: 0.75 },
      { label: 'Apr', position: 1 },
    ]);
  });

  test('does not duplicate ticks for short histories', () => {
    expect(buildChartDateTicks(points.slice(0, 2))).toEqual([
      { label: 'Jan 29', position: 0 },
      { label: 'Jan 30', position: 1 },
    ]);
  });
});

describe('buildChartPriceTicks', () => {
  test('creates five price levels from high to low', () => {
    expect(buildChartPriceTicks(100, 120)).toEqual([
      { value: 120, position: 0 },
      { value: 115, position: 0.25 },
      { value: 110, position: 0.5 },
      { value: 105, position: 0.75 },
      { value: 100, position: 1 },
    ]);
  });

  test('expands a flat range so labels remain useful', () => {
    expect(buildChartPriceTicks(50, 50)).toEqual([
      { value: 51, position: 0 },
      { value: 50.5, position: 0.25 },
      { value: 50, position: 0.5 },
      { value: 49.5, position: 0.75 },
      { value: 49, position: 1 },
    ]);
  });
});
