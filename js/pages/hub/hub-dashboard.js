window.HubDashboard = (function () {
  'use strict';

  const _core = () => window.HubCore;
  const lg = (k, f) => _core().lg(k, f);
  const ls = (k, v) => _core().ls(k, v);

  const MN = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
  const DS = ['lu','ma','mi','ju','vi','sá','do'];
  const DF = ['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];

  let calView = 'mes';
  let calBase = new Date();

  function renderWelcome() {
    const now = new Date();
    const h = now.getHours();
    const saludo = h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches';

    const greetEl = document.getElementById('hubGreeting');
    const dateEl = document.getElementById('hubDate');
    const quoteEl = document.getElementById('hubQuote');

    if (greetEl) greetEl.textContent = `${saludo}, Andrea`;
    if (dateEl) dateEl.textContent = `${DF[now.getDay()]}, ${now.getDate()} de ${MN[now.getMonth()]} de ${now.getFullYear()}`;
    if (quoteEl) quoteEl.textContent = 'Crea primero la base, luego pulimos el sistema.';
  }

  async function fetchClima() {
    try {
      const url = new URL('https://api.open-meteo.com/v1/forecast');
      url.searchParams.set('latitude', '28.6353');
      url.searchParams.set('longitude', '-106.0889');
      url.searchParams.set('current_weather', 'true');
      url.searchParams.set('temperature_unit', 'celsius');

      const r = await fetch(url);
      const d = await r.json();
      const cw = d.current_weather || {};

      setTxt('climaEmoji', '☀️');
      setTxt('climaTemp', `${Math.round(cw.temperature ?? 0)}°C`);
      setTxt('climaDesc', 'Chihuahua');
      setTxt('climaEmojiInline', '☀️');
      setTxt('climaTempInline', `${Math.round(cw.temperature ?? 0)}°C`);
      setTxt('climaDescInline', 'clima actual · Chihuahua');
    } catch {
      setTxt('climaEmoji', '🌡');
      setTxt('climaTemp', '—°');
      setTxt('climaDesc', 'sin conexión');
      setTxt('climaEmojiInline', '🌡');
      setTxt('climaTempInline', '—°');
      setTxt('climaDescInline', 'sin conexión');
    }
  }

  function setTxt(id, val) {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  }

  function renderDashPlanner() {
    const wrap = document.getElementById('dashPlannerBlocks');
    if (!wrap) return;

    const key = new Date().toISOString().slice(0, 10);
    const data = lg('appState', {});
    const day = data.plannerByDate?.[key] || { morning: [], afternoon: [], night: [] };

    const groups = [
      ['mañana', day.morning || []],
      ['tarde', day.afternoon || []],
      ['noche', day.night || []]
    ];

    wrap.innerHTML = groups.map(([label, items]) => `
      <div class="dash-block">
        <div class="dash-block-title">${label}</div>
        <div class="dash-block-items">
          ${items.length ? items.slice(0, 3).map(it => `<div class="dash-item">${typeof it === 'string' ? it : it.text}</div>`).join('') : '<div class="dash-empty">sin entradas</div>'}
        </div>
      </div>
    `).join('');
  }

  function renderDashInbox() {
    const wrap = document.getElementById('dashInboxItems');
    if (!wrap) return;

    const items = lg('dash_inbox', []);
    wrap.innerHTML = items.length
      ? items.slice(0, 5).map(it => `<div class="dash-item">${it.text || it.title || 'captura'}</div>`).join('')
      : '<div class="dash-empty">sin capturas</div>';
  }

  function renderDashMetas() {
    const wrap = document.getElementById('dashMetasList');
    if (!wrap) return;

    const metas = lg('hubmetas', []);
    wrap.innerHTML = metas.length
      ? metas.slice(0, 4).map(m => `<div class="dash-meta">${m.nombre} · ${m.progreso || 0}%</div>`).join('')
      : '<div class="dash-empty">sin metas</div>';
  }

  function renderDashFin() {
    const wrap = document.getElementById('dashFinGrid');
    if (!wrap) return;

    const movs = lg('hubfinanzas', []);
    const month = new Date().toISOString().slice(0, 7);
    const monthData = movs.filter(x => (x.date || '').startsWith(month));
    const gastos = monthData.filter(x => x.tipo === 'gasto').reduce((a, b) => a + Math.abs(Number(b.amt || 0)), 0);
    const ingresos = monthData.filter(x => x.tipo === 'ingreso').reduce((a, b) => a + Number(b.amt || 0), 0);

    wrap.innerHTML = `
      <div class="dash-fin-card"><span>Gastos</span><strong>${gastos.toLocaleString('es-MX')}</strong></div>
      <div class="dash-fin-card"><span>Ingresos</span><strong>${ingresos.toLocaleString('es-MX')}</strong></div>
    `;
  }

  function renderDashProy() {
    const wrap = document.getElementById('dashProyItems');
    if (!wrap) return;

    const proyectos = lg('hub_proyectos', []);
    wrap.innerHTML = proyectos.length
      ? proyectos.slice(0, 4).map(p => `<div class="dash-item">${p.emoji || '✦'} ${p.nombre || 'Proyecto'}</div>`).join('')
      : '<div class="dash-empty">sin proyectos</div>';
  }

  function setCalView(view, btn) {
    calView = view;
    document.querySelectorAll('.cal-vbtn').forEach(b => b.classList.remove('active'));
    btn?.classList.add('active');
    renderCal();
  }

  function calNav(dir) {
    if (calView === 'mes') calBase.setMonth(calBase.getMonth() + dir);
    else calBase.setDate(calBase.getDate() + (calView === '3dias' ? 3 * dir : 7 * dir));
    renderCal();
  }

  function openDay(key) {
    ls('hub_plannerDate', key);
    window.HubCore?.navTo(document.querySelector('[title="Planner"]'), 'planner');
  }

  function renderCal() {
    const grid = document.getElementById('hubCalGrid');
    const title = document.getElementById('hubCalTitle');
    if (!grid || !title) return;

    const year = calBase.getFullYear();
    const month = calBase.getMonth();
    title.textContent = `${MN[month].toUpperCase()} ${year}`;

    const first = new Date(year, month, 1);
    const dim = new Date(year, month + 1, 0).getDate();
    let dow = first.getDay();
    dow = dow === 0 ? 6 : dow - 1;

    let h = '<div class="cal-grid7">';
    h += DS.map(d => `<div class="cal-dow">${d}</div>`).join('');
    for (let i = 0; i < dow; i++) h += '<div class="cal-day empty"></div>';
    for (let d = 1; d <= dim; d++) {
      const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      h += `<div class="cal-day" onclick="HubDashboard.openDay('${key}')">${d}</div>`;
    }
    h += '</div>';
    grid.innerHTML = h;
  }

  function refresh() {
    renderDashPlanner();
    renderDashInbox();
    renderDashProy();
    renderDashMetas();
    renderDashFin();
    renderCal();
  }

  function init() {
    renderWelcome();
    fetchClima();
    refresh();
    setInterval(renderWelcome, 60000);
  }

  return {
    init,
    refresh,
    renderDashPlanner,
    renderDashInbox,
    renderDashMetas,
    renderDashFin,
    setCalView,
    calNav,
    openDay
  };
})();