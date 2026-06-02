import { initHeader } from './header.js';
import { initSidebar } from './sidebar.js';
import { initTheme } from './theme.js';
import { initLauncher } from './launcher.js';
import { initGlobalNavRadial } from './global-nav-radial.js';

export function initShell({ route }) {
  document.documentElement.dataset.route = route.key;
  initTheme();
  initHeader(route);
  initSidebar(route);
  initLauncher(route);
  initGlobalNavRadial(route);
}
