import { getSpace } from './spaces.config.js';

const Shell = {
  currentSpace: 'hub',
  sidebarCollapsed: false,

  init(spaceKey = 'hub') {
    this.currentSpace = spaceKey;
    this.cache();
    this.bind();
    this.render();
  },

  cache() {
    this.root = document.documentElement;
    this.shell = document.getElementById('appShell');
    this.sidebar = document.querySelector('[data-sidebar]');
    this.sidebarToggle = document.querySelector('[data-sidebar-toggle]');
    this.spaceIcon = document.querySelector('[data-space-icon]');
    this.spaceLabel = document.querySelector('[data-space-label]');
    this.spaceTone = document.querySelector('[data-space-tone]');
    this.spaceHeading = document.querySelector('[data-space-heading]');
    this.spaceDescription = document.querySelector('[data-space-description]');
    this.spaceLinks = document.querySelectorAll('[data-go-space]');
    this.spaceLinkIcons = document.querySelectorAll('.space-link-icon');
  },

  bind() {
    if (this.sidebarToggle) {
      this.sidebarToggle.addEventListener('click', () => {
        this.toggleSidebar();
      });
    }

    this.spaceLinks.forEach((link) => {
      link.addEventListener('click', () => {
        const nextSpace = link.dataset.goSpace;
        this.setSpace(nextSpace);
      });
    });
  },

  render() {
    const space = getSpace(this.currentSpace);

    this.root.dataset.space = space.key;
    this.root.style.setProperty('--space-accent', space.accent);

    if (this.spaceIcon) this.spaceIcon.textContent = space.icon;
    if (this.spaceLabel) this.spaceLabel.textContent = space.label;
    if (this.spaceTone) this.spaceTone.textContent = space.tone;
    if (this.spaceHeading) this.spaceHeading.textContent = space.heading;
    if (this.spaceDescription) this.spaceDescription.textContent = space.description;

    this.spaceLinks.forEach((link) => {
      const isActive = link.dataset.goSpace === space.key;
      link.classList.toggle('active', isActive);
    });

    this.spaceLinks.forEach((link) => {
      const key = link.dataset.goSpace;
      const itemSpace = getSpace(key);
      const iconEl = link.querySelector('.space-link-icon');
      if (iconEl) iconEl.textContent = itemSpace.icon;
    });

    if (this.shell) {
      this.shell.classList.toggle('is-collapsed', this.sidebarCollapsed);
    }
  },

  setSpace(spaceKey) {
    this.currentSpace = spaceKey;
    this.render();
  },

  toggleSidebar() {
    this.sidebarCollapsed = !this.sidebarCollapsed;
    this.render();
  }
};

export default Shell;