import GameCanvas from '@/components/GameCanvas';
import LevelPanel from '@/components/LevelPanel';
import EducationPanel from '@/components/EducationPanel';
import StatusOverlay from '@/components/StatusOverlay';
import { useGameStore } from '@/store/gameStore';

export default function Home() {
  const phase = useGameStore((s) => s.phase);

  return (
    <div className="h-screen w-screen flex bg-[#050816] overflow-hidden">
      <aside className="w-64 shrink-0 flex flex-col bg-white/[0.02] border-r border-white/[0.06]">
        <div className="p-4 border-b border-white/[0.06]">
          <h1 className="text-base font-bold text-white font-['Orbitron'] tracking-wider">
            GRAVITY
          </h1>
          <p className="text-xs text-violet-400/50 font-['Orbitron'] tracking-[0.3em] mt-0.5">
            PINBALL
          </p>
        </div>
        <div className="flex-1 overflow-y-auto">
          <LevelPanel />
        </div>
        <div className="p-3 border-t border-white/[0.06]">
          <div className="text-[10px] text-white/20 text-center font-['Orbitron'] tracking-wider">
            {phase === 'idle' && 'READY'}
            {phase === 'aiming' && 'AIMING'}
            {phase === 'running' && 'FLYING'}
            {phase === 'success' && 'COMPLETE'}
            {phase === 'failed' && 'CRASHED'}
          </div>
        </div>
      </aside>

      <main className="flex-1 relative flex flex-col min-w-0">
        <div className="flex-1 relative">
          <GameCanvas />
          <StatusOverlay />
        </div>
      </main>

      <aside className="w-72 shrink-0 flex flex-col bg-white/[0.02] border-l border-white/[0.06]">
        <div className="p-4 border-b border-white/[0.06]">
          <h2 className="text-xs tracking-[0.2em] uppercase text-violet-400/50 font-['Orbitron']">
            LEARNING
          </h2>
        </div>
        <div className="flex-1 overflow-y-auto">
          <EducationPanel />
        </div>
      </aside>
    </div>
  );
}
