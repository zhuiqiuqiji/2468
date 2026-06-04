import { useGameStore } from '@/store/gameStore';
import { BookOpen, X } from 'lucide-react';

export default function EducationPanel() {
  const currentLevelIndex = useGameStore((s) => s.currentLevelIndex);
  const educationVisible = useGameStore((s) => s.educationVisible);
  const toggleEducation = useGameStore((s) => s.toggleEducation);
  const level = useGameStore((s) => s.getCurrentLevel());

  if (!educationVisible) {
    return (
      <button
        onClick={toggleEducation}
        className="fixed right-4 top-4 z-20 w-10 h-10 rounded-xl bg-violet-500/20 hover:bg-violet-500/30
          text-violet-300 hover:text-violet-200 flex items-center justify-center
          transition-all duration-200 ring-1 ring-violet-400/20 hover:ring-violet-400/40"
      >
        <BookOpen size={16} />
      </button>
    );
  }

  return (
    <div className="flex flex-col gap-3 p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BookOpen size={14} className="text-violet-400" />
          <span className="text-xs tracking-[0.2em] uppercase text-violet-400/70 font-['Orbitron']">
            物理课堂
          </span>
        </div>
        <button
          onClick={toggleEducation}
          className="w-6 h-6 rounded-lg bg-white/5 hover:bg-white/10 text-white/30 hover:text-white/50
            flex items-center justify-center transition-all duration-200"
        >
          <X size={12} />
        </button>
      </div>

      <div className="h-px bg-gradient-to-r from-transparent via-violet-500/30 to-transparent" />

      <div className="text-sm text-white/60 leading-relaxed whitespace-pre-line">
        {level.educationTip}
      </div>

      <div className="h-px bg-gradient-to-r from-transparent via-violet-500/30 to-transparent" />

      <div className="bg-white/[0.03] rounded-xl p-3 ring-1 ring-white/5">
        <div className="text-xs text-white/30 mb-2 font-['Orbitron'] tracking-wider">万有引力公式</div>
        <div className="text-center text-lg font-['Orbitron'] text-cyan-400/80">
          F = GMm / r²
        </div>
        <div className="mt-2 text-xs text-white/25 space-y-1">
          <div>G — 引力常数</div>
          <div>M — 行星质量</div>
          <div>m — 小球质量</div>
          <div>r — 两者距离</div>
        </div>
      </div>

      <div className="bg-white/[0.03] rounded-xl p-3 ring-1 ring-white/5">
        <div className="text-xs text-white/30 mb-2 font-['Orbitron'] tracking-wider">轨道类型</div>
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-emerald-400/60" />
            <span className="text-xs text-white/40">圆形轨道 — 速度恰好</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-cyan-400/60" />
            <span className="text-xs text-white/40">椭圆轨道 — 速度适中</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-orange-400/60" />
            <span className="text-xs text-white/40">双曲线轨道 — 速度过大（逃逸）</span>
          </div>
        </div>
      </div>
    </div>
  );
}
