export type Point = readonly [x: number, y: number];

/**
 * CSS matrix3d that lays a flat w x h element onto four corners (top left, top right, bottom right, bottom left),
 * so a live picture can sit on a screen that is drawn at an angle. Needs `transform-origin: 0 0`.
 */
export function quadMatrix(w: number, h: number, [p0, p1, p2, p3]: readonly [Point, Point, Point, Point]): number[] {
  const dx1 = p1[0] - p2[0], dx2 = p3[0] - p2[0], dx3 = p0[0] - p1[0] + p2[0] - p3[0];
  const dy1 = p1[1] - p2[1], dy2 = p3[1] - p2[1], dy3 = p0[1] - p1[1] + p2[1] - p3[1];
  const det = dx1 * dy2 - dx2 * dy1;
  const g = (dx3 * dy2 - dx2 * dy3) / det, k = (dx1 * dy3 - dx3 * dy1) / det;
  return [
    (p1[0] - p0[0] + g * p1[0]) / w, (p1[1] - p0[1] + g * p1[1]) / w, 0, g / w,
    (p3[0] - p0[0] + k * p3[0]) / h, (p3[1] - p0[1] + k * p3[1]) / h, 0, k / h,
    0, 0, 1, 0,
    p0[0], p0[1], 0, 1,
  ];
}
