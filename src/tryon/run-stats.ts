export const WINDOW_MS = 5000;

export type FrameSample = { at: number; workMs: number; handFound: boolean };

export type RunSummary = {
  seconds: number;
  frames: number;
  averageFps: number;
  /** Null until one full 5-second window has passed. */
  slowestFps: number | null;
  medianWorkMs: number;
  p95WorkMs: number;
  handFoundPercent: number;
};

/** Speeds count time from the start of the run to `now`, so a frozen camera lowers them. */
export function summarise(samples: FrameSample[], startedAt: number, now: number): RunSummary | null {
  const elapsed = now - startedAt;
  if (samples.length === 0 || elapsed <= 0) return null;

  const windows = new Array<number>(Math.floor(elapsed / WINDOW_MS)).fill(0);
  for (const s of samples) {
    const i = Math.floor((s.at - startedAt) / WINDOW_MS);
    if (i >= 0 && i < windows.length) windows[i] = (windows[i] ?? 0) + 1;
  }
  const work = samples.map((s) => s.workMs).sort((a, b) => a - b);
  const percentile = (p: number) => work[Math.min(work.length - 1, Math.floor(p * work.length))] ?? 0;

  return {
    seconds: elapsed / 1000,
    frames: samples.length,
    averageFps: samples.length / (elapsed / 1000),
    slowestFps: windows.length ? Math.min(...windows) / (WINDOW_MS / 1000) : null,
    medianWorkMs: percentile(0.5),
    p95WorkMs: percentile(0.95),
    handFoundPercent: (100 * samples.filter((s) => s.handFound).length) / samples.length,
  };
}
