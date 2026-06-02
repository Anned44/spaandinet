/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   ORBS-CONTROL-PANEL.JS
   Panel visual para controlar los orbs en tiempo real
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

(function() {
  'use strict';

  // Esperar a que HeroOrbs esté disponible
  function initControlPanel() {
    if (!window.HeroOrbs) {
      console.warn('[OrbsPanel] HeroOrbs not yet loaded, retrying...');
      setTimeout(initControlPanel, 500);
      return;
    }

    console.log('[OrbsPanel] Creating control panel...');

    // Crear contenedor del panel
    const panel = document.createElement('div');
    panel.id = 'orbs-control-panel';
    panel.innerHTML = `
      <div class="orbs-panel-header">
        <span class="orbs-panel-title">⚙ Orbs</span>
        <button class="orbs-panel-close" title="Cerrar panel">✕</button>
      </div>
      
      <div class="orbs-panel-content">
        <div class="orbs-control-group">
          <label for="orbsCount">Count</label>
          <div class="orbs-input-wrapper">
            <input type="range" id="orbsCount" min="5" max="20" value="12" class="orbs-slider">
            <span class="orbs-value-display" id="orbsCountDisplay">12</span>
          </div>
        </div>

        <div class="orbs-control-group">
          <label for="orbsSpeed">Speed</label>
          <div class="orbs-input-wrapper">
            <input type="range" id="orbsSpeed" min="0.002" max="0.01" step="0.001" value="0.005" class="orbs-slider">
            <span class="orbs-value-display" id="orbsSpeedDisplay">0.005</span>
          </div>
        </div>

        <div class="orbs-control-group">
          <label for="orbsOpacity">Opacity</label>
          <div class="orbs-input-wrapper">
            <input type="range" id="orbsOpacity" min="0.3" max="1" step="0.05" value="0.98" class="orbs-slider">
            <span class="orbs-value-display" id="orbsOpacityDisplay">0.98</span>
          </div>
        </div>

        <button id="orbsReset" class="orbs-btn-reset">↺ Reset</button>
      </div>
    `;

    // Estilos del panel
    const style = document.createElement('style');
    style.textContent = `
      #orbs-control-panel {
        position: fixed;
        bottom: 20px;
        right: 20px;
        width: 280px;
        background: rgba(18, 15, 26, 0.95);
        border: 1px solid rgba(180, 140, 220, 0.2);
        border-radius: 12px;
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4), 0 0 32px rgba(155, 122, 184, 0.1);
        backdrop-filter: blur(12px);
        z-index: 999;
        font-family: 'IBM Plex Mono', monospace;
        color: #d4cfe0;
        font-size: 12px;
      }

      .orbs-panel-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 12px 14px;
        border-bottom: 1px solid rgba(180, 140, 220, 0.1);
        font-size: 11px;
        text-transform: uppercase;
        letter-spacing: 0.12em;
      }

      .orbs-panel-title {
        color: #9b7ab8;
        font-weight: 500;
      }

      .orbs-panel-close {
        background: none;
        border: none;
        color: #8a7a9a;
        cursor: pointer;
        font-size: 16px;
        padding: 0;
        width: 20px;
        height: 20px;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: color 0.2s;
      }

      .orbs-panel-close:hover {
        color: #d4cfe0;
      }

      .orbs-panel-content {
        padding: 14px;
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      .orbs-control-group {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }

      .orbs-control-group label {
        font-size: 10px;
        text-transform: uppercase;
        letter-spacing: 0.1em;
        color: #8a7a9a;
      }

      .orbs-input-wrapper {
        display: flex;
        gap: 8px;
        align-items: center;
      }

      .orbs-slider {
        flex: 1;
        height: 4px;
        border-radius: 2px;
        background: linear-gradient(90deg, rgba(155, 122, 184, 0.2), rgba(155, 122, 184, 0.4));
        border: none;
        outline: none;
        -webkit-appearance: none;
        appearance: none;
        cursor: pointer;
      }

      .orbs-slider::-webkit-slider-thumb {
        -webkit-appearance: none;
        appearance: none;
        width: 12px;
        height: 12px;
        border-radius: 50%;
        background: linear-gradient(135deg, #9b7ab8, #c8965a);
        cursor: pointer;
        box-shadow: 0 0 8px rgba(155, 122, 184, 0.6);
        transition: box-shadow 0.2s;
      }

      .orbs-slider::-webkit-slider-thumb:hover {
        box-shadow: 0 0 12px rgba(155, 122, 184, 0.9);
      }

      .orbs-slider::-moz-range-thumb {
        width: 12px;
        height: 12px;
        border-radius: 50%;
        background: linear-gradient(135deg, #9b7ab8, #c8965a);
        cursor: pointer;
        border: none;
        box-shadow: 0 0 8px rgba(155, 122, 184, 0.6);
        transition: box-shadow 0.2s;
      }

      .orbs-slider::-moz-range-thumb:hover {
        box-shadow: 0 0 12px rgba(155, 122, 184, 0.9);
      }

      .orbs-value-display {
        min-width: 45px;
        text-align: right;
        color: #9b7ab8;
        font-weight: 500;
      }

      .orbs-btn-reset {
        background: rgba(155, 122, 184, 0.15);
        border: 1px solid rgba(155, 122, 184, 0.3);
        color: #9b7ab8;
        padding: 8px 12px;
        border-radius: 6px;
        cursor: pointer;
        font-family: 'IBM Plex Mono', monospace;
        font-size: 11px;
        text-transform: uppercase;
        letter-spacing: 0.1em;
        transition: all 0.2s;
        margin-top: 4px;
      }

      .orbs-btn-reset:hover {
        background: rgba(155, 122, 184, 0.3);
        border-color: rgba(155, 122, 184, 0.6);
        color: #ede5f5;
      }

      .orbs-btn-reset:active {
        transform: scale(0.98);
      }

      @media (max-width: 640px) {
        #orbs-control-panel {
          width: 240px;
          bottom: 12px;
          right: 12px;
          font-size: 11px;
        }
      }
    `;

    document.head.appendChild(style);
    document.body.appendChild(panel);

    // Referencias a elementos
    const countSlider = document.getElementById('orbsCount');
    const speedSlider = document.getElementById('orbsSpeed');
    const opacitySlider = document.getElementById('orbsOpacity');
    const countDisplay = document.getElementById('orbsCountDisplay');
    const speedDisplay = document.getElementById('orbsSpeedDisplay');
    const opacityDisplay = document.getElementById('orbsOpacityDisplay');
    const resetBtn = document.getElementById('orbsReset');
    const closeBtn = document.querySelector('.orbs-panel-close');
    const canvas = document.getElementById('heroCanvas');

    // Valores por defecto
    const defaults = {
      count: 12,
      speed: 0.005,
      opacity: 0.98
    };

    // Cargar valores guardados
    function loadSettings() {
      const saved = localStorage.getItem('orbsSettings');
      if (saved) {
        try {
          const settings = JSON.parse(saved);
          countSlider.value = settings.count || defaults.count;
          speedSlider.value = settings.speed || defaults.speed;
          opacitySlider.value = settings.opacity || defaults.opacity;
          updateDisplay();
          applySettings();
        } catch (e) {
          console.error('[OrbsPanel] Error loading settings:', e);
        }
      }
    }

    // Guardar valores
    function saveSettings() {
      const settings = {
        count: parseInt(countSlider.value),
        speed: parseFloat(speedSlider.value),
        opacity: parseFloat(opacitySlider.value)
      };
      localStorage.setItem('orbsSettings', JSON.stringify(settings));
    }

    // Actualizar displays
    function updateDisplay() {
      countDisplay.textContent = countSlider.value;
      speedDisplay.textContent = parseFloat(speedSlider.value).toFixed(3);
      opacityDisplay.textContent = parseFloat(opacitySlider.value).toFixed(2);
    }

    // Aplicar cambios - AHORA REALMENTE FUNCIONA
    function applySettings() {
      const count = parseInt(countSlider.value);
      const speed = parseFloat(speedSlider.value);
      const opacity = parseFloat(opacitySlider.value);

      console.log('[OrbsPanel] Applying settings:', { count, speed, opacity });

      // Actualizar HeroOrbs - REALMENTE REGENERA ORBS
      window.HeroOrbs.setCount(count);
      window.HeroOrbs.setSpeed(speed);

      // Aplicar opacidad al canvas
      if (canvas) {
        canvas.style.opacity = opacity;
      }

      saveSettings();
    }

    // Event listeners
    countSlider.addEventListener('input', () => {
      updateDisplay();
      applySettings();
    });

    speedSlider.addEventListener('input', () => {
      updateDisplay();
      applySettings();
    });

    opacitySlider.addEventListener('input', () => {
      updateDisplay();
      applySettings();
    });

    resetBtn.addEventListener('click', () => {
      countSlider.value = defaults.count;
      speedSlider.value = defaults.speed;
      opacitySlider.value = defaults.opacity;
      updateDisplay();
      applySettings();
      console.log('[OrbsPanel] Settings reset to defaults');
    });

    closeBtn.addEventListener('click', () => {
      panel.style.opacity = '0';
      panel.style.pointerEvents = 'none';
      panel.style.transition = 'opacity 0.3s';
      setTimeout(() => {
        panel.style.display = 'none';
      }, 300);
      localStorage.setItem('orbsPanelHidden', 'true');
    });

    // Cargar configuración guardada
    loadSettings();

    console.log('[OrbsPanel] ✅ Control panel initialized and working');
  }

  // Inicializar cuando el DOM esté listo
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initControlPanel);
  } else {
    setTimeout(initControlPanel, 100);
  }

})();