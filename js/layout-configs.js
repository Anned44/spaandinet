/**
 * Layout Configurations for each page
 *
 * Uso:
 * ────
 * import { hubConfig, studioConfig, museConfig, selfConfig, portalConfig } from "./js/layout-configs.js";
 * import { LayoutInjector } from "./js/header-sidebar-injector.js";
 *
 * const injector = new LayoutInjector(hubConfig);
 * injector.injectAt("body");
 */

// HUB PAGE
export const hubConfig = {
  page: "hub",
  title: "Hub",
  logo: "❖",
  color: "#5a7aaa",

  navItems: [
    { slug: "hub",    href: "hub.html",    title: "Hub",    icon: "❖" },
    { slug: "studio", href: "studio.html", title: "Studio", icon: "⊛" },
    { slug: "muse",   href: "muse.html",   title: "Muse",   icon: "✦" },
    { slug: "self",   href: "self.html",   title: "Self",   icon: "⊹" },
    { slug: "portal", href: "index.html",  title: "Portal", icon: "◎" }
  ],

  sidebarItems: [
    { id: "dashboard", label: "Dashboard",  icon: "⌂", active: true },
    { id: "planner",   label: "Planner",    icon: "◧" },
    { id: "inbox",     label: "Inbox",      icon: "✉︎" },
    { separator: "before" },
    { id: "metas",     label: "Metas",      icon: "◎" },
    { id: "health",    label: "Health",     icon: "✤" },
    { id: "finanzas",  label: "Finanzas",   icon: "₿" },
    { id: "diario",    label: "Diario",     icon: "✎" }
  ]
};

// STUDIO PAGE
export const studioConfig = {
  page: "studio",
  title: "Studio",
  logo: "⊛",
  color: "#c8965a",

  navItems: [
    { slug: "hub",    href: "hub.html",    title: "Hub",    icon: "❖" },
    { slug: "studio", href: "studio.html", title: "Studio", icon: "⊛" },
    { slug: "muse",   href: "muse.html",   title: "Muse",   icon: "✦" },
    { slug: "self",   href: "self.html",   title: "Self",   icon: "⊹" },
    { slug: "portal", href: "index.html",  title: "Portal", icon: "◎" }
  ],

  sidebarItems: [
    { id: "proyectos", label: "Proyectos", icon: "⊛", active: true }
  ]
};

// MUSE PAGE
export const museConfig = {
  page: "muse",
  title: "Muse",
  logo: "✦",
  color: "#9b7ab8",

  navItems: [
    { slug: "hub",    href: "hub.html",    title: "Hub",    icon: "❖" },
    { slug: "studio", href: "studio.html", title: "Studio", icon: "⊛" },
    { slug: "muse",   href: "muse.html",   title: "Muse",   icon: "✦" },
    { slug: "self",   href: "self.html",   title: "Self",   icon: "⊹" },
    { slug: "portal", href: "index.html",  title: "Portal", icon: "◎" }
  ],

  sidebarItems: [
    { id: "dashboard",  label: "Inicio",     icon: "⌂", active: true },
    { id: "moodboard",  label: "Moodboard",  icon: "📋" },
    { id: "paletas",    label: "Paletas",    icon: "◉" },
    { id: "bitacora",   label: "Bitácora",   icon: "✉︎" },
    { id: "ia",         label: "IA",         icon: "✦" },
    { id: "musica",     label: "Música",     icon: "🎵" },
    { id: "escritura",  label: "Escritura",  icon: "✎" },
    { id: "lienzo",     label: "Lienzo",     icon: "🎨" }
  ]
};

// SELF PAGE
export const selfConfig = {
  page: "self",
  title: "Self",
  logo: "⊹",
  color: "#f4a7b9",

  navItems: [
    { slug: "hub",    href: "hub.html",    title: "Hub",    icon: "❖" },
    { slug: "studio", href: "studio.html", title: "Studio", icon: "⊛" },
    { slug: "muse",   href: "muse.html",   title: "Muse",   icon: "✦" },
    { slug: "self",   href: "self.html",   title: "Self",   icon: "⊹" },
    { slug: "portal", href: "index.html",  title: "Portal", icon: "◎" }
  ],

  sidebarItems: [
    { id: "loveship", label: "Loveship", icon: "♡", active: true },
    { id: "derek",    label: "Derek",    icon: "◌" },
    { id: "anned",    label: "Anned",    icon: "◈" }
  ]
};

// PORTAL PAGE (index.html)
// Portal no usa sidebar grande por ahora, solo header/nav
export const portalConfig = {
  page: "portal",
  title: "Portal",
  logo: "◎",
  color: "#9b7ab8",

  navItems: [
    { slug: "hub",    href: "hub.html",    title: "Hub",    icon: "❖" },
    { slug: "studio", href: "studio.html", title: "Studio", icon: "⊛" },
    { slug: "muse",   href: "muse.html",   title: "Muse",   icon: "✦" },
    { slug: "self",   href: "self.html",   title: "Self",   icon: "⊹" },
    { slug: "portal", href: "index.html",  title: "Portal", icon: "◎" }
  ],

  sidebarItems: []
};