import { summarise } from './run-stats';

const steady = (from: number, to: number, every: number) =>
  Array.from({ length: (to - from) / every }, (_, i) => ({
    at: from + i * every,
    workMs: 10,
    handFound: i % 2 === 0,
  }));

test('steady speed', () => {
  expect(summarise(steady(0, 10_000, 50), 0, 10_000)).toEqual({
    seconds: 10,
    frames: 200,
    averageFps: 20,
    slowestFps: 20,
    medianWorkMs: 10,
    p95WorkMs: 10,
    handFoundPercent: 50,
  });
});

test('a frozen camera counts against the result', () => {
  const result = summarise(steady(0, 5000, 50), 0, 10_000);
  expect(result?.averageFps).toBe(10);
  expect(result?.slowestFps).toBe(0);
});

test('no invented numbers', () => {
  expect(summarise([], 0, 1000)).toBeNull();
  expect(summarise(steady(0, 1000, 50), 0, 1000)?.slowestFps).toBeNull();
});
