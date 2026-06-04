import { useGameStore } from '@/store/gameStore';
import { levels } from '@/utils/levels';
import { Trophy, Clock, Target } from 'lucide-react';

export default function Leaderboard() {
  const currentLevelIndex = useGameStore((s) => s.currentLevelIndex);
  const leaderboard = useGameStore((s) => s.leaderboard);

  const level = levels[currentLevelIndex];
  const entries = leaderboard.filter((e) => e.levelId === level.id).slice(0, 10);

  return (
    <div className="flex flex-col gap-4 p-4">
      <div className="flex items-center gap-2">
        <Trophy size={14} className="text-yellow-400" />
        <span className="text-xs tracking-[0.2em] uppercase text-yellow-400/70 font-['Orbitron']">
          排行榜
        </span>
      </div>

      <div className="h-px bg-gradient-to-r from-transparent via-yellow-500/30 to-transparent" />

      <div className="text-sm text-white/60">
        关卡 {level.id}: {level.name}
      </div>

      {entries.length === 0 ? (
        <div className="text-xs text-white/30 text-center py-6">
          暂无记录，通关后自动保存成绩
        </div>
      ) : (
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-[10px] text-white/30 font-['Orbitron'] px-2">
            <span className="w-6">#</span>
            <span className="flex-1">时间</span>
            <span className="w-14 text-right">尝试</span>
            <span className="w-20 text-right">日期</span>
          </div>
          {entries.map((entry, i) => (
            <div
              key={i}
              className={`flex items-center gap-2 text-xs px-2 py-1.5 rounded-lg ${
                i === 0
                  ? 'bg-yellow-500/10 text-yellow-300'
                  : i === 1
                  ? 'bg-gray-400/5 text-gray-300'
                  : i === 2
                  ? 'bg-orange-500/5 text-orange-300'
                  : 'bg-white/[0.02] text-white/50'
              }`}
            >
              <span className="w-6 font-['Orbitron'] font-bold">
                {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}`}
              </span>
              <span className="flex-1 font-['Orbitron'] flex items-center gap-1">
                <Clock size={10} />
                {entry.time.toFixed(2)}s
              </span>
              <span className="w-14 text-right flex items-center justify-end gap-1">
                <Target size={10} />
                {entry.attempts}
              </span>
              <span className="w-20 text-right text-white/30">{entry.date}</span>
            </div>
          ))}
        </div>
      )}

      <div className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

      <div className="text-xs text-white/20 text-center font-['Orbitron'] tracking-wider">
        GLOBAL RANKING
      </div>

      <div className="space-y-1.5">
        {levels.map((l, i) => {
          const levelEntries = leaderboard.filter((e) => e.levelId === l.id);
          const bestTime = levelEntries.length > 0 ? levelEntries[0].time : null;
          return (
            <div
              key={l.id}
              className={`flex items-center justify-between px-2 py-1.5 rounded-lg text-xs cursor-pointer transition-all
                ${i === currentLevelIndex ? 'bg-violet-500/10 text-violet-300' : 'bg-white/[0.02] text-white/40 hover:bg-white/5'}`}
            >
              <span className="font-['Orbitron']">{l.id}</span>
              <span className="flex-1 ml-2 truncate">{l.name}</span>
              <span className="font-['Orbitron'] text-white/30">
                {bestTime !== null ? `${bestTime.toFixed(2)}s` : '--'}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
