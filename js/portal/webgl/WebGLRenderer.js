export class WebGLRenderer {
  constructor(canvas, mode = 'hero') {
    this.canvas = canvas;
    this.mode = mode;
    this.ctx = canvas.getContext('2d');
    this.raf = null;
    this.t = 0;
    this.scene = null;
    this._resizeHandler = () => this.resize();
  }

  init() {
    this.resize();
    window.addEventListener('resize', this._resizeHandler);
  }

  resize() {
    const parent = this.canvas.parentElement;
    this.canvas.width = parent?.offsetWidth || window.innerWidth;
    this.canvas.height = parent?.offsetHeight || window.innerHeight;
  }

  setScene(sceneCallback) {
    this.scene = sceneCallback;
  }

  frame() {
    if (!this.ctx) return;
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    if (this.scene) this.scene(this.ctx, this.t, this.canvas);
    this.t += 0.016;
    this.raf = requestAnimationFrame(() => this.frame());
  }

  start() {
    this.frame();
  }

  dispose() {
    if (this.raf) cancelAnimationFrame(this.raf);
    window.removeEventListener('resize', this._resizeHandler);
  }
}
