// Calendrier des tours, identique pour tous les appareils, sans base de données.
// Chaque heure UTC démarre une série de tours calculée à partir d'une clé secrète.
const crypto = require("crypto");

const SECRET = process.env.BABO_SECRET;
const WAIT = 6000;
const SHOW = 3000;
const BLOCK = 3600000;
const EDGE = 0.03;
const CAP = 12;
const K = 0.085;

const seedOf = (id) =>
  crypto.createHmac("sha256", SECRET).update(String(id)).digest("hex");

const commitOf = (id) =>
  crypto.createHash("sha256").update(seedOf(id)).digest("hex");

function crashOf(id) {
  const r = parseInt(seedOf(id).slice(0, 12), 16) / 2 ** 48;
  return Math.min(
    CAP,
    Math.max(1, Math.floor((100 * (1 - EDGE)) / (1 - r)) / 100)
  );
}

const flyMs = (c) => (Math.log(c) / K) * 1000;

// Tous les tours d'une heure UTC
function rounds(b) {
  const bs = b * BLOCK;
  const list = [];

  for (let t = bs, n = 0; ; n++) {
    const id = b * 1000 + n;
    const c = crashOf(id);
    const crashTime = t + WAIT + flyMs(c);
    const end = crashTime + SHOW;

    if (end > bs + BLOCK) return list;

    list.push({ id, c, start: t, crashTime, end });
    t = end;
  }
}

module.exports = (req, res) => {
  res.setHeader("Cache-Control", "no-store");

  if (!SECRET) {
    return res.status(500).json({
      error: "BABO_SECRET manquant"
    });
  }

  const now = Date.now();
  const b = Math.floor(now / BLOCK);
  const all = rounds(b - 1).concat(rounds(b));

  const cur = all.find((r) => now < r.end) || {
    id: (b + 1) * 1000,
    start: (b + 1) * BLOCK,
    c: null,
    crashTime: Infinity
  };

  const phase =
    now >= cur.crashTime
      ? "crash"
      : now < cur.start + WAIT
      ? "wait"
      : "fly";

  const done = all
    .filter((r) => now >= r.crashTime)
    .slice(-20)
    .reverse();

  res.status(200).json({
    now,
    id: cur.id,
    slotStart: cur.start,
    wait: WAIT,
    phase,
    crashAt: phase === "crash" ? cur.c : null,
    commit: commitOf(cur.id),

    // Aperçu réservé à la page watch en mode démonstration.
    ...(req.query &&
    req.query.preview === "1" &&
    cur.c !== null
      ? { previewAt: cur.c }
      : {}),

    results: done.map((r) => ({
      id: r.id,
      c: r.c,
      seed: seedOf(r.id)
    }))
  });
};
