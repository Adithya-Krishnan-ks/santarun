/**
 * Axis-Aligned Bounding Box (AABB) collision check.
 */
export function checkAABB(a, b) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

/**
 * Checks if a candidate rect overlaps any obstacle (with optional safety padding).
 */
export function overlapsAny(rect, obstacles, padding = 14) {
  for (let i = 0; i < obstacles.length; i++) {
    const o = obstacles[i];
    if (
      rect.x < o.x + o.width + padding &&
      rect.x + rect.width + padding > o.x &&
      rect.y < o.y + o.height + padding &&
      rect.y + rect.height + padding > o.y
    ) {
      return true;
    }
  }
  return false;
}
