/* =========================================================================
 * Tutorial interactivo con cuadros de diálogo para Juegos de Estrategia
 * 100% offline, ligero y adaptable a cualquier juego de la carpeta juegos/.
 * ========================================================================= */
(function () {
  'use strict';

  function injectStyles() {
    if (document.getElementById('strat-tut-styles')) return;
    const style = document.createElement('style');
    style.id = 'strat-tut-styles';
    style.textContent = `
      .tut-backdrop {
        position: fixed;
        inset: 0;
        background: rgba(8, 12, 20, 0.72);
        z-index: 9990;
        animation: tutFade 0.18s ease-out;
      }
      @keyframes tutFade { from { opacity: 0; } to { opacity: 1; } }
      .tut-highlight-el {
        position: relative;
        z-index: 9995 !important;
        pointer-events: none !important;
        outline: 4px solid #fde047 !important;
        outline-offset: 4px;
        border-radius: 10px;
      }
      .tut-modal-layer {
        position: fixed;
        inset: 0;
        z-index: 10000;
        pointer-events: none;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
      }
      .tut-modal-layer.dock-bottom {
        align-items: flex-end;
      }
      .tut-card {
        pointer-events: auto;
        width: 100%;
        max-width: 500px;
        background: #1e293b;
        color: #f8fafc;
        border: 3px solid #f59e0b;
        border-radius: 18px;
        padding: 16px 20px;
        box-shadow: 0 20px 44px rgba(0, 0, 0, 0.65);
        font-family: "Segoe UI", system-ui, -apple-system, sans-serif;
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .tut-top {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      .tut-avatar {
        width: 48px;
        height: 48px;
        border-radius: 14px;
        background: linear-gradient(135deg, #f59e0b, #d97706);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 26px;
        flex-shrink: 0;
        box-shadow: 0 4px 0 rgba(0,0,0,0.3);
      }
      .tut-title {
        font-size: 1.08rem;
        font-weight: 800;
        color: #fde68a;
        line-height: 1.2;
      }
      .tut-step-badge {
        font-size: 0.76rem;
        color: #94a3b8;
        margin-top: 2px;
      }
      .tut-bubble {
        background: #0f172a;
        border: 1px solid #334155;
        border-radius: 12px;
        padding: 12px 14px;
        font-size: 0.94rem;
        line-height: 1.48;
        color: #e2e8f0;
      }
      .tut-bubble strong { color: #fde047; }
      .tut-dots {
        display: flex;
        justify-content: center;
        gap: 7px;
      }
      .tut-dot {
        width: 9px;
        height: 9px;
        border-radius: 50%;
        background: #475569;
        transition: transform 0.15s, background 0.15s;
      }
      .tut-dot.active {
        background: #f59e0b;
        transform: scale(1.25);
      }
      .tut-actions {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .tut-btn {
        font-family: inherit;
        font-size: 0.88rem;
        font-weight: 700;
        padding: 8px 14px;
        border-radius: 9px;
        border: 1px solid #475569;
        background: #334155;
        color: #f8fafc;
        cursor: pointer;
      }
      .tut-btn:hover:not(:disabled) { background: #475569; }
      .tut-btn:disabled { opacity: 0.4; cursor: not-allowed; }
      .tut-btn.primary {
        background: #f59e0b;
        border-color: #fbbf24;
        color: #1e1b18;
      }
      .tut-btn.primary:hover { background: #fbbf24; }
    `;
    document.head.appendChild(style);
  }

  window.initGameTutorial = function initGameTutorial({ buttonId, gameTitle, avatar = '🦊', steps = [] }) {
    injectStyles();
    let idx = 0;
    let backdrop = null;
    let modalLayer = null;
    let prevHighlighted = null;

    function clearHighlight() {
      if (prevHighlighted) {
        prevHighlighted.classList.remove('tut-highlight-el');
        prevHighlighted = null;
      }
    }

    function onKeyDown(e) {
      if (e.key === 'Escape') close();
    }

    function close() {
      clearHighlight();
      document.removeEventListener('keydown', onKeyDown);
      if (backdrop) { backdrop.remove(); backdrop = null; }
      if (modalLayer) { modalLayer.remove(); modalLayer = null; }
    }

    function renderStep() {
      clearHighlight();
      const step = steps[idx];
      if (!step) return close();

      let hasHighlight = false;
      if (step.highlight) {
        const target = document.querySelector(step.highlight);
        if (target) {
          target.classList.add('tut-highlight-el');
          prevHighlighted = target;
          hasHighlight = true;
        }
      }
      modalLayer.classList.toggle('dock-bottom', hasHighlight);

      const dotsHtml = steps
        .map((_, i) => `<span class="tut-dot ${i === idx ? 'active' : ''}"></span>`)
        .join('');

      const isLast = idx === steps.length - 1;
      modalLayer.innerHTML = `
        <div class="tut-card" role="dialog" aria-modal="true" aria-label="Tutorial de ${gameTitle}">
          <div class="tut-top">
            <div class="tut-avatar" aria-hidden="true">${step.icon || avatar}</div>
            <div>
              <div class="tut-title">${step.title || gameTitle}</div>
              <div class="tut-step-badge">Paso ${idx + 1} de ${steps.length}</div>
            </div>
          </div>
          <div class="tut-bubble">${step.text}</div>
          <div class="tut-dots">${dotsHtml}</div>
          <div class="tut-actions">
            <button type="button" class="tut-btn" id="tutPrev" ${idx === 0 ? 'disabled' : ''}>← Anterior</button>
            <button type="button" class="tut-btn" id="tutClose">Cerrar</button>
            <button type="button" class="tut-btn primary" id="tutNext">${isLast ? '¡A jugar! 🎮' : 'Siguiente →'}</button>
          </div>
        </div>
      `;

      modalLayer.querySelector('#tutPrev').onclick = () => {
        if (idx > 0) { idx--; renderStep(); }
      };
      modalLayer.querySelector('#tutClose').onclick = close;
      modalLayer.querySelector('#tutNext').onclick = () => {
        if (isLast) {
          close();
          if (typeof step.onFinish === 'function') step.onFinish();
        } else {
          idx++;
          renderStep();
        }
      };
    }

    function open() {
      close();
      idx = 0;
      backdrop = document.createElement('div');
      backdrop.className = 'tut-backdrop';
      backdrop.onclick = close;
      modalLayer = document.createElement('div');
      modalLayer.className = 'tut-modal-layer';
      document.body.append(backdrop, modalLayer);
      document.addEventListener('keydown', onKeyDown);
      renderStep();
    }

    const btn = document.getElementById(buttonId);
    if (btn) btn.addEventListener('click', open);
    return { open, close };
  };
})();
