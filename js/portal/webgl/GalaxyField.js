export class GalaxyField {
  constructor(renderer) {
    this.renderer = renderer;
    this.stars = [];
    this.nebulae = [
      { x: 0.2, y: 0.3, hue: 260, size: 0.15 },
      { x: 0.8, y: 0.2, hue: 280, size: 0.12 },
      { x: 0.5, y: 0.8, hue: 300, size: 0.2 },
      { x: 0.1, y: 0.7, hue: 240, size: 0.1 }
    ];
    this.buildStars();
  }

  buildStars() {
    const { width, height } = this.renderer.canvas;
    this.stars = Array.from({ length: 200 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.5,
      brightness: Math.random() * 0.7 + 0.3
    }));
  }

  draw(ctx, time, canvas) {
    if (!this.stars.length || this.stars.some(star => star.x > canvas.width || star.y > canvas.height)) {
      this.buildStars();
    }

    this.nebulae.forEach((neb, i) => {
      const x = canvas.width * neb.x;
      const y = canvas.height * neb.y;
      const size = canvas.width * neb.size;
      const drift = Math.sin(time * 0.5 + i) * 20;

      const grad = ctx.createRadialGradient(x + drift, y, size * 0.2, x + drift, y, size);
      grad.addColorStop(0, `hsla(${neb.hue}, 70%, 40%, 0.15)`);
      grad.addColorStop(0.5, `hsla(${neb.hue}, 60%, 30%, 0.08)`);
      grad.addColorStop(1, `hsla(${neb.hue}, 50%, 20%, 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x + drift, y, size, 0, Math.PI * 2);
      ctx.fill();
    });

    this.stars.forEach(star => {
      const twinkle = 0.3 + 0.7 * (Math.sin(time * 2 + star.x) + 1) * 0.5;
      ctx.fillStyle = `rgba(255, 255, 255, ${star.brightness * twinkle * 0.5})`;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = `rgba(200, 180, 255, ${star.brightness * twinkle * 0.15})`;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.r * 5, 0, Math.PI * 2);
      ctx.fill();
    });
  }
}
