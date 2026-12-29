'use strict';
/* V13.1 gameplay wiring: Sanctuary + Safehouse bonuses, request gold bank,
   in-arena boss machinery switches and the Arena Challenge reward.
   Called by the engine through v13Hook(...) in js/entities.js. Local-only. */
(function (R) {
  const V = R.V13; if (!V) return;
  const E = () => R.Engine || {};
  const lv = (id) => { const s = V.safehouse; return s && s.data && s.data.repairs ? (s.data.repairs[id] || 0) : 0; };
  const pop = (x, y, t, c) => { try { if (E().popup) E().popup(x, y, t, c, 1.8, 'status', 2); } catch (_) {} };

  /* ---------- Gold bank: request rewards are real gold ---------- */
  V.bank = { amount: V.read('gold-bank', 0) || 0 };
  V.awardGold = function (amount) {
    amount = Math.max(0, Math.round(Number(amount) || 0)); if (!amount) return 0;
    const W = R.World;
    if (W && W.player && W.state !== 'title' && W.state !== 'select') { W.gold = (W.gold || 0) + amount; }
    else { V.bank.amount += amount; V.write('gold-bank', V.bank.amount); }
    V.emit('gold', { amount });
    return amount;
  };
  V.drainBank = function () { const a = V.bank.amount || 0; V.bank.amount = 0; V.write('gold-bank', 0); return a; };

  const S = V.sanctuary, H = V.safehouse;
  if (S) {
    S.getMountBonus = function (species) {
      const t = (this.data.trust || {})[species] || 0;
      return {
        trust: t,
        extraHp: Math.min(3, Math.floor(t / 30)),
        dmgMult: +(1 + Math.min(0.35, t * 0.0035)).toFixed(3),
        dmgPct: Math.min(35, Math.round(t * 0.35)),
        staminaBonus: Math.round(t * 0.6)
      };
    };
    S.onStageMount = function (species) {
      const id = String(species || 'raptor').toLowerCase();
      this.rescue(id, id.toUpperCase());
      this.data.trust[id] = Math.min(100, (this.data.trust[id] || 0) + 6); this.save();
      V.emit('stage-mount', { id }); return this.getMountBonus(id);
    };
    S.onBabyRescued = function () { this.rescue('raptor', 'RAPTOR'); this.data.trust.raptor = Math.min(100, (this.data.trust.raptor || 0) + 4); this.save(); return this.data.trust.raptor; };
    const oldReq = S.completeRequest.bind(S);
    S.completeRequest = function (id) { const r = oldReq(id); if (r) V.awardGold(r); return r; };
  }
  if (H) {
    H.getBonuses = function () {
      const g = lv('garage'), c = lv('clinic'), m = lv('market'), p = lv('plaza');
      return { discountPct: Math.min(25, g * 5), shieldHp: c * 12, healMult: +(1 + m * 0.08).toFixed(2), starterFood: m >= 5 ? 'bbq' : m >= 3 ? 'burger' : m >= 1 ? 'soda' : null, rageBonus: p * 5 };
    };
    H.describeBonus = function (id) { const l = lv(id); return id === 'garage' ? '-' + l * 5 + '% SHOP' : id === 'clinic' ? '+' + l * 12 + ' SHIELD' : id === 'market' ? '+' + l * 8 + '% HEAL' + (l ? ' + FOOD' : '') : '+' + l * 5 + ' START RAGE'; };
    const oldDone = H.complete.bind(H);
    H.complete = function (id) { const r = oldDone(id); if (r) V.awardGold(r); return r; };
  }
  const bon = () => (H && H.getBonuses ? H.getBonuses() : { discountPct: 0, shieldHp: 0, healMult: 1, starterFood: null, rageBonus: 0 });

  /* ---------- In-arena boss machinery ---------- */
  const MACH = [
    { id: 'coolant-valve', label: 'COOLANT VALVE', fx: 0.22, fz: 0.18, col: '#38bdf8' },
    { id: 'power-grid', label: 'POWER GRID', fx: 0.5, fz: 0.02, col: '#facc15' },
    { id: 'blast-door', label: 'BLAST DOOR', fx: 0.78, fz: 0.18, col: '#f97316' }
  ];
  const ZMIN = () => (R.Z_MIN || 330), ZMAX = () => (R.Z_MAX || 500);
  function spawnMachinery(W) {
    const cam = W.camX || 0, vw = R.W || 960, zr = ZMAX() - ZMIN();
    W.v13Machinery = MACH.map((m) => ({ id: m.id, label: m.label, col: m.col, x: cam + vw * m.fx, z: ZMIN() + 12 + zr * m.fz, cd: 0, maxCd: 11, flash: 0, used: false }));
    W.v13ArenaChallenge = { used: {}, cleared: false };
  }
  function fireMachine(W, m) {
    if (!m || m.cd > 0) return false;
    m.cd = m.maxCd; m.flash = 0.6; m.used = true;
    const b = W.bossRef;
    if (b && b.hp > 0) {
      if (m.id === 'coolant-valve') { b.stunT = Math.max(b.stunT || 0, 1.8); if (b.status) b.status.freeze = Math.max(b.status.freeze || 0, 1.8); b.hp = Math.max(1, b.hp - Math.round((b.maxHp || 400) * 0.03)); }
      if (m.id === 'power-grid') { b.staggerT = Math.max(b.staggerT || 0, 1.4); b.stunT = Math.max(b.stunT || 0, 1.5); b.armor = Math.max(0, (b.armor || 0) - 55); }
      if (m.id === 'blast-door') { b.v13ArmorPenalty = 0.22; b.armor = Math.max(0, (b.armor || 0) - 75); if (b.state === 'attack' || b.state === 'telegraph') b.state = 'hurt'; b.stunT = Math.max(b.stunT || 0, 1.0); b.hp = Math.max(1, b.hp - Math.round((b.maxHp || 400) * 0.05)); W.shake = Math.max(W.shake || 0, 12); }
    }
    if (V.boss) { V.boss.state.machinery[m.id] = true; V.write('boss-arena', V.boss.state); V.boss.interruptSummon(); }
    if (E().addGold) E().addGold(20, m.x, m.z - 60);
    if (E().addScore) E().addScore(500);
    pop(m.x, m.z - 90, m.label + '!', m.col);
    if (R.Audio && R.Audio.unlock) R.Audio.unlock();
    const ac = W.v13ArenaChallenge; if (ac) ac.used[m.id] = true;
    V.emit('machinery', { id: m.id, active: true, arena: true });
    return true;
  }
  const near = (p, m, rx, rz) => Math.abs(m.x - p.x) < rx && Math.abs(m.z - p.z) < rz;

  /* ---------- Hooks called from entities.js ---------- */
  V.gameplay = {
    cost(base) { const d = bon().discountPct; return d ? Math.max(10, Math.round(base * (1 - d / 100))) : base; },
    healMult() { return bon().healMult; },
    absorb(dmg, p) { if (!p || !(p.safehouseShield > 0)) return dmg; const take = Math.min(p.safehouseShield, dmg); p.safehouseShield -= take; if (take) pop(p.x, p.z - 120, p.safehouseShield > 0 ? 'CLINIC SHIELD!' : 'SHIELD BROKEN!', '#67e8f9'); return dmg - take; },
    onMount(p, mk) {
      if (!S || !p || !p.mountedRaptor) return;
      const b = S.onStageMount(mk);
      p.mountedRaptor.hp += b.extraHp; p.mountedRaptor.maxHp += b.extraHp; p.mountedRaptor.dmgMult = b.dmgMult;
      p.mountedRaptor.maxStamina = 100 + (b.staminaBonus || 0);
      p.mountedRaptor.stamina = p.mountedRaptor.maxStamina;
      pop(p.x, p.z - 140, 'TRUST ' + b.trust + ' +' + b.extraHp + 'HP +' + (b.staminaBonus || 0) + 'STA', '#86efac');
    },
    outDamage(e, dmg, o) { const p = R.World && R.World.player; if (!p || o && o.fromEnemy) return dmg; let d = dmg; if (p.mountedRaptor && p.mountedRaptor.dmgMult) d = d * p.mountedRaptor.dmgMult; if (e && e.v13ArmorPenalty) d = d * (1 + e.v13ArmorPenalty); return d === dmg ? dmg : Math.round(d); },
    onBabyRescued() { if (S) S.onBabyRescued(); },
    interact(p) { const W = R.World; if (!W || !W.v13Machinery || !p) return false; const m = W.v13Machinery.find((x) => x.cd <= 0 && near(p, x, 76, 56)); return m ? fireMachine(W, m) : false; },
    fire(id) { const W = R.World; const m = W && W.v13Machinery && W.v13Machinery.find((x) => x.id === id); return m ? fireMachine(W, m) : false; },
    bonuses: bon
  };

  /* Arena-triggered activation keeps the legacy contract API (activateMachinery). */
  if (V.boss) {
    const oldAct = V.boss.activateMachinery.bind(V.boss);
    V.boss.activateMachinery = function (id, fromArena) { if (fromArena) return V.gameplay.fire(id); return oldAct(id); };
  }

  /* ---------- Run start: bank gold + Clinic shield + Plaza rage ---------- */
  const eng = R.Engine;
  if (eng && typeof eng.startNewGame === 'function') {
    const oldStart = eng.startNewGame;
    eng.startNewGame = function () { const r = oldStart.apply(this, arguments); const W = R.World; const g = V.drainBank(); if (W && g) W.gold = (W.gold || 0) + g; return r; };
  }

  let lastPlayer = null, lastStage = -1, lastBoss = null;
  if (eng && typeof eng.updateWorld === 'function') {
    const oldUpd = eng.updateWorld;
    eng.updateWorld = function (dt, input) {
      const r = oldUpd.call(this, dt, input);
      const W = R.World; if (!W || W.state !== 'playing') return r;
      const p = W.player; if (!p) return r;
      const b = bon();
      if (p !== lastPlayer || W.stageIdx !== lastStage) {
        const newRun = p !== lastPlayer;
        lastPlayer = p; lastStage = W.stageIdx;
        p.maxSafehouseShield = b.shieldHp; p.safehouseShield = b.shieldHp;
        if (newRun && b.rageBonus) p.rage = Math.min(100, (p.rage || 0) + b.rageBonus);
        if (b.starterFood && E().spawnPickup && W.pickups) E().spawnPickup((W.camX || 0) + 250, 425, { kind: 'item', id: b.starterFood });
      }
      // Boss machinery lifecycle
      const boss = W.bossRef && W.bossRef.hp > 0 ? W.bossRef : null;
      if (boss && boss !== lastBoss) spawnMachinery(W);
      lastBoss = boss;
      if (W.v13Machinery) {
        if (!boss && !W.bossActive) {
          const ac = W.v13ArenaChallenge;
          if (ac && !ac.cleared && Object.keys(ac.used).length >= 3) { ac.cleared = true; if (E().addGold) E().addGold(150, p.x, p.z - 80); if (E().addScore) E().addScore(5000); pop(p.x, p.z - 150, 'ARENA CHALLENGE +150G', '#fde047'); V.emit('arena-challenge', { ok: true }); }
          W.v13Machinery = null;
        } else {
          W.v13Machinery.forEach((m) => {
            m.cd = Math.max(0, m.cd - dt); m.flash = Math.max(0, m.flash - dt);
            const atk = /attack|uppercut|special|divekick|tackle|dash/.test(p.state || '');
            if (atk && m.cd <= 0 && near(p, m, 64, 34)) fireMachine(W, m);
          });
          (W.projectiles || []).forEach((pr) => { if (pr && pr.from === 'player') W.v13Machinery.forEach((m) => { if (m.cd <= 0 && Math.abs(pr.x - m.x) < 26 && Math.abs((pr.z || 0) - m.z) < 26) fireMachine(W, m); }); });
        }
      }
      return r;
    };
  }
})(window.ROOK);
