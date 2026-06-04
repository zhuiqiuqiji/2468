export interface Vec2 {
  x: number;
  y: number;
}

export interface Planet {
  x: number;
  y: number;
  radius: number;
  mass: number;
  color: string;
  glowColor: string;
}

export interface TargetPoint {
  x: number;
  y: number;
  radius: number;
  collected: boolean;
}

export interface Level {
  id: number;
  name: string;
  description: string;
  educationTip: string;
  planets: Planet[];
  targets: TargetPoint[];
}

export type GamePhase = 'idle' | 'aiming' | 'running' | 'success' | 'failed';

export const G = 800;
export const BALL_RADIUS = 6;
export const DT = 1 / 60;
export const SUB_STEPS = 3;
export const TRAJECTORY_STEPS = 600;
export const VELOCITY_SCALE = 0.15;
export const MAX_SPEED = 800;

export function dist(a: Vec2, b: Vec2): number {
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
}

export function computeGravity(ball: Vec2, planets: Planet[]): Vec2 {
  let ax = 0;
  let ay = 0;
  for (const p of planets) {
    const dx = p.x - ball.x;
    const dy = p.y - ball.y;
    const r2 = dx * dx + dy * dy;
    const r = Math.sqrt(r2);
    if (r < p.radius) continue;
    const a = (G * p.mass) / r2;
    ax += (a * dx) / r;
    ay += (a * dy) / r;
  }
  return { x: ax, y: ay };
}

export function stepBall(
  pos: Vec2,
  vel: Vec2,
  planets: Planet[],
  dt: number
): { pos: Vec2; vel: Vec2 } {
  const acc = computeGravity(pos, planets);
  const newVx = vel.x + acc.x * dt;
  const newVy = vel.y + acc.y * dt;
  const speed = Math.sqrt(newVx * newVx + newVy * newVy);
  let clampVx = newVx;
  let clampVy = newVy;
  if (speed > MAX_SPEED) {
    clampVx = (newVx / speed) * MAX_SPEED;
    clampVy = (newVy / speed) * MAX_SPEED;
  }
  return {
    pos: { x: pos.x + clampVx * dt, y: pos.y + clampVy * dt },
    vel: { x: clampVx, y: clampVy },
  };
}

export function checkPlanetCollision(ball: Vec2, planets: Planet[]): boolean {
  for (const p of planets) {
    if (dist(ball, p) < p.radius + BALL_RADIUS) return true;
  }
  return false;
}

export function checkOutOfBounds(ball: Vec2, width: number, height: number, margin = 50): boolean {
  return (
    ball.x < -margin ||
    ball.x > width + margin ||
    ball.y < -margin ||
    ball.y > height + margin
  );
}

export function checkTargetCollection(
  ball: Vec2,
  targets: TargetPoint[],
  collected: Set<number>
): Set<number> {
  const newCollected = new Set(collected);
  targets.forEach((t, i) => {
    if (!newCollected.has(i) && dist(ball, t) < t.radius + BALL_RADIUS) {
      newCollected.add(i);
    }
  });
  return newCollected;
}

export function segmentCircleIntersect(
  a: Vec2,
  b: Vec2,
  center: Vec2,
  radius: number
): boolean {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const fx = a.x - center.x;
  const fy = a.y - center.y;
  const aCoeff = dx * dx + dy * dy;
  if (aCoeff === 0) return dist(a, center) < radius;
  const bCoeff = 2 * (fx * dx + fy * dy);
  const cCoeff = fx * fx + fy * fy - radius * radius;
  let discriminant = bCoeff * bCoeff - 4 * aCoeff * cCoeff;
  if (discriminant < 0) return false;
  discriminant = Math.sqrt(discriminant);
  const t1 = (-bCoeff - discriminant) / (2 * aCoeff);
  const t2 = (-bCoeff + discriminant) / (2 * aCoeff);
  if (t1 >= 0 && t1 <= 1) return true;
  if (t2 >= 0 && t2 <= 1) return true;
  if (t1 < 0 && t2 > 1) return true;
  return false;
}

export function checkTargetCollectionWithSweep(
  prevPos: Vec2,
  currPos: Vec2,
  targets: TargetPoint[],
  collected: Set<number>
): Set<number> {
  const newCollected = new Set(collected);
  targets.forEach((t, i) => {
    if (newCollected.has(i)) return;
    const collectRadius = t.radius + BALL_RADIUS;
    if (dist(currPos, t) < collectRadius) {
      newCollected.add(i);
      return;
    }
    if (segmentCircleIntersect(prevPos, currPos, t, collectRadius)) {
      newCollected.add(i);
    }
  });
  return newCollected;
}

export function simulateTrajectory(
  startPos: Vec2,
  startVel: Vec2,
  planets: Planet[],
  width: number,
  height: number
): Vec2[] {
  const points: Vec2[] = [];
  let pos = { ...startPos };
  let vel = { ...startVel };
  const subDt = DT / SUB_STEPS;
  for (let i = 0; i < TRAJECTORY_STEPS; i++) {
    points.push({ ...pos });
    for (let s = 0; s < SUB_STEPS; s++) {
      const result = stepBall(pos, vel, planets, subDt);
      pos = result.pos;
      vel = result.vel;
      if (checkPlanetCollision(pos, planets) || checkOutOfBounds(pos, width, height)) {
        points.push({ ...pos });
        return points;
      }
    }
  }
  return points;
}
