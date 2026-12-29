'use strict';
/* V13 responsive local City Hub: sanctuary, safehouse, missions, records and settings (zero blocking alerts). */
(function (R) {
  const V = R.V13;
  if (!V) return;

  const NPC_META = {
    jack: { role: 'GARAGE CHIEF', accent: '#f97316', pal: { skin: '#f1c27d', hair: '#92400e', jacket: '#c2410c', shirt: '#fef08a', accent: '#facc15' } },
    hanna: { role: 'CLINIC & SANCTUARY LEAD', accent: '#38bdf8', pal: { skin: '#f5d0a9', hair: '#7c2d12', jacket: '#0284c7', shirt: '#e0f2fe', accent: '#fde047' } },
    kai: { role: 'DINO PACK TRACKER', accent: '#4ade80', pal: { skin: '#d99b66', hair: '#064e3b', jacket: '#15803d', shirt: '#dcfce7', accent: '#a3e635' } },
    mara: { role: 'MARKET ORGANIZER', accent: '#e879f9', pal: { skin: '#e0ac69', hair: '#4c1d95', jacket: '#a21caf', shirt: '#fae8ff', accent: '#fde047' } }
  };

  const style = document.createElement('style');
  style.textContent = `
  #v13-hub{position:fixed;z-index:10000;inset:5vh max(12px,env(safe-area-inset-right)) auto max(12px,env(safe-area-inset-left));margin:auto;max-width:760px;max-height:88vh;overflow:auto;background:rgba(5,12,27,.97);color:#e2e8f0;border:1px solid #38bdf8;border-radius:14px;padding:16px;font:13px/1.45 monospace;box-shadow:0 18px 70px #000b;display:none}
  #v13-hub.open{display:block}
  #v13-hub h2{color:#fde68a;font-size:18px;margin:0 0 10px;display:flex;justify-content:space-between;align-items:center;gap:10px}
  #v13-hub .tabs{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}
  #v13-hub button,#v13-hub input{font:inherit}
  #v13-hub button{min-height:42px;padding:8px 12px;background:#17243b;color:#e2e8f0;border:1px solid #475569;border-radius:8px;cursor:pointer}
  body.touch #v13-hub button{min-height:48px;min-width:48px}
  #v13-hub .hub-title-wrap{display:flex;align-items:center;gap:10px}
  #v13-hero-bust{width:42px;height:42px;border-radius:8px;border:2px solid #facc15;background:#090d1a;image-rendering:pixelated;flex:0 0 auto}
  #v13-hub button:hover{border-color:#7dd3fc}
  #v13-hub button:focus-visible{outline:3px solid #facc15;outline-offset:2px}
  #v13-hub .active{background:#075985;border-color:#38bdf8}
  #v13-hub .row{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid #26364d}
  #v13-hub .muted{color:#94a3b8;font-size:11px}
  #v13-hub input[type=range]{width:150px;min-height:32px}
  #v13-toast{display:none;align-items:center;justify-content:space-between;gap:10px;margin:8px 0;padding:9px 12px;border-radius:9px;background:rgba(6,78,59,.92);border:1px solid #4ade80;color:#ecfdf5;font-size:12px}
  #v13-toast.warn{background:rgba(127,29,29,.92);border-color:#f87171;color:#fee2e2}
  #v13-toast.show{display:flex}
  #v13-comic{display:none;align-items:center;gap:14px;margin:10px 0 12px;padding:12px;border-radius:12px;background:linear-gradient(135deg,#0f172a,#1e1b4b);border:2px solid #facc15;box-shadow:inset 0 0 0 1px rgba(255,255,255,.08)}
  #v13-comic.show{display:flex}
  #v13-comic canvas{flex:0 0 auto;width:68px;height:68px;border-radius:10px;background:#090d1a;border:2px solid #38bdf8;image-rendering:pixelated}
  #v13-comic .c-body{flex:1;min-width:0}
  #v13-comic .c-head{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;margin-bottom:4px}
  #v13-comic .c-name{color:#fde047;font-weight:bold;font-size:14px;letter-spacing:.5px}
  #v13-comic .c-role{color:#7dd3fc;font-size:10px}
  #v13-comic .c-line{color:#f8fafc;font-size:13px;line-height:1.4}
  #v13-hud{position:fixed;z-index:9998;left:16px;top:16px;pointer-events:none;background:#071426e6;border:1px solid #38bdf888;border-radius:8px;padding:5px 8px;color:#e2e8f0;font:10px monospace;display:none;align-items:center;gap:8px}
  #v13-hud.visible{display:inline-flex}
  #v13-hud button{min-height:24px;padding:2px 8px;background:#16a34a;color:#fff;border:1px solid #bbf7d0;border-radius:5px;font:bold 10px monospace;cursor:pointer}`;
  document.head.appendChild(style);

  const root = document.createElement('section');
  root.id = 'v13-hub';
  root.setAttribute('aria-label', 'ROOK City Hub');
  root.innerHTML =
    '<h2><span class="hub-title-wrap"><canvas id="v13-hero-bust" width="64" height="64"></canvas><span>ROOK · CITY HUB</span></span><button id="v13-close" type="button">CLOSE ✕</button></h2>' +
    '<div class="muted" id="v13-sub">LOCAL PROFILE · SINGLE PLAYER · F6 TO OPEN/CLOSE</div>' +
    '<div id="v13-toast" role="status" aria-live="polite"></div>' +
    '<div id="v13-comic" aria-live="polite">' +
      '<canvas id="v13-portrait" width="68" height="68"></canvas>' +
      '<div class="c-body"><div class="c-head"><span class="c-name" id="v13-cname"></span><span class="c-role" id="v13-crole"></span></div><div class="c-line" id="v13-cline"></div></div>' +
      '<button id="v13-cdismiss" type="button">OK</button>' +
    '</div>' +
    '<nav class="tabs" id="v13-tabs"></nav>' +
    '<div id="v13-content"></div>';
  document.body.appendChild(root);

  const hud = document.createElement('div');
  hud.id = 'v13-hud';
  hud.innerHTML = '<span id="v13-hud-text">CITY HUB · F6</span>';
  document.body.appendChild(hud);

  const tabs = ['SANCTUARY', 'SAFEHOUSE', 'MISSIONS', 'BOSSES', 'HERO STATS', 'SAVE SLOTS', 'CONTROLS'];
  let current = 'SANCTUARY';
  let activeDialog = null;
  let toastTimer = 0;
  const el = (id) => document.getElementById(id);

  function button(label, fn) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.onclick = fn;
    return b;
  }

  function row(label, value, action) {
    const d = document.createElement('div');
    d.className = 'row';
    const s = document.createElement('span');
    s.textContent = label;
    d.appendChild(s);
    if (action) d.appendChild(button(value, action));
    else {
      const v = document.createElement('b');
      v.textContent = value;
      d.appendChild(v);
    }
    return d;
  }

  function showToast(message, isWarn) {
    const t = el('v13-toast');
    if (!t) return;
    t.textContent = String(message || '');
    t.className = 'show' + (isWarn ? ' warn' : '');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      t.className = '';
    }, 3600);
  }

  function drawActiveHeroHeaderPortrait() {
    const cv = el('v13-hero-bust');
    if (!cv || !R.V14 || !R.V14.portraits || !R.V14.portraits.getHeroPortraitCanvas) return;
    const g = cv.getContext('2d');
    const hero = (R.World && R.World.player && R.World.player.hero) || (R.HEROES && R.HEROES[(R.World && R.World.heroIdx) || 0]) || (R.HEROES && R.HEROES[0]);
    if (!hero) return;
    const pal = R.getHeroPalette ? R.getHeroPalette(hero, (R.World && R.World.skinIdx) || 0) : hero.palette;
    const bmp = R.V14.portraits.getHeroPortraitCanvas(hero, pal, 'idle');
    g.clearRect(0, 0, cv.width, cv.height);
    g.drawImage(bmp, 0, 0, cv.width, cv.height);
    cv.style.borderColor = (pal && pal.accent) || '#facc15';
  }

  function drawNpcPortrait(npcId) {
    const cv = el('v13-portrait');
    if (!cv) return;
    const g = cv.getContext('2d');
    const meta = NPC_META[npcId] || NPC_META.jack;
    const matchedHero = R.HEROES && R.HEROES.find((h) => h.id === npcId);
    if (matchedHero && R.V14 && R.V14.portraits && R.V14.portraits.getHeroPortraitCanvas) {
      const pal = R.getHeroPalette ? R.getHeroPalette(matchedHero, 0) : matchedHero.palette;
      const bmp = R.V14.portraits.getHeroPortraitCanvas(matchedHero, pal, 'idle');
      g.clearRect(0, 0, 68, 68);
      g.drawImage(bmp, 0, 0, 68, 68);
      g.strokeStyle = meta.accent;
      g.lineWidth = 2;
      g.strokeRect(1, 1, 66, 66);
      return;
    }
    const p = meta.pal;
    g.clearRect(0, 0, 68, 68);
    g.fillStyle = '#0b1329';
    g.fillRect(0, 0, 68, 68);
    g.strokeStyle = meta.accent;
    g.lineWidth = 2;
    g.strokeRect(3, 3, 62, 62);
    // Detailed shaded portrait for non-hero City Hub NPC (Mara)
    g.fillStyle = p.jacket;
    g.fillRect(14, 42, 40, 22);
    g.fillStyle = 'rgba(0,0,0,0.22)';
    g.fillRect(14, 42, 10, 22);
    g.fillStyle = p.shirt;
    g.fillRect(27, 44, 14, 20);
    g.fillStyle = p.skin;
    g.fillRect(28, 35, 12, 9);
    g.fillRect(20, 16, 28, 22);
    g.fillStyle = 'rgba(0,0,0,0.14)';
    g.fillRect(20, 32, 28, 6);
    g.fillStyle = p.hair;
    g.fillRect(18, 11, 32, 8);
    g.fillRect(18, 16, 5, 12);
    g.fillRect(45, 16, 5, 12);
    g.fillStyle = p.accent;
    g.fillRect(20, 17, 28, 3);
    g.fillStyle = '#ffffff';
    g.fillRect(24, 24, 6, 4);
    g.fillRect(38, 24, 6, 4);
    g.fillStyle = '#090d16';
    g.fillRect(26, 24, 3, 4);
    g.fillRect(40, 24, 3, 4);
    g.fillStyle = '#ffffff';
    g.fillRect(29, 32, 10, 2);
  }

  function showComicDialog(npcId, dialog) {
    if (!dialog) return;
    activeDialog = { npcId, name: dialog.name, line: dialog.line, loc: V.safehouse.location(npcId) };
    const card = el('v13-comic');
    const meta = NPC_META[npcId] || NPC_META.jack;
    if (!card) return;
    card.style.borderColor = meta.accent;
    const cv = el('v13-portrait');
    if (cv) cv.style.borderColor = meta.accent;
    el('v13-cname').textContent = dialog.name.toUpperCase();
    el('v13-crole').textContent = meta.role + ' · ' + String(activeDialog.loc || 'SAFEHOUSE').toUpperCase();
    el('v13-cline').textContent = '“' + dialog.line + '”';
    drawNpcPortrait(npcId);
    card.classList.add('show');
  }

  el('v13-cdismiss').onclick = () => {
    activeDialog = null;
    el('v13-comic').classList.remove('show');
  };

  function render() {
    drawActiveHeroHeaderPortrait();
    const goldNow = R.World && typeof R.World.gold === 'number' ? R.World.gold : 0;
    const sub = el('v13-sub');
    if (sub) sub.textContent = 'LOCAL PROFILE · SINGLE PLAYER · GOLD ' + goldNow + 'G · F6 TO OPEN/CLOSE';
    el('v13-tabs').replaceChildren(
      ...tabs.map((t) => {
        const b = button(t, () => {
          current = t;
          render();
        });
        if (t === current) b.className = 'active';
        return b;
      })
    );
    const c = el('v13-content');
    c.replaceChildren();
    if (current === 'SANCTUARY') {
      c.appendChild(row('RESCUED SPECIES', String(V.sanctuary.data.rescued.length)));
      if (!V.sanctuary.data.rescued.length) {
        ['raptor', 'stego', 'dilo'].forEach((id) =>
          c.appendChild(
            row('Rescue ' + id.toUpperCase(), 'RESCUE', () => {
              V.sanctuary.rescue(id, id.toUpperCase());
              showToast(id.toUpperCase() + ' welcomed to the Sanctuary!');
              render();
            })
          )
        );
      }
      V.sanctuary.data.rescued.forEach((d) => {
        const tr = V.sanctuary.data.trust[d.id] || 0;
        const bonus = V.sanctuary.getMountBonus ? V.sanctuary.getMountBonus(d.id) : { extraHp: 0, dmgPct: 0 };
        const bonusTxt = bonus.extraHp || bonus.dmgPct ? ' (+' + bonus.extraHp + ' HP, +' + bonus.dmgPct + '% DMG)' : '';
        c.appendChild(
          row(d.name + bonusTxt, 'FEED · TRUST ' + tr, () => {
            const next = V.sanctuary.interact(d.id, 'feed');
            showToast(d.name + ' trust raised to ' + next + '!');
            render();
          })
        );
      });
      c.appendChild(row('Habitat preset', 'WETLAND', () => { V.habitat.apply('wetland'); showToast('Habitat set to WETLAND.'); render(); }));
      c.appendChild(row('Habitat preset', 'WOODLAND', () => { V.habitat.apply('woodland'); showToast('Habitat set to WOODLAND.'); render(); }));
      c.appendChild(row('Habitat preset', 'ROCKY DEN', () => { V.habitat.apply('rocky'); showToast('Habitat set to ROCKY DEN.'); render(); }));
      V.sanctuary.requestList().forEach((q) =>
        c.appendChild(
          row(q.name + ' (+' + q.reward + 'G)', q.done ? 'COMPLETED' : 'CLAIM +' + q.reward + 'G', () => {
            const paid = V.sanctuary.completeRequest(q.id);
            if (paid) showToast('Request completed: +' + paid + 'G awarded!');
            else showToast('Request already claimed.', true);
            render();
          })
        )
      );
    } else if (current === 'SAFEHOUSE') {
      V.safehouse.npcs.forEach((n) =>
        c.appendChild(
          row(n.name + ' · ' + V.safehouse.location(n.id).toUpperCase(), 'TALK', () => {
            const d = V.safehouse.talk(n.id);
            showComicDialog(n.id, d);
            render();
          })
        )
      );
      Object.keys(V.safehouse.data.repairs).forEach((id) => {
        const lv = V.safehouse.data.repairs[id] || 0;
        const perk = V.safehouse.describeBonus ? V.safehouse.describeBonus(id) : '';
        c.appendChild(
          row(id.toUpperCase() + ' · LV ' + lv + (perk ? ' (' + perk + ')' : ''), lv >= 5 ? 'MAXED' : 'RESTORE', () => {
            if (lv >= 5) {
              showToast(id.toUpperCase() + ' is already at max level 5.');
              return;
            }
            const nextLv = V.safehouse.restore(id);
            showToast(id.toUpperCase() + ' restored to LV ' + nextLv + '!');
            render();
          })
        );
      });
      V.safehouse.board().forEach((q) =>
        c.appendChild(
          row(q.title + ' (+' + q.reward + 'G)', q.done ? 'DONE' : 'COMPLETE +' + q.reward + 'G', () => {
            const paid = V.safehouse.complete(q.id);
            if (paid) showToast(q.title + ' complete! +' + paid + 'G added.');
            else showToast('Request already completed.', true);
            render();
          })
        )
      );
    } else if (current === 'MISSIONS') {
      c.appendChild(row('Escort civilian', 'START', () => { V.missions.startEscort('MARA'); showToast('Escort mission started: protect MARA!'); render(); }));
      c.appendChild(row('Civilian protection', 'START', () => { V.missions.startProtection(3); showToast('Protection wave active: defend 3 civilians!'); render(); }));
      c.appendChild(row('Place barricade', 'BUILD', () => { V.missions.placeBarricade(); showToast('Crate barricade deployed at player position!'); render(); }));
      c.appendChild(row('Objective chain', 'START', () => { V.missions.beginChain('downtown-response', ['SECURE AREA', 'RESCUE CIVILIANS', 'EXTRACT']); showToast('Downtown Response chain started!'); render(); }));
      c.appendChild(row('Active objective', V.missions.active ? V.missions.active.type.toUpperCase() : 'NONE'));
      if (V.missions.active && V.missions.active.type === 'chain') {
        c.appendChild(row('Advance objective', 'NEXT', () => { V.missions.advance(); render(); }));
      }
    } else if (current === 'BOSSES') {
      c.appendChild(row('In-Arena Switches', 'HIT OR PRESS [E] IN BOSS FIGHTS'));
      ['coolant-valve', 'power-grid', 'blast-door'].forEach((id) => {
        const active = !!(V.boss.state && V.boss.state.machinery && V.boss.state.machinery[id]);
        const desc = id === 'coolant-valve' ? 'CRYO STUN + FREEZE' : id === 'power-grid' ? 'VOLT SHOCK + STAGGER' : 'ARMOR CRACK + INTERRUPT';
        c.appendChild(row(id.toUpperCase() + ' · ' + desc, active ? 'ARMED IN ARENA' : 'READY IN ARENA'));
      });
      c.appendChild(row('Summoner Interrupts', String((V.boss.state && V.boss.state.interrupts) || 0)));
      const recKeys = Object.keys(V.boss.records || {});
      if (!recKeys.length) {
        c.appendChild(row('Rematch records', 'DEFEAT A BOSS TO LOG RECORDS'));
      } else {
        recKeys.forEach((k) => {
          const r = V.boss.records[k];
          const bestTxt = r.best ? r.best.toFixed(1) + 's' : '--';
          c.appendChild(row(String(k).toUpperCase(), 'WINS ' + r.wins + '/' + r.attempts + ' · BEST ' + bestTxt));
        });
      }
    } else if (current === 'HERO STATS') {
      V.statsBoard.get().forEach((d) => c.appendChild(row(d.hero.toUpperCase(), 'KOs ' + d.kos + ' · Clears ' + d.clears)));
      const canvas = document.createElement('canvas');
      canvas.width = 660;
      canvas.height = 160;
      canvas.style.width = '100%';
      canvas.style.maxHeight = '160px';
      const x = canvas.getContext('2d');
      const data = V.statsBoard.get();
      data.forEach((d, i) => {
        const h = Math.min(120, d.kos);
        x.fillStyle = ['#38bdf8', '#f59e0b', '#4ade80', '#c084fc', '#f43f5e'][i % 5];
        x.fillRect(30 + i * 120, 140 - h, 48, h);
        x.fillStyle = '#e2e8f0';
        x.font = '11px monospace';
        x.fillText(d.hero, 24 + i * 120, 154);
      });
      c.appendChild(canvas);
    } else if (current === 'SAVE SLOTS') {
      V.saveSlots.compare().forEach((d) => c.appendChild(row('SLOT ' + d.slot + (d.active ? ' · ACTIVE' : ''), 'HI ' + d.score + ' · ACH ' + d.achievements + ' · SP ' + d.skillPoints)));
      c.appendChild(
        row('Export local save code (copyable, offline)', 'EXPORT CODE', () => {
          if (R.V15 && R.V15.saveSafety && R.V15.saveSafety.openCodeModal) {
            R.V15.saveSafety.openCodeModal('export');
          }
        })
      );
      c.appendChild(
        row('Import save code with preview (ROOK10/9/8)', 'IMPORT CODE', () => {
          if (R.V15 && R.V15.saveSafety && R.V15.saveSafety.openCodeModal) {
            R.V15.saveSafety.openCodeModal('import');
          }
        })
      );
      c.appendChild(
        row('Create rolling snapshot', 'SAVE NOW', () => {
          const snap = V.saveSlots.saveNow('manual');
          showToast(snap ? 'Snapshot saved to local slot ' + snap.slot + '.' : 'Snapshot capture failed.', !snap);
          render();
        })
      );
      V.saveSlots.snapshots().forEach((d) =>
        c.appendChild(
          row('Snapshot ' + (d.index + 1) + ' · ' + d.reason + ' · ' + new Date(d.at).toLocaleString(), 'RESTORE', () => {
            const result = V.saveSlots.restore(d.index);
            if (result && result.ok) {
              showToast('Snapshot #' + (d.index + 1) + ' restored cleanly!');
            } else {
              showToast((result && result.err) || 'Restore failed.', true);
            }
            render();
          })
        )
      );
    } else {
      [
        ['Deadzone', 0.05, 0.45, 0.01, 'deadzone'],
        ['Sensitivity', 0.65, 1.65, 0.05, 'sensitivity'],
        ['Dialogue speed', 0.65, 1.8, 0.05, 'dialogueSpeed']
      ].forEach(([name, min, max, step, key]) => {
        const d = document.createElement('label');
        d.className = 'row';
        d.textContent = name + ' ';
        const i = document.createElement('input');
        i.type = 'range';
        i.min = min;
        i.max = max;
        i.step = step;
        i.value = V.controls.data[key];
        i.oninput = () => {
          if (key === 'deadzone') V.controls.setDeadzone(i.value);
          else if (key === 'sensitivity') V.controls.setSensitivity(i.value);
          else V.controls.setDialogueSpeed(i.value);
        };
        d.appendChild(i);
        c.appendChild(d);
      });
      c.appendChild(
        row('Supplemental City HUD badge', V.controls.data.showHud ? 'VISIBLE' : 'HIDDEN', () => {
          V.controls.data.showHud = !V.controls.data.showHud;
          V.controls.save();
          if (V.hud && V.hud.sync) V.hud.sync();
          showToast('City HUD badge ' + (V.controls.data.showHud ? 'shown.' : 'hidden.'));
          render();
        })
      );
      c.appendChild(
        row('HUD badge position', V.hud && V.hud.editing ? 'EDITING (CLICK DONE ON BADGE)' : 'EDIT / DRAG', () => {
          V.controls.data.showHud = true;
          V.controls.save();
          V.hud.edit(true);
          showToast('Drag the City HUD badge, then click DONE on the badge.');
          render();
        })
      );
      c.appendChild(
        row('Dialogue auto-advance', V.controls.data.autoDialogue ? 'ON' : 'OFF', () => {
          V.controls.data.autoDialogue = !V.controls.data.autoDialogue;
          V.controls.save();
          render();
        })
      );
    }
  }

  el('v13-close').onclick = () => root.classList.remove('open');
  const openHub = () => {
    root.classList.add('open');
    render();
  };
  const cityBtn = document.getElementById('btnCity');
  const touchCity = document.getElementById('tCity');
  if (cityBtn) cityBtn.addEventListener('click', openHub);
  if (touchCity) touchCity.addEventListener('click', openHub);
  window.addEventListener('keydown', (e) => {
    if (e.code === 'F6') {
      e.preventDefault();
      root.classList.toggle('open');
      if (root.classList.contains('open')) render();
    } else if (e.code === 'Escape' && root.classList.contains('open')) {
      root.classList.remove('open');
    }
  });
  window.addEventListener('gamepadconnected', () => {
    const txt = el('v13-hud-text');
    if (txt) txt.textContent = 'CITY HUB · GAMEPAD CALIBRATED';
  });
  V.ui = {
    open() {
      root.classList.add('open');
      render();
    },
    close() {
      root.classList.remove('open');
    },
    toast: showToast,
    showDialog: showComicDialog,
    render
  };
})(window.ROOK);

