window.HubPlanner = (function () {
  'use strict';

  const _core = () => window.HubCore;
  const lg = (k, f) => _core().lg(k, f);
  const ls = (k, v) => _core().ls(k, v);
  const todayKey = () => _core().todayKey();
  const showToast = (m) => _core().showToast(m);

  let currentDate = todayKey();

  function getState() {
    return lg('appState', {});
  }

  function saveState(state) {
    ls('appState', state);
  }

  function getDay(key = currentDate) {
    const state = getState();
    if (!state.plannerByDate) state.plannerByDate = {};
    if (!state.plannerByDate[key]) {
      state.plannerByDate[key] = { morning: [], afternoon: [], night: [], intention: '' };
    }
    return state.plannerByDate[key];
  }

  function saveDay(key, day) {
    const state = getState();
    if (!state.plannerByDate) state.plannerByDate = {};
    state.plannerByDate[key] = day;
    saveState(state);
  }

  function navDay(dir) {
    const d = new Date(currentDate + 'T12:00:00');
    d.setDate(d.getDate() + dir);
    currentDate = d.toISOString().slice(0, 10);
    render();
  }

  function goToday() {
    currentDate = todayKey();
    render();
  }

  function goToDate(value) {
    if (!value) return;
    currentDate = value;
    render();
  }

  function saveIntencion() {
    const day = getDay();
    day.intention = document.getElementById('plnIntencion')?.value || '';
    saveDay(currentDate, day);
  }

  function render() {
    const navDate = document.getElementById('plnNavDate');
    const jump = document.getElementById('plnDateJump');
    const container = document.getElementById('plnBlocksContainer');
    const intention = document.getElementById('plnIntencion');

    const day = getDay();

    if (navDate) navDate.textContent = currentDate;
    if (jump) jump.value = currentDate;
    if (intention) intention.value = day.intention || '';

    if (container) {
      const blocks = [
        ['morning', 'mañana'],
        ['afternoon', 'tarde'],
        ['night', 'noche']
      ];

      container.innerHTML = blocks.map(([key, label]) => `
        <div class="pln-block">
          <div class="pln-block-head">
            <div class="pln-block-title">${label}</div>
            <button class="pln-add-btn" onclick="HubPlanner.addPrompt('${key}')">+ agregar</button>
          </div>
          <div class="pln-block-list">
            ${(day[key] || []).length
              ? day[key].map((item, i) => `
                <div class="pln-row">
                  <button class="pln-check" onclick="HubPlanner.toggleDone('${key}', ${i})">${item.done ? '✓' : '○'}</button>
                  <span class="pln-text ${item.done ? 'is-done' : ''}">${item.text}</span>
                  <button class="pln-del" onclick="HubPlanner.removeItem('${key}', ${i})">×</button>
                </div>
              `).join('')
              : '<div class="dash-empty">sin entradas</div>'}
          </div>
        </div>
      `).join('');
    }

    updateStats();
    window.HubDashboard?.renderDashPlanner?.();
  }

  function addPrompt(blockKey) {
    const text = prompt('Nueva entrada');
    if (!text) return;
    const day = getDay();
    day[blockKey].push({ text: text.trim(), done: false });
    saveDay(currentDate, day);
    render();
    showToast('entrada añadida');
  }

  function toggleDone(blockKey, index) {
    const day = getDay();
    const item = day[blockKey][index];
    if (!item) return;
    item.done = !item.done;
    saveDay(currentDate, day);
    render();
  }

  function removeItem(blockKey, index) {
    const day = getDay();
    day[blockKey].splice(index, 1);
    saveDay(currentDate, day);
    render();
    showToast('entrada eliminada');
  }

  function updateStats() {
    const day = getDay();
    const all = [...day.morning, ...day.afternoon, ...day.night];
    const total = all.length;
    const done = all.filter(x => x.done).length;
    const pct = total ? Math.round((done / total) * 100) : 0;

    setTxt('plnStatE', total);
    setTxt('plnStatC', done);
    setTxt('plnStatP', `${pct}%`);
  }

  function setTxt(id, val) {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  }

  function init() {
    currentDate = lg('hub_plannerDate', todayKey()) || todayKey();
    render();
  }

  return {
    init,
    render,
    navDay,
    goToday,
    goToDate,
    saveIntencion,
    addPrompt,
    toggleDone,
    removeItem
  };
})();