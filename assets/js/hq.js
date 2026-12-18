// ============================================================
//  HQ interior: elevator rides, doors, guide prompt, shortcuts.
// ============================================================
(() => {
  const html = document.documentElement;
  const body = document.body;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const store = {
    get(s, k) { try { return window[s].getItem(k); } catch (e) { return null; } },
    set(s, k, v) { try { window[s].setItem(k, v); } catch (e) {} },
    del(s, k) { try { window[s].removeItem(k); } catch (e) {} },
  };
  const LABELS = ["L", "1", "2", "3", "4", "5"];
  const here = Number(body.dataset.floor || 0);
  const inside = body.classList.contains("hq");
  let busy = false;

  const els = {
    num: document.getElementById("elev-num"), dir: document.getElementById("elev-dir"),
    dnum: document.getElementById("doors-num"), ddir: document.getElementById("doors-dir"),
  };
  function show(level, dir) {
    const label = typeof level === "number" ? LABELS[level] : level;
    if (els.num) els.num.textContent = label;
    if (els.dnum) els.dnum.textContent = label;
    if (els.dir) els.dir.textContent = dir;
    if (els.ddir) els.ddir.textContent = dir;
  }

  function go(href, flag) {
    store.set("sessionStorage", "hq-ride", flag || "1");
    location.href = href;
  }

  // ---------- riding the elevator ----------
  function ride(target, href) {
    if (busy) return;
    if (reduce || !inside) return go(href);
    busy = true;
    const dir = target > here ? "▲" : target < here ? "▼" : "■";
    html.classList.add("doors-shut");
    let cur = here;
    show(cur, dir);
    const step = () => {
      if (cur !== target) { cur += target > cur ? 1 : -1; show(cur, dir); setTimeout(step, 170); }
      else setTimeout(() => go(href), 220);
    };
    setTimeout(step, 420);
  }

  function exit(href) {
    if (busy) return;
    busy = true;
    if (!reduce && inside) {
      html.classList.add("doors-shut");
      show("EXIT", "▼");
      setTimeout(() => { location.href = href; }, 520);
    } else location.href = href;
  }

  // walking in through the front door (outside page)
  function enter(href) {
    if (busy) return;
    busy = true;
    if (reduce) return go(href, "enter");
    body.classList.add("entering");
    setTimeout(() => go(href, "enter"), 650);
  }

  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest("a[data-ride], a[data-exit], a[data-enter]");
    if (!a) return;
    e.preventDefault();
    if (a.closest("#briefing")) store.set("localStorage", "hq-briefed", "1");
    if (a.hasAttribute("data-enter")) enter(a.href);
    else if (a.hasAttribute("data-exit")) exit(a.href);
    else ride(Number(a.dataset.ride), a.href);
  });

  // ---------- arriving ----------
  const arrived = store.get("sessionStorage", "hq-ride");
  store.del("sessionStorage", "hq-ride");
  if (arrived && inside) {
    show(arrived === "enter" ? "HQ" : here, "■");
    setTimeout(() => {
      html.classList.remove("doors-shut");
      show(here, "■");
    }, reduce ? 0 : 450);
  } else {
    html.classList.remove("doors-shut");
  }
  // back/forward cache: never come back to shut doors
  addEventListener("pageshow", (e) => { if (e.persisted) { busy = false; html.classList.remove("doors-shut"); body.classList.remove("entering"); show(here, "■"); } });

  // ---------- quick view (plain text instead of exploring) ----------
  function setQuick(on) {
    html.classList.toggle("quick", on);
    store.set("localStorage", "hq-quick", on ? "1" : "0");
    document.querySelectorAll("[data-quick]").forEach((c) => { c.checked = on; });
    document.querySelectorAll("[data-quick-btn]").forEach((b) => {
      b.setAttribute("aria-pressed", on);
      const v = b.querySelector("b"); if (v) v.textContent = on ? "ON" : "OFF";
    });
    if (on) closeInfo(false);
    // objects are only buttons while exploring
    const live = !on && body.classList.contains("explore");
    document.querySelectorAll(".stage .hot").forEach((b) => { b.tabIndex = live ? 0 : -1; b.setAttribute("aria-hidden", live ? "false" : "true"); });   // room objects only, never Pat
  }
  document.querySelectorAll("[data-quick]").forEach((c) => c.addEventListener("change", () => setQuick(c.checked)));
  document.querySelectorAll("[data-quick-btn]").forEach((b) => b.addEventListener("click", () => setQuick(!html.classList.contains("quick"))));

  // ---------- clickable objects ----------
  let openBtn = null;
  const col = () => parseFloat(getComputedStyle(body).getPropertyValue("--col")) || 0;
  function place(panel, btn) {
    const r = btn.getBoundingClientRect();
    const vw = innerWidth - col(), vh = innerHeight;
    panel.classList.remove("side-left", "side-right", "sheet");
    if (innerWidth <= 760) { panel.classList.add("sheet"); panel.style.left = panel.style.top = ""; return; }
    const w = panel.offsetWidth, h = panel.offsetHeight, gap = 26;
    let left, side;
    if (r.right + gap + w <= vw - 12) { left = r.right + gap; side = "side-left"; }
    else if (r.left - gap - w >= 12) { left = r.left - gap - w; side = "side-right"; }
    else { left = Math.max(12, Math.min(vw - w - 12, r.left + r.width / 2 - w / 2)); side = ""; }
    const mid = r.top + Math.min(r.height, 160) / 2;
    const top = Math.max(70, Math.min(vh - h - 64, mid - h / 2));
    panel.style.left = left + "px"; panel.style.top = top + "px";
    panel.style.setProperty("--ay", Math.max(18, Math.min(h - 30, mid - top)) + "px");
    if (side) panel.classList.add(side);
  }
  function openInfo(btn) {
    const panel = document.getElementById(btn.dataset.info);
    if (!panel) return;
    closeInfo(false);
    openBtn = btn;
    btn.setAttribute("aria-expanded", "true");
    panel.classList.add("open");
    place(panel, btn);
    const x = panel.querySelector(".info-close"); x && x.focus({ preventScroll: true });
  }
  function closeInfo(refocus = true) {
    if (!openBtn) return;
    const panel = document.getElementById(openBtn.dataset.info);
    panel && panel.classList.remove("open", "side-left", "side-right", "sheet");
    openBtn.setAttribute("aria-expanded", "false");
    if (refocus) openBtn.focus({ preventScroll: true });
    openBtn = null;
  }
  document.querySelectorAll(".hot").forEach((btn) => btn.addEventListener("click", () => {
    if (html.classList.contains("quick") && inside) return;
    openBtn === btn ? closeInfo() : openInfo(btn); // a second click puts it away
  }));
  document.querySelectorAll(".info-close").forEach((x) => x.addEventListener("click", () => closeInfo()));
  addEventListener("resize", () => { if (openBtn) place(document.getElementById(openBtn.dataset.info), openBtn); });
  setQuick(html.classList.contains("quick")); // sync the switches with the saved setting

  window.HQ = { openInfo, closeInfo, isOpen: (b) => openBtn === b };   // the flyby (tower.js) checks this to pause

  if (!inside) return; // the rest only applies inside the tower

  // ---------- heroes: each has a chance to be on its floor this visit (always the same spot) ----------
  const forceAll = /[?&]heroes=all\b/.test(location.search);   // add ?heroes=all to the URL to see every hero
  document.querySelectorAll(".hero-spot[data-chance]").forEach((spot) => {
    if (forceAll || Math.random() * 100 < Number(spot.dataset.chance)) spot.hidden = false;
  });

  // ---------- guide prompt ----------
  const box = document.getElementById("briefing");
  const text = box && box.querySelector("[data-type]");
  const full = text ? text.textContent : "";
  let typing;
  function openGuide() {
    if (!box) return;
    box.hidden = false;
    body.classList.add("guide-open");
    const btn = box.querySelector("[data-close]");
    clearInterval(typing);
    if (!reduce && text) {
      let n = 0;
      text.textContent = "";
      typing = setInterval(() => {
        n += 2;
        text.textContent = full.slice(0, n);
        if (n >= full.length) clearInterval(typing);
      }, 18);
    }
    btn && btn.focus();
  }
  function closeGuide() {
    if (!box || box.hidden) return;
    clearInterval(typing);
    if (text) text.textContent = full;
    box.hidden = true;
    body.classList.remove("guide-open");
    store.set("localStorage", "hq-briefed", "1");
    const help = document.querySelector("[data-help]");
    help && help.focus();
  }
  if (box) {
    box.addEventListener("click", (e) => {
      if (e.target.closest("[data-close]") || e.target === box) closeGuide();
      else if (text && text.textContent !== full) { clearInterval(typing); text.textContent = full; } // click to skip typing
    });
  }
  document.querySelectorAll("[data-help]").forEach((b) => b.addEventListener("click", openGuide));
  if (here === 0 && body.classList.contains("explore") && !html.classList.contains("quick") && !store.get("localStorage", "hq-briefed")) {
    setTimeout(openGuide, arrived ? 900 : 300);
  }

  // ---------- keyboard: like the game's controls ----------
  const rides = {};
  document.querySelectorAll(".elev-floors a[data-ride]").forEach((a) => { rides[a.dataset.ride] = a.href; });
  document.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    const k = e.key.toLowerCase();
    if (box && !box.hidden) { if (k === "escape" || k === "enter") { e.preventDefault(); closeGuide(); } return; }
    if (k === "escape" && openBtn) { closeInfo(); return; }
    if (k === "q") { setQuick(!html.classList.contains("quick")); return; }
    if (k === "u" && rides[here + 1]) ride(here + 1, rides[here + 1]);
    else if (k === "d" && rides[here - 1]) ride(here - 1, rides[here - 1]);
    else if (k === "l" && here !== 0) ride(0, rides[0]);
    else if (/^[1-5]$/.test(k) && Number(k) !== here && rides[k]) ride(Number(k), rides[k]);
    else if (k === "escape") { const x = document.querySelector("[data-exit]"); x && exit(x.href); }
    else if (k === "?" || (k === "/" && e.shiftKey)) openGuide();
  });

  // ---------- copy email (Signal deck) ----------
  document.querySelectorAll("[data-copy]").forEach((b) => b.addEventListener("click", async () => {
    const out = document.querySelector(".copied");
    try { await navigator.clipboard.writeText(b.dataset.copy); if (out) out.textContent = "Copied! Paste it into any mail app."; }
    catch (e) { if (out) out.textContent = "Copy failed. My email is " + b.dataset.copy; }
  }));
})();
