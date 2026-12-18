// ============================================================
//  Outside view: an 8-bit HQ tower drawn on a canvas.
//  The page opens at street level; scroll up to climb.
// ============================================================
(() => {
  const canvas = document.getElementById("tower");
  const scene = document.getElementById("scene");
  if (!canvas || !scene) return;

  const C = {
    sky0: "#2e5ca8", sky1: "#3e76c4", sky2: "#5c96da", sky3: "#86b8e8", sky4: "#b8d8f0", haze: "#d6e6f0",
    cloud: "#fafafc", cloud2: "#dce6f2", cloud3: "#b8c8de",
    lake0: "#285c82", lake1: "#38769c", lake2: "#78b0ce",
    conc0: "#e6e2da", conc1: "#c4c0b8", conc2: "#9a9894", conc3: "#76767a",
    steel0: "#627084", steel1: "#465264", steel2: "#2e3644",
    glass0: "#426e8c", glass1: "#2c4e68", glassHi: "#96c4dc",
    brick0: "#9c5242", brick1: "#7a3e34",
    asph: "#34383e", walk: "#a8a6a0", lit: "#ffd678", taxi: "#f5c518", red: "#d63031", white: "#f6f4ec", ink: "#161a22",
    tree: "#40784c", tree2: "#2c5c3a",
  };
  const EMBLEM = [
    ".KKKKKKKKKKKKKK.", "KBBBBBBBRRRRRRRK", "KBBWWWBBRRRRRRRK", "KBBWWWBBRWRRRRRK", "KBBWWWBBRWWRRRRK", "KBBBWBBBRWWWRRRK",
    "KBBWWWBBRWWRRRRK", "KBBWWWBBRWRRRRRK", "KBBBBBBBRRRRRRRK", "KBGGBBBBRRRRGGRK", "KBBGGBBBRRRGGRRK", ".KBBGGBBRRGGRRK.",
    ".KBBBGGBRGGRRRK.", "..KBBBGGGGRRRK..", "...KBBBGGRRRK...", "....KBBGGRRK....", ".....KKBRKK.....", ".......KK.......",
  ];
  const EMC = { K: C.ink, B: "#2f6fd6", R: C.red, W: C.white, G: C.taxi };

  // vertical layout, in art pixels
  const H = 1176, GROUND = 1128, BASE_TOP = 1010, SHAFT_TOP = 330, POD_Y = 470, CLOUD_BANK = 560, HORIZON = 1030;
  const ANT_TOP = 36, DECK_Y = 300;

  let PX = 4, W = 320, cx = 160;
  const stat = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  let sctx;

  const seeded = (s) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const rgb = (a) => `rgb(${a[0]},${a[1]},${a[2]})`;
  const mix = (a, b, t) => rgb(hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t)));
  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  function R(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }

  // ---------- sky with ordered dithering ----------
  function drawSky(g) {
    const stops = [[0, C.sky0], [380, C.sky1], [700, C.sky2], [940, C.sky3], [HORIZON, C.haze]];
    const img = g.createImageData(W, H);
    const d = img.data;
    for (let y = 0; y < H; y++) {
      let i = 0;
      while (i < stops.length - 2 && y > stops[i + 1][0]) i++;
      const [y0, c0] = stops[i], [y1, c1] = stops[i + 1];
      const t = Math.min(1, Math.max(0, (y - y0) / (y1 - y0)));
      const A = hex(c0), B = hex(c1);
      for (let x = 0; x < W; x++) {
        const c = t * 16 > BAYER[y & 3][x & 3] + 0.5 ? B : A;
        const k = (y * W + x) * 4;
        d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; d[k + 3] = 255;
      }
    }
    g.putImageData(img, 0, 0);
  }

  // ---------- pixel cumulus ----------
  function cloud(g, cx_, cy, w, h, rnd, far = 0) {
    const n = Math.max(3, Math.floor(w / 7)), puffs = [];
    for (let i = 0; i < n; i++) {
      const px = cx_ - w / 2 + (i + 0.5) * w / n;
      const r = Math.max(3, Math.floor(h * (0.45 + 0.55 * Math.sin(Math.PI * (i + 0.5) / n)) * (0.75 + rnd() * 0.3)));
      puffs.push([px, cy - r / 2, r]);
    }
    const base = cy + h / 4;
    const cols = [mix(C.cloud, C.haze, far), mix(C.cloud2, C.haze, far), mix(C.cloud3, C.haze, far)];
    for (let y = Math.floor(cy - h * 2); y <= base; y++) {
      for (let x = Math.floor(cx_ - w); x < cx_ + w; x++) {
        if (!puffs.some(([a, b, r]) => (x - a) ** 2 + (y - b) ** 2 <= r * r)) continue;
        const dd = (base - y) / (h * 1.4);
        const c = dd < 0.18 ? cols[2] : dd < 0.42 ? (((x + y) & 1) || dd < 0.3 ? cols[1] : cols[0]) : cols[0];
        R(g, x, y, 1, 1, c);
      }
    }
  }
  // cache cloud sprites so drifting clouds stay cheap to draw
  function cloudSprite(w, h, seed, far) {
    const cv = document.createElement("canvas");
    cv.width = w * 2 + 4; cv.height = h * 3 + 4;
    cloud(cv.getContext("2d"), w + 2, h * 2 + 1, w, h, seeded(seed), far);
    return cv;
  }

  function building(g, x, top, w, bottom, rnd, kind, far = 0) {
    const body = { glass: C.glass1, conc: C.conc1, brick: C.brick0, steel: C.steel0 }[kind];
    const win = { glass: C.glass0, conc: C.steel1, brick: C.brick1, steel: C.steel2 }[kind];
    R(g, x, top, w, bottom - top, mix(body, C.haze, far));
    R(g, x, top, w, 1, mix(mix(body, C.white, 0.35), C.haze, far));
    for (let y = top + 2; y < bottom - 1; y += 3)
      for (let xx = x + 1; xx < x + w - 1; xx += 2) {
        const c = rnd() < 0.07 ? C.lit : kind === "glass" && rnd() < 0.25 ? C.glassHi : win;
        R(g, xx, y, 1, 1, mix(c, C.haze, far));
      }
    if (rnd() < 0.35 && w > 6) R(g, x + w / 3, top - 2, Math.max(2, w / 4), 2, mix(C.steel1, C.haze, far));
  }
  function skyline(g, base, hmin, hmax, wmin, wmax, rnd, far, avoid) {
    let x = -Math.floor(rnd() * 6);
    const kinds = ["glass", "conc", "brick", "steel"];
    while (x < W) {
      const w = wmin + Math.floor(rnd() * (wmax - wmin + 1));
      let h = hmin + Math.floor(rnd() * (hmax - hmin + 1));
      if (avoid && x + w > avoid[0] && x < avoid[1]) h = Math.min(h, avoid[2]);
      building(g, x, base - h, w, base, rnd, kinds[Math.floor(rnd() * 4)], far);
      x += w + Math.floor(rnd() * 2);
    }
  }

  // ---------- the tower ----------
  function shaftWidth(y) { // tapers like the CN Tower, flaring into legs at the base
    const t = (y - SHAFT_TOP) / (BASE_TOP - SHAFT_TOP);
    let w = 12 + t * 14;
    if (t > 0.82) w += ((t - 0.82) / 0.18) ** 2 * 40;
    return Math.round(w / 2) * 2;
  }
  function drawTower(g) {
    // antenna: red and white segments
    for (let y = ANT_TOP; y < DECK_Y; y++) {
      const t = (y - ANT_TOP) / (DECK_Y - ANT_TOP);
      const w = Math.max(2, Math.round(2 + t * 4));
      const seg = Math.floor((y - ANT_TOP) / 18) % 2 ? C.white : C.red;
      R(g, cx - w / 2, y, w / 2, 1, seg);
      R(g, cx, y, w / 2, 1, mix(seg, C.ink, 0.2));
    }
    // upper deck (small pod)
    R(g, cx - 9, DECK_Y, 18, 3, C.conc0);
    R(g, cx - 10, DECK_Y + 3, 20, 5, C.glass1);
    for (let x = cx - 9; x < cx + 10; x += 2) R(g, x, DECK_Y + 5, 1, 1, C.glassHi);
    R(g, cx - 9, DECK_Y + 8, 18, 2, C.conc1);
    R(g, cx - 7, DECK_Y + 10, 14, 2, C.conc2);
    // shaft: three tones give the rounded concrete form
    for (let y = DECK_Y + 12; y < BASE_TOP; y++) {
      const w = shaftWidth(Math.max(y, SHAFT_TOP));
      const x0 = cx - w / 2, third = Math.max(2, Math.round(w / 3));
      R(g, x0, y, third, 1, C.conc2);
      R(g, x0 + third, y, w - third * 2, 1, C.conc0);
      R(g, x0 + w - third, y, third, 1, C.conc1);
      if (y % 40 === 0) R(g, x0, y, w, 1, C.conc3);
    }
    // glass elevator track on the shaft
    for (let y = POD_Y + 40; y < BASE_TOP - 30; y++) R(g, cx + 1, y, 2, 1, mix(C.glass1, C.conc1, 0.3));
    // main pod (the skypod)
    const pod = [
      [-22, 3, C.conc0], [-28, 3, C.conc0], [-32, 9, "win"], [-34, 4, C.white], [-33, 4, C.conc1],
      [-30, 8, "win2"], [-26, 3, C.conc1], [-22, 3, C.conc2], [-16, 3, C.conc2], [-10, 3, C.conc3],
    ];
    let y = POD_Y - 18;
    for (const [hw, h, col] of pod) {
      const w = -hw * 2;
      if (col === "win" || col === "win2") {
        R(g, cx - w / 2, y, w, h, col === "win" ? C.glass1 : C.glass0);
        for (let x = cx - w / 2 + 1; x < cx + w / 2 - 1; x += 3) R(g, x, y + 1, 1, h - 2, C.steel2);
        for (let x = cx - w / 2 + 2; x < cx - w / 2 + w * 0.45; x += 3) R(g, x, y + 1, 1, 2, C.glassHi);
      } else R(g, cx - w / 2, y, w, h, col);
      R(g, cx + w / 2 - 3, y, 3, h, "rgba(22,26,34,.18)");
      y += h;
    }
    drawBase(g);
  }

  function drawBase(g) {
    const bw = Math.min(W - 24, 170), x0 = cx - bw / 2;
    // stepped HQ podium
    R(g, x0 + 14, BASE_TOP, bw - 28, 4, C.conc0);
    R(g, x0 + 10, BASE_TOP + 4, bw - 20, 26, C.steel1);
    R(g, x0, BASE_TOP + 30, bw, 4, C.conc0);
    R(g, x0 + 2, BASE_TOP + 34, bw - 4, GROUND - BASE_TOP - 34, C.steel1);
    const rnd = seeded(7);
    for (let y = BASE_TOP + 7; y < BASE_TOP + 27; y += 4)
      for (let x = x0 + 13; x < x0 + bw - 13; x += 4) R(g, x, y, 3, 2, rnd() < 0.15 ? C.lit : rnd() < 0.3 ? C.glassHi : C.glass0);
    for (let y = BASE_TOP + 38; y < GROUND - 34; y += 5)
      for (let x = x0 + 5; x < x0 + bw - 5; x += 5) {
        if (Math.abs(x + 1 - cx) < 16) continue;
        R(g, x, y, 4, 3, rnd() < 0.15 ? C.lit : rnd() < 0.3 ? C.glassHi : C.glass0);
      }
    // emblem plaque above the entrance
    R(g, cx - 12, BASE_TOP + 36, 24, 26, C.conc0);
    R(g, cx - 11, BASE_TOP + 37, 22, 24, C.steel2);
    EMBLEM.forEach((row, yy) => [...row].forEach((ch, xx) => { if (ch !== ".") R(g, cx - 8 + xx, BASE_TOP + 40 + yy, 1, 1, EMC[ch]); }));
    // ground-floor lobby glass
    const gy = GROUND - 30;
    R(g, x0 + 2, gy, bw - 4, 30, C.glass0);
    for (let x = x0 + 2; x < x0 + bw - 2; x += 8) R(g, x, gy, 1, 30, C.steel2);
    for (let x = x0 + 4; x < x0 + bw - 4; x += 8) R(g, x, gy + 2, 2, 10, C.glassHi);
    R(g, x0 + 2, gy, bw - 4, 2, C.steel2);
    // the door: taxi-yellow frame, warm lobby light inside
    R(g, cx - 14, gy - 6, 28, 3, C.taxi); R(g, cx - 14, gy - 3, 28, 1, mix(C.taxi, C.ink, 0.35));
    R(g, cx - 11, gy + 1, 22, 29, C.taxi);
    R(g, cx - 9, gy + 3, 18, 27, C.ink);
    R(g, cx - 8, gy + 4, 7, 26, C.lit); R(g, cx + 1, gy + 4, 7, 26, C.lit);
    R(g, cx - 8, gy + 4, 2, 26, C.white); R(g, cx + 1, gy + 4, 2, 26, C.white);
    R(g, cx - 3, gy + 15, 1, 5, C.steel2); R(g, cx + 2, gy + 15, 1, 5, C.steel2);
  }

  function drawStreet(g) {
    R(g, 0, GROUND, W, 10, C.walk);
    for (let x = 0; x < W; x += 12) R(g, x, GROUND, 1, 10, C.conc2);
    R(g, 0, GROUND + 10, W, 2, C.conc2);
    R(g, 0, GROUND + 12, W, H - GROUND - 12, C.asph);
    for (let x = 4; x < W; x += 22) R(g, x, GROUND + 36, 10, 2, C.taxi);
    // steps up to the door
    R(g, cx - 13, GROUND, 26, 2, C.conc0); R(g, cx - 15, GROUND + 2, 30, 2, C.conc1);
    // lamp posts and trees, kept clear of the entrance
    for (let k = 1; cx - 30 - k * 46 > -10 || cx + 30 + k * 46 < W + 10; k++) {
      for (const s of [-1, 1]) {
        const x = cx + s * (30 + k * 46);
        if (k % 2) {
          R(g, x, GROUND - 34, 2, 34, C.steel2); R(g, x - 3 * (s < 0 ? 0 : 1), GROUND - 34, 5, 2, C.steel2);
          R(g, x - 3 * (s < 0 ? 0 : 1) + (s < 0 ? 3 : 0), GROUND - 32, 2, 2, C.lit);
        } else {
          R(g, x, GROUND - 12, 2, 12, C.brick1);
          for (let dy = 0; dy < 12; dy++) { const w = 12 - Math.abs(dy - 5) * 2; R(g, x + 1 - w / 2, GROUND - 24 + dy, Math.max(2, w), 1, dy < 6 ? C.tree : C.tree2); }
        }
      }
    }
  }

  // ---------- static layer ----------
  function drawStatic() {
    stat.width = W; stat.height = H;
    sctx = stat.getContext("2d");
    drawSky(sctx);
    const rnd = seeded(42);
    // lake with sparkles
    for (let y = HORIZON; y < HORIZON + 26; y++) R(sctx, 0, y, W, 1, mix(C.lake1, C.lake0, (y - HORIZON) / 26));
    for (let i = 0; i < W; i++) R(sctx, Math.floor(rnd() * W), HORIZON + 1 + Math.floor(rnd() * 24), 2 + Math.floor(rnd() * 4), 1, C.lake2);
    R(sctx, 0, HORIZON, W, 1, C.lake2);
    // far clouds resting on the horizon
    for (let x = -10; x < W + 20; x += 34) cloud(sctx, x, HORIZON - 6, 26, 8, rnd, 0.45);
    // city: far, middle, near rows (kept below the HQ podium line)
    const keep = [cx - 90, cx + 90, 0];
    skyline(sctx, GROUND - 40, 30, 70, 6, 12, rnd, 0.5, null);
    skyline(sctx, GROUND - 20, 30, 80, 10, 18, rnd, 0.25, [cx - 95, cx + 95, 60]);
    skyline(sctx, GROUND, 24, 60, 14, 24, rnd, 0, [keep[0] - 10, keep[1] + 10, 0]);
    drawTower(sctx);
    drawStreet(sctx);
  }

  // ---------- moving things ----------
  const drifting = [];
  function setupClouds() {
    drifting.length = 0;
    const rnd = seeded(9);
    const add = (y, w, h, speed, far) => drifting.push({ x: rnd() * (W + 120) - 60, y, img: cloudSprite(w, h, Math.floor(rnd() * 1e6), far), speed });
    // a cloud bank around the pod level, plus scattered clouds on the climb
    for (let i = 0; i < Math.ceil(W / 40) + 2; i++) add(CLOUD_BANK + Math.floor(rnd() * 26), 28 + Math.floor(rnd() * 14), 12, 0.6 + rnd() * 0.3, 0);
    for (let y = 120; y < 960; y += 70) if (y < CLOUD_BANK - 50 || y > CLOUD_BANK + 60) add(y + Math.floor(rnd() * 30), 16 + Math.floor(rnd() * 16), 6, 0.3 + rnd() * 0.5, 0.1);
  }

  let last = 0, frame = 0;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function tick(now) {
    if (!reduce) requestAnimationFrame(tick);
    if (now - last < 80) return; // ~12 fps, plenty for 8-bit
    last = now; frame++;
    ctx.drawImage(stat, 0, 0);
    // clouds in front of the tower
    for (const c of drifting) {
      c.x += c.speed * 0.6;
      if (c.x > W + 40) c.x = -c.img.width - 10;
      ctx.drawImage(c.img, Math.round(c.x), Math.round(c.y - c.img.height + 6));
    }
    // glass elevator riding the shaft
    const span = BASE_TOP - 40 - (POD_Y + 40), p = (frame % 300) / 300, e = p < 0.5 ? p * 2 : 2 - p * 2;
    const ey = Math.round(BASE_TOP - 40 - e * span);
    R(ctx, cx, ey, 4, 6, C.taxi); R(ctx, cx + 1, ey + 1, 2, 3, C.lit);
    // blinking antenna beacon
    if (frame % 16 < 8) { R(ctx, cx - 2, ANT_TOP - 4, 4, 4, C.red); R(ctx, cx - 1, ANT_TOP - 3, 2, 2, "#ff8a7a"); }
    else R(ctx, cx - 1, ANT_TOP - 2, 2, 2, C.brick1);
    // a taxi driving by
    const tx = Math.round(((frame * 2) % (W + 60)) - 30), ty = GROUND + 20;
    R(ctx, tx, ty, 18, 4, C.taxi); R(ctx, tx + 4, ty - 3, 9, 3, C.taxi);
    R(ctx, tx + 5, ty - 2, 3, 2, C.glassHi); R(ctx, tx + 9, ty - 2, 3, 2, C.glassHi);
    R(ctx, tx + 2, ty + 4, 3, 2, C.ink); R(ctx, tx + 13, ty + 4, 3, 2, C.ink);
  }

  // ---------- HTML overlays positioned on the art ----------
  function place(el, x, y) { if (el) { el.style.left = x * PX + "px"; el.style.top = y * PX + "px"; } }
  function placeOverlays() {
    const door = document.getElementById("door");
    if (door) {
      place(door, cx - 11, GROUND - 29);
      door.style.width = 22 * PX + "px"; door.style.height = 29 * PX + "px";
    }
    place(document.getElementById("door-sign"), cx, GROUND - 46);
    const narrow = W * PX < 760;
    document.querySelectorAll("[data-at]").forEach((el) => {
      const at = el.dataset.at;
      const y = { deck: DECK_Y - 10, pod: POD_Y - 30, shaft: 760, base: BASE_TOP + 30 }[at];
      const gap = at === "base" ? Math.min(W / 2 - 8, 95) : 40; // clear the HQ podium
      const room = (W / 2 - gap - 12) * PX;
      if (narrow || room < 200) { // not enough space beside the tower: centre the sign over the sky
        const side = Math.max(12, (W * PX - 420) / 2);
        el.style.left = side + "px"; el.style.right = side + "px"; el.style.maxWidth = "none";
        el.style.top = (at === "base" ? BASE_TOP * PX - el.offsetHeight - 70 : y * PX) + "px";
        return;
      }
      el.style.maxWidth = Math.max(200, Math.min(320, room)) + "px";
      el.style.top = y * PX + "px";
      if (el.dataset.side === "left") { el.style.right = (W - cx + gap) * PX + "px"; el.style.left = "auto"; }
      else { el.style.left = (cx + gap) * PX + "px"; el.style.right = "auto"; }
    });
  }

  function layout() {
    const vw = document.documentElement.clientWidth;
    PX = Math.max(2, Math.min(4, Math.floor(vw / 230)));
    W = Math.ceil(vw / PX); cx = Math.floor(W / 2);
    canvas.width = W; canvas.height = H;
    canvas.style.width = W * PX + "px"; canvas.style.height = H * PX + "px";
    scene.style.height = H * PX + "px";
    drawStatic(); setupClouds(); placeOverlays();
    last = 0; tick(performance.now() + 100);
  }

  // open at street level
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  layout();
  window.scrollTo(0, document.documentElement.scrollHeight);
  if (!reduce) requestAnimationFrame(tick);

  let rt;
  addEventListener("resize", () => {
    const ratio = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight);
    clearTimeout(rt);
    rt = setTimeout(() => { layout(); scrollTo(0, ratio * (document.documentElement.scrollHeight - innerHeight)); }, 120);
  });

  // scroll hints
  const up = document.getElementById("hint-up"), down = document.getElementById("hint-down");
  function hints() {
    const max = document.documentElement.scrollHeight - innerHeight;
    up && up.classList.toggle("show", scrollY > max - 240);
    down && down.classList.toggle("show", scrollY < max * 0.25);
  }
  addEventListener("scroll", hints, { passive: true }); hints();

  // ---------- Pat Powers: flies past the top of the tower every 20-30 s while it's in view ----------
  //  Click him and he stops to hover upright (idle pose) while his fun fact is open.
  const flyer = document.getElementById("flyer");
  if (flyer) {
    const btn = flyer.querySelector(".hot");
    const [minS, maxS] = (flyer.dataset.every || "20,30").split(",").map(Number);
    const FLY = flyer.dataset.fly.split(",").map(Number);    // w, h, marker x, marker y (art px)
    const IDLE = flyer.dataset.idle.split(",").map(Number);
    const nearTop = () => scrollY < DECK_Y * PX;            // the antenna and upper deck are on screen
    let fx = 0, fy = 0, flying = false, idle = false, timer = null, lastT = 0, flapT = 0, firstVisit = true;
    const draw = () => { flyer.style.left = Math.round(fx / PX) * PX + "px"; flyer.style.top = Math.round(fy / PX) * PX + "px"; };
    function setIdle(on) {
      if (on === idle) return;
      const [w, h, mx, my] = on ? IDLE : FLY, [pw, ph] = on ? FLY : IDLE;
      fx += (pw - w) * PX / 2; fy += (ph - h) * PX / 2;     // keep him centred where he was
      idle = on;
      flyer.style.setProperty("--w", w); flyer.style.setProperty("--h", h);
      btn.style.setProperty("--mx", mx); btn.style.setProperty("--my", my);
      flyer.classList.toggle("idle", on); flyer.classList.remove("flap"); flapT = 0;
      draw();
    }
    // runs before hq.js's click handler, so the fun-fact panel lines up with the idle pose
    btn.addEventListener("click", () => { if (!reduce) setIdle(!(window.HQ && window.HQ.isOpen(btn))); });
    const place = () => { flyer.style.setProperty("--s", PX); fy = (ANT_TOP + 60) * PX; };
    function step(now) {
      if (!flying) return;
      const dt = Math.min(0.1, (now - lastT) / 1000); lastT = now;
      const open = window.HQ && window.HQ.isOpen(btn);
      if (open !== idle) setIdle(open);                     // closed with the x or Esc: back to flying
      flapT += dt;
      if (idle) {
        if (flapT > 0.5) { flapT = 0; flyer.classList.toggle("flap"); }     // slow float bob
      } else {
        fx += 240 * dt;
        if (flapT > 0.18) { flapT = 0; flyer.classList.toggle("flap"); }    // cape flutter
      }
      draw();
      if (!idle && fx > W * PX + 20) { flying = false; flyer.hidden = true; schedule(false); return; }
      requestAnimationFrame(step);
    }
    function launch() {
      timer = null;
      if (!nearTop()) return;
      setIdle(false); place(); fx = -FLY[0] * PX; flyer.hidden = false; draw();
      flying = true; lastT = performance.now(); requestAnimationFrame(step);
    }
    function schedule(first) {
      if (timer || flying || !nearTop()) return;
      timer = setTimeout(launch, first ? 2500 : (minS + Math.random() * (maxS - minS)) * 1000);
    }
    if (reduce) {                                          // no motion: he hovers beside the antenna, idle
      place(); fx = (cx + 20) * PX; setIdle(true); flyer.hidden = false; draw();
    } else {
      addEventListener("scroll", () => {
        if (nearTop()) { if (!timer && !flying) { schedule(firstVisit); firstVisit = false; } }
        else if (timer) { clearTimeout(timer); timer = null; firstVisit = true; }
      }, { passive: true });
      schedule(true);
    }
  }
})();
