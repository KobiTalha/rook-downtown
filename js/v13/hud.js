'use strict';
/* V13 draggable supplemental HUD; hidden by default, toggleable, with inline DONE button in edit mode. */
(function (R) {
  const V = R.V13;
  if (!V) return;
  V.hud = {
    element: null,
    editing: false,
    init() {
      this.element = document.getElementById('v13-hud');
      if (!this.element) return;
      const p = (V.controls && V.controls.data && V.controls.data.hud) || {};
      this.element.style.left = (p.x != null ? p.x : 16) + 'px';
      this.element.style.top = (p.y != null ? p.y : 16) + 'px';
      this.sync();
    },
    sync() {
      if (!this.element) this.element = document.getElementById('v13-hud');
      const e = this.element;
      if (!e) return;
      const visible = !!(this.editing || (V.controls && V.controls.data && V.controls.data.showHud));
      e.classList.toggle('visible', visible);
      let doneBtn = document.getElementById('v13-hud-done');
      if (this.editing) {
        if (!doneBtn) {
          doneBtn = document.createElement('button');
          doneBtn.id = 'v13-hud-done';
          doneBtn.type = 'button';
          doneBtn.textContent = 'DONE';
          doneBtn.addEventListener('pointerdown', (ev) => ev.stopPropagation());
          doneBtn.addEventListener('click', (ev) => {
            ev.stopPropagation();
            this.edit(false);
            if (V.ui && V.ui.render) V.ui.render();
          });
          e.appendChild(doneBtn);
        }
        doneBtn.style.display = 'inline-block';
      } else if (doneBtn) {
        doneBtn.style.display = 'none';
      }
    },
    edit(on) {
      if (!this.element) this.init();
      const e = this.element;
      if (!e) return false;
      this.editing = !!on;
      e.style.pointerEvents = this.editing ? 'auto' : 'none';
      e.style.cursor = this.editing ? 'move' : 'default';
      e.style.borderColor = this.editing ? '#facc15' : '#38bdf888';
      this.sync();
      if (this.editing && !e.dataset.drag) {
        let ox = 0;
        let oy = 0;
        let dragging = false;
        e.addEventListener('pointerdown', (ev) => {
          if (!this.editing || (ev.target && ev.target.id === 'v13-hud-done')) return;
          dragging = true;
          ox = ev.clientX - e.offsetLeft;
          oy = ev.clientY - e.offsetTop;
          try { e.setPointerCapture(ev.pointerId); } catch (_) {}
        });
        e.addEventListener('pointermove', (ev) => {
          if (!this.editing || !dragging) return;
          const maxX = Math.max(20, (window.innerWidth || 960) - (e.offsetWidth || 120) - 8);
          const maxY = Math.max(20, (window.innerHeight || 540) - (e.offsetHeight || 30) - 8);
          const nx = Math.max(8, Math.min(maxX, Math.round(ev.clientX - ox)));
          const ny = Math.max(8, Math.min(maxY, Math.round(ev.clientY - oy)));
          e.style.left = nx + 'px';
          e.style.top = ny + 'px';
          V.controls.setHud({ x: nx, y: ny });
        });
        const stop = () => { dragging = false; };
        e.addEventListener('pointerup', stop);
        e.addEventListener('pointercancel', stop);
        e.dataset.drag = '1';
      }
      return true;
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(() => V.hud.init(), 0));
  else setTimeout(() => V.hud.init(), 0);
})(window.ROOK);
