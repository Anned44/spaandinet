/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   HERO-ORBS.JS — Andy.net v3
   Canvas-based animated orbs background para .hero
   Improved spacing, size variation, and visual depth
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

(function() {
  'use strict';

  // Config mejorada con más orbs y mejor distribución
  const CONFIG = {
    mobile: { 
      count: 8, 
      speed: 0.005,
      sizeRange: [40, 140],
      speedRange: { min: 0.08, max: 0.18 }
    },
    desktop: { 
      count: 12,
      speed: 0.005,
      sizeRange: [50, 180],
      speedRange: { min: 0.12, max: 0.22 }
    }
  };

  // Palette mejorada con colores más coherentes al portal
  const HUE_PALETTE = [
    { hue: 260, sat: 35 },   // Muse - púrpura
    { hue: 280, sat: 32 },   // Púrpura más profundo
    { hue: 245, sat: 38 },   // Azul-púrpura
    { hue: 300, sat: 30 },   // Magenta suave
    { hue: 255, sat: 35 },   // Azul
    { hue: 275, sat: 33 },   // Medio púrpura
  ];

  // Estado global
  let canvas = null;
  let ctx = null;
  let orbs = [];
  let t = 0;
  let animationId = null;

  // ── Crear orb individual con mejor distribución ──
  function createOrb(width, height, config) {
    // Distribuir más uniformemente por toda la pantalla
    const gridSize = Math.ceil(Math.sqrt(config.count));
    const cellWidth = width / gridSize;
    const cellHeight = height / gridSize;
    
    const gridX = Math.floor(Math.random() * gridSize);
    const gridY = Math.floor(Math.random() * gridSize);
    
    const x = gridX * cellWidth + Math.random() * cellWidth;
    const y = gridY * cellHeight + Math.random() * cellHeight;
    
    const [minSize, maxSize] = config.sizeRange;
    const size = Math.random() * (maxSize - minSize) + minSize;
    
    const colorData = HUE_PALETTE[Math.floor(Math.random() * HUE_PALETTE.length)];

    return {
      x: x,
      y: y,
      r: size,
      phase: Math.random() * Math.PI * 2,
      dx: (Math.random() - 0.5) * config.speedRange.max,
      dy: (Math.random() - 0.5) * config.speedRange.min,
      hue: colorData.hue,
      sat: colorData.sat,
      depth: Math.random() * 0.6 + 0.4,
      speedMultiplier: Math.random() * 0.7 + 0.6
    };
  }

  // ── Obtener config según viewport ──
  function getConfig() {
    return window.innerWidth < 640 ? CONFIG.mobile : CONFIG.desktop;
  }

  // ── Renderizar orb individual ──
  function drawOrb(orb, t, canvasWidth, canvasHeight) {
    // Actualizar posición con variación de velocidad
    orb.x += orb.dx * orb.speedMultiplier;
    orb.y += orb.dy * orb.speedMultiplier;

    // Wrap around edges
    const padding = orb.r * 2;
    if (orb.x < -padding) orb.x = canvasWidth + padding;
    if (orb.x > canvasWidth + padding) orb.x = -padding;
    if (orb.y < -padding) orb.y = canvasHeight + padding;
    if (orb.y > canvasHeight + padding) orb.y = -padding;

    // Calcular tamaño y opacidad (pulsante suave)
    const pulsation = 0.85 + 0.15 * Math.sin(t * 0.8 + orb.phase);
    const radius = orb.r * pulsation;
    
    // Opacidad basada en depth
    const baseAlpha = 0.04 + 0.025 * Math.sin(t + orb.phase);
    const alpha = baseAlpha * orb.depth;

    // Gradient principal
    const gradient = ctx.createRadialGradient(
      orb.x - radius * 0.4,
      orb.y - radius * 0.4,
      radius * 0.05,
      orb.x,
      orb.y,
      radius * 1.1
    );

    gradient.addColorStop(0, `hsla(${orb.hue},${orb.sat + 15}%,82%,${alpha * 2.8})`);
    gradient.addColorStop(0.3, `hsla(${orb.hue},${orb.sat}%,60%,${alpha * 1.8})`);
    gradient.addColorStop(0.6, `hsla(${orb.hue + 20},${orb.sat - 5}%,45%,${alpha * 0.8})`);
    gradient.addColorStop(1, `hsla(${orb.hue},${orb.sat}%,25%,0)`);

    ctx.beginPath();
    ctx.arc(orb.x, orb.y, radius, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();

    // Highlight
    const highlight = ctx.createRadialGradient(
      orb.x - radius * 0.35,
      orb.y - radius * 0.35,
      0,
      orb.x - radius * 0.35,
      orb.y - radius * 0.35,
      radius * 0.5
    );

    highlight.addColorStop(0, `rgba(255,255,255,${alpha * 0.9})`);
    highlight.addColorStop(1, `rgba(255,255,255,0)`);

    ctx.beginPath();
    ctx.arc(orb.x, orb.y, radius, 0, Math.PI * 2);
    ctx.fillStyle = highlight;
    ctx.fill();

    // Glow ring
    ctx.beginPath();
    ctx.arc(orb.x, orb.y, radius * 0.95, 0, Math.PI * 2);
    ctx.strokeStyle = `hsla(${orb.hue},${orb.sat}%,50%,${alpha * 0.3})`;
    ctx.lineWidth = 0.5;
    ctx.stroke();
  }

  // ── Regenerar orbs ──
  function regenerateOrbs() {
    if (!canvas) return;
    const config = getConfig();
    orbs = Array.from({ length: config.count }, () =>
      createOrb(canvas.width, canvas.height, config)
    );
    console.log('[HeroOrbs] Regenerated', config.count, 'orbs');
  }

  // ── Inicializar canvas ──
  function initHeroOrbs() {
    console.log('[HeroOrbs] Starting initialization...');
    
    canvas = document.getElementById('heroCanvas');
    if (!canvas) {
      console.error('[HeroOrbs] ❌ Canvas element #heroCanvas not found');
      return false;
    }

    ctx = canvas.getContext('2d');
    if (!ctx) {
      console.error('[HeroOrbs] ❌ Could not get 2D context');
      return false;
    }

    const hero = canvas.parentElement;
    if (!hero) {
      console.error('[HeroOrbs] ❌ Canvas has no parent element');
      return false;
    }

    console.log('[HeroOrbs] ✅ Elements found:', {
      canvas: canvas.id,
      hero: hero.className,
      width: hero.offsetWidth,
      height: hero.offsetHeight
    });

    // Resize listener
    function resizeCanvas() {
      canvas.width = hero.offsetWidth;
      canvas.height = hero.offsetHeight;
      console.log('[HeroOrbs] Canvas resized to', canvas.width, '×', canvas.height);
      regenerateOrbs();
    }

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Crear orbs iniciales
    regenerateOrbs();

    // Animation loop
    function animate() {
      if (!canvas.width || !canvas.height) {
        animationId = requestAnimationFrame(animate);
        return;
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      const config = getConfig();
      t += config.speed;

      orbs.forEach(orb => drawOrb(orb, t, canvas.width, canvas.height));

      animationId = requestAnimationFrame(animate);
    }

    animate();
    console.log('[HeroOrbs] ✅ Animation started');
    return true;
  }

  // ── Trigger initialization ──
  function tryInit() {
    if (document.readyState === 'loading') {
      console.log('[HeroOrbs] Waiting for DOMContentLoaded...');
      document.addEventListener('DOMContentLoaded', initHeroOrbs);
    } else {
      console.log('[HeroOrbs] DOM already loaded, initializing now...');
      initHeroOrbs();
    }
  }

  // Run immediately
  tryInit();

  // Exportar para debug/control
  window.HeroOrbs = {
    init: initHeroOrbs,
    config: CONFIG,
    palette: HUE_PALETTE,
    debug: true,
    // Control en tiempo real - AHORA FUNCIONA
    setCount: function(count) {
      const isMobile = window.innerWidth < 640;
      if (isMobile) {
        CONFIG.mobile.count = count;
      } else {
        CONFIG.desktop.count = count;
      }
      regenerateOrbs();
      console.log('[HeroOrbs] Count updated to', count);
    },
    setSpeed: function(speed) {
      CONFIG.desktop.speed = speed;
      CONFIG.mobile.speed = speed;
      console.log('[HeroOrbs] Speed updated to', speed);
    },
    regenerate: regenerateOrbs,
    getOrbs: () => orbs,
    getCanvas: () => canvas
  };

  console.log('[HeroOrbs] Script loaded. Available as window.HeroOrbs');

})();