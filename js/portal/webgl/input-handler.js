export class InputHandler {
  constructor(canvas, effects) {
    this.canvas = canvas;
    this.effects = effects;
  }

  bind() {
    this.canvas.addEventListener('pointermove', (event) => {
      const rect = this.canvas.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      this.effects.setPointer(x, y);
    });
  }
}
