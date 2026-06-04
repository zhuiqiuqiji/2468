import { useRef, useEffect, useCallback } from 'react';
import { useGameStore } from '@/store/gameStore';
import { BALL_RADIUS, VELOCITY_SCALE } from '@/utils/physics';
import { drawCelestialBody } from '@/utils/render';

const STAR_COUNT = 200;
const MAX_TRAIL = 120;

interface Star {
  x: number;
  y: number;
  size: number;
  brightness: number;
  twinkleSpeed: number;
}

function generateStars(w: number, h: number): Star[] {
  const stars: Star[] = [];
  for (let i = 0; i < STAR_COUNT; i++) {
    stars.push({
      x: Math.random() * w,
      y: Math.random() * h,
      size: Math.random() * 1.8 + 0.3,
      brightness: Math.random() * 0.6 + 0.4,
      twinkleSpeed: Math.random() * 2 + 1,
    });
  }
  return stars;
}

export default function GameCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const starsRef = useRef<Star[]>([]);
  const animFrameRef = useRef<number>(0);
  const timeRef = useRef<number>(0);
  const lastTickRef = useRef<number>(0);

  const phase = useGameStore((s) => s.phase);
  const tick = useGameStore((s) => s.tick);
  const onMouseDown = useGameStore((s) => s.onMouseDown);
  const onMouseMove = useGameStore((s) => s.onMouseMove);
  const onMouseUp = useGameStore((s) => s.onMouseUp);
  const setCanvasSize = useGameStore((s) => s.setCanvasSize);

  const getCanvasPos = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      if (!canvas) return { x: 0, y: 0 };
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      if ('touches' in e) {
        const touch = e.touches[0] || e.changedTouches[0];
        return {
          x: (touch.clientX - rect.left) * scaleX,
          y: (touch.clientY - rect.top) * scaleY,
        };
      }
      return {
        x: (e.clientX - rect.left) * scaleX,
        y: (e.clientY - rect.top) * scaleY,
      };
    },
    []
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resize = () => {
      const container = canvas.parentElement;
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      canvas.width = w;
      canvas.height = h;
      setCanvasSize(w, h);
      starsRef.current = generateStars(w, h);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas.parentElement!);
    return () => ro.disconnect();
  }, [setCanvasSize]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const renderFrame = (timestamp: number) => {
      timeRef.current += 0.016;

      if (phase === 'running' && timestamp - lastTickRef.current >= 16) {
        tick();
        lastTickRef.current = timestamp;
      }

      const w = canvas.width;
      const h = canvas.height;
      const t = timeRef.current;

      const currentPhase = useGameStore.getState().phase;
      const currentBall = useGameStore.getState().ball;
      const currentStartPos = useGameStore.getState().startPos;
      const currentDragEnd = useGameStore.getState().dragEnd;
      const currentTrajectory = useGameStore.getState().trajectory;
      const currentCollected = useGameStore.getState().collectedTargets;
      const currentTrail = useGameStore.getState().trail;
      const currentLevel = useGameStore.getState().getCurrentLevel();
      const currentElapsedTime = useGameStore.getState().elapsedTime;

      ctx.clearRect(0, 0, w, h);

      const bgGrad = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w * 0.7);
      bgGrad.addColorStop(0, '#0f1535');
      bgGrad.addColorStop(0.5, '#0a0e27');
      bgGrad.addColorStop(1, '#050816');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      const nebulaX = w * 0.3 + Math.sin(t * 0.1) * 30;
      const nebulaY = h * 0.4 + Math.cos(t * 0.08) * 20;
      const nebula = ctx.createRadialGradient(nebulaX, nebulaY, 0, nebulaX, nebulaY, 200);
      nebula.addColorStop(0, 'rgba(108,60,224,0.06)');
      nebula.addColorStop(0.5, 'rgba(108,60,224,0.03)');
      nebula.addColorStop(1, 'rgba(108,60,224,0)');
      ctx.fillStyle = nebula;
      ctx.fillRect(0, 0, w, h);

      const nebula2X = w * 0.7 + Math.cos(t * 0.12) * 25;
      const nebula2Y = h * 0.6 + Math.sin(t * 0.09) * 15;
      const nebula2 = ctx.createRadialGradient(nebula2X, nebula2Y, 0, nebula2X, nebula2Y, 180);
      nebula2.addColorStop(0, 'rgba(0,212,255,0.04)');
      nebula2.addColorStop(0.5, 'rgba(0,212,255,0.02)');
      nebula2.addColorStop(1, 'rgba(0,212,255,0)');
      ctx.fillStyle = nebula2;
      ctx.fillRect(0, 0, w, h);

      const stars = starsRef.current;
      for (const star of stars) {
        const twinkle = 0.5 + 0.5 * Math.sin(t * star.twinkleSpeed + star.x);
        const alpha = star.brightness * twinkle;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${alpha})`;
        ctx.fill();
      }

      for (const body of currentLevel.planets) {
        drawCelestialBody(ctx, body, t);
      }

      const wormholes = currentLevel.planets.filter((p) => p.type === 'wormhole');
      const drawn = new Set<string>();
      for (const wh of wormholes) {
        if (drawn.has(wh.wormholePairId || '')) continue;
        const pair = wormholes.find((p) => p.wormholePairId === wh.wormholePairId && p.id !== wh.id);
        if (pair) {
          ctx.beginPath();
          ctx.moveTo(wh.x, wh.y);
          ctx.lineTo(pair.x, pair.y);
          ctx.strokeStyle = 'rgba(0,212,255,0.1)';
          ctx.lineWidth = 1;
          ctx.setLineDash([4, 8]);
          ctx.stroke();
          ctx.setLineDash([]);
          drawn.add(wh.wormholePairId || '');
        }
      }

      for (let i = 0; i < currentLevel.targets.length; i++) {
        const target = currentLevel.targets[i];
        const isCollected = currentCollected.has(i);
        const pulse = 0.7 + 0.3 * Math.sin(t * 3 + i);

        if (!isCollected) {
          const tGlow = ctx.createRadialGradient(target.x, target.y, 0, target.x, target.y, target.radius * 3);
          tGlow.addColorStop(0, 'rgba(0,230,138,0.25)');
          tGlow.addColorStop(1, 'rgba(0,230,138,0)');
          ctx.beginPath();
          ctx.arc(target.x, target.y, target.radius * 3, 0, Math.PI * 2);
          ctx.fillStyle = tGlow;
          ctx.fill();

          ctx.beginPath();
          ctx.arc(target.x, target.y, target.radius * pulse, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(0,230,138,0.3)';
          ctx.fill();

          ctx.beginPath();
          ctx.arc(target.x, target.y, target.radius * 0.5, 0, Math.PI * 2);
          ctx.fillStyle = '#00e68a';
          ctx.fill();

          ctx.beginPath();
          ctx.arc(target.x, target.y, target.radius, 0, Math.PI * 2);
          ctx.strokeStyle = '#00e68a';
          ctx.lineWidth = 2;
          ctx.setLineDash([3, 3]);
          ctx.stroke();
          ctx.setLineDash([]);
        } else {
          ctx.beginPath();
          ctx.arc(target.x, target.y, target.radius * 0.5, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(0,230,138,0.3)';
          ctx.fill();

          ctx.font = '14px sans-serif';
          ctx.fillStyle = '#00e68a';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('✓', target.x, target.y);
        }
      }

      if (currentTrajectory.length > 1 && currentPhase === 'aiming') {
        const totalSteps = currentTrajectory.length;
        const timePerStep = (1 / 60) * 4;
        const totalTime = totalSteps * timePerStep;

        for (let i = 1; i < currentTrajectory.length; i++) {
          const progress = i / currentTrajectory.length;
          const alpha = (1 - progress) * 0.6;
          ctx.beginPath();
          ctx.moveTo(currentTrajectory[i - 1].x, currentTrajectory[i - 1].y);
          ctx.lineTo(currentTrajectory[i].x, currentTrajectory[i].y);
          ctx.strokeStyle = `rgba(0,212,255,${alpha})`;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }

        for (let i = 0; i < currentTrajectory.length; i += 20) {
          const progress = i / currentTrajectory.length;
          const timeAtPoint = (i * timePerStep).toFixed(1);
          const alpha = 1 - progress;
          ctx.beginPath();
          ctx.arc(currentTrajectory[i].x, currentTrajectory[i].y, 2, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(0,212,255,${alpha * 0.6})`;
          ctx.fill();

          if (i % 60 === 0 && i > 0) {
            ctx.font = '9px "Orbitron", sans-serif';
            ctx.fillStyle = `rgba(0,212,255,${alpha * 0.5})`;
            ctx.textAlign = 'center';
            ctx.fillText(`${timeAtPoint}s`, currentTrajectory[i].x, currentTrajectory[i].y - 8);
          }
        }

        if (currentStartPos && currentDragEnd) {
          const len = Math.sqrt(
            (currentDragEnd.x - currentStartPos.x) ** 2 +
            (currentDragEnd.y - currentStartPos.y) ** 2
          );
          if (len > 10) {
            const timeLabel = totalTime.toFixed(1);
            const lastPt = currentTrajectory[currentTrajectory.length - 1];
            ctx.font = '10px "Orbitron", sans-serif';
            ctx.fillStyle = 'rgba(0,212,255,0.5)';
            ctx.textAlign = 'left';
            ctx.fillText(`预测: ${timeLabel}s`, lastPt.x + 8, lastPt.y - 4);
          }
        }
      }

      if (currentTrail.length > 1) {
        for (let i = 1; i < currentTrail.length; i++) {
          const alpha = 1 - currentTrail[i].age / MAX_TRAIL;
          const width = (1 - currentTrail[i].age / MAX_TRAIL) * 3;
          ctx.beginPath();
          ctx.moveTo(currentTrail[i - 1].x, currentTrail[i - 1].y);
          ctx.lineTo(currentTrail[i].x, currentTrail[i].y);
          ctx.strokeStyle = `rgba(0,212,255,${alpha * 0.6})`;
          ctx.lineWidth = width;
          ctx.stroke();
        }
      }

      if (currentPhase === 'aiming' && currentStartPos && currentDragEnd) {
        const dx = currentDragEnd.x - currentStartPos.x;
        const dy = currentDragEnd.y - currentStartPos.y;
        const len = Math.sqrt(dx * dx + dy * dy);
        if (len > 5) {
          const arrowLen = Math.min(len * 0.8, 100);
          const nx = -dx / len;
          const ny = -dy / len;
          const endX = currentStartPos.x + nx * arrowLen;
          const endY = currentStartPos.y + ny * arrowLen;

          const arrowGrad = ctx.createLinearGradient(currentStartPos.x, currentStartPos.y, endX, endY);
          arrowGrad.addColorStop(0, '#ff6b35');
          arrowGrad.addColorStop(1, '#ff9f43');
          ctx.beginPath();
          ctx.moveTo(currentStartPos.x, currentStartPos.y);
          ctx.lineTo(endX, endY);
          ctx.strokeStyle = arrowGrad;
          ctx.lineWidth = 3;
          ctx.stroke();

          const headLen = 12;
          const angle = Math.atan2(ny, nx);
          ctx.beginPath();
          ctx.moveTo(endX, endY);
          ctx.lineTo(
            endX - headLen * Math.cos(angle - Math.PI / 6),
            endY - headLen * Math.sin(angle - Math.PI / 6)
          );
          ctx.moveTo(endX, endY);
          ctx.lineTo(
            endX - headLen * Math.cos(angle + Math.PI / 6),
            endY - headLen * Math.sin(angle + Math.PI / 6)
          );
          ctx.strokeStyle = '#ff9f43';
          ctx.lineWidth = 3;
          ctx.stroke();

          const speed = Math.round(len * VELOCITY_SCALE);
          ctx.font = '12px "Orbitron", sans-serif';
          ctx.fillStyle = '#ff9f43';
          ctx.textAlign = 'center';
          ctx.fillText(`v = ${speed}`, (currentStartPos.x + endX) / 2 + ny * 20, (currentStartPos.y + endY) / 2 - nx * 20);
        }

        ctx.beginPath();
        ctx.arc(currentStartPos.x, currentStartPos.y, BALL_RADIUS + 4 + Math.sin(t * 4) * 2, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255,107,53,0.6)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      if (currentPhase === 'running' || currentPhase === 'success' || currentPhase === 'failed') {
        const bGlow = ctx.createRadialGradient(currentBall.x, currentBall.y, 0, currentBall.x, currentBall.y, BALL_RADIUS * 4);
        bGlow.addColorStop(0, 'rgba(0,212,255,0.4)');
        bGlow.addColorStop(1, 'rgba(0,212,255,0)');
        ctx.beginPath();
        ctx.arc(currentBall.x, currentBall.y, BALL_RADIUS * 4, 0, Math.PI * 2);
        ctx.fillStyle = bGlow;
        ctx.fill();

        const ballGrad = ctx.createRadialGradient(
          currentBall.x - BALL_RADIUS * 0.3,
          currentBall.y - BALL_RADIUS * 0.3,
          0,
          currentBall.x,
          currentBall.y,
          BALL_RADIUS
        );
        ballGrad.addColorStop(0, '#ffffff');
        ballGrad.addColorStop(0.4, '#00d4ff');
        ballGrad.addColorStop(1, '#0088aa');
        ctx.beginPath();
        ctx.arc(currentBall.x, currentBall.y, BALL_RADIUS, 0, Math.PI * 2);
        ctx.fillStyle = ballGrad;
        ctx.fill();
      }

      if (currentPhase === 'failed') {
        ctx.beginPath();
        ctx.arc(currentBall.x, currentBall.y, BALL_RADIUS * 3, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,60,60,0.3)';
        ctx.fill();

        const boomSize = BALL_RADIUS * (2 + Math.sin(t * 8) * 0.5);
        for (let i = 0; i < 8; i++) {
          const angle = (i / 8) * Math.PI * 2 + t * 2;
          const bx = currentBall.x + Math.cos(angle) * boomSize;
          const by = currentBall.y + Math.sin(angle) * boomSize;
          ctx.beginPath();
          ctx.arc(bx, by, 2, 0, Math.PI * 2);
          ctx.fillStyle = '#ff4444';
          ctx.fill();
        }
      }

      if (currentPhase === 'running') {
        ctx.font = '11px "Orbitron", sans-serif';
        ctx.fillStyle = 'rgba(255,255,255,0.4)';
        ctx.textAlign = 'right';
        const runningFrames = useGameStore.getState().runningFrames;
        const elapsed = (runningFrames / 60).toFixed(1);
        ctx.fillText(`${elapsed}s`, w - 12, 20);
      }

      if (currentPhase === 'idle') {
        ctx.font = '14px "Noto Sans SC", sans-serif';
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        ctx.textAlign = 'center';
        ctx.fillText('点击画布设定起点，拖拽设定速度方向', w / 2, h - 30);
      }

      animFrameRef.current = requestAnimationFrame(renderFrame);
    };

    animFrameRef.current = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(animFrameRef.current);
  }, [phase, tick]);

  const handleMouseDown = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const pos = getCanvasPos(e);
      onMouseDown(pos.x, pos.y);
    },
    [onMouseDown, getCanvasPos]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const pos = getCanvasPos(e);
      onMouseMove(pos.x, pos.y);
    },
    [onMouseMove, getCanvasPos]
  );

  const handleMouseUp = useCallback(() => {
    onMouseUp();
  }, [onMouseUp]);

  const handleTouchStart = useCallback(
    (e: React.TouchEvent<HTMLCanvasElement>) => {
      e.preventDefault();
      const pos = getCanvasPos(e);
      onMouseDown(pos.x, pos.y);
    },
    [onMouseDown, getCanvasPos]
  );

  const handleTouchMove = useCallback(
    (e: React.TouchEvent<HTMLCanvasElement>) => {
      e.preventDefault();
      const pos = getCanvasPos(e);
      onMouseMove(pos.x, pos.y);
    },
    [onMouseMove, getCanvasPos]
  );

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent<HTMLCanvasElement>) => {
      e.preventDefault();
      onMouseUp();
    },
    [onMouseUp]
  );

  return (
    <canvas
      ref={canvasRef}
      className="block w-full h-full cursor-crosshair"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    />
  );
}
