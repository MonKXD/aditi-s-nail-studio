import { modelPointToFrame, type FrameShape } from './frame-geometry';

/** The transform react-native-vision-camera-skia puts on its canvas (render.ts, step 5). */
function canvasTransform(p: { x: number; y: number }, f: FrameShape) {
  const degrees = { up: 0, right: 90, down: 180, left: 270 }[f.orientation];
  const angle = (-degrees * Math.PI) / 180;
  const sideways = f.orientation === 'left' || f.orientation === 'right';
  const out = sideways ? { w: f.height, h: f.width } : { w: f.width, h: f.height };
  const x = p.x - f.width / 2;
  const y = p.y - f.height / 2;
  const rx = x * Math.cos(angle) - y * Math.sin(angle);
  const ry = x * Math.sin(angle) + y * Math.cos(angle);
  return { x: (f.isMirrored ? -rx : rx) + out.w / 2, y: ry + out.h / 2, out };
}

const cases = (['up', 'right', 'down', 'left'] as const).flatMap((orientation) =>
  [false, true].map((isMirrored) => ({ orientation, isMirrored })),
);

test.each(cases)('dots land where the model saw them: %o', (c) => {
  const frame = { width: 1280, height: 720, ...c };
  const seen = { x: 0.25, y: 0.1 };
  const shown = canvasTransform(modelPointToFrame(seen.x, seen.y, frame), frame);
  const square = 720;
  expect(shown.x).toBeCloseTo((shown.out.w - square) / 2 + seen.x * square);
  expect(shown.y).toBeCloseTo((shown.out.h - square) / 2 + seen.y * square);
});
