export interface Vec2 {
  x: number;
  y: number;
}

export type CelestialType = 'planet' | 'blackhole' | 'wormhole' | 'repulsor';

export interface CelestialBody {
  id: string;
  type: CelestialType;
  x: number;
  y: number;
  radius: number;
  mass: number;
  color: string;
  glowColor: string;
  wormholePairId?: string;
  eventHorizonRadius?: number;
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
  educationDetail?: EducationContent;
  planets: CelestialBody[];
  targets: TargetPoint[];
  timeLimit?: number;
}

export interface EducationContent {
  title: string;
  sections: EducationSection[];
}

export interface EducationSection {
  heading: string;
  body: string;
  formula?: string;
  highlight?: string;
}

export type GamePhase = 'idle' | 'aiming' | 'running' | 'success' | 'failed';

export type AppView = 'game' | 'editor' | 'leaderboard';

export const G = 800;
export const BALL_RADIUS = 6;
export const DT = 1 / 60;
export const SUB_STEPS = 4;
export const TRAJECTORY_STEPS = 800;
export const VELOCITY_SCALE = 0.15;
export const MAX_SPEED = 800;
export const BLACKHOLE_CAPTURE_MULTIPLIER = 2.5;

export function dist(a: Vec2, b: Vec2): number {
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
}

export function computeGravity(ball: Vec2, bodies: CelestialBody[]): Vec2 {
  let ax = 0;
  let ay = 0;
  for (const b of bodies) {
    if (b.type === 'wormhole') continue;
    const dx = b.x - ball.x;
    const dy = b.y - ball.y;
    const r2 = dx * dx + dy * dy;
    const r = Math.sqrt(r2);
    if (r < b.radius) continue;

    let effectiveG = G;
    if (b.type === 'blackhole') {
      effectiveG = G * BLACKHOLE_CAPTURE_MULTIPLIER;
    }
    if (b.type === 'repulsor') {
      effectiveG = -G;
    }

    const a = (effectiveG * b.mass) / r2;
    ax += (a * dx) / r;
    ay += (a * dy) / r;
  }
  return { x: ax, y: ay };
}

export function computeNBodyGravity(bodies: CelestialBody[]): Map<string, Vec2> {
  const accelerations = new Map<string, Vec2>();
  for (const body of bodies) {
    let ax = 0;
    let ay = 0;
    for (const other of bodies) {
      if (body.id === other.id) continue;
      if (body.type === 'wormhole' || other.type === 'wormhole') continue;
      const dx = other.x - body.x;
      const dy = other.y - body.y;
      const r2 = dx * dx + dy * dy;
      const r = Math.sqrt(r2);
      const minR = (body.radius + other.radius) * 1.5;
      if (r < minR) continue;

      let effectiveG = G * 0.3;
      if (body.type === 'repulsor' || other.type === 'repulsor') {
        effectiveG = -G * 0.3;
      }

      const a = (effectiveG * other.mass) / r2;
      ax += (a * dx) / r;
      ay += (a * dy) / r;
    }
    accelerations.set(body.id, { x: ax, y: ay });
  }
  return accelerations;
}

export interface BodyVelocity {
  id: string;
  vx: number;
  vy: number;
}

export function stepNBody(
  bodies: CelestialBody[],
  velocities: BodyVelocity[],
  dt: number
): { bodies: CelestialBody[]; velocities: BodyVelocity[] } {
  const accMap = computeNBodyGravity(bodies);
  const newBodies: CelestialBody[] = [];
  const newVelocities: BodyVelocity[] = [];

  for (const body of bodies) {
    const acc = accMap.get(body.id) || { x: 0, y: 0 };
    const vel = velocities.find((v) => v.id === body.id);
    const vx = (vel?.vx || 0) + acc.x * dt;
    const vy = (vel?.vy || 0) + acc.y * dt;
    const speed = Math.sqrt(vx * vx + vy * vy);
    const clampedVx = speed > MAX_SPEED ? (vx / speed) * MAX_SPEED : vx;
    const clampedVy = speed > MAX_SPEED ? (vy / speed) * MAX_SPEED : vy;

    newBodies.push({
      ...body,
      x: body.x + clampedVx * dt,
      y: body.y + clampedVy * dt,
    });
    newVelocities.push({ id: body.id, vx: clampedVx, vy: clampedVy });
  }
  return { bodies: newBodies, velocities: newVelocities };
}

export function stepBall(
  pos: Vec2,
  vel: Vec2,
  bodies: CelestialBody[],
  dt: number
): { pos: Vec2; vel: Vec2 } {
  const acc = computeGravity(pos, bodies);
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

export function checkBodyCollision(ball: Vec2, bodies: CelestialBody[]): { hit: boolean; bodyType: CelestialType } {
  for (const b of bodies) {
    if (b.type === 'wormhole') continue;
    const d = dist(ball, b);
    if (b.type === 'blackhole') {
      const eventR = b.eventHorizonRadius || b.radius * BLACKHOLE_CAPTURE_MULTIPLIER;
      if (d < eventR) return { hit: true, bodyType: 'blackhole' };
      continue;
    }
    if (d < b.radius + BALL_RADIUS) return { hit: true, bodyType: b.type };
  }
  return { hit: false, bodyType: 'planet' };
}

export function checkWormholeTeleport(
  ball: Vec2,
  vel: Vec2,
  bodies: CelestialBody[]
): { teleported: boolean; newPos: Vec2; newVel: Vec2 } {
  const wormholes = bodies.filter((b) => b.type === 'wormhole');
  for (const wh of wormholes) {
    if (dist(ball, wh) < wh.radius + BALL_RADIUS) {
      const pair = bodies.find((b) => b.type === 'wormhole' && b.wormholePairId === wh.wormholePairId && b.id !== wh.id);
      if (pair) {
        const dx = pair.x - wh.x;
        const dy = pair.y - wh.y;
        const d = Math.sqrt(dx * dx + dy * dy);
        const nx = d > 0 ? dx / d : 0;
        const ny = d > 0 ? dy / d : 1;
        const offset = pair.radius + BALL_RADIUS + 2;
        return {
          teleported: true,
          newPos: { x: pair.x + nx * offset, y: pair.y + ny * offset },
          newVel: vel,
        };
      }
    }
  }
  return { teleported: false, newPos: ball, newVel: vel };
}

export function checkOutOfBounds(ball: Vec2, width: number, height: number, margin = 80): boolean {
  return (
    ball.x < -margin ||
    ball.x > width + margin ||
    ball.y < -margin ||
    ball.y > height + margin
  );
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
  bodies: CelestialBody[],
  width: number,
  height: number
): Vec2[] {
  const points: Vec2[] = [];
  let pos = { ...startPos };
  let vel = { ...startVel };
  const subDt = DT / SUB_STEPS;
  let lastWormholeId: string | null = null;
  let wormholeCooldown = 0;

  for (let i = 0; i < TRAJECTORY_STEPS; i++) {
    points.push({ ...pos });
    for (let s = 0; s < SUB_STEPS; s++) {
      const result = stepBall(pos, vel, bodies, subDt);
      pos = result.pos;
      vel = result.vel;

      if (wormholeCooldown > 0) wormholeCooldown--;

      const collision = checkBodyCollision(pos, bodies);
      if (collision.hit) {
        points.push({ ...pos });
        return points;
      }
      if (checkOutOfBounds(pos, width, height)) {
        points.push({ ...pos });
        return points;
      }

      if (wormholeCooldown <= 0) {
        const tp = checkWormholeTeleport(pos, vel, bodies);
        if (tp.teleported) {
          pos = tp.newPos;
          vel = tp.newVel;
          lastWormholeId = '';
          wormholeCooldown = 10;
        }
      }
    }
  }
  return points;
}
