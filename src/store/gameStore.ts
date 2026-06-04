import { create } from 'zustand';
import type { GamePhase, Vec2 } from '@/utils/physics';
import {
  BALL_RADIUS,
  DT,
  SUB_STEPS,
  stepBall,
  checkPlanetCollision,
  checkOutOfBounds,
  checkTargetCollectionWithSweep,
  simulateTrajectory,
  VELOCITY_SCALE,
} from '@/utils/physics';
import { levels } from '@/utils/levels';

interface TrailPoint {
  x: number;
  y: number;
  age: number;
}

interface GameState {
  phase: GamePhase;
  currentLevelIndex: number;
  ball: Vec2;
  ballVel: Vec2;
  startPos: Vec2 | null;
  dragEnd: Vec2 | null;
  trajectory: Vec2[];
  collectedTargets: Set<number>;
  trail: TrailPoint[];
  canvasWidth: number;
  canvasHeight: number;
  attempts: number[];
  educationVisible: boolean;

  setCanvasSize: (w: number, h: number) => void;
  onMouseDown: (x: number, y: number) => void;
  onMouseMove: (x: number, y: number) => void;
  onMouseUp: () => void;
  tick: () => void;
  resetLevel: () => void;
  nextLevel: () => void;
  selectLevel: (index: number) => void;
  toggleEducation: () => void;
  getCurrentLevel: () => typeof levels[number];
}

const MAX_TRAIL = 120;

export const useGameStore = create<GameState>((set, get) => ({
  phase: 'idle',
  currentLevelIndex: 0,
  ball: { x: 0, y: 0 },
  ballVel: { x: 0, y: 0 },
  startPos: null,
  dragEnd: null,
  trajectory: [],
  collectedTargets: new Set(),
  trail: [],
  canvasWidth: 800,
  canvasHeight: 600,
  attempts: levels.map(() => 0),
  educationVisible: true,

  setCanvasSize: (w, h) => {
    set({ canvasWidth: w, canvasHeight: h });
  },

  onMouseDown: (x, y) => {
    const state = get();
    if (state.phase !== 'idle' && state.phase !== 'failed') return;
    const level = state.getCurrentLevel();
    for (const p of level.planets) {
      const dx = x - p.x;
      const dy = y - p.y;
      if (Math.sqrt(dx * dx + dy * dy) < p.radius + BALL_RADIUS + 5) return;
    }
    set({
      phase: 'aiming',
      startPos: { x, y },
      dragEnd: { x, y },
      ball: { x, y },
      ballVel: { x: 0, y: 0 },
      trajectory: [],
      trail: [],
      collectedTargets: new Set(),
    });
  },

  onMouseMove: (x, y) => {
    const state = get();
    if (state.phase !== 'aiming' || !state.startPos) return;
    const level = state.getCurrentLevel();
    const vel = {
      x: (state.startPos.x - x) * VELOCITY_SCALE,
      y: (state.startPos.y - y) * VELOCITY_SCALE,
    };
    const traj = simulateTrajectory(
      state.startPos,
      vel,
      level.planets,
      state.canvasWidth,
      state.canvasHeight
    );
    set({ dragEnd: { x, y }, trajectory: traj });
  },

  onMouseUp: () => {
    const state = get();
    if (state.phase !== 'aiming' || !state.startPos || !state.dragEnd) return;
    const vel = {
      x: (state.startPos.x - state.dragEnd.x) * VELOCITY_SCALE,
      y: (state.startPos.y - state.dragEnd.y) * VELOCITY_SCALE,
    };
    const speed = Math.sqrt(vel.x * vel.x + vel.y * vel.y);
    if (speed < 5) {
      set({ phase: 'idle', startPos: null, dragEnd: null, trajectory: [] });
      return;
    }
    const newAttempts = [...state.attempts];
    newAttempts[state.currentLevelIndex]++;
    set({
      phase: 'running',
      ballVel: vel,
      trajectory: [],
      attempts: newAttempts,
    });
  },

  tick: () => {
    const state = get();
    if (state.phase !== 'running') return;
    const level = state.getCurrentLevel();

    const subDt = DT / SUB_STEPS;
    let pos = { ...state.ball };
    let vel = { ...state.ballVel };
    let collected = new Set(state.collectedTargets);

    for (let i = 0; i < SUB_STEPS; i++) {
      const prevPos = { ...pos };
      const result = stepBall(pos, vel, level.planets, subDt);
      pos = result.pos;
      vel = result.vel;

      if (checkPlanetCollision(pos, level.planets)) {
        set({ phase: 'failed', ball: pos, collectedTargets: collected });
        return;
      }
      if (checkOutOfBounds(pos, state.canvasWidth, state.canvasHeight)) {
        set({ phase: 'failed', ball: pos, collectedTargets: collected });
        return;
      }

      collected = checkTargetCollectionWithSweep(prevPos, pos, level.targets, collected);
    }

    const newTrail = [...state.trail, { x: state.ball.x, y: state.ball.y, age: 0 }]
      .map((t) => ({ ...t, age: t.age + 1 }))
      .filter((t) => t.age < MAX_TRAIL);

    if (collected.size === level.targets.length) {
      set({
        phase: 'success',
        ball: pos,
        ballVel: vel,
        collectedTargets: collected,
        trail: newTrail,
      });
      return;
    }

    set({
      ball: pos,
      ballVel: vel,
      collectedTargets: collected,
      trail: newTrail,
    });
  },

  resetLevel: () => {
    const state = get();
    set({
      phase: 'idle',
      ball: { x: 0, y: 0 },
      ballVel: { x: 0, y: 0 },
      startPos: null,
      dragEnd: null,
      trajectory: [],
      collectedTargets: new Set(),
      trail: [],
    });
  },

  nextLevel: () => {
    const state = get();
    const nextIdx = state.currentLevelIndex + 1;
    if (nextIdx < levels.length) {
      set({
        currentLevelIndex: nextIdx,
        phase: 'idle',
        ball: { x: 0, y: 0 },
        ballVel: { x: 0, y: 0 },
        startPos: null,
        dragEnd: null,
        trajectory: [],
        collectedTargets: new Set(),
        trail: [],
      });
    }
  },

  selectLevel: (index) => {
    set({
      currentLevelIndex: index,
      phase: 'idle',
      ball: { x: 0, y: 0 },
      ballVel: { x: 0, y: 0 },
      startPos: null,
      dragEnd: null,
      trajectory: [],
      collectedTargets: new Set(),
      trail: [],
    });
  },

  toggleEducation: () => {
    set((s) => ({ educationVisible: !s.educationVisible }));
  },

  getCurrentLevel: () => {
    return levels[get().currentLevelIndex];
  },
}));
