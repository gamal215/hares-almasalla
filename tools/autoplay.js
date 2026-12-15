/*
 * autoplay.js - drives the game with the same joystick + attack input a player uses.
 * Paste into the browser console on the game page (needs window.__g from index.html):
 *
 *   const stop = autoplay();   // starts playing
 *   stop();                    // stops
 *
 * It targets the nearest live ghoul or the boss, walks into range, attacks,
 * and backs off when hero HP drops below 45.
 */
function autoplay(opts) {
  const o = opts || {};
  const kiteHp = o.kiteHp == null ? 45 : o.kiteHp;
  const reach = o.reach == null ? 0.9 : o.reach;
  const id = setInterval(() => {
    const g = window.__g;
    if (!g || !g.S || g.S.phase !== 'play') { g && g.input && (g.input.on = false); return; }
    const h = g.hero;
    let best = null, bd = 1e9;
    for (const s of g.pool) {
      if (s.e && s.e.state !== 'dead' && s.e.state !== 'rise') {
        const d = Math.hypot(s.e.pos.x - h.pos.x, s.e.pos.z - h.pos.z);
        if (d < bd) { bd = d; best = s.e; }
      }
    }
    if (g.boss && g.boss.state !== 'dead') {
      const d = Math.hypot(g.boss.pos.x - h.pos.x, g.boss.pos.z - h.pos.z);
      if (d < bd) { bd = d; best = g.boss; }
    }
    if (!best) { g.input.on = false; return; }
    const ux = (best.pos.x - h.pos.x) / (bd || 1);
    const uz = (best.pos.z - h.pos.z) / (bd || 1);
    const kite = g.S.hp < kiteHp && bd < 3.2;
    const k = bd > reach ? 1 : 0.25;
    g.input.on = true;
    g.input.id = 1;
    g.input.dx = (kite ? -ux : ux) * k;
    g.input.dy = (kite ? -uz : uz) * k;
    if (!kite) g.attack();
  }, 100);
  return () => clearInterval(id);
}
