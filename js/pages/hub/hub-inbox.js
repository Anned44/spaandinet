window.HubInbox = (function () {
  "use strict";

  const core = window.HubCore || {};
  const lg = (k, f = null) => {
    try {
      if (typeof core.lg === "function") return core.lg(k, f);
      const raw = localStorage.getItem(k);
      return raw ? JSON.parse(raw) : f;
    } catch {
      return f;
    }
  };
  const ls = (k, v) => {
    try {
      if (typeof core.ls === "function") return core.ls(k, v);
      localStorage.setItem(k, JSON.stringify(v));
    } catch {}
  };
  const showToast = (m) => {
    if (typeof core.showToast === "function") core.showToast(m);
    else console.log(m);
  };
  const triggerAutosave = () => {
    if (typeof core.triggerAutosave === "function") core.triggerAutosave();
  };

  const MN = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

  const IBX_TAGS = {
    captura: { color: "#9a8aaa", border: "rgba(154,138,170,.4)", emoji: "✦" },
    idea: { color: "#c8965a", border: "rgba(200,150,90,.4)", emoji: "◌" },
    tarea: { color: "#5a7aaa", border: "rgba(90,122,170,.4)", emoji: "✓" },
    nota: { color: "#7a9a7a", border: "rgba(122,154,122,.4)", emoji: "–" },
    proyecto: { color: "#9b7ab8", border: "rgba(155,122,184,.4)", emoji: "◈" },
    evento: { color: "#c86e8a", border: "rgba(200,110,138,.4)", emoji: "◍" },
    recordatorio: { color: "#e07040", border: "rgba(224,112,64,.4)", emoji: "!" },
    wishlist: { color: "#d4a0c8", border: "rgba(212,160,200,.4)", emoji: "♡" }
  };

  const TAG_CYCLE = ["captura", "idea", "tarea", "nota", "proyecto", "evento", "recordatorio", "wishlist"];

  let ibxFilter = "pendientes";
  let ibxTagFilter = "all";

  function getInbox() {
    return lg("dashinbox", []);
  }

  function saveInbox(data) {
    ls("dashinbox", data);
    triggerAutosave();
  }

  function getMetas() {
    return lg("hubmetas", []);
  }

  function getProyectos() {
    return lg("hubproyectos", lg("estproyectosv3", []));
  }

  function todayStr() {
    return new Date().toISOString().slice(0, 10);
  }

  function escHtml(str = "") {
    return String(str)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }

  function escAttr(str = "") {
    return escHtml(str).replaceAll("'", "&#39;");
  }

  function fmtDate(ts) {
    const d = new Date(ts || Date.now());
    if (isNaN(d)) return "";
    return `${d.getDate()} ${MN[d.getMonth()]}`;
  }

  function getMetasOpts(selected = "") {
    const metas = getMetas();
    return `
      <option value="">sin meta</option>
      ${metas.map(m => `<option value="${escAttr(m.id)}" ${String(m.id) === String(selected) ? "selected" : ""}>${escHtml(m.nombre || "Meta")}</option>`).join("")}
    `;
  }

  function getProyOpts(selected = "") {
    const proyectos = getProyectos();
    return `
      <option value="">sin proyecto</option>
      ${proyectos.map(p => {
        const label = p.nombre || p.name || p.title || "Proyecto";
        return `<option value="${escAttr(p.id)}" ${String(p.id) === String(selected) ? "selected" : ""}>${escHtml(label)}</option>`;
      }).join("")}
    `;
  }

  function updateStats() {
    const all = getInbox();
    const pend = all.filter(i => i.status !== "procesado").length;
    const proc = all.filter(i => i.status === "procesado").length;

    const set = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    set("ibxCntPend", pend);
    set("ibxCntTodos", all.length);
    set("ibxCntProc", proc);
  }

  function renderCaptureForm() {
    const el = document.getElementById("ibxCaptureForm");
    if (!el) return;

    el.innerHTML = `
      <div class="ibx-capture-wrap">
        <div class="ibx-capture-row1">
          <input
            class="ibx-capture-input"
            id="ibxCaptureText"
            placeholder="captura rápida..."
            onkeydown="if(event.key==='Enter'){ HubInbox.addCapture(); }"
          />
          <button class="ibx-capture-btn" onclick="HubInbox.addCapture()">agregar</button>
        </div>

        <div class="ibx-capture-row2">
          ${TAG_CYCLE.map((t, i) => {
            const tag = IBX_TAGS[t];
            return `
              <button
                class="ibxs-tag ${i === 0 ? "active" : ""}"
                data-captype="${t}"
                style="${i === 0 ? `color:${tag.color}; border-color:${tag.border}; background:var(--s2);` : ""}"
                onclick="HubInbox.selCaptureType(this, '${t}')"
              >${tag.emoji} ${t}</button>
            `;
          }).join("")}
        </div>
      </div>
    `;
  }

  function selCaptureType(btn, type) {
    document.querySelectorAll("[data-captype]").forEach(b => {
      b.classList.remove("active");
      b.style.color = "";
      b.style.borderColor = "";
      b.style.background = "";
    });

    const tag = IBX_TAGS[type];
    btn.classList.add("active");
    btn.style.color = tag.color;
    btn.style.borderColor = tag.border;
    btn.style.background = "var(--s2)";
  }

  function addCapture() {
    const input = document.getElementById("ibxCaptureText");
    const txt = input?.value.trim();
    if (!txt) {
      input?.focus();
      return;
    }

    const typeBtn = document.querySelector("[data-captype].active");
    const type = typeBtn?.dataset.captype || "captura";

    const inbox = getInbox();
    const item = {
      id: Date.now(),
      text: txt,
      type,
      status: "pendiente",
      time: Date.now(),
      notes: "",
      subtasks: [],
      prio: "media",
      metaId: "",
      metaNombre: "",
      proyId: "",
      proyNombre: "",
      eventDate: "",
      eventTime: "",
      timeEnd: "",
      lugar: "",
      rep: "once",
      precio: "",
      link: ""
    };

    inbox.unshift(item);
    saveInbox(inbox);

    if (input) input.value = "";

    updateStats();
    render();
    window.HubDashboard?.renderDashInbox?.();
    showToast("capturado");
  }

  function buildPills(item) {
    const pills = [
      item.metaNombre ? `<span class="ibx-pill">${escHtml(item.metaNombre)}</span>` : "",
      item.proyNombre ? `<span class="ibx-pill">${escHtml(item.proyNombre)}</span>` : "",
      item.eventDate ? `<span class="ibx-pill">${escHtml(item.eventDate)}</span>` : "",
      item.eventTime ? `<span class="ibx-pill">${escHtml(item.eventTime)}</span>` : "",
      item.lugar ? `<span class="ibx-pill">${escHtml(item.lugar)}</span>` : "",
      item.precio ? `<span class="ibx-pill">${escHtml(item.precio)}</span>` : ""
    ].filter(Boolean).join("");

    return pills ? `<div class="ibx-card-pills">${pills}</div>` : "";
  }

  function buildSubtasksMini(item) {
    if (!item.subtasks?.length) return "";

    const subDone = item.subtasks.filter(s => s.done).length;

    return `
      <div class="ibx-subtasks-mini">
        ${item.subtasks.map((s, si) => `
          <div class="ibx-sub-item" onclick="event.stopPropagation(); HubInbox.toggleSub(${item.id}, ${si})">
            <div class="ibx-sub-check ${s.done ? "done" : ""}">${s.done ? "✓" : ""}</div>
            <span class="${s.done ? "ibx-sub-done" : ""}">${escHtml(s.text)}</span>
          </div>
        `).join("")}
        <div style="font-family:var(--mono); font-size:8px; color:var(--muted); margin-top:2px;">
          ${subDone}/${item.subtasks.length} completadas
        </div>
      </div>
    `;
  }

  function buildEditor(item) {
    const type = item.type || "captura";

    const txtField = `
      <div class="ibx-editor-row">
        <input
          class="ibx-editor-input"
          id="ibxedit-txt-${item.id}"
          value="${escAttr(item.text)}"
          placeholder="texto..."
          onkeydown="if(event.key==='Enter'){ HubInbox.saveEdit(${item.id}); }"
        />
      </div>
    `;

    const typeChips = `
      <div class="ibx-editor-chips">
        ${TAG_CYCLE.map(t => {
          const tg = IBX_TAGS[t];
          const sel = type === t;
          return `
            <button
              class="ibxs-tag ${sel ? "active" : ""}"
              data-etype="${t}"
              data-eid="${item.id}"
              style="${sel ? `color:${tg.color}; border-color:${tg.border}; background:var(--s2);` : ""}"
              onclick="HubInbox.editSelType(this, ${item.id}, '${t}')"
            >${tg.emoji} ${t}</button>
          `;
        }).join("")}
      </div>
    `;

    let extraFields = "";

    if (type === "captura" || type === "nota") {
      extraFields = `
        <div class="ibx-editor-row">
          <textarea class="ibx-editor-notes" id="ibxedit-notes-${item.id}" placeholder="notas...">${escHtml(item.notes || "")}</textarea>
        </div>
      `;
    }

    if (type === "idea") {
      extraFields = `
        <div class="ibx-editor-row">
          <textarea class="ibx-editor-notes" id="ibxedit-notes-${item.id}" placeholder="desarrolla la idea...">${escHtml(item.notes || "")}</textarea>
        </div>
        <div class="ibx-editor-row">
          <div class="ibx-editor-section-label">vincular proyecto</div>
          <select class="ibx-editor-input" id="ibxedit-proy-${item.id}">${getProyOpts(item.proyId)}</select>
        </div>
      `;
    }

    if (type === "tarea") {
      extraFields = `
        <div class="ibx-editor-row2">
          <div class="ibx-editor-row">
            <div class="ibx-editor-section-label">prioridad</div>
            <select class="ibx-editor-input" id="ibxedit-prio-${item.id}">
              <option value="">sin prioridad</option>
              <option value="alta" ${item.prio === "alta" ? "selected" : ""}>alta</option>
              <option value="media" ${item.prio === "media" ? "selected" : ""}>media</option>
              <option value="baja" ${item.prio === "baja" ? "selected" : ""}>baja</option>
            </select>
          </div>
          <div class="ibx-editor-row">
            <div class="ibx-editor-section-label">meta</div>
            <select class="ibx-editor-input" id="ibxedit-meta-${item.id}">${getMetasOpts(item.metaId)}</select>
          </div>
        </div>

        <div class="ibx-editor-row">
          <div class="ibx-editor-section-label">proyecto</div>
          <select class="ibx-editor-input" id="ibxedit-proy-${item.id}">${getProyOpts(item.proyId)}</select>
        </div>

        <div class="ibx-editor-section">
          <div class="ibx-editor-section-label">subtareas</div>
          <div id="ibxedit-subs-${item.id}">
            ${(item.subtasks || []).map((s, si) => `
              <div class="ibx-sub-edit-item">
                <div class="ibx-sub-check ${s.done ? "done" : ""}" onclick="HubInbox.toggleEditSub(${item.id}, ${si})">${s.done ? "✓" : ""}</div>
                <span style="flex:1; font-size:12px;">${escHtml(s.text)}</span>
                <button onclick="HubInbox.delEditSub(${item.id}, ${si})" style="background:none;border:none;color:var(--muted);cursor:pointer;font-size:11px;">×</button>
              </div>
            `).join("")}
          </div>
          <div style="display:flex; gap:6px; margin-top:6px;">
            <input class="ibx-editor-input" id="ibxedit-sub-input-${item.id}" placeholder="nueva subtarea..." style="font-size:11px; padding:6px 10px;" onkeydown="if(event.key==='Enter'){ HubInbox.addEditSub(${item.id}); }" />
            <button class="ibx-capture-btn" style="padding:6px 10px; font-size:9px;" onclick="HubInbox.addEditSub(${item.id})">+</button>
          </div>
        </div>

        <div class="ibx-editor-row">
          <div class="ibx-editor-section-label">notas</div>
          <textarea class="ibx-editor-notes" id="ibxedit-notes-${item.id}" placeholder="notas...">${escHtml(item.notes || "")}</textarea>
        </div>
      `;
    }

    if (type === "evento") {
      extraFields = `
        <div class="ibx-editor-row2">
          <div class="ibx-editor-row">
            <div class="ibx-editor-section-label">fecha</div>
            <input type="date" class="ibx-editor-input" id="ibxedit-eventDate-${item.id}" value="${escAttr(item.eventDate || todayStr())}" />
          </div>
          <div class="ibx-editor-row">
            <div class="ibx-editor-section-label">lugar</div>
            <input class="ibx-editor-input" id="ibxedit-lugar-${item.id}" value="${escAttr(item.lugar || "")}" placeholder="lugar..." />
          </div>
        </div>

        <div class="ibx-editor-row2">
          <div class="ibx-editor-row">
            <div class="ibx-editor-section-label">hora inicio</div>
            <input type="time" class="ibx-editor-input" id="ibxedit-timeStart-${item.id}" value="${escAttr(item.eventTime || "")}" />
          </div>
          <div class="ibx-editor-row">
            <div class="ibx-editor-section-label">hora fin</div>
            <input type="time" class="ibx-editor-input" id="ibxedit-timeEnd-${item.id}" value="${escAttr(item.timeEnd || "")}" />
          </div>
        </div>

        <div class="ibx-editor-row">
          <div class="ibx-editor-section-label">notas</div>
          <textarea class="ibx-editor-notes" id="ibxedit-notes-${item.id}" placeholder="notas...">${escHtml(item.notes || "")}</textarea>
        </div>
      `;
    }

    if (type === "recordatorio") {
      extraFields = `
        <div class="ibx-editor-row2">
          <div class="ibx-editor-row">
            <div class="ibx-editor-section-label">fecha</div>
            <input type="date" class="ibx-editor-input" id="ibxedit-eventDate-${item.id}" value="${escAttr(item.eventDate || todayStr())}" />
          </div>
          <div class="ibx-editor-row">
            <div class="ibx-editor-section-label">hora exacta</div>
            <input type="time" class="ibx-editor-input" id="ibxedit-timeStart-${item.id}" value="${escAttr(item.eventTime || "")}" />
          </div>
        </div>

        <div class="ibx-editor-row">
          <div class="ibx-editor-section-label">repetición</div>
          <select class="ibx-editor-input" id="ibxedit-rep-${item.id}">
            <option value="once" ${item.rep === "once" ? "selected" : ""}>una vez</option>
            <option value="daily" ${item.rep === "daily" ? "selected" : ""}>diario</option>
            <option value="weekly" ${item.rep === "weekly" ? "selected" : ""}>semanal</option>
          </select>
        </div>

        <div class="ibx-editor-row">
          <div class="ibx-editor-section-label">notas</div>
          <textarea class="ibx-editor-notes" id="ibxedit-notes-${item.id}" placeholder="notas...">${escHtml(item.notes || "")}</textarea>
        </div>
      `;
    }

    if (type === "proyecto") {
      extraFields = `
        <div class="ibx-editor-row">
          <div class="ibx-editor-section-label">proyecto destino</div>
          <select class="ibx-editor-input" id="ibxedit-proy-${item.id}">${getProyOpts(item.proyId)}</select>
        </div>
        <div class="ibx-editor-row">
          <div class="ibx-editor-section-label">notas</div>
          <textarea class="ibx-editor-notes" id="ibxedit-notes-${item.id}" placeholder="descripción...">${escHtml(item.notes || "")}</textarea>
        </div>
      `;
    }

    if (type === "wishlist") {
      extraFields = `
        <div class="ibx-editor-row2">
          <div class="ibx-editor-row">
            <div class="ibx-editor-section-label">precio</div>
            <input class="ibx-editor-input" id="ibxedit-precio-${item.id}" value="${escAttr(item.precio || "")}" placeholder="0.00" />
          </div>
          <div class="ibx-editor-row">
            <div class="ibx-editor-section-label">link</div>
            <input class="ibx-editor-input" id="ibxedit-link-${item.id}" value="${escAttr(item.link || "")}" placeholder="https://..." />
          </div>
        </div>
        <div class="ibx-editor-row">
          <div class="ibx-editor-section-label">notas</div>
          <textarea class="ibx-editor-notes" id="ibxedit-notes-${item.id}" placeholder="notas...">${escHtml(item.notes || "")}</textarea>
        </div>
      `;
    }

    const plannerSection = ["tarea", "evento", "recordatorio"].includes(type) ? `
      <div class="ibx-editor-section">
        <div class="ibx-editor-section-label">enviar al planner</div>
        <div class="ibx-editor-row2">
          <div class="ibx-editor-row">
            <div class="ibx-editor-section-label">fecha</div>
            <input type="date" class="ibx-editor-input" id="ibxedit-date-${item.id}" value="${escAttr(item.eventDate || todayStr())}" />
          </div>
          <div class="ibx-editor-row">
            <div class="ibx-editor-section-label">bloque</div>
            <select class="ibx-editor-input" id="ibxedit-block-${item.id}">
              <option value="morning">mañana</option>
              <option value="afternoon">tarde</option>
              <option value="night">noche</option>
            </select>
          </div>
        </div>
        <button class="ibx-planner-btn" onclick="HubInbox.sendToPlanner(${item.id})">enviar al planner</button>
      </div>
    ` : "";

    return `
      <div class="ibx-editor" id="ibxedit-${item.id}">
        ${txtField}
        ${typeChips}
        ${extraFields}
        ${plannerSection}
        <div class="ibx-editor-actions">
          <button class="ibxs-act" onclick="HubInbox.closeEdit(${item.id})">cancelar</button>
          <button class="ibxs-act a-pln" onclick="HubInbox.saveEdit(${item.id})">guardar</button>
        </div>
      </div>
    `;
  }

  function buildCard(item) {
    const tag = IBX_TAGS[item.type] || IBX_TAGS.captura;
    const isDone = item.status === "procesado";

    return `
      <div class="ibxs-card ${isDone ? "processed" : ""}" id="ibxcard-${item.id}">
        <div class="ibxs-card-top">
          <button class="ibx-check ${isDone ? "done" : ""}" onclick="HubInbox.markDone(${item.id})" title="${isDone ? "restaurar" : "procesar"}">
            ${isDone ? "✓" : ""}
          </button>

          <div class="ibx-card-body" onclick="HubInbox.openEdit(${item.id})">
            <div class="ibx-card-top-row">
              <span class="ibxs-card-tag" style="color:${tag.color}; border-color:${tag.border};">
                ${tag.emoji} ${escHtml(item.type || "captura")}
              </span>
              <span class="ibxs-card-date">${fmtDate(item.time)}</span>
            </div>

            <div class="ibxs-card-text ${isDone ? "done" : ""}">
              ${escHtml(item.text || "")}
            </div>

            ${item.notes ? `<div class="ibx-card-notes">${escHtml(item.notes)}</div>` : ""}
            ${buildSubtasksMini(item)}
            ${buildPills(item)}
          </div>

          <button class="ibx-menu-btn" onclick="event.stopPropagation(); HubInbox.toggleMenu(${item.id})" title="acciones">···</button>
        </div>

        <div class="ibx-dropdown" id="ibxmenu-${item.id}">
          <button class="ibx-drop-item" onclick="HubInbox.openEdit(${item.id}); HubInbox.closeMenu(${item.id});">editar</button>
          <button class="ibx-drop-item" onclick="HubInbox.cycleTag(${item.id}); HubInbox.closeMenu(${item.id});">cambiar tipo</button>
          <button class="ibx-drop-item del" onclick="HubInbox.del(${item.id})">eliminar</button>
        </div>

        ${buildEditor(item)}
      </div>
    `;
  }

  function render() {
    const container = document.getElementById("ibxItemsList");
    if (!container) return;

    let items = getInbox();

    if (ibxFilter === "pendientes") items = items.filter(i => i.status !== "procesado");
    if (ibxFilter === "procesados") items = items.filter(i => i.status === "procesado");
    if (ibxTagFilter !== "all") items = items.filter(i => i.type === ibxTagFilter);

    if (!items.length) {
      container.innerHTML = `
        <div class="ibx-empty">
          <div class="ibx-empty-title">inbox vacío</div>
          <div class="ibx-empty-copy">captura una idea, tarea, nota o recordatorio para empezar.</div>
        </div>
      `;
      return;
    }

    container.innerHTML = items.map(buildCard).join("");
  }

  function refreshCard(id) {
    const inbox = getInbox();
    const item = inbox.find(i => i.id === id);
    const el = document.getElementById(`ibxcard-${id}`);

    if (!item || !el) {
      render();
      return;
    }

    const tmp = document.createElement("div");
    tmp.innerHTML = buildCard(item);
    el.replaceWith(tmp.firstElementChild);
  }

  function setStatusFilter(btn, filter) {
    document.querySelectorAll(".ibxs-stat").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    ibxFilter = filter;
    render();
  }

  function setTagFilter(btn, tag) {
    document.querySelectorAll(".ibxs-tag:not([data-captype]):not([data-etype])").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    ibxTagFilter = tag;
    render();
  }

  function markDone(id) {
    const inbox = getInbox();
    const it = inbox.find(i => i.id === id);
    if (!it) return;

    it.status = it.status === "procesado" ? "pendiente" : "procesado";
    saveInbox(inbox);
    updateStats();
    refreshCard(id);
    window.HubDashboard?.renderDashInbox?.();
    showToast(it.status === "procesado" ? "procesado" : "restaurado");
  }

  function toggleMenu(id) {
    const menu = document.getElementById(`ibxmenu-${id}`);
    if (!menu) return;

    const isOpen = menu.classList.contains("open");
    document.querySelectorAll(".ibx-dropdown.open").forEach(m => m.classList.remove("open"));
    if (!isOpen) menu.classList.add("open");
  }

  function closeMenu(id) {
    document.getElementById(`ibxmenu-${id}`)?.classList.remove("open");
  }

  document.addEventListener("click", () => {
    document.querySelectorAll(".ibx-dropdown.open").forEach(m => m.classList.remove("open"));
  });

  function openEdit(id) {
    document.querySelectorAll(".ibx-editor.open").forEach(e => {
      if (e.id !== `ibxedit-${id}`) e.classList.remove("open");
    });
    document.querySelectorAll(".ibx-dropdown.open").forEach(m => m.classList.remove("open"));

    const el = document.getElementById(`ibxedit-${id}`);
    if (!el) return;
    el.classList.toggle("open");

    if (el.classList.contains("open")) {
      setTimeout(() => document.getElementById(`ibxedit-txt-${id}`)?.focus(), 50);
    }
  }

  function closeEdit(id) {
    document.getElementById(`ibxedit-${id}`)?.classList.remove("open");
  }

  function editSelType(btn, id, type) {
    document.querySelectorAll(`[data-etype][data-eid="${id}"]`).forEach(b => {
      b.classList.remove("active");
      b.style.color = "";
      b.style.borderColor = "";
      b.style.background = "";
    });

    const tg = IBX_TAGS[type];
    btn.classList.add("active");
    btn.style.color = tg.color;
    btn.style.borderColor = tg.border;
    btn.style.background = "var(--s2)";
  }

  function addEditSub(id) {
    const input = document.getElementById(`ibxedit-sub-input-${id}`);
    const txt = input?.value.trim();
    if (!txt) return;

    const inbox = getInbox();
    const it = inbox.find(i => i.id === id);
    if (!it) return;

    if (!it.subtasks) it.subtasks = [];
    it.subtasks.push({ text: txt, done: false });
    saveInbox(inbox);

    refreshCard(id);
    openEdit(id);
  }

  function toggleEditSub(id, si) {
    const inbox = getInbox();
    const it = inbox.find(i => i.id === id);
    if (!it?.subtasks?.[si]) return;

    it.subtasks[si].done = !it.subtasks[si].done;
    saveInbox(inbox);
    refreshCard(id);
    openEdit(id);
  }

  function delEditSub(id, si) {
    const inbox = getInbox();
    const it = inbox.find(i => i.id === id);
    if (!it?.subtasks) return;

    it.subtasks.splice(si, 1);
    saveInbox(inbox);
    refreshCard(id);
    openEdit(id);
  }

  function toggleSub(id, si) {
    const inbox = getInbox();
    const it = inbox.find(i => i.id === id);
    if (!it?.subtasks?.[si]) return;

    it.subtasks[si].done = !it.subtasks[si].done;
    saveInbox(inbox);
    refreshCard(id);
  }

  function cycleTag(id) {
    const inbox = getInbox();
    const it = inbox.find(i => i.id === id);
    if (!it) return;

    const idx = TAG_CYCLE.indexOf(it.type || "captura");
    it.type = TAG_CYCLE[(idx + 1) % TAG_CYCLE.length];
    saveInbox(inbox);
    refreshCard(id);
  }

  function saveEdit(id) {
    const inbox = getInbox();
    const it = inbox.find(i => i.id === id);
    if (!it) return;

    const txt = document.getElementById(`ibxedit-txt-${id}`)?.value.trim();
    if (!txt) return;

    const typeBtn = document.querySelector(`[data-etype][data-eid="${id}"].active`);
    if (typeBtn) it.type = typeBtn.dataset.etype;

    it.text = txt;
    it.notes = document.getElementById(`ibxedit-notes-${id}`)?.value ?? it.notes;
    it.prio = document.getElementById(`ibxedit-prio-${id}`)?.value ?? it.prio;
    it.eventDate = document.getElementById(`ibxedit-eventDate-${id}`)?.value ?? it.eventDate;
    it.eventTime = document.getElementById(`ibxedit-timeStart-${id}`)?.value ?? it.eventTime;
    it.timeEnd = document.getElementById(`ibxedit-timeEnd-${id}`)?.value ?? it.timeEnd;
    it.lugar = document.getElementById(`ibxedit-lugar-${id}`)?.value ?? it.lugar;
    it.rep = document.getElementById(`ibxedit-rep-${id}`)?.value ?? it.rep;
    it.precio = document.getElementById(`ibxedit-precio-${id}`)?.value ?? it.precio;
    it.link = document.getElementById(`ibxedit-link-${id}`)?.value ?? it.link;

    const metaSel = document.getElementById(`ibxedit-meta-${id}`);
    if (metaSel) {
      it.metaId = metaSel.value;
      const meta = getMetas().find(m => String(m.id) === String(it.metaId));
      it.metaNombre = meta ? (meta.nombre || "") : "";
    }

    const proySel = document.getElementById(`ibxedit-proy-${id}`);
    if (proySel) {
      it.proyId = proySel.value;
      const p = getProyectos().find(pr => String(pr.id) === String(it.proyId));
      it.proyNombre = p ? (p.nombre || p.name || p.title || "") : "";
    }

    saveInbox(inbox);
    refreshCard(id);
    updateStats();
    window.HubDashboard?.renderDashInbox?.();
    showToast("guardado");
  }

  function sendToPlanner(id) {
    const inbox = getInbox();
    const it = inbox.find(i => i.id === id);
    if (!it) return;

    const dateVal =
      document.getElementById(`ibxedit-date-${id}`)?.value ||
      document.getElementById(`ibxedit-eventDate-${id}`)?.value ||
      todayStr();

    const block = document.getElementById(`ibxedit-block-${id}`)?.value || "morning";

    const state = lg("appState", {});
    if (!state.plannerByDate) state.plannerByDate = {};
    if (!state.plannerByDate[dateVal]) {
      state.plannerByDate[dateVal] = { morning: [], afternoon: [], night: [] };
    }

    state.plannerByDate[dateVal][block].push({
      id: Date.now(),
      text: it.text,
      type: it.type === "evento" ? "evento" : "tarea",
      prio: it.prio || "media",
      done: false,
      tags: [],
      subtasks: it.subtasks || [],
      notes: it.notes || "",
      metaId: it.metaId || "",
      metaNombre: it.metaNombre || "",
      proyId: it.proyId || "",
      proyNombre: it.proyNombre || ""
    });

    ls("appState", state);

    it.status = "procesado";
    saveInbox(inbox);

    updateStats();
    refreshCard(id);
    window.HubDashboard?.renderDashInbox?.();
    window.HubDashboard?.renderDashPlanner?.();
    showToast("enviado al planner");
  }

  function del(id) {
    const inbox = getInbox().filter(i => i.id !== id);
    saveInbox(inbox);
    updateStats();

    const el = document.getElementById(`ibxcard-${id}`);
    if (el) el.remove();

    if (!document.querySelector("#ibxItemsList .ibxs-card")) render();

    window.HubDashboard?.renderDashInbox?.();
    showToast("eliminado");
  }

  function refresh() {
    updateStats();
    render();
  }

  function init() {
    ibxFilter = "pendientes";
    ibxTagFilter = "all";
    renderCaptureForm();
    updateStats();
    render();
  }

  return {
    init,
    refresh,
    setStatusFilter,
    setTagFilter,
    addCapture,
    selCaptureType,
    markDone,
    toggleMenu,
    closeMenu,
    openEdit,
    closeEdit,
    editSelType,
    saveEdit,
    addEditSub,
    toggleEditSub,
    delEditSub,
    toggleSub,
    cycleTag,
    sendToPlanner,
    del
  };
})();