import { useGameStore } from '@/store/gameStore';
import { levels } from '@/utils/levels';
import { RotateCcw, ChevronRight, Sparkles, AlertTriangle } from 'lucide-react';

export default function StatusOverlay() {
  const phase = useGameStore((s) => s.phase);
  const currentLevelIndex = useGameStore((s) => s.currentLevelIndex);
  const resetLevel = useGameStore((s) => s.resetLevel);
  const nextLevel = useGameStore((s) => s.nextLevel);
  const attempts = useGameStore((s) => s.attempts);
  const elapsedTime = useGameStore((s) => s.elapsedTime);

  if (phase !== 'success' && phase !== 'failed') return null;

  const level = levels[currentLevelIndex];
  const attemptCount = attempts[currentLevelIndex];

  if (phase === 'success') {
    const stars = attemptCount <= 1 ? 3 : attemptCount <= 3 ? 2 : 1;

    return (
      <div className="absolute inset-0 z-30 flex items-center justify-center">
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
        <div className="relative flex flex-col items-center gap-6 p-8 animate-[fadeIn_0.3s_ease-out]">
          <div className="flex items-center gap-2">
            <Sparkles size={28} className="text-emerald-400" />
            <h2 className="text-3xl font-bold text-white font-['Orbitron'] tracking-wider">
              通关成功
            </h2>
            <Sparkles size={28} className="text-emerald-400" />
          </div>

          <div className="flex gap-2">
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                className={`w-10 h-10 flex items-center justify-center text-2xl transition-all duration-300 ${
                  s <= stars
                    ? 'text-yellow-400 scale-110'
                    : 'text-white/10 scale-90'
                }`}
                style={{ animationDelay: `${s * 0.15}s` }}
              >
                ★
              </div>
            ))}
          </div>

          <div className="flex gap-4 text-sm text-white/40 font-['Orbitron']">
            <span>尝试: {attemptCount}</span>
            <span>用时: {elapsedTime.toFixed(1)}s</span>
          </div>

          <div className="bg-white/[0.05] rounded-xl p-4 max-w-xs text-center ring-1 ring-white/10">
            <div className="text-xs text-violet-400/70 mb-1 font-['Orbitron'] tracking-wider">知识小结</div>
            <div className="text-sm text-white/50 leading-relaxed">{level.educationTip.split('\n')[0]}</div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={resetLevel}
              className="flex items-center gap-2 px-5 py-3 rounded-xl
                bg-white/5 hover:bg-white/10 text-white/60 hover:text-white/80
                transition-all duration-200 text-sm font-medium
                ring-1 ring-white/5 hover:ring-white/10"
            >
              <RotateCcw size={14} />
              再玩一次
            </button>
            {currentLevelIndex < levels.length - 1 && (
              <button
                onClick={nextLevel}
                className="flex items-center gap-2 px-5 py-3 rounded-xl
                  bg-emerald-500/30 hover:bg-emerald-500/40 text-emerald-200
                  transition-all duration-200 text-sm font-medium
                  ring-1 ring-emerald-400/30 hover:ring-emerald-400/50
                  shadow-lg shadow-emerald-500/20"
              >
                下一关
                <ChevronRight size={14} />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  const hasBlackhole = level.planets.some((p) => p.type === 'blackhole');
  const failMessage = hasBlackhole
    ? '小球被黑洞吞噬或飞出了边界'
    : '小球撞上了行星或飞出了边界';

  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
      <div className="relative flex flex-col items-center gap-5 p-8 animate-[fadeIn_0.3s_ease-out]">
        <div className="flex items-center gap-2">
          <AlertTriangle size={28} className="text-red-400" />
          <h2 className="text-2xl font-bold text-white font-['Orbitron'] tracking-wider">
            任务失败
          </h2>
        </div>

        <div className="text-sm text-white/40">
          {failMessage}
        </div>

        <div className="bg-white/[0.05] rounded-xl p-3 text-center ring-1 ring-white/10 max-w-xs">
          <div className="text-xs text-orange-400/70 mb-1 font-['Orbitron'] tracking-wider">提示</div>
          <div className="text-sm text-white/50 leading-relaxed">
            {hasBlackhole
              ? '远离黑洞事件视界，利用引力弯曲轨迹'
              : '调整起始位置或速度大小，利用引力改变轨迹'}
          </div>
        </div>

        <button
          onClick={resetLevel}
          className="flex items-center gap-2 px-6 py-3 rounded-xl
            bg-orange-500/20 hover:bg-orange-500/30 text-orange-200
            transition-all duration-200 text-sm font-medium
            ring-1 ring-orange-400/20 hover:ring-orange-400/40
            shadow-lg shadow-orange-500/10"
        >
          <RotateCcw size={14} />
          重新尝试
        </button>
      </div>
    </div>
  );
}
