export class ShaderManager {
  constructor() {
    this.registry = new Map();
  }

  register(name, definition) {
    this.registry.set(name, definition);
  }

  get(name) {
    return this.registry.get(name);
  }
}
