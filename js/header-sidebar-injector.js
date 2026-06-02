// js/header-sidebar-injector.js

export class LayoutInjector {
  constructor(config) {
    this.config = config;
    this.navOpen = false;
  }

  /**
   * Inyectar header + sidebar en un elemento del DOM
   */
  injectAt(selector) {
    const container = document.querySelector(selector);
    if (!container) {
      console.error(`[LayoutInjector] No se encontró elemento: ${selector}`);
      return;
    }

    // Inyectar HTML
    this.injectHTML(container);

    // Guardar referencia global para handlers inline
    window.__layoutInjector__ = this;

    // Event listeners
    this.setupEventListeners();

    // Setup theme
    this.setupTheme();
  }

  /**
   * Inyectar HTML del header + sidebar
   */
  injectHTML(container) {
    const { page, title, logo, navItems, sidebarItems } = this.config;

    const headerHTML = `
      <header class="app-header" data-page="${page}">
        <div class="header-left">
          <div class="header-logo"
               onclick="location.href='index.html'"
               title="${title}">
            ${logo}
          </div>
          <span class="header-title">${title}</span>
        </div>
        
        <div class="header-right">
          <span class="autosave-indicator" id="autosaveIndicator">guardado ✓</span>
          
          <button class="theme-toggle"
                  type="button"
                  onclick="window.__layoutInjector__.toggleTheme()"
                  title="cambiar tema">
            <span class="theme-toggle-icon">○</span>
            <span class="theme-toggle-label">día</span>
          </button>
          
          <button class="global-nav-radial-btn"
                  id="nav-btn"
                  type="button"
                  onclick="window.__layoutInjector__.toggleNav()"
                  title="Navegar">
            ⟡
          </button>
          
          <div class="global-radial-menu" id="nav-menu">
            <div class="global-radial-center">◈</div>
            ${navItems
              .map(
                (item) => `
              <a class="global-radial-item ${
                item.slug === page ? "active" : ""
              }" 
                 href="${item.href}" 
                 title="${item.title}">
                ${item.icon}
              </a>`
              )
              .join("")}
          </div>
          
          <div class="global-radial-overlay"
               id="nav-overlay"
               onclick="window.__layoutInjector__.closeNav()"></div>
        </div>
      </header>
      ${this.renderSidebar(sidebarItems)}
    `;

    container.insertAdjacentHTML("afterbegin", headerHTML);

    // Color de página (para var(--page-color))
    if (this.config.color) {
      document.documentElement.style.setProperty(
        "--page-color",
        this.config.color
      );
    }
  }

  renderSidebar(sidebarItems) {
    if (!sidebarItems || !sidebarItems.length) return "";

    const itemsHTML = sidebarItems
      .map((item) => {
        if (item.separator === "before") {
          return `<div class="nav-sep"></div>`;
        }
        return `
          <button class="nav-btn ${item.active ? "active" : ""}" 
                  id="nav-${item.id}"
                  type="button"
                  onclick="HubCore?.navTo?.(this,'${item.id}')"
                  title="${item.label}">
            <span class="nav-icon">${item.icon}</span>
            <span class="nav-label">${item.label}</span>
          </button>
        `;
      })
      .join("");

    return `
      <nav class="sidebar">
        ${itemsHTML}
        <div class="nav-spacer"></div>
      </nav>
    `;
  }

  /**
   * Event listeners globales
   */
  setupEventListeners() {
    document.addEventListener("click", (e) => {
      if (
        !e.target.closest(".global-nav-radial-btn") &&
        !e.target.closest(".global-radial-menu")
      ) {
        if (this.navOpen) this.closeNav();
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && this.navOpen) {
        this.closeNav();
      }
    });
  }

  /**
   * Toggle nav radial
   */
  toggleNav() {
    this.navOpen ? this.closeNav() : this.openNav();
  }

  openNav() {
    this.navOpen = true;
    document.getElementById("nav-menu")?.classList.add("open");
    document.getElementById("nav-overlay")?.classList.add("open");
  }

  closeNav() {
    this.navOpen = false;
    document.getElementById("nav-menu")?.classList.remove("open");
    document.getElementById("nav-overlay")?.classList.remove("open");
  }

  /**
   * Theme: toggle + setup
   */
  toggleTheme() {
    const html = document.documentElement;
    const current = html.getAttribute("data-theme") || "night";
    const next = current === "night" ? "day" : "night";
    html.setAttribute("data-theme", next);
    localStorage.setItem("andy-theme", next);
    this.updateThemeLabel();
  }

  setupTheme() {
    const saved = localStorage.getItem("andy-theme") || "night";
    document.documentElement.setAttribute("data-theme", saved);
    this.updateThemeLabel();
  }

  updateThemeLabel() {
    const theme = document.documentElement.getAttribute("data-theme") || "night";
    const icon = document.querySelector(".theme-toggle-icon");
    const label = document.querySelector(".theme-toggle-label");
    if (icon) icon.textContent = theme === "day" ? "●" : "○";
    if (label) label.textContent = theme === "day" ? "noche" : "día";
  }
}