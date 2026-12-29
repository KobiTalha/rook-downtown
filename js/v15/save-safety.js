'use strict';
/* ============================================================================
   ROOK: DINO STREETS — v15.0.0 SAVE SAFETY & NON-BLOCKING RECOVERY
   - Subtle non-blocking autosave indicator pill (never blocks input)
   - Corrupt-slot JSON detection on boot and slot switches
   - Non-blocking recovery banner restoring from rolling V13 snapshots
   - Graceful fallback (zero native browser dialogs, zero crashes if recovery fails)
   - 100% backward-compatible with ROOK10 / ROOK9 / ROOK8 save codes
   ============================================================================ */
(function (R) {
  if (!R) return;

  const JSON_SLOT_KEYS = [
    'rook_dino_board', 'rook_dino_medals', 'rook_dino_stats',
    'rook_v7_skills', 'rook_v7_charms', 'rook_v7_palettes',
    'rook_v7_achievements', 'rook_v7_lore', 'rook_v7_seen',
    'rook_v7_timeattack', 'rook_v8_stage_records',
    'rook_v8_hero_mastery', 'rook_v8_weapon_mastery',
    'rook_v8_profile', 'rook_v8_endings', 'rook_v9_story',
    'rook_v9_nemesis', 'rook_v9_runs', 'rook_v9_tips_seen',
    'rook_v9_touch_layout', 'rook_dino_settings'
  ];

  const style = document.createElement('style');
  style.textContent = `
  #v15-autosave{position:fixed;z-index:9997;bottom:max(10px,env(safe-area-inset-bottom));right:max(12px,env(safe-area-inset-right));transform:translateY(12px);opacity:0;pointer-events:none;background:rgba(6,78,59,.92);color:#ecfdf5;border:1px solid #4ade80;border-radius:999px;padding:4px 12px;font:bold 10px/1.3 monospace;letter-spacing:.06em;box-shadow:0 6px 20px rgba(0,0,0,.45);transition:opacity .2s ease,transform .2s ease}
  #v15-autosave.show{opacity:1;transform:translateY(0)}
  @media (orientation:portrait){body.touch #v15-autosave{right:auto;left:50%;bottom:186px;transform:translate(-50%,10px)}body.touch #v15-autosave.show{transform:translate(-50%,0)}}
  @media (max-height:540px) and (orientation:landscape){body.touch #v15-autosave{bottom:auto;right:auto;top:max(8px,env(safe-area-inset-top));left:max(8px,env(safe-area-inset-left));transform:translateY(-8px)}body.touch #v15-autosave.show{transform:translateY(0)}}
  #v15-autosave.warn{background:rgba(127,29,29,.94);border-color:#f87171;color:#fee2e2}
  #v15-recovery{position:fixed;z-index:10002;left:50%;bottom:max(14px,env(safe-area-inset-bottom));transform:translateX(-50%);width:min(94vw,540px);background:rgba(9,13,26,.97);color:#f8fafc;border:2px solid #f59e0b;border-radius:14px;padding:14px 16px;font:12px/1.45 monospace;box-shadow:0 18px 60px rgba(0,0,0,.8);display:none;flex-direction:column;gap:10px}
  #v15-recovery.show{display:flex}
  #v15-recovery .rec-head{color:#fde047;font-weight:900;font-size:13px;letter-spacing:.05em}
  #v15-recovery .rec-msg{color:#e2e8f0;font-size:11px}
  #v15-recovery .rec-actions{display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end}
  #v15-recovery button{min-height:42px;min-width:48px;padding:8px 12px;border-radius:8px;border:1.5px solid #64748b;background:#1e293b;color:#f8fafc;font:bold 11px monospace;cursor:pointer}
  body.touch #v15-recovery button{min-height:48px;min-width:48px}
  #v15-recovery .rec-primary{background:#15803d;border-color:#4ade80;color:#ffffff}
  #v15-recovery .rec-warn{background:#991b1b;border-color:#f87171;color:#ffffff}`;
  document.head.appendChild(style);

  const pill = document.createElement('div');
  pill.id = 'v15-autosave';
  pill.setAttribute('role', 'status');
  pill.setAttribute('aria-live', 'polite');
  document.body.appendChild(pill);

  const banner = document.createElement('section');
  banner.id = 'v15-recovery';
  banner.setAttribute('role', 'alert');
  banner.setAttribute('aria-label', 'Save Recovery');
  banner.innerHTML =
    '<div class="rec-head" id="v15-rec-head">SAVE INTEGRITY CHECK</div>' +
    '<div class="rec-msg" id="v15-rec-msg"></div>' +
    '<div class="rec-actions" id="v15-rec-actions"></div>';
  document.body.appendChild(banner);

  let pillTimer = 0;
  let lastCorrupt = [];

  function pulse(text, isWarn) {
    try {
      const slot = R.SaveManager && R.SaveManager.getActiveSlot ? R.SaveManager.getActiveSlot() : 1;
      pill.textContent = text || ('SAVED · SLOT ' + slot);
      pill.className = 'show' + (isWarn ? ' warn' : '');
      if (pillTimer) clearTimeout(pillTimer);
      pillTimer = setTimeout(() => {
        pill.className = '';
      }, isWarn ? 3200 : 1700);
    } catch (_) {}
  }

  function inspectSlot(slotOverride) {
    const corrupt = [];
    let prevSlot = null;
    try {
      if (slotOverride != null && R.store && R.store.getSlot && R.store.setSlot) {
        prevSlot = R.store.getSlot();
        R.store.setSlot(slotOverride);
      }
      for (const k of JSON_SLOT_KEYS) {
        const raw = R.store ? R.store.get(k, null) : null;
        if (raw == null || raw === '') continue;
        try {
          JSON.parse(raw);
        } catch (_) {
          corrupt.push(k);
        }
      }
    } catch (_) {
      // Never crash during inspection
    } finally {
      if (prevSlot != null && R.store && R.store.setSlot) {
        try { R.store.setSlot(prevSlot); } catch (_) {}
      }
    }
    return corrupt;
  }

  function findBestSnapshot(slot) {
    try {
      const snaps = R.V13 && R.V13.persistence && Array.isArray(R.V13.persistence.snapshots)
        ? R.V13.persistence.snapshots
        : [];
      for (let i = 0; i < snaps.length; i++) {
        const s = snaps[i];
        if (s && s.code && typeof s.code === 'string' && s.slot === slot) {
          return { index: i, snap: s };
        }
      }
      for (let i = 0; i < snaps.length; i++) {
        const s = snaps[i];
        if (s && s.code && typeof s.code === 'string') {
          return { index: i, snap: s };
        }
      }
    } catch (_) {}
    return null;
  }

  function hideBanner() {
    banner.classList.remove('show');
  }

  function resetCorruptKeys(keys) {
    const list = Array.isArray(keys) ? keys : lastCorrupt;
    let cleared = 0;
    try {
      for (const k of list) {
        if (R.store && typeof R.store.remove === 'function') {
          R.store.remove(k);
        } else if (R.store && typeof R.store.set === 'function') {
          R.store.set(k, k.includes('board') || k.includes('achievements') || k.includes('runs') || k.includes('tips') ? '[]' : '{}');
        }
        cleared++;
      }
      if (R.Settings && R.Settings.reload) R.Settings.reload();
    } catch (_) {}
    lastCorrupt = [];
    hideBanner();
    pulse('CLEANED ' + cleared + ' CORRUPT KEY(S)', false);
    return cleared;
  }

  function recoverFromSnapshot(index) {
    try {
      if (!R.V13 || !R.V13.persistence || typeof R.V13.persistence.restore !== 'function') {
        resetCorruptKeys(lastCorrupt);
        return { ok: false, fallback: 'reset', reason: 'NO_SNAPSHOT_ENGINE' };
      }
      const res = R.V13.persistence.restore(index);
      if (res && res.ok) {
        if (R.Settings && R.Settings.reload) R.Settings.reload();
        lastCorrupt = [];
        hideBanner();
        pulse('RESTORED FROM SNAPSHOT!', false);
        return { ok: true, restored: true };
      }
      // Graceful fallback: never crash if snapshot restore fails
      resetCorruptKeys(lastCorrupt);
      pulse('SNAPSHOT INVALID · SAFE DEFAULTS LOADED', true);
      return { ok: false, fallback: 'reset', reason: (res && res.reason) || 'RESTORE_FAILED' };
    } catch (_) {
      resetCorruptKeys(lastCorrupt);
      pulse('RECOVERY FALLBACK · SAFE DEFAULTS LOADED', true);
      return { ok: false, fallback: 'reset', reason: 'EXCEPTION_CAUGHT' };
    }
  }

  function checkAndOfferRecovery() {
    const slot = R.SaveManager && R.SaveManager.getActiveSlot ? R.SaveManager.getActiveSlot() : 1;
    const corrupt = inspectSlot();
    lastCorrupt = corrupt;
    if (!corrupt.length) {
      hideBanner();
      return { ok: true, corrupt: [] };
    }
    const best = findBestSnapshot(slot);
    const head = document.getElementById('v15-rec-head');
    const msg = document.getElementById('v15-rec-msg');
    const actions = document.getElementById('v15-rec-actions');
    if (head) head.textContent = 'CORRUPT SAVE DETECTED · SLOT ' + slot;
    if (msg) {
      msg.textContent =
        'Detected ' + corrupt.length + ' damaged save key(s) (' + corrupt.slice(0, 3).join(', ') + (corrupt.length > 3 ? '...' : '') + '). ' +
        (best
          ? 'A rolling backup snapshot from ' + new Date(best.snap.at).toLocaleTimeString() + ' is available.'
          : 'No snapshot found — you can safely reset only the damaged keys without losing other progress.');
    }
    if (actions) {
      actions.replaceChildren();
      if (best) {
        const bRestore = document.createElement('button');
        bRestore.type = 'button';
        bRestore.className = 'rec-primary';
        bRestore.textContent = 'RESTORE SNAPSHOT';
        bRestore.onclick = () => recoverFromSnapshot(best.index);
        actions.appendChild(bRestore);
      }
      const bReset = document.createElement('button');
      bReset.type = 'button';
      bReset.className = 'rec-warn';
      bReset.textContent = 'RESET DAMAGED KEYS';
      bReset.onclick = () => resetCorruptKeys(corrupt);
      actions.appendChild(bReset);

      const bDismiss = document.createElement('button');
      bDismiss.type = 'button';
      bDismiss.textContent = 'DISMISS';
      bDismiss.onclick = hideBanner;
      actions.appendChild(bDismiss);
    }
    banner.classList.add('show');
    return { ok: false, corrupt, hasSnapshot: !!best, snapshotIndex: best ? best.index : -1 };
  }

  // Hook V13 rolling autosaves to display non-blocking autosave pill
  if (R.V13 && R.V13.persistence && typeof R.V13.persistence.capture === 'function') {
    const origCapture = R.V13.persistence.capture.bind(R.V13.persistence);
    R.V13.persistence.capture = function (reason) {
      let item = false;
      try {
        item = origCapture(reason);
        if (item) {
          const slot = item.slot || (R.SaveManager && R.SaveManager.getActiveSlot ? R.SaveManager.getActiveSlot() : 1);
          pulse('SAVED · SLOT ' + slot + (reason === 'mission-clear' ? ' (CLEAR)' : ''));
        }
      } catch (_) {}
      return item;
    };
  }

  // Hook SaveManager slot switch & import to inspect integrity and show subtle pill
  if (R.SaveManager) {
    if (typeof R.SaveManager.setActiveSlot === 'function') {
      const origSetSlot = R.SaveManager.setActiveSlot.bind(R.SaveManager);
      let inspecting = false;
      R.SaveManager.setActiveSlot = function (slot) {
        const res = origSetSlot(slot);
        if (!inspecting) {
          inspecting = true;
          try { checkAndOfferRecovery(); } catch (_) {}
          inspecting = false;
        }
        return res;
      };
    }
    if (typeof R.SaveManager.importCode === 'function') {
      const origImport = R.SaveManager.importCode.bind(R.SaveManager);
      R.SaveManager.importCode = function (code) {
        try {
          const res = origImport(code);
          if (res && res.ok) pulse('IMPORTED SAVE · SLOT ' + R.SaveManager.getActiveSlot());
          return res;
        } catch (_) {
          pulse('IMPORT FAILED · SAFE STATE KEPT', true);
          return { ok: false, reason: 'IMPORT_EXCEPTION' };
        }
      };
    }
  }

  // Run non-blocking integrity check on boot (never crashes even on corrupt localStorage)
  setTimeout(() => {
    try { checkAndOfferRecovery(); } catch (_) {}
  }, 150);

  R.V15 = Object.assign(R.V15 || {}, {
    version: '15.0.0',
    saveSafety: {
      version: '15.0.0',
      inspectSlot,
      checkAndOfferRecovery,
      recoverFromSnapshot,
      resetCorruptKeys,
      pulse,
      hideBanner,
      isBannerOpen: () => banner.classList.contains('show')
    }
  });
})(window.ROOK);
