export class EffectController {
  constructor(renderer, shaders) {
    this.renderer = renderer;
    this.shaders = shaders;
    this.pointer = { x: 0.5, y: 0.5 };
  }

  init() {
    this.shaders.register('default', { name: 'default' });
  }

  setPointer(x, y) {
    this.pointer = { x, y };
  }

  pointerPixels(canvas) {
    return {
      x: this.pointer.x * canvas.width,
      y: this.pointer.y * canvas.height
    };
  }
}
