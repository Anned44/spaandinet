import { initPortalView } from './portal.view.js';
import { initPortalClock } from './portal-clock.js';
import { initPortalQuotes } from './portal-quotes.js';
import { initPortalAnimations } from './portal-anim.js';
import { initPortalWebGL } from './portal-webgl.js';

export function initPortalPage() {
  initPortalView();
  initPortalClock();
  initPortalQuotes();
  initPortalAnimations();
  initPortalWebGL();
}
