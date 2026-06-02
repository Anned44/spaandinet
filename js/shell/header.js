export function initHeader(route) {
  const headerTitle = document.querySelector('.header-title');
  if (!headerTitle) return;
  headerTitle.textContent = route.key === 'portal' ? 'Portal' : route.title;
}
