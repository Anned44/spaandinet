export class OrbField {
  constructor(renderer, effects) {
    this.renderer = renderer;
    this.effects = effects;
    this.orbs = [];
    this.buildOrbs();
  }

  buildOrbs() {
    const { width, height } = this.renderer.canvas;
    const orbCount = window.innerWidth < 640 ? 6 : 10;

    this.orbs = Array.from({ length: orbCount }, (_, idx) => {
      const seed = idx * 12.9898 + 78.233;
      const randomVal = Math.sin(seed) * 43758.5453;
      const rand = randomVal - Math.floor(randomVal);
      const gridX = idx % 3;
      const gridY = Math.floor(idx / 3);
      const offsetX = (rand * 0.6 + 0.2) * (width / 3);
      const offsetY = (Math.sin(seed * 2.5) * 0.5 + 0.5) * (height / 2.5);

      return {
        x: (gridX * (width / 3)) + offsetX,
        y: (gridY * (height / 2.5)) + offsetY,
        r: Math.sin(seed * 3.14159) * 45 + 75,
        phase: rand * Math.PI * 2,
        dx: (rand - 0.5) * 0.15,
        dy: (Math.sin(seed * 1.5) - 0.5) * 0.1,
        hue: [260, 280, 245, 300, 255][idx % 5],
        sat: Math.floor(Math.sin(seed * 2) * 12.5 + 37.5),
        behavior: idx % 2 === 0 ? 'chase' : 'flee',
        baseGlow: Math.sin(seed * 4) * 0.1 + 0.5
      };
    });
  }

  draw(ctx, time, canvas) {
    if (!this.orbs.length || this.orbs.some(orb => orb.x > canvas.width * 2 || orb.y > canvas.height * 2)) {
      this.buildOrbs();
    }

    const pointer = this.effects.pointerPixels(canvas);

    this.orbs.forEach(o => {
      const dx = pointer.x - o.x;
      const dy = pointer.y - o.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const angle = Math.atan2(dy, dx);

      if (dist < 400) {
        const speed = 0.15;
        if (o.behavior === 'chase') {
          o.dx += Math.cos(angle) * speed * 0.12;
          o.dy += Math.sin(angle) * speed * 0.12;
        } else {
          o.dx -= Math.cos(angle) * speed * 0.12;
          o.dy -= Math.sin(angle) * speed * 0.12;
        }
      }

      o.dx += (Math.random() - 0.5) * 0.02;
      o.dy += (Math.random() - 0.5) * 0.02;

      const maxSpeed = 0.45;
      const orbSpeed = Math.sqrt(o.dx * o.dx + o.dy * o.dy);
      if (orbSpeed > maxSpeed) {
        o.dx = (o.dx / orbSpeed) * maxSpeed;
        o.dy = (o.dy / orbSpeed) * maxSpeed;
      }

      o.dx *= 0.94;
      o.dy *= 0.94;
      o.x += o.dx;
      o.y += o.dy;

      if (o.x < -o.r * 2) o.x = canvas.width + o.r;
      if (o.x > canvas.width + o.r * 2) o.x = -o.r;
      if (o.y < -o.r * 2) o.y = canvas.height + o.r;
      if (o.y > canvas.height + o.r * 2) o.y = -o.r;

      const p = o.r * (0.9 + 0.1 * Math.sin(time * 1.1 + o.phase));
      const a = 0.055 + 0.035 * Math.sin(time + o.phase);
      const glowIntensity = o.baseGlow + (orbSpeed * 0.08);

      const glowGradient = ctx.createRadialGradient(o.x, o.y, p * 0.3, o.x, o.y, p * 1.8);
      glowGradient.addColorStop(0, `hsla(${o.hue},${o.sat}%,60%,${a * glowIntensity * 0.08})`);
      glowGradient.addColorStop(0.5, `hsla(${o.hue},${o.sat}%,40%,${a * glowIntensity * 0.02})`);
      glowGradient.addColorStop(1, `hsla(${o.hue},${o.sat}%,20%,0)`);
      ctx.beginPath();
      ctx.arc(o.x, o.y, p * 1.8, 0, Math.PI * 2);
      ctx.fillStyle = glowGradient;
      ctx.fill();

      const g = ctx.createRadialGradient(o.x - p * 0.3, o.y - p * 0.3, p * 0.08, o.x, o.y, p);
      g.addColorStop(0, `hsla(${o.hue},${o.sat + 24}%,92%,${a * 1.2})`);
      g.addColorStop(0.15, `hsla(${o.hue},${o.sat + 18}%,85%,${a * 0.9})`);
      g.addColorStop(0.3, `hsla(${o.hue},${o.sat + 10}%,72%,${a * 0.5})`);
      g.addColorStop(0.58, `hsla(${o.hue + 12},${o.sat}%,52%,${a * 0.25})`);
      g.addColorStop(1, `hsla(${o.hue},${o.sat}%,18%,0)`);
      ctx.beginPath();
      ctx.arc(o.x, o.y, p, 0, Math.PI * 2);
      ctx.fillStyle = g;
      ctx.fill();

      const hl = ctx.createRadialGradient(o.x - p * 0.35, o.y - p * 0.35, 0, o.x - p * 0.35, o.y - p * 0.35, p * 0.5);
      hl.addColorStop(0, `rgba(255,255,255,${a * 0.5})`);
      hl.addColorStop(0.2, `rgba(255,255,255,${a * 0.2})`);
      hl.addColorStop(0.5, `rgba(255,255,255,${a * 0.05})`);
      hl.addColorStop(1, `rgba(255,255,255,0)`);
      ctx.beginPath();
      ctx.arc(o.x, o.y, p, 0, Math.PI * 2);
      ctx.fillStyle = hl;
      ctx.fill();
    });
  }
}
