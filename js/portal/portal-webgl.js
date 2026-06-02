import { WebGLRenderer } from './webgl/WebGLRenderer.js';
import { ShaderManager } from './webgl/ShaderManager.js';
import { EffectController } from './webgl/EffectController.js';
import { InputHandler } from './webgl/input-handler.js';
import { GalaxyField } from './webgl/GalaxyField.js';
import { OrbField } from './webgl/OrbField.js';

export function initPortalWebGL() {
  const heroCanvas = document.getElementById('heroCanvas');
  const galaxyCanvas = document.getElementById('galaxyCanvas');
  if (!heroCanvas || !galaxyCanvas) return;

  const heroRenderer = new WebGLRenderer(heroCanvas, 'hero');
  const galaxyRenderer = new WebGLRenderer(galaxyCanvas, 'galaxy');
  const shaders = new ShaderManager();
  const effects = new EffectController(heroRenderer, shaders);
  const input = new InputHandler(heroCanvas, effects);

  const galaxyField = new GalaxyField(galaxyRenderer);
  const orbField = new OrbField(heroRenderer, effects);

  heroRenderer.init();
  galaxyRenderer.init();
  effects.init();
  input.bind();

  galaxyRenderer.setScene((ctx, time) => galaxyField.draw(ctx, time));
  heroRenderer.setScene((ctx, time) => orbField.draw(ctx, time));

  galaxyRenderer.start();
  heroRenderer.start();

  window.__andynetPortal = {
    heroRenderer,
    galaxyRenderer,
    shaders,
    effects,
    input,
    galaxyField,
    orbField
  };
}
