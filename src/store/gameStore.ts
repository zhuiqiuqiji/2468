import { create } from 'zustand';
import type { GamePhase, Vec2, CelestialBody, TargetPoint, AppView, BodyVelocity } from '@/utils/physics';
import {
  BALL_RADIUS,
  DT,
  SUB_STEPS,
  stepBall,
  checkBodyCollision,
  checkOutOfBounds,
  checkTargetCollectionWithSweep,
  checkWormholeTeleport,
  simulateTrajectory,
  VELOCITY_SCALE,
  stepNBody,
} from '@/utils/physics';
import { levels } from '@/utils/levels';

interface TrailPoint {
  x: number;
  y: number;
  age: number;
}

export interface LeaderboardEntry {
  levelId: number;
  attempts: number;
  time: number;
  date: string;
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
  appView: AppView;
  elapsedTime: number;
  runningFrames: number;

  editorBodies: CelestialBody[];
  editorTargets: TargetPoint[];
  editorSelectedId: string | null;
  editorPlacingType: CelestialBody['type'] | 'target' | null;
  editorWormholePairCounter: number;
  editorName: string;

  leaderboard: LeaderboardEntry[];

  setCanvasSize: (w: number, h: number) => void;
  onMouseDown: (x: number, y: number) => void;
  onMouseMove: (x: number, y: number) => void;
  onMouseUp: () => void;
  tick: () => void;
  resetLevel: () => void;
  nextLevel: () => void;
  selectLevel: (index: number) => void;
  toggleEducation: () => void;
  setAppView: (view: AppView) => void;

  addEditorBody: (body: CelestialBody) => void;
  addEditorTarget: (target: TargetPoint) => void;
  updateEditorBody: (id: string, updates: Partial<CelestialBody>) => void;
  updateEditorTarget: (index: number, updates: Partial<TargetPoint>) => void;
  removeEditorBody: (id: string) => void;
  removeEditorTarget: (index: number) => void;
  setEditorPlacingType: (type: CelestialBody['type'] | 'target' | null) => void;
  setEditorSelectedId: (id: string | null) => void;
  setEditorName: (name: string) => void;
  clearEditor: () => void;
  playEditorLevel: () => void;

  saveLeaderboardEntry: (levelId: number, attempts: number, time: number) => void;
  getLeaderboardForLevel: (levelId: number) => LeaderboardEntry[];

  getCurrentLevel: () => typeof levels[number];
}

const MAX_TRAIL = 120;

function loadLeaderboard(): LeaderboardEntry[] {
  try {
    const data = localStorage.getItem('gravity-pinball-leaderboard');
    if (data) return JSON.parse(data);
  } catch {}
  return [];
}

function saveLeaderboard(entries: LeaderboardEntry[]) {
  try {
    localStorage.setItem('gravity-pinball-leaderboard', JSON.stringify(entries));
  } catch {}
}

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
  appView: 'game',
  elapsedTime: 0,
  runningFrames: 0,

  editorBodies: [],
  editorTargets: [],
  editorSelectedId: null,
  editorPlacingType: null,
  editorWormholePairCounter: 0,
  editorName: '自定义关卡',

  leaderboard: loadLeaderboard(),

  setCanvasSize: (w, h) => {
    set({ canvasWidth: w, canvasHeight: h });
  },

  onMouseDown: (x, y) => {
    const state = get();
    if (state.phase !== 'idle' && state.phase !== 'failed') return;
    const level = state.getCurrentLevel();
    for (const p of level.planets) {
      if (p.type === 'wormhole') continue;
      const dx = x - p.x;
      const dy = y - p.y;
      const checkR = p.type === 'blackhole' ? (p.eventHorizonRadius || p.radius * 2.5) : p.radius;
      if (Math.sqrt(dx * dx + dy * dy) < checkR + BALL_RADIUS + 5) return;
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
      runningFrames: 0,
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
      runningFrames: 0,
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
    let wormholeCooldown = 0;

    for (let i = 0; i < SUB_STEPS; i++) {
      const prevPos = { ...pos };
      const result = stepBall(pos, vel, level.planets, subDt);
      pos = result.pos;
      vel = result.vel;

      if (wormholeCooldown > 0) wormholeCooldown--;

      const collision = checkBodyCollision(pos, level.planets);
      if (collision.hit) {
        const time = state.runningFrames / 60;
        set({ phase: 'failed', ball: pos, collectedTargets: collected, elapsedTime: time });
        return;
      }
      if (checkOutOfBounds(pos, state.canvasWidth, state.canvasHeight)) {
        const time = state.runningFrames / 60;
        set({ phase: 'failed', ball: pos, collectedTargets: collected, elapsedTime: time });
        return;
      }

      if (wormholeCooldown <= 0) {
        const tp = checkWormholeTeleport(pos, vel, level.planets);
        if (tp.teleported) {
          pos = tp.newPos;
          vel = tp.newVel;
          wormholeCooldown = 10;
        }
      }

      collected = checkTargetCollectionWithSweep(prevPos, pos, level.targets, collected);
    }

    const newTrail = [...state.trail, { x: state.ball.x, y: state.ball.y, age: 0 }]
      .map((t) => ({ ...t, age: t.age + 1 }))
      .filter((t) => t.age < MAX_TRAIL);

    const newFrames = state.runningFrames + 1;
    const time = newFrames / 60;

    if (collected.size === level.targets.length) {
      const state2 = get();
      state2.saveLeaderboardEntry(level.id, state2.attempts[state2.currentLevelIndex], time);
      set({
        phase: 'success',
        ball: pos,
        ballVel: vel,
        collectedTargets: collected,
        trail: newTrail,
        elapsedTime: time,
        runningFrames: newFrames,
      });
      return;
    }

    set({
      ball: pos,
      ballVel: vel,
      collectedTargets: collected,
      trail: newTrail,
      runningFrames: newFrames,
    });
  },

  resetLevel: () => {
    set({
      phase: 'idle',
      ball: { x: 0, y: 0 },
      ballVel: { x: 0, y: 0 },
      startPos: null,
      dragEnd: null,
      trajectory: [],
      collectedTargets: new Set(),
      trail: [],
      runningFrames: 0,
      elapsedTime: 0,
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
        runningFrames: 0,
        elapsedTime: 0,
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
      runningFrames: 0,
      elapsedTime: 0,
    });
  },

  toggleEducation: () => {
    set((s) => ({ educationVisible: !s.educationVisible }));
  },

  setAppView: (view) => {
    set({ appView: view });
  },

  addEditorBody: (body) => {
    set((s) => ({ editorBodies: [...s.editorBodies, body] }));
  },

  addEditorTarget: (target) => {
    set((s) => ({ editorTargets: [...s.editorTargets, target] }));
  },

  updateEditorBody: (id, updates) => {
    set((s) => ({
      editorBodies: s.editorBodies.map((b) => (b.id === id ? { ...b, ...updates } : b)),
    }));
  },

  updateEditorTarget: (index, updates) => {
    set((s) => ({
      editorTargets: s.editorTargets.map((t, i) => (i === index ? { ...t, ...updates } : t)),
    }));
  },

  removeEditorBody: (id) => {
    set((s) => ({
      editorBodies: s.editorBodies.filter((b) => b.id !== id),
      editorSelectedId: s.editorSelectedId === id ? null : s.editorSelectedId,
    }));
  },

  removeEditorTarget: (index) => {
    set((s) => ({
      editorTargets: s.editorTargets.filter((_, i) => i !== index),
    }));
  },

  setEditorPlacingType: (type) => {
    set({ editorPlacingType: type });
  },

  setEditorSelectedId: (id) => {
    set({ editorSelectedId: id });
  },

  setEditorName: (name) => {
    set({ editorName: name });
  },

  clearEditor: () => {
    set({
      editorBodies: [],
      editorTargets: [],
      editorSelectedId: null,
      editorPlacingType: null,
      editorWormholePairCounter: 0,
      editorName: '自定义关卡',
    });
  },

  playEditorLevel: () => {
    const state = get();
    if (state.editorBodies.length === 0) return;
    const customLevel: typeof levels[number] = {
      id: 999,
      name: state.editorName || '自定义关卡',
      description: '自定义关卡',
      educationTip: '这是你自己设计的关卡！',
      planets: state.editorBodies.map((b) => ({ ...b })),
      targets: state.editorTargets.map((t) => ({ ...t })),
    };

    const existingCustom = levels.findIndex((l) => l.id === 999);
    if (existingCustom >= 0) {
      levels[existingCustom] = customLevel;
    } else {
      levels.push(customLevel);
    }
    const idx = levels.findIndex((l) => l.id === 999);
    set({
      appView: 'game',
      currentLevelIndex: idx,
      phase: 'idle',
      ball: { x: 0, y: 0 },
      ballVel: { x: 0, y: 0 },
      startPos: null,
      dragEnd: null,
      trajectory: [],
      collectedTargets: new Set(),
      trail: [],
      attempts: levels.map(() => 0),
      runningFrames: 0,
      elapsedTime: 0,
    });
  },

  saveLeaderboardEntry: (levelId, attempts, time) => {
    const entries = [...get().leaderboard];
    entries.push({
      levelId,
      attempts,
      time: Math.round(time * 100) / 100,
      date: new Date().toISOString().split('T')[0],
    });
    entries.sort((a, b) => a.time - b.time);
    const trimmed = entries.slice(0, 100);
    saveLeaderboard(trimmed);
    set({ leaderboard: trimmed });
  },

  getLeaderboardForLevel: (levelId) => {
    return get().leaderboard.filter((e) => e.levelId === levelId);
  },

  getCurrentLevel: () => {
    return levels[get().currentLevelIndex];
  },
}));
