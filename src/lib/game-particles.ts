// ============================================================
// Game Particles — Shared particle effect system for Canvas games
// ============================================================

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  type: "sparkle" | "confetti" | "burst" | "trail";
  rotation: number;
  rotationSpeed: number;
  gravity: number;
  opacity: number;
}

const PARTICLE_COLORS = {
  sparkle: ["#FFD700", "#FFF8DC", "#FFFACD", "#FFE4B5", "#FFDAB9"],
  confetti: ["#FF6B6B", "#4ECDC4", "#45B7D1", "#96CEB4", "#FFEAA7", "#DDA0DD", "#98D8C8", "#F7DC6F"],
  burst: ["#FF4757", "#FF6B81", "#FF7979", "#FFBE76", "#FFC312"],
  trail: ["#74B9FF", "#A29BFE", "#81ECEC", "#55EFC4", "#FFEAA7"],
};

export function createParticle(
  x: number,
  y: number,
  type: Particle["type"],
  options?: Partial<Pick<Particle, "gravity" | "size" | "life">>
): Particle {
  const colors = PARTICLE_COLORS[type];
  const color = colors[Math.floor(Math.random() * colors.length)];
  const angle = Math.random() * Math.PI * 2;
  const speed = type === "confetti" ? 2 + Math.random() * 4 : 1 + Math.random() * 3;

  return {
    x,
    y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed - (type === "confetti" ? 3 : 1),
    life: options?.life ?? (40 + Math.random() * 30),
    maxLife: options?.life ?? (40 + Math.random() * 30),
    size: options?.size ?? (type === "confetti" ? 4 + Math.random() * 4 : 2 + Math.random() * 3),
    color,
    type,
    rotation: Math.random() * Math.PI * 2,
    rotationSpeed: (Math.random() - 0.5) * 0.3,
    gravity: options?.gravity ?? (type === "confetti" ? 0.12 : 0.05),
    opacity: 1,
  };
}

export function spawnParticles(
  x: number,
  y: number,
  type: Particle["type"],
  count: number,
  options?: Partial<Pick<Particle, "gravity" | "size" | "life">>
): Particle[] {
  const particles: Particle[] = [];
  for (let i = 0; i < count; i++) {
    particles.push(createParticle(x, y, type, options));
  }
  return particles;
}

export function updateParticles(particles: Particle[], dt: number = 1): Particle[] {
  return particles
    .map((p) => ({
      ...p,
      x: p.x + p.vx * dt,
      y: p.y + p.vy * dt,
      vy: p.vy + p.gravity * dt,
      vx: p.vx * 0.98,
      life: p.life - dt,
      rotation: p.rotation + p.rotationSpeed * dt,
      opacity: Math.max(0, p.life / p.maxLife),
    }))
    .filter((p) => p.life > 0);
}

export function drawParticles(ctx: CanvasRenderingContext2D, particles: Particle[]): void {
  particles.forEach((p) => {
    ctx.save();

    ctx.globalAlpha = p.opacity;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);

    switch (p.type) {
      case "sparkle": {
        // Four-pointed star
        ctx.fillStyle = p.color;
        ctx.beginPath();
        const s = p.size;
        ctx.moveTo(0, -s);
        ctx.lineTo(s * 0.3, -s * 0.3);
        ctx.lineTo(s, 0);
        ctx.lineTo(s * 0.3, s * 0.3);
        ctx.lineTo(0, s);
        ctx.lineTo(-s * 0.3, s * 0.3);
        ctx.lineTo(-s, 0);
        ctx.lineTo(-s * 0.3, -s * 0.3);
        ctx.closePath();
        ctx.fill();
        break;
      }

      case "confetti": {
        // Rotated rectangle
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        break;
      }

      case "burst": {
        // Glowing circle
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = p.size * 2;
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        break;
      }

      case "trail": {
        // Soft glowing dot with fade
        const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, p.size * 1.5);
        gradient.addColorStop(0, p.color);
        gradient.addColorStop(1, "transparent");
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 1.5, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
    }

    ctx.restore();
  });
}

// Screen-shake helper for canvas games
export function applyScreenShake(
  ctx: CanvasRenderingContext2D,
  intensity: number,
  decay: number
): number {
  if (intensity > 0.5) {
    const dx = (Math.random() - 0.5) * intensity;
    const dy = (Math.random() - 0.5) * intensity;
    ctx.translate(dx, dy);
  }
  return intensity * decay;
}
