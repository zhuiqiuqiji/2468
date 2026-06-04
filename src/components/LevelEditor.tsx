import { useRef, useEffect, useCallback } from 'react';
import { useGameStore } from '@/store/gameStore';
import type { CelestialBody, CelestialType } from '@/utils/physics';
import { drawCelestialBody } from '@/utils/render';

const DEFAULT_COLORS: Record<CelestialType, { color: string; glowColor: string }> = {
  planet: { color: '#6c5ce7', glowColor: 'rgba(108,92,231,0.3)' },
  blackhole: { color: '#1a1a2e', glowColor: 'rgba(120,0,255,0.4)' },
  wormhole: { color: '#00d4ff', glowColor: 'rgba(0,212,255,0.5)' },
  repulsor: { color: '#e84393', glowColor: 'rgba(232,67,147,0.4)' },
};

let bodyIdCounter = 0;

export default function LevelEditor() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animFrameRef = useRef<number>(0);
  const timeRef = useRef<number>(0);

  const editorBodies = useGameStore((s) => s.editorBodies);
  const editorTargets = useGameStore((s) => s.editorTargets);
  const editorSelectedId = useGameStore((s) => s.editorSelectedId);
  const editorPlacingType = useGameStore((s) => s.editorPlacingType);
  const editorName = useGameStore((s) => s.editorName);
  const addEditorBody = useGameStore((s) => s.addEditorBody);
  const addEditorTarget = useGameStore((s) => s.addEditorTarget);
  const setEditorPlacingType = useGameStore((s) => s.setEditorPlacingType);
  const setEditorSelectedId = useGameStore((s) => s.setEditorSelectedId);
  const removeEditorBody = useGameStore((s) => s.removeEditorBody);
  const removeEditorTarget = useGameStore((s) => s.removeEditorTarget);
  const updateEditorBody = useGameStore((s) => s.updateEditorBody);
  const updateEditorTarget = useGameStore((s) => s.updateEditorTarget);
  const setEditorName = useGameStore((s) => s.setEditorName);
  const clearEditor = useGameStore((s) => s.clearEditor);
  const playEditorLevel = useGameStore((s) => s.playEditorLevel);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const renderFrame = () => {
      timeRef.current += 0.016;
      const w = canvas.width;
      const h = canvas.height;
      const t = timeRef.current;

      const bodies = useGameStore.getState().editorBodies;
      const targets = useGameStore.getState().editorTargets;
      const selectedId = useGameStore.getState().editorSelectedId;
      const placingType = useGameStore.getState().editorPlacingType;

      ctx.clearRect(0, 0, w, h);

      ctx.fillStyle = '#0a0e27';
      ctx.fillRect(0, 0, w, h);

      const gridSpacing = 40;
      ctx.strokeStyle = 'rgba(255,255,255,0.03)';
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += gridSpacing) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += gridSpacing) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      for (const body of bodies) {
        drawCelestialBody(ctx, body, t);
        if (body.id === selectedId) {
          ctx.beginPath();
          const selectR = body.type === 'blackhole' ? (body.eventHorizonRadius || body.radius * 2.5) + 8 : body.radius + 8;
          ctx.arc(body.x, body.y, selectR, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(255,255,255,0.5)';
          ctx.lineWidth = 2;
          ctx.setLineDash([4, 4]);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      }

      for (let i = 0; i < targets.length; i++) {
        const target = targets[i];
        const pulse = 0.7 + 0.3 * Math.sin(t * 3 + i);
        ctx.beginPath();
        ctx.arc(target.x, target.y, target.radius * pulse, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(0,230,138,0.3)';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(target.x, target.y, target.radius, 0, Math.PI * 2);
        ctx.strokeStyle = '#00e68a';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(target.x, target.y, target.radius * 0.5, 0, Math.PI * 2);
        ctx.fillStyle = '#00e68a';
        ctx.fill();
      }

      if (placingType) {
        ctx.font = '12px "Noto Sans SC", sans-serif';
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        ctx.textAlign = 'center';
        const typeLabels: Record<string, string> = {
          planet: '点击放置行星',
          blackhole: '点击放置黑洞',
          wormhole: '点击放置虫洞（成对）',
          repulsor: '点击放置斥力星',
          target: '点击放置目标点',
        };
        ctx.fillText(typeLabels[placingType] || '点击放置', w / 2, h - 20);
      }

      animFrameRef.current = requestAnimationFrame(renderFrame);
    };

    animFrameRef.current = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(animFrameRef.current);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resize = () => {
      const container = canvas.parentElement;
      if (!container) return;
      canvas.width = container.clientWidth;
      canvas.height = container.clientHeight;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas.parentElement!);
    return () => ro.disconnect();
  }, []);

  const handleCanvasClick = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const x = (e.clientX - rect.left) * (canvas.width / rect.width);
      const y = (e.clientY - rect.top) * (canvas.height / rect.height);
      const state = useGameStore.getState();

      if (state.editorPlacingType === 'target') {
        addEditorTarget({ x, y, radius: 14, collected: false });
        setEditorPlacingType(null);
        return;
      }

      const placingType = state.editorPlacingType;
      if (placingType) {
        const type = placingType;
        const id = `editor-${++bodyIdCounter}`;
        const defaults = DEFAULT_COLORS[type];
        let wormholePairId: string | undefined;
        let eventHorizonRadius: number | undefined;

        if (type === 'wormhole') {
          const whCount = state.editorBodies.filter((b) => b.type === 'wormhole').length;
          if (whCount % 2 === 0) {
            wormholePairId = `wh-editor-${Math.floor(whCount / 2)}`;
          } else {
            const lastWh = [...state.editorBodies].reverse().find((b) => b.type === 'wormhole');
            wormholePairId = lastWh?.wormholePairId;
          }
        }

        if (type === 'blackhole') {
          eventHorizonRadius = 50;
        }

        const body: CelestialBody = {
          id,
          type,
          x,
          y,
          radius: type === 'wormhole' ? 16 : type === 'blackhole' ? 20 : 28,
          mass: type === 'wormhole' ? 0 : type === 'blackhole' ? 6 : 4,
          color: defaults.color,
          glowColor: defaults.glowColor,
          wormholePairId,
          eventHorizonRadius,
        };
        addEditorBody(body);
        setEditorSelectedId(id);
        setEditorPlacingType(null);
        return;
      }

      for (const body of state.editorBodies) {
        const d = Math.sqrt((x - body.x) ** 2 + (y - body.y) ** 2);
        const checkR = body.type === 'blackhole' ? (body.eventHorizonRadius || body.radius * 2.5) : body.radius;
        if (d < checkR + 5) {
          setEditorSelectedId(body.id);
          return;
        }
      }
      for (let i = 0; i < state.editorTargets.length; i++) {
        const target = state.editorTargets[i];
        if (Math.sqrt((x - target.x) ** 2 + (y - target.y) ** 2) < target.radius + 5) {
          setEditorSelectedId(`target-${i}`);
          return;
        }
      }
      setEditorSelectedId(null);
    },
    [addEditorBody, addEditorTarget, setEditorPlacingType, setEditorSelectedId]
  );

  const selectedBody = editorBodies.find((b) => b.id === editorSelectedId);
  const selectedTargetIdx = editorSelectedId?.startsWith('target-')
    ? parseInt(editorSelectedId.replace('target-', ''))
    : -1;
  const selectedTarget = selectedTargetIdx >= 0 ? editorTargets[selectedTargetIdx] : null;

  const bodyTypes: { type: CelestialBody['type'] | 'target'; label: string; icon: string }[] = [
    { type: 'planet', label: '行星', icon: '🪐' },
    { type: 'blackhole', label: '黑洞', icon: '⚫' },
    { type: 'wormhole', label: '虫洞', icon: '🌀' },
    { type: 'repulsor', label: '斥力星', icon: '💥' },
    { type: 'target', label: '目标点', icon: '🎯' },
  ];

  return (
    <div className="flex-1 flex min-w-0">
      <div className="flex-1 relative">
        <canvas
          ref={canvasRef}
          className="block w-full h-full cursor-crosshair"
          onClick={handleCanvasClick}
        />
      </div>

      <div className="w-56 shrink-0 bg-white/[0.02] border-l border-white/[0.06] flex flex-col overflow-y-auto">
        <div className="p-3 border-b border-white/[0.06]">
          <div className="text-xs tracking-[0.2em] uppercase text-violet-400/70 font-['Orbitron'] mb-2">
            关卡编辑器
          </div>
          <input
            type="text"
            value={editorName}
            onChange={(e) => setEditorName(e.target.value)}
            className="w-full px-2 py-1.5 rounded-lg bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-violet-400/50"
            placeholder="关卡名称"
          />
        </div>

        <div className="p-3 border-b border-white/[0.06]">
          <div className="text-xs text-white/30 mb-2">放置天体</div>
          <div className="flex flex-wrap gap-1.5">
            {bodyTypes.map((bt) => (
              <button
                key={bt.type}
                onClick={() => setEditorPlacingType(bt.type)}
                className={`px-2 py-1.5 rounded-lg text-xs transition-all duration-200
                  ${editorPlacingType === bt.type
                    ? 'bg-violet-500/40 text-violet-200 ring-1 ring-violet-400/50'
                    : 'bg-white/5 text-white/50 hover:bg-white/10'
                  }`}
              >
                {bt.icon} {bt.label}
              </button>
            ))}
          </div>
        </div>

        {selectedBody && (
          <div className="p-3 border-b border-white/[0.06] space-y-2">
            <div className="text-xs text-white/30">天体属性</div>
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="text-xs text-white/40 w-8">X</span>
                <input
                  type="number"
                  value={Math.round(selectedBody.x)}
                  onChange={(e) => updateEditorBody(selectedBody.id, { x: Number(e.target.value) })}
                  className="flex-1 px-2 py-1 rounded bg-white/5 border border-white/10 text-white text-xs focus:outline-none"
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-white/40 w-8">Y</span>
                <input
                  type="number"
                  value={Math.round(selectedBody.y)}
                  onChange={(e) => updateEditorBody(selectedBody.id, { y: Number(e.target.value) })}
                  className="flex-1 px-2 py-1 rounded bg-white/5 border border-white/10 text-white text-xs focus:outline-none"
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-white/40 w-8">R</span>
                <input
                  type="range"
                  min={10}
                  max={50}
                  value={selectedBody.radius}
                  onChange={(e) => updateEditorBody(selectedBody.id, { radius: Number(e.target.value) })}
                  className="flex-1"
                />
                <span className="text-xs text-white/40 w-6">{selectedBody.radius}</span>
              </div>
              {selectedBody.type !== 'wormhole' && (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-white/40 w-8">M</span>
                  <input
                    type="range"
                    min={1}
                    max={12}
                    value={selectedBody.mass}
                    onChange={(e) => updateEditorBody(selectedBody.id, { mass: Number(e.target.value) })}
                    className="flex-1"
                  />
                  <span className="text-xs text-white/40 w-6">{selectedBody.mass}</span>
                </div>
              )}
              {selectedBody.type === 'blackhole' && (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-white/40 w-8">EH</span>
                  <input
                    type="range"
                    min={30}
                    max={80}
                    value={selectedBody.eventHorizonRadius || 50}
                    onChange={(e) => updateEditorBody(selectedBody.id, { eventHorizonRadius: Number(e.target.value) })}
                    className="flex-1"
                  />
                  <span className="text-xs text-white/40 w-6">{selectedBody.eventHorizonRadius || 50}</span>
                </div>
              )}
            </div>
            <button
              onClick={() => removeEditorBody(selectedBody.id)}
              className="w-full px-2 py-1.5 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-300 text-xs transition-all"
            >
              删除天体
            </button>
          </div>
        )}

        {selectedTarget && (
          <div className="p-3 border-b border-white/[0.06] space-y-2">
            <div className="text-xs text-white/30">目标点属性</div>
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="text-xs text-white/40 w-8">X</span>
                <input
                  type="number"
                  value={Math.round(selectedTarget.x)}
                  onChange={(e) => updateEditorTarget(selectedTargetIdx, { x: Number(e.target.value) })}
                  className="flex-1 px-2 py-1 rounded bg-white/5 border border-white/10 text-white text-xs focus:outline-none"
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-white/40 w-8">Y</span>
                <input
                  type="number"
                  value={Math.round(selectedTarget.y)}
                  onChange={(e) => updateEditorTarget(selectedTargetIdx, { y: Number(e.target.value) })}
                  className="flex-1 px-2 py-1 rounded bg-white/5 border border-white/10 text-white text-xs focus:outline-none"
                />
              </div>
            </div>
            <button
              onClick={() => removeEditorTarget(selectedTargetIdx)}
              className="w-full px-2 py-1.5 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-300 text-xs transition-all"
            >
              删除目标点
            </button>
          </div>
        )}

        <div className="p-3 border-b border-white/[0.06]">
          <div className="text-xs text-white/30 mb-1">
            天体: {editorBodies.length} | 目标: {editorTargets.length}
          </div>
        </div>

        <div className="p-3 space-y-2 mt-auto">
          <button
            onClick={playEditorLevel}
            disabled={editorBodies.length === 0}
            className="w-full px-3 py-2.5 rounded-xl bg-emerald-500/30 hover:bg-emerald-500/40 text-emerald-200
              transition-all duration-200 text-sm font-medium
              ring-1 ring-emerald-400/30 hover:ring-emerald-400/50
              disabled:opacity-30 disabled:cursor-not-allowed"
          >
            ▶ 试玩关卡
          </button>
          <button
            onClick={clearEditor}
            className="w-full px-3 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-white/60 hover:text-white/80
              transition-all duration-200 text-sm
              ring-1 ring-white/5 hover:ring-white/10"
          >
            清空画布
          </button>
        </div>
      </div>
    </div>
  );
}
