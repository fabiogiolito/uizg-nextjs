/** Slope and intercept of the least-squares line through the points, or null when there's no line to fit: fewer than two distinct x values. */
export function leastSquares(pts: { x: number; y: number }[]) {
  const mx = pts.reduce((a, p) => a + p.x, 0) / pts.length;
  const my = pts.reduce((a, p) => a + p.y, 0) / pts.length;
  const sxx = pts.reduce((a, p) => a + (p.x - mx) ** 2, 0);
  if (!(sxx > 0)) return null;
  const slope = pts.reduce((a, p) => a + (p.x - mx) * (p.y - my), 0) / sxx;
  return { slope, intercept: my - slope * mx };
}
