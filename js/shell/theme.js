export function initTheme() {
  const DAYVARS = {
    '--bg': '#f2eff8',
    '--surface': 'rgba(78,60,116,.05)',
    '--border': 'rgba(140,100,180,.12)',
    '--border-strong': 'rgba(140,100,180,.22)',
    '--text': '#2d1b4e',
    '--muted': '#8b6fa0',
    '--muted-soft': '#6a4f80'
  };

  const NIGHTVARS = {
    '--bg': '#0a0810',
    '--surface': 'rgba(255,255,255,.03)',
    '--border': 'rgba(180,140,220,.08)',
    '--border-strong': 'rgba(180,140,220,.14)',
    '--text': '#d8d1e3',
    '--muted': '#7d7291',
    '--muted-soft': '#564d66'
  };

  let currentTheme = window.matchMedia('(prefers-color-scheme: light)').matches ? 'day' : 'night';

  const applyTheme = (theme) => {
    const vars = theme === 'day' ? DAYVARS : NIGHTVARS;
    Object.entries(vars).forEach(([k, v]) => document.documentElement.style.setProperty(k, v));
    currentTheme = theme;
    const btn = document.getElementById('portalThemeToggle');
    const icon = btn?.querySelector('.toggle-icon');
    if (icon) icon.textContent = theme === 'day' ? '☀' : '◐';
  };

  const btn = document.getElementById('portalThemeToggle');
  if (btn) {
    btn.addEventListener('click', () => {
      applyTheme(currentTheme === 'day' ? 'night' : 'day');
    });
  }

  applyTheme(currentTheme);
}
