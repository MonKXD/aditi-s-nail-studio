export type FrameShape = {
  width: number;
  height: number;
  orientation: 'up' | 'down' | 'left' | 'right';
  isMirrored: boolean;
};

/**
 * Turns a point in the model's square, upright input (0 to 1) into a point on the raw camera frame.
 *
 * The model sees the centre square of the upright picture. The Skia canvas is already rotated
 * and mirrored to show the raw frame upright, so drawing needs raw-frame positions.
 */
export function modelPointToFrame(x: number, y: number, frame: FrameShape): { x: number; y: number } {
  'worklet';
  const sideways = frame.orientation === 'left' || frame.orientation === 'right';
  const uprightWidth = sideways ? frame.height : frame.width;
  const uprightHeight = sideways ? frame.width : frame.height;
  const square = Math.min(uprightWidth, uprightHeight);

  // Distance from the picture's centre, which no rotation or mirroring moves.
  const dx = (x - 0.5) * square * (frame.isMirrored ? -1 : 1);
  const dy = (y - 0.5) * square;

  let rx = dx;
  let ry = dy;
  if (frame.orientation === 'right') {
    rx = -dy;
    ry = dx;
  } else if (frame.orientation === 'down') {
    rx = -dx;
    ry = -dy;
  } else if (frame.orientation === 'left') {
    rx = dy;
    ry = -dx;
  }
  return { x: frame.width / 2 + rx, y: frame.height / 2 + ry };
}
