import { useGameStore } from '@/store/gameStore';
import { levels } from '@/utils/levels';
import { RotateCcw, ChevronRight, ChevronLeft, Wrench, Trophy } from 'lucide-react';

const TYPE_ICONS: Record<string, string> = {
  planet: '🪐',
  blackhole: '⚫',
  wormhole: '🌀',
  repulsor: '💥',
};

export default function LevelPanel() {
  const currentLevelIndex = useGameStore((s) => s.currentLevelIndex);
  const phase = useGameStore((s) => s.phase);
  const collectedTargets = useGameStore((s) => s.collectedTargets);
  const attempts = useGameStore((s) => s.attempts);
  const elapsedTime = useGameStore((s) => s.elapsedTime);
  const appView = useGameStore((s) => s.appView);
  const resetLevel = useGameStore((s) => s.resetLevel);
  const nextLevel = useGameStore((s) => s.nextLevel);
  const selectLevel = useGameStore((s) => s.selectLevel);
  const setAppView = useGameStore((s) => s.setAppView);

  const level = levels[currentLevelIndex];
  const totalTargets = level.targets.length;
  const collected = collectedTargets.size;
  const progress = totalTargets > 0 ? (collected / totalTargets) * 100 : 0;

  const bodyTypes = [...new Set(level.planets.map((p) => p.type))];

  return (
    <div className="flex flex-col gap-4 p-4">
      <div className="flex gap-1">
        <button
          onClick={() => setAppView('game')}
          className={`flex-1 px-2 py-1.5 rounded-lg text-xs transition-all duration-200 font-['Orbitron'] tracking-wider
            ${appView === 'game' ? 'bg-violet-500/30 text-violet-200' : 'bg-white/5 text-white/30 hover:bg-white/10'}`}
        >
          游戏
        </button>
        <button
          onClick={() => setAppView('editor')}
          className={`flex-1 px-2 py-1.5 rounded-lg text-xs transition-all duration-200 flex items-center justify-center gap-1
            ${appView === 'editor' ? 'bg-violet-500/30 text-violet-200' : 'bg-white/5 text-white/30 hover:bg-white/10'}`}
        >
          <Wrench size={10} />
          编辑
        </button>
        <button
          onClick={() => setAppView('leaderboard')}
          className={`flex-1 px-2 py-1.5 rounded-lg text-xs transition-all duration-200 flex items-center justify-center gap-1
            ${appView === 'leaderboard' ? 'bg-yellow-500/30 text-yellow-200' : 'bg-white/5 text-white/30 hover:bg-white/10'}`}
        >
          <Trophy size={10} />
          榜单
        </button>
      </div>

      <div className="h-px bg-gradient-to-r from-transparent via-violet-500/30 to-transparent" />

      <div className="text-xs tracking-[0.2em] uppercase text-violet-400/70 font-['Orbitron']">
        关卡选择
      </div>
      <div className="flex gap-1.5 flex-wrap">
        {levels.map((l, i) => (
          <button
            key={l.id}
            onClick={() => { selectLevel(i); setAppView('game'); }}
            className={`
              w-8 h-8 rounded-lg text-xs font-bold transition-all duration-200
              ${i === currentLevelIndex
                ? 'bg-violet-500/40 text-violet-200 ring-1 ring-violet-400/50 shadow-lg shadow-violet-500/20'
                : 'bg-white/5 text-white/40 hover:bg-white/10 hover:text-white/60'
              }
            `}
          >
            {l.id}
          </button>
        ))}
      </div>

      <div className="h-px bg-gradient-to-r from-transparent via-violet-500/30 to-transparent" />

      <div>
        <div className="text-xs tracking-[0.15em] uppercase text-white/30 font-['Orbitron'] mb-1">
          当前关卡
        </div>
        <div className="text-lg font-bold text-white font-['Orbitron']">{level.name}</div>
        <div className="text-sm text-white/50 mt-1 leading-relaxed">{level.description}</div>
      </div>

      <div className="flex gap-1.5 flex-wrap">
        {bodyTypes.map((type) => (
          <span
            key={type}
            className="px-2 py-0.5 rounded-full bg-white/5 text-xs text-white/40"
          >
            {TYPE_ICONS[type] || '🌍'} {type === 'planet' ? '行星' : type === 'blackhole' ? '黑洞' : type === 'wormhole' ? '虫洞' : '斥力星'}
          </span>
        ))}
      </div>

      <div className="h-px bg-gradient-to-r from-transparent via-violet-500/30 to-transparent" />

      <div>
        <div className="flex justify-between items-center mb-2">
          <span className="text-xs text-white/40">目标进度</span>
          <span className="text-sm font-bold text-emerald-400 font-['Orbitron']">
            {collected} / {totalTargets}
          </span>
        </div>
        <div className="h-2 bg-white/5 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-emerald-500 to-emerald-300 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="flex gap-4 text-xs text-white/30">
        <span>尝试: <span className="text-orange-400 font-['Orbitron']">{attempts[currentLevelIndex]}</span></span>
        <span>用时: <span className="text-cyan-400 font-['Orbitron']">{elapsedTime > 0 ? `${elapsedTime.toFixed(1)}s` : '--'}</span></span>
      </div>

      <div className="flex gap-2 mt-2">
        <button
          onClick={resetLevel}
          className="flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl
            bg-white/5 hover:bg-white/10 text-white/60 hover:text-white/80
            transition-all duration-200 text-sm font-medium
            ring-1 ring-white/5 hover:ring-white/10"
        >
          <RotateCcw size={14} />
          重试
        </button>

        {currentLevelIndex < levels.length - 1 && phase === 'success' && (
          <button
            onClick={nextLevel}
            className="flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl
              bg-violet-500/30 hover:bg-violet-500/40 text-violet-200
              transition-all duration-200 text-sm font-medium
              ring-1 ring-violet-400/30 hover:ring-violet-400/50
              shadow-lg shadow-violet-500/10"
          >
            下一关
            <ChevronRight size={14} />
          </button>
        )}
      </div>

      {currentLevelIndex > 0 && (
        <button
          onClick={() => selectLevel(currentLevelIndex - 1)}
          className="flex items-center justify-center gap-1 px-3 py-2 rounded-xl
            bg-white/5 hover:bg-white/10 text-white/40 hover:text-white/60
            transition-all duration-200 text-xs"
        >
          <ChevronLeft size={12} />
          上一关
        </button>
      )}
    </div>
  );
}
