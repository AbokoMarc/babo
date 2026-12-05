// Calendrier des tours, identique pour tous les appareils, sans base de données.
// Chaque heure UTC démarre une série de tours calculée à partir d'une clé secrète.
// Le point d'explosion du tour en cours n'est JAMAIS envoyé avant l'explosion.
const crypto = require("crypto");

const SECRET = process.env.BABO_SECRET || "change-moi-dans-les-variables-vercel";
const WAIT = 6000;      // compte à rebours avant décollage (ms)
const SHOW = 3000;      // durée d'affichage de l'explosion (ms)
const BLOCK = 3600000;  // une série de tours par heure UTC
const EDGE = 0.03;      // avantage de la maison
const CAP = 12;         // cote maximale
const K = 0.085;        // vitesse de montée : cote = exp(K * secondes)

function crashOf(id) {
  const h = crypto.createHmac("sha256", SECRET).update(String(id)).digest();
  const r = h.readUIntBE(0, 6) / 2 ** 48;
  if (r < EDGE) return 1;
  return Math.min(CAP, Math.max(1, Math.floor((100 * (1 - EDGE)) / (1 - r)) / 100));
}
const flyMs = (c) => (Math.log(c) / K) * 1000;

function state(now) {
  const bs = Math.floor(now / BLOCK) * BLOCK;
  const b = bs / BLOCK;
  let t = bs, n = 0;
  const done = [];
  for (;;) {
    const id = b * 1000 + n;
    const c = crashOf(id);
    const crashTime = t + WAIT + flyMs(c);
    const end = crashTime + SHOW;
    if (end > bs + BLOCK) return { id: (b + 1) * 1000, start: bs + BLOCK, phase: "wait", crashAt: null, done };
    if (now < end) {
      const phase = now < t + WAIT ? "wait" : now < crashTime ? "fly" : "crash";
      if (phase === "crash") done.push(c);
      return { id, start: t, phase, crashAt: phase === "crash" ? c : null, done };
    }
    done.push(c);
    t = end;
    n++;
  }
}

module.exports = (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Access-Control-Allow-Origin", "*");
  const now = Date.now();
  const s = state(now);
  res.status(200).json({
    now, id: s.id, slotStart: s.start, wait: WAIT, phase: s.phase,
    crashAt: s.crashAt, history: s.done.slice(-20).reverse(),
  });
};
