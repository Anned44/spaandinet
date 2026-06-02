import { detectRouteFromDocument } from './routes.js';
import { initPortalPage } from '../portal/portal.page.js';
import { initShell } from '../shell/shell.js';

export function bootApp() {
  const route = detectRouteFromDocument();
  initShell({ route });

  if (route.key === 'portal') {
    initPortalPage();
  }
}
