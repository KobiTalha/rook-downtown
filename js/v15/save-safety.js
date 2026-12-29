'use strict';
/* ============================================================================
   ROOK: DINO STREETS — v17.0.0 SAVE SAFETY, RECOVERY & EXPORT/IMPORT MODAL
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
  @media (max-height:540px) and (orientation:landscape){body.touch #v15-autosave{bottom:auto;right:auto;top:106px;left:max(8px,env(safe-area-inset-left));transform:translateY(-8px)}body.touch #v15-autosave.show{transform:translateY(0)}}
  #v15-autosave.warn{background:rgba(127,29,29,.94);border-color:#f87171;color:#fee2e2}
  #v15-recovery{position:fixed;z-index:10002;left:50%;bottom:max(14px,env(safe-area-inset-bottom));transform:translateX(-50%);width:min(94vw,540px);background:rgba(9,13,26,.97);color:#f8fafc;border:2px solid #f59e0b;border-radius:14px;padding:14px 16px;font:12px/1.45 monospace;box-shadow:0 18px 60px rgba(0,0,0,.8);display:none;flex-direction:column;gap:10px}
  #v15-recovery.show{display:flex}
  #v15-recovery .rec-head{color:#fde047;font-weight:900;font-size:13px;letter-spacing:.05em}
  #v15-recovery .rec-msg{color:#e2e8f0;font-size:11px}
  #v15-recovery .rec-actions{display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end}
  #v15-recovery button{min-height:42px;min-width:48px;padding:8px 12px;border-radius:8px;border:1.5px solid #64748b;background:#1e293b;color:#f8fafc;font:bold 11px monospace;cursor:pointer}
  body.touch #v15-recovery button{min-height:48px;min-width:48px}
  #v15-recovery .rec-primary{background:#15803d;border-color:#4ade80;color:#ffffff}
  #v15-recovery .rec-warn{background:#991b1b;border-color:#f87171;color:#ffffff}
  #v16-save-backdrop{position:fixed;inset:0;z-index:10010;background:rgba(2,6,23,.82);display:none;align-items:center;justify-content:center;padding:max(10px,env(safe-area-inset-top)) max(10px,env(safe-area-inset-right)) max(10px,env(safe-area-inset-bottom)) max(10px,env(safe-area-inset-left))}
  #v16-save-backdrop.show{display:flex}
  #v16-save-modal{width:min(94vw,560px);max-height:90dvh;overflow-y:auto;background:#0b1224;color:#f8fafc;border:2px solid #38bdf8;border-radius:14px;padding:14px 16px;font:12px/1.45 monospace;box-shadow:0 24px 70px rgba(0,0,0,.85);display:flex;flex-direction:column;gap:10px}
  #v16-save-modal .sm-top{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
  #v16-save-modal .sm-title{color:#fde047;font-weight:900;font-size:14px;letter-spacing:.06em}
  #v16-save-modal .sm-tabs{display:flex;gap:8px;flex-wrap:wrap}
  #v16-save-modal button{min-height:48px;min-width:48px;padding:8px 14px;border-radius:9px;border:1.5px solid #475569;background:#1e293b;color:#f8fafc;font:bold 11px monospace;cursor:pointer;letter-spacing:.04em}
  #v16-save-modal button:disabled{opacity:.42;cursor:not-allowed}
  #v16-save-modal .sm-tab.active{background:#0369a1;border-color:#38bdf8;color:#ffffff}
  #v16-save-modal .sm-primary{background:#15803d;border-color:#4ade80;color:#ffffff}
  #v16-save-modal .sm-danger{background:#b91c1c;border-color:#f87171;color:#ffffff}
  #v16-save-modal .sm-info{color:#cbd5e1;font-size:11px}
  #v16-save-modal textarea{width:100%;box-sizing:border-box;min-height:94px;max-height:160px;resize:vertical;background:#020617;color:#a7f3d0;border:1.5px solid #334155;border-radius:8px;padding:8px 10px;font:11px/1.35 monospace;word-break:break-all}
  #v16-save-modal .sm-preview{background:#0f172a;border:1.5px solid #22c55e;border-radius:10px;padding:10px 12px;display:none;flex-direction:column;gap:6px}
  #v16-save-modal .sm-preview.show{display:flex}
  #v16-save-modal .sm-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px 12px;font-size:11px}
  #v16-save-modal .sm-k{color:#94a3b8}
  #v16-save-modal .sm-v{color:#fde047;font-weight:900}
  #v16-save-modal .sm-err{display:none;background:rgba(127,29,29,.88);border:1.5px solid #f87171;color:#fee2e2;border-radius:8px;padding:8px 10px;font-size:11px;font-weight:700}
  #v16-save-modal .sm-err.show{display:block}
  #v16-save-modal .sm-ok{display:none;background:rgba(6,78,59,.9);border:1.5px solid #4ade80;color:#d1fae5;border-radius:8px;padding:8px 10px;font-size:11px;font-weight:700}
  #v16-save-modal .sm-ok.show{display:block}
  #v16-save-modal .sm-actions{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end}`;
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

  // v17.0.0 Non-blocking Save Code Export / Import Modal (zero native dialogs)
  const backdrop = document.createElement('div');
  backdrop.id = 'v16-save-backdrop';
  backdrop.setAttribute('aria-hidden', 'true');
  backdrop.innerHTML =
    '<div id="v16-save-modal" role="dialog" aria-modal="true" aria-labelledby="v16-sm-title">' +
      '<div class="sm-top">' +
        '<div class="sm-title" id="v16-sm-title">LOCAL SAVE CODE · SLOT 1</div>' +
        '<button type="button" id="v16-sm-close" aria-label="Close save modal">CLOSE</button>' +
      '</div>' +
      '<div class="sm-tabs">' +
        '<button type="button" class="sm-tab active" id="v16-tab-export">EXPORT CODE</button>' +
        '<button type="button" class="sm-tab" id="v16-tab-import">IMPORT CODE</button>' +
      '</div>' +
      '<div id="v16-pane-export">' +
        '<div class="sm-info" id="v16-export-summary">Local-only save code (100% offline, zero cloud/network).</div>' +
        '<textarea id="v16-export-text" readonly aria-label="Exported save code"></textarea>' +
        '<div class="sm-ok" id="v16-export-ok" role="status"></div>' +
        '<div class="sm-actions">' +
          '<button type="button" id="v16-btn-download">DOWNLOAD JSON</button>' +
          '<button type="button" class="sm-primary" id="v16-btn-copy">COPY CODE</button>' +
        '</div>' +
      '</div>' +
      '<div id="v16-pane-import" style="display:none">' +
        '<div class="sm-info">Paste a ROOK10 / ROOK9 / ROOK8 save code (or ROOK_LOCAL_BACKUP JSON). Validate &amp; preview before overwriting active slot.</div>' +
        '<textarea id="v16-import-text" placeholder="Paste ROOK10-XXXX-... code here" aria-label="Save code to import"></textarea>' +
        '<div class="sm-err" id="v16-import-err" role="alert"></div>' +
        '<div class="sm-ok" id="v16-import-ok" role="status"></div>' +
        '<div class="sm-preview" id="v16-import-preview" aria-live="polite">' +
          '<div style="color:#4ade80;font-weight:900;font-size:12px">VERIFIED SAVE PREVIEW</div>' +
          '<div class="sm-grid" id="v16-preview-grid"></div>' +
          '<div class="sm-info" id="v16-preview-warn" style="color:#fde047"></div>' +
        '</div>' +
        '<div class="sm-actions">' +
          '<button type="button" id="v16-btn-validate">VALIDATE &amp; PREVIEW</button>' +
          '<button type="button" class="sm-danger" id="v16-btn-apply" disabled>OVERWRITE ACTIVE SLOT</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  document.body.appendChild(backdrop);

  const smTitle = document.getElementById('v16-sm-title');
  const smClose = document.getElementById('v16-sm-close');
  const tabExport = document.getElementById('v16-tab-export');
  const tabImport = document.getElementById('v16-tab-import');
  const paneExport = document.getElementById('v16-pane-export');
  const paneImport = document.getElementById('v16-pane-import');
  const exportSummary = document.getElementById('v16-export-summary');
  const exportText = document.getElementById('v16-export-text');
  const exportOk = document.getElementById('v16-export-ok');
  const btnCopy = document.getElementById('v16-btn-copy');
  const btnDownload = document.getElementById('v16-btn-download');
  const importText = document.getElementById('v16-import-text');
  const importErr = document.getElementById('v16-import-err');
  const importOk = document.getElementById('v16-import-ok');
  const importPreview = document.getElementById('v16-import-preview');
  const previewGrid = document.getElementById('v16-preview-grid');
  const previewWarn = document.getElementById('v16-preview-warn');
  const btnValidate = document.getElementById('v16-btn-validate');
  const btnApply = document.getElementById('v16-btn-apply');

  let validatedImportCode = null;
  let modalMode = 'export';

  function clearImportFeedback() {
    validatedImportCode = null;
    if (btnApply) btnApply.disabled = true;
    if (importErr) { importErr.textContent = ''; importErr.classList.remove('show'); }
    if (importOk) { importOk.textContent = ''; importOk.classList.remove('show'); }
    if (importPreview) importPreview.classList.remove('show');
  }

  function refreshExportPane() {
    if (!R.SaveManager || !exportText) return;
    const slot = R.SaveManager.getActiveSlot();
    const code = R.SaveManager.exportCode();
    exportText.value = code || '';
    const info = R.SaveManager.previewCode ? R.SaveManager.previewCode(code) : null;
    if (smTitle) smTitle.textContent = 'LOCAL SAVE CODE · SLOT ' + slot;
    if (exportSummary && info && info.ok) {
      exportSummary.textContent =
        'SLOT ' + slot + ' · HERO ' + info.hero + ' · ' + info.stageLabel +
        ' · COINS ' + info.coins + 'G · HI ' + info.score + ' · v' + info.gameVersion +
        ' (' + info.keys + ' keys, local-only)';
    }
    if (exportOk) { exportOk.textContent = ''; exportOk.classList.remove('show'); }
  }

  function setModalMode(mode) {
    modalMode = mode === 'import' ? 'import' : 'export';
    const isExp = modalMode === 'export';
    if (tabExport) tabExport.classList.toggle('active', isExp);
    if (tabImport) tabImport.classList.toggle('active', !isExp);
    if (paneExport) paneExport.style.display = isExp ? '' : 'none';
    if (paneImport) paneImport.style.display = isExp ? 'none' : '';
    const slot = R.SaveManager ? R.SaveManager.getActiveSlot() : 1;
    if (smTitle) smTitle.textContent = 'LOCAL SAVE CODE · SLOT ' + slot;
    if (isExp) {
      refreshExportPane();
    } else {
      clearImportFeedback();
      if (importText) setTimeout(() => { try { importText.focus(); } catch (_) {} }, 30);
    }
  }

  function openCodeModal(mode) {
    setModalMode(mode || 'export');
    backdrop.classList.add('show');
    backdrop.setAttribute('aria-hidden', 'false');
    if (R.World) R.World._saveModalOpen = true;
    return true;
  }

  function closeCodeModal() {
    backdrop.classList.remove('show');
    backdrop.setAttribute('aria-hidden', 'true');
    if (R.World) R.World._saveModalOpen = false;
  }

  function renderPreviewCard(info) {
    if (!previewGrid || !importPreview) return;
    const rows = [
      ['HERO', info.hero],
      ['STAGE', info.stageLabel],
      ['COINS', info.coins + ' G'],
      ['HI-SCORE', String(info.score)],
      ['VERSION', info.gameVersion + ' (' + info.format + ')'],
      ['DIFFICULTY', info.difficulty],
      ['MEDALS', String(info.medals)],
      ['DATA KEYS', info.keys + ' keys (Slot ' + info.slot + ')']
    ];
    previewGrid.replaceChildren();
    rows.forEach(([k, v]) => {
      const cell = document.createElement('div');
      const sk = document.createElement('span');
      sk.className = 'sm-k';
      sk.textContent = k + ': ';
      const sv = document.createElement('span');
      sv.className = 'sm-v';
      sv.textContent = v;
      cell.appendChild(sk);
      cell.appendChild(sv);
      previewGrid.appendChild(cell);
    });
    const activeSlot = R.SaveManager ? R.SaveManager.getActiveSlot() : 1;
    if (previewWarn) {
      previewWarn.textContent = 'Ready to overwrite active Slot ' + activeSlot + '. Existing data in Slot ' + activeSlot + ' will be replaced.';
    }
    importPreview.classList.add('show');
  }

  function runValidatePreview() {
    clearImportFeedback();
    if (!R.SaveManager || !R.SaveManager.previewCode) return { ok: false, err: 'SAVE MANAGER UNAVAILABLE' };
    const raw = importText ? importText.value : '';
    const info = R.SaveManager.previewCode(raw);
    if (!info || !info.ok) {
      if (importErr) {
        importErr.textContent = 'INVALID SAVE CODE: ' + ((info && info.err) || 'UNKNOWN ERROR');
        importErr.classList.add('show');
      }
      if (R.Audio && R.Audio.hurt) R.Audio.hurt();
      return info || { ok: false, err: 'INVALID CODE' };
    }
    validatedImportCode = raw;
    renderPreviewCard(info);
    if (btnApply) btnApply.disabled = false;
    if (R.Audio && R.Audio.select) R.Audio.select();
    return info;
  }

  function runApplyImport() {
    if (!validatedImportCode || !R.SaveManager) return { ok: false, err: 'VALIDATE FIRST' };
    const res = R.SaveManager.importCode(validatedImportCode);
    if (res && res.ok) {
      if (importErr) importErr.classList.remove('show');
      if (importOk) {
        importOk.textContent = 'IMPORTED INTO SLOT ' + res.slot + ' (' + res.keys + ' keys · ' + res.hero + ' · STAGE ' + res.stage + ')!';
        importOk.classList.add('show');
      }
      if (R.World) {
        R.World.saveCodeMsg = 'IMPORTED INTO SLOT ' + res.slot + '!';
        R.World.saveCodeMsgT = 4.0;
        if (R.Leaderboard && R.Leaderboard.load) R.World.leaderboard = R.Leaderboard.load();
      }
      if (R.Audio && R.Audio.buy) R.Audio.buy();
      validatedImportCode = null;
      if (btnApply) btnApply.disabled = true;
      return res;
    }
    if (importErr) {
      importErr.textContent = 'IMPORT FAILED: ' + ((res && (res.err || res.reason)) || 'CORRUPT CODE');
      importErr.classList.add('show');
    }
    if (R.Audio && R.Audio.hurt) R.Audio.hurt();
    return res || { ok: false, err: 'IMPORT FAILED' };
  }

  if (tabExport) tabExport.onclick = () => setModalMode('export');
  if (tabImport) tabImport.onclick = () => setModalMode('import');
  if (smClose) smClose.onclick = closeCodeModal;
  backdrop.addEventListener('click', (ev) => { if (ev.target === backdrop) closeCodeModal(); });

  if (btnCopy) {
    btnCopy.onclick = () => {
      if (!exportText || !exportText.value) return;
      const code = exportText.value;
      try { exportText.focus(); exportText.select(); } catch (_) {}
      let copied = false;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(code).catch(() => {});
          copied = true;
        }
      } catch (_) {}
      if (!copied) {
        try { document.execCommand('copy'); copied = true; } catch (_) {}
      }
      if (exportOk) {
        exportOk.textContent = 'SAVE CODE COPIED (' + code.length + ' chars). Store it safely offline!';
        exportOk.classList.add('show');
      }
      if (R.World) {
        R.World.saveCodeMsg = 'SAVE CODE COPIED (' + code.slice(0, 14) + '...)';
        R.World.saveCodeMsgT = 3.5;
      }
      pulse('SAVE CODE COPIED');
      if (R.Audio && R.Audio.confirm) R.Audio.confirm();
    };
  }

  if (btnDownload) {
    btnDownload.onclick = () => {
      if (!R.SaveManager || !R.SaveManager.exportBackup) return;
      try {
        const backup = R.SaveManager.exportBackup();
        const blob = new Blob([backup], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'rook-v16-slot-' + R.SaveManager.getActiveSlot() + '-backup.json';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        if (exportOk) {
          exportOk.textContent = 'JSON BACKUP DOWNLOADED FOR SLOT ' + R.SaveManager.getActiveSlot() + '!';
          exportOk.classList.add('show');
        }
        pulse('JSON BACKUP SAVED');
        if (R.Audio && R.Audio.confirm) R.Audio.confirm();
      } catch (_) {
        pulse('BACKUP DOWNLOAD FAILED', true);
      }
    };
  }

  if (btnValidate) btnValidate.onclick = runValidatePreview;
  if (btnApply) btnApply.onclick = runApplyImport;
  if (importText) {
    importText.addEventListener('input', () => {
      validatedImportCode = null;
      if (btnApply) btnApply.disabled = true;
    });
  }

  // Stop canvas hotkeys while save modal is open, allow Escape to close
  window.addEventListener('keydown', (e) => {
    if (!backdrop.classList.contains('show')) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopImmediatePropagation();
      closeCodeModal();
      return;
    }
    e.stopImmediatePropagation();
  }, true);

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
    version: '17.0.0',
    saveSafety: {
      version: '17.0.0',
      inspectSlot,
      checkAndOfferRecovery,
      recoverFromSnapshot,
      resetCorruptKeys,
      pulse,
      hideBanner,
      openCodeModal,
      closeCodeModal,
      validateImport: runValidatePreview,
      applyImport: runApplyImport,
      isModalOpen: () => backdrop.classList.contains('show'),
      isBannerOpen: () => banner.classList.contains('show')
    }
  });
})(window.ROOK);
