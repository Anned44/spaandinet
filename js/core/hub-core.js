window.HubCore = (function () {
  'use strict';

  function lg(key, fallback = null) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function ls(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
    triggerAutosave();
  }

  function todayKey() {
    return new Date().toISOString().slice(0, 10);
  }

  function showToast(message = 'guardado') {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toast.classList.remove('show'), 1800);
  }

  function triggerAutosave() {
    const el = document.getElementById('autosaveIndicator');
    if (!el) return;
    el.textContent = 'guardando...';
    clearTimeout(triggerAutosave._t);
    triggerAutosave._t = setTimeout(() => {
      el.textContent = 'guardado';
    }, 500);
  }

  function navTo(btn, page) {
    document.querySelectorAll('.hub-page').forEach(p => p.classList.remove('active'));
    document.getElementById(`page-${page}`)?.classList.add('active');

    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    if (btn) {
      btn.classList.add('active');
    } else {
      document.querySelector(`.nav-btn[title="${capitalize(page)}"]`)?.classList.add('active');
    }
  }

  function capitalize(str = '') {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  function openProyDrawer() {
    document.getElementById('proyDrawerOverlay')?.classList.add('open');
    renderProyDrawer();
  }

  function closeProyDrawer(e) {
    if (e && e.target && e.target.id !== 'proyDrawerOverlay') return;
    document.getElementById('proyDrawerOverlay')?.classList.remove('open');
  }

  function renderProyDrawer() {
    const body = document.getElementById('proyDrawerBody');
    if (!body) return;

    const proyectos =
      lg('hub_proyectos', null) ||
      lg('studio_proyectos', null) ||
      [
        { nombre: 'Nemi Studio', estado: 'construyendo', progreso: 35, emoji: '🌿' },
        { nombre: 'Botanic Boutique', estado: 'idea', progreso: 20, emoji: '🍄' }
      ];

    body.innerHTML = proyectos.map(p => `
      <div class="proy-row">
        <div class="proy-row-left">
          <span class="proy-row-emoji">${p.emoji || '✦'}</span>
          <div>
            <div class="proy-row-name">${p.nombre || p.name || 'Proyecto'}</div>
            <div class="proy-row-state">${p.estado || 'activo'}</div>
          </div>
        </div>
        <div class="proy-row-right">${Number(p.progreso || 0)}%</div>
      </div>
    `).join('');
  }

  function init() {
    const savedPage = 'dashboard';
    navTo(null, savedPage);
  }

  return {
    init,
    lg,
    ls,
    todayKey,
    navTo,
    showToast,
    triggerAutosave,
    openProyDrawer,
    closeProyDrawer
  };
})();