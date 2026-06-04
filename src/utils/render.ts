import type { CelestialBody } from '@/utils/physics';

export function drawBlackhole(ctx: CanvasRenderingContext2D, body: CelestialBody, t: number) {
  const eventR = body.eventHorizonRadius || body.radius * 2.5;

  for (let i = 3; i >= 0; i--) {
    const ringR = eventR + i * 12;
    const rot = t * (0.5 + i * 0.3) * (i % 2 === 0 ? 1 : -1);
    ctx.save();
    ctx.translate(body.x, body.y);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.ellipse(0, 0, ringR, ringR * 0.35, 0, 0, Math.PI * 2);
    const ringAlpha = 0.15 - i * 0.03;
    ctx.strokeStyle = `rgba(160,0,255,${ringAlpha})`;
    ctx.lineWidth = 3 - i * 0.5;
    ctx.stroke();
    ctx.restore();
  }

  const ehGrad = ctx.createRadialGradient(body.x, body.y, 0, body.x, body.y, eventR);
  ehGrad.addColorStop(0, 'rgba(0,0,0,1)');
  ehGrad.addColorStop(0.6, 'rgba(20,0,40,0.9)');
  ehGrad.addColorStop(0.85, 'rgba(80,0,160,0.4)');
  ehGrad.addColorStop(1, 'rgba(120,0,255,0)');
  ctx.beginPath();
  ctx.arc(body.x, body.y, eventR, 0, Math.PI * 2);
  ctx.fillStyle = ehGrad;
  ctx.fill();

  const coreGrad = ctx.createRadialGradient(body.x, body.y, 0, body.x, body.y, body.radius);
  coreGrad.addColorStop(0, '#000000');
  coreGrad.addColorStop(0.8, '#0a001a');
  coreGrad.addColorStop(1, '#1a0033');
  ctx.beginPath();
  ctx.arc(body.x, body.y, body.radius, 0, Math.PI * 2);
  ctx.fillStyle = coreGrad;
  ctx.fill();

  const pulse = 0.5 + 0.5 * Math.sin(t * 3);
  ctx.beginPath();
  ctx.arc(body.x, body.y, eventR, 0, Math.PI * 2);
  ctx.strokeStyle = `rgba(160,0,255,${0.2 + pulse * 0.15})`;
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 8]);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.font = '10px "Orbitron", sans-serif';
  ctx.fillStyle = 'rgba(160,0,255,0.6)';
  ctx.textAlign = 'center';
  ctx.fillText('EVENT HORIZON', body.x, body.y + eventR + 14);
}

export function drawWormhole(ctx: CanvasRenderingContext2D, body: CelestialBody, t: number) {
  const swirl = t * 2;

  for (let ring = 0; ring < 3; ring++) {
    const r = body.radius + ring * 8;
    const alpha = 0.2 - ring * 0.05;
    ctx.beginPath();
    ctx.arc(body.x, body.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(0,212,255,${alpha})`;
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  const segments = 12;
  for (let i = 0; i < segments; i++) {
    const angle = (i / segments) * Math.PI * 2 + swirl;
    const innerR = body.radius * 0.3;
    const outerR = body.radius * 0.9;
    const x1 = body.x + Math.cos(angle) * innerR;
    const y1 = body.y + Math.sin(angle) * innerR;
    const x2 = body.x + Math.cos(angle + 0.3) * outerR;
    const y2 = body.y + Math.sin(angle + 0.3) * outerR;
    const alpha = 0.3 + 0.2 * Math.sin(t * 4 + i);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = `rgba(0,212,255,${alpha})`;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  const wGrad = ctx.createRadialGradient(body.x, body.y, 0, body.x, body.y, body.radius);
  wGrad.addColorStop(0, 'rgba(0,212,255,0.6)');
  wGrad.addColorStop(0.5, 'rgba(0,150,255,0.3)');
  wGrad.addColorStop(1, 'rgba(0,212,255,0.1)');
  ctx.beginPath();
  ctx.arc(body.x, body.y, body.radius, 0, Math.PI * 2);
  ctx.fillStyle = wGrad;
  ctx.fill();

  const centerPulse = 0.6 + 0.4 * Math.sin(t * 5);
  ctx.beginPath();
  ctx.arc(body.x, body.y, body.radius * 0.3 * centerPulse, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.fill();
}

export function drawRepulsor(ctx: CanvasRenderingContext2D, body: CelestialBody, t: number) {
  const repulseR = body.radius * 3;
  const pulse = 0.7 + 0.3 * Math.sin(t * 4);

  const rGrad = ctx.createRadialGradient(body.x, body.y, body.radius, body.x, body.y, repulseR);
  rGrad.addColorStop(0, 'rgba(232,67,147,0.15)');
  rGrad.addColorStop(0.5, 'rgba(232,67,147,0.05)');
  rGrad.addColorStop(1, 'rgba(232,67,147,0)');
  ctx.beginPath();
  ctx.arc(body.x, body.y, repulseR, 0, Math.PI * 2);
  ctx.fillStyle = rGrad;
  ctx.fill();

  const rayCount = 8;
  for (let i = 0; i < rayCount; i++) {
    const angle = (i / rayCount) * Math.PI * 2 + t * 0.5;
    const innerR = body.radius + 4;
    const outerR = body.radius + 15 + Math.sin(t * 6 + i) * 5;
    ctx.beginPath();
    ctx.moveTo(body.x + Math.cos(angle) * innerR, body.y + Math.sin(angle) * innerR);
    ctx.lineTo(body.x + Math.cos(angle) * outerR, body.y + Math.sin(angle) * outerR);
    ctx.strokeStyle = `rgba(232,67,147,${0.4 * pulse})`;
    ctx.lineWidth = 2;
    ctx.stroke();

    const headLen = 5;
    const headAngle = angle;
    ctx.beginPath();
    ctx.moveTo(body.x + Math.cos(angle) * outerR, body.y + Math.sin(angle) * outerR);
    ctx.lineTo(
      body.x + Math.cos(angle) * outerR - headLen * Math.cos(headAngle - Math.PI / 6),
      body.y + Math.sin(angle) * outerR - headLen * Math.sin(headAngle - Math.PI / 6)
    );
    ctx.moveTo(body.x + Math.cos(angle) * outerR, body.y + Math.sin(angle) * outerR);
    ctx.lineTo(
      body.x + Math.cos(angle) * outerR - headLen * Math.cos(headAngle + Math.PI / 6),
      body.y + Math.sin(angle) * outerR - headLen * Math.sin(headAngle + Math.PI / 6)
    );
    ctx.stroke();
  }

  const pGrad = ctx.createRadialGradient(
    body.x - body.radius * 0.3,
    body.y - body.radius * 0.3,
    body.radius * 0.1,
    body.x,
    body.y,
    body.radius
  );
  pGrad.addColorStop(0, '#ffffff40');
  pGrad.addColorStop(0.3, body.color);
  pGrad.addColorStop(1, '#00000060');
  ctx.beginPath();
  ctx.arc(body.x, body.y, body.radius, 0, Math.PI * 2);
  ctx.fillStyle = pGrad;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(body.x, body.y, body.radius, 0, Math.PI * 2);
  ctx.strokeStyle = body.color + '60';
  ctx.lineWidth = 2;
  ctx.stroke();
}

export function drawPlanet(ctx: CanvasRenderingContext2D, body: CelestialBody) {
  const glowSize = body.radius * 3;
  const glow = ctx.createRadialGradient(body.x, body.y, body.radius * 0.5, body.x, body.y, glowSize);
  glow.addColorStop(0, body.glowColor);
  glow.addColorStop(0.5, body.glowColor.replace(/[\d.]+\)$/, '0.1)'));
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.beginPath();
  ctx.arc(body.x, body.y, glowSize, 0, Math.PI * 2);
  ctx.fillStyle = glow;
  ctx.fill();

  const pGrad = ctx.createRadialGradient(
    body.x - body.radius * 0.3,
    body.y - body.radius * 0.3,
    body.radius * 0.1,
    body.x,
    body.y,
    body.radius
  );
  pGrad.addColorStop(0, '#ffffff40');
  pGrad.addColorStop(0.3, body.color);
  pGrad.addColorStop(1, '#00000060');
  ctx.beginPath();
  ctx.arc(body.x, body.y, body.radius, 0, Math.PI * 2);
  ctx.fillStyle = pGrad;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(body.x, body.y, body.radius, 0, Math.PI * 2);
  ctx.strokeStyle = body.color + '40';
  ctx.lineWidth = 2;
  ctx.stroke();
}

export function drawCelestialBody(ctx: CanvasRenderingContext2D, body: CelestialBody, t: number) {
  switch (body.type) {
    case 'blackhole':
      drawBlackhole(ctx, body, t);
      break;
    case 'wormhole':
      drawWormhole(ctx, body, t);
      break;
    case 'repulsor':
      drawRepulsor(ctx, body, t);
      break;
    default:
      drawPlanet(ctx, body);
  }
}
