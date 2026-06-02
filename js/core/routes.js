export const ROUTES = {
  portal: { key: 'portal', path: '/', file: 'index.html', title: 'Portal' },
  hub: { key: 'hub', path: '/hub', file: 'hub.html', title: 'Hub' },
  studio: { key: 'studio', path: '/studio', file: 'studio.html', title: 'Studio' },
  muse: { key: 'muse', path: '/muse', file: 'muse.html', title: 'Muse' },
  self: { key: 'self', path: '/self', file: 'self.html', title: 'Self' }
};

export function detectRouteFromDocument() {
  const path = window.location.pathname;
  const file = path.split('/').pop() || 'index.html';
  const match = Object.values(ROUTES).find(route => route.file === file || route.path === path);
  return match || ROUTES.portal;
}
