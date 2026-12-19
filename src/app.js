/* Luyện thi Cambridge: Flyers, KET, PET. App tĩnh, chạy offline, không cần server.
   Dữ liệu lưu trong trình duyệt (localStorage). Nội dung lấy từ window.PACKS và các gói người dùng nhập. */
{
const APP_VERSION = "1.0.0";
const FORMAT_CHECKED = "12/2026";
const LEVELS = {
  movers: { name: "Movers", full: "A1 Movers", cefr: "A1 (YLE)", age: "8 đến 11 tuổi", color: "var(--movers)" },
  flyers: { name: "Flyers", full: "A2 Flyers", cefr: "A2 (YLE)", age: "9 đến 12 tuổi", color: "var(--flyers)" },
  ket: { name: "KET", full: "A2 Key", cefr: "A2", age: "từ 11 tuổi", color: "var(--ket)" },
  pet: { name: "PET", full: "B1 Preliminary", cefr: "B1", age: "từ 12 tuổi", color: "var(--pet)" }
};

/* ---------- lưu trữ ---------- */
const store = {
  get(k, d) { try { const v = localStorage.getItem("lt_" + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem("lt_" + k, JSON.stringify(v)); } catch {} }
};
const S = {
  level: store.get("level", "ket"),
  xp: store.get("xp", 0),
  streak: store.get("streak", { n: 0, last: "" }),
  history: store.get("history", []),
  words: store.get("words", {}),
  packs: store.get("packs", []),
  known: store.get("known", {})
};
const save = k => store.set(k, S[k]);

/* ---------- tiện ích ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a, n) => shuffle(a).slice(0, n);
const today = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const fmtDate = t => new Date(t).toLocaleString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
const L = "ABCDEFGH";
const norm = s => String(s ?? "").toLowerCase().replace(/[’‘`]/g, "'").replace(/:/g, ".").replace(/[^a-z0-9'. -]/g, " ").replace(/\s+/g, " ").trim().replace(/\.$/, "").replace(/^(a|an|the) (?=\S)/, "");
const words = s => (String(s).trim().match(/[A-Za-zÀ-ỹ0-9']+/g) || []).length;
function toast(msg) { const t = document.createElement("div"); t.className = "toast"; t.textContent = msg; document.body.append(t); setTimeout(() => t.remove(), 2600); }

function addXP(n) {
  S.xp += n; save("xp");
  const d = today();
  if (S.streak.last !== d) {
    const y = new Date(); y.setDate(y.getDate() - 1);
    const yd = y.getFullYear() + "-" + String(y.getMonth() + 1).padStart(2, "0") + "-" + String(y.getDate()).padStart(2, "0");
    S.streak = { n: S.streak.last === yd ? S.streak.n + 1 : 1, last: d }; save("streak");
  }
}
function markWord(w, ok) {
  const k = S.level + ":" + w; const r = S.words[k] || { ok: 0, bad: 0 };
  ok ? r.ok++ : r.bad++; r.t = Date.now(); S.words[k] = r; save("words");
}

/* ---------- gói nội dung ---------- */
function allPacks() {
  const map = new Map();
  for (const p of (window.PACKS || [])) map.set(p.id, { ...p, builtin: true });
  for (const p of S.packs) {
    const old = map.get(p.id);
    if (!old || String(p.version) >= String(old.version)) map.set(p.id, { ...p, builtin: false });
  }
  return [...map.values()];
}
function content(level = S.level) {
  const ps = allPacks().filter(p => p.level === level);
  const c = { format: null, grammar: [], tips: [], quiz: [], vocab: [], tests: [] };
  const seen = new Set();
  for (const p of ps) {
    if (p.format) c.format = p.format;
    c.grammar.push(...(p.grammar || [])); c.tips.push(...(p.tips || [])); c.quiz.push(...(p.quiz || []));
    for (const v of (p.vocab || [])) { const w = Array.isArray(v) ? v : [v.w, v.vi, v.t, v.ex]; if (!seen.has(w[0])) { seen.add(w[0]); c.vocab.push(w); } }
    for (const t of (p.tests || [])) c.tests.push({ ...t, pack: p.id });
  }
  return c;
}

/* ---------- đọc bằng giọng máy (Listening) ---------- */
const TTS = {
  ok: "speechSynthesis" in window,
  rate: store.get("rate", 0.9),
  voices() { return this.ok ? speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang)) : []; },
  voiceFor(sp) {
    const vs = this.voices(); if (!vs.length) return null;
    const gb = vs.filter(v => /GB|UK/i.test(v.lang + v.name)); const pool = gb.length ? gb : vs;
    const male = /^(M|B)$/.test(sp);
    const byName = pool.find(v => male ? /male|daniel|george|arthur|ryan|guy|david|mark|james|oliver/i.test(v.name) && !/female/i.test(v.name) : /female|serena|kate|libby|sonia|susan|hazel|martha|emma|amy|samantha|zira/i.test(v.name));
    return byName || pool[male ? Math.min(1, pool.length - 1) : 0];
  },
  play(lines, onend) {
    if (!this.ok) { toast("Trình duyệt này không hỗ trợ đọc tiếng Anh. Hãy mở bằng Chrome, Edge hoặc Safari."); return; }
    speechSynthesis.cancel();
    lines.forEach(([sp, text], i) => {
      const u = new SpeechSynthesisUtterance(text);
      const v = this.voiceFor(sp); if (v) { u.voice = v; u.lang = v.lang; } else u.lang = "en-GB";
      u.rate = this.rate; u.pitch = sp === "G" || sp === "B" ? 1.35 : sp === "M" ? 0.9 : 1.05;
      if (i === 0) u.onstart = () => AUDIO.duck(true);
      if (i === lines.length - 1) u.onend = u.onerror = () => { AUDIO.duck(false); onend && onend(); };
      speechSynthesis.speak(u);
    });
  },
  say(w) { this.play([["W", w]]); },
  stop() { if (this.ok) speechSynthesis.cancel(); AUDIO.duck(false); }
};
if (TTS.ok) speechSynthesis.onvoiceschanged = () => {};


/* ---------- nhạc nền và hiệu ứng âm thanh (tự tạo bằng Web Audio, không dùng tệp nhạc) ---------- */
const TUNES = {
  // Nhạc tự soạn. Mỗi bài 4 ô nhịp: mel = 32 nốt móc đơn (MIDI, 0 = nghỉ), chords = 4 hợp âm, bass = nốt gốc mỗi ô nhịp,
  // trống: chuỗi 16 bước (x = đánh). Tất cả do app tự tạo, không lấy từ bài hát có bản quyền.
  "nhay-vui": { name: "Nhảy vui", bpm: 124,
    mel: [72,0,76,79,76,0,74,72, 69,72,76,0,74,72,69,0, 65,69,72,74,72,69,65,0, 67,71,74,79,77,74,71,67],
    chords: [[60,64,67],[57,60,64],[53,57,60],[55,59,62]], bass: [36,45,41,43],
    kick: "x...x...x...x...", snare: "....x.......x...", hat: "x.x.x.x.x.x.x.x." },
  "sieu-toc": { name: "Siêu tốc", bpm: 150,
    mel: [81,79,76,79,81,84,81,79, 77,76,72,76,77,81,77,76, 76,72,79,76,84,79,76,72, 74,79,83,79,86,83,79,74],
    chords: [[57,60,64],[53,57,60],[60,64,67],[55,59,62]], bass: [45,41,48,43],
    kick: "x...x...x...x.x.", snare: "....x.......x..x", hat: "xxxxxxxxxxxxxxxx" },
  "keo-ngot": { name: "Kẹo ngọt", bpm: 132,
    mel: [77,0,77,81,84,81,77,0, 74,77,81,0,77,74,72,0, 70,74,77,82,81,77,74,70, 72,76,79,84,82,79,76,72],
    chords: [[53,57,60],[50,53,57],[58,62,65],[48,52,55]], bass: [41,38,46,36],
    kick: "x..x..x.x..x..x.", snare: "....x.......x...", hat: "..x...x...x...x." },
  "phieu-luu": { name: "Phiêu lưu", bpm: 116,
    mel: [74,77,81,0,79,77,76,74, 70,74,77,0,76,74,72,70, 72,76,79,0,77,76,74,72, 73,76,81,0,79,76,73,69],
    chords: [[50,53,57],[46,50,53],[48,52,55],[45,49,52]], bass: [38,34,36,33],
    kick: "x.....x.x.......", snare: "....x.......x...", hat: "x.xxx.xxx.xxx.xx" }
};
const GAME_TUNE = { shop: "keo-ngot", memory: "keo-ngot", spell: "nhay-vui", scramble: "nhay-vui", speed: "sieu-toc", balloon: "phieu-luu" };
const AUDIO = {
  ctx: null, music: store.get("music", true), sfx: store.get("sfx", true), choice: store.get("tune", "auto"), tune: null, timer: null, next: 0, i: 0,
  init() {
    if (this.ctx) return this.ctx;
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    try { this.ctx = new AC(); } catch { return null; }
    const c = this.ctx;
    this.master = c.createGain(); this.master.gain.value = 0.9; this.master.connect(c.destination);
    this.mg = c.createGain(); this.mg.gain.value = 0.16; this.mg.connect(this.master);
    this.sg = c.createGain(); this.sg.gain.value = 0.35; this.sg.connect(this.master);
    const len = c.sampleRate * 0.3; this.noise = c.createBuffer(1, len, c.sampleRate);
    const d = this.noise.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return c;
  },
  tone(freq, t, dur, type, gain, out, slide) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.05);
  },
  hit(t, dur, freq, gain) {
    const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noise; f.type = "highpass"; f.frequency.value = freq;
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.mg); s.start(t); s.stop(t + dur + 0.02);
  },
  hz: m => 440 * 2 ** ((m - 69) / 12),
  pick(game) { return this.choice !== "auto" && TUNES[this.choice] ? this.choice : GAME_TUNE[game] || "nhay-vui"; },
  start(name) {
    if (!this.music || !this.init()) return;
    if (this.tune === name && this.timer) return;
    this.stop(); this.tune = name; this.ctx.resume?.();
    const T = TUNES[name], s16 = 60 / T.bpm / 4; this.i = 0; this.next = this.ctx.currentTime + 0.1;
    this.timer = setInterval(() => {
      while (this.next < this.ctx.currentTime + 0.25) {
        const t = this.next, st = this.i % 16, bar = Math.floor(this.i / 16) % 4;
        if (T.kick[st] === "x") this.tone(150, t, 0.16, "sine", 1, this.mg, 45);
        if (T.snare[st] === "x") { this.hit(t, 0.13, 1500, 0.5); this.tone(200, t, 0.06, "triangle", 0.3, this.mg); }
        if (T.hat[st] === "x") this.hit(t, 0.03, 7000, 0.18);
        if (st % 2 === 0) {
          const n = T.mel[bar * 8 + st / 2];
          if (n) { this.tone(this.hz(n), t, s16 * 1.8, "square", 0.22, this.mg); this.tone(this.hz(n + 12), t, s16 * 1.2, "triangle", 0.12, this.mg); }
          const b = T.bass[bar] + (st % 4 === 2 ? 12 : 0);
          this.tone(this.hz(b), t, s16 * 1.7, "sawtooth", 0.28, this.mg);
        }
        if (st === 4 || st === 12 || st === 10) T.chords[bar].forEach(m => this.tone(this.hz(m), t, s16 * 1.5, "triangle", 0.16, this.mg));
        this.next += s16; this.i++;
      }
    }, 60);
  },
  stop() { clearInterval(this.timer); this.timer = null; this.tune = null; },
  duck(on) { if (!this.ctx) return; this.mg.gain.setTargetAtTime(on ? 0.025 : 0.16, this.ctx.currentTime, 0.08); },
  fx(kind) {
    if (!this.sfx || !this.init()) return; this.ctx.resume?.();
    const t = this.ctx.currentTime + 0.01, o = this.sg;
    if (kind === "ok") { this.tone(784, t, 0.1, "square", 0.35, o); this.tone(1175, t + 0.08, 0.22, "triangle", 0.6, o); }
    else if (kind === "bad") { this.tone(260, t, 0.25, "square", 0.25, o, 160); }
    else if (kind === "win") [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => this.tone(f, t + i * 0.1, 0.18, "square", 0.3, o));
    else if (kind === "tap") this.tone(988, t, 0.05, "sine", 0.4, o);
    else if (kind === "pop") { this.tone(400, t, 0.12, "square", 0.3, o, 90); }
  }
};
const soundBtns = () => `<select id="tsel" aria-label="Chọn bản nhạc" style="width:auto;min-height:36px;padding:4px 8px;font-size:14px"><option value="auto">Nhạc: tự động</option>${Object.entries(TUNES).map(([k, t]) => `<option value="${k}" ${AUDIO.choice === k ? "selected" : ""}>${t.name}</option>`).join("")}</select><button class="btn sm alt" id="tgm" aria-pressed="${AUDIO.music}">${AUDIO.music ? "Nhạc: bật" : "Nhạc: tắt"}</button><button class="btn sm alt" id="tgs" aria-pressed="${AUDIO.sfx}">${AUDIO.sfx ? "Âm thanh: bật" : "Âm thanh: tắt"}</button>`;
function bindSound(game) {
  let tune = AUDIO.pick(game);
  const sel = $("#tsel"); if (sel) sel.onchange = () => { AUDIO.choice = sel.value; store.set("tune", sel.value); tune = AUDIO.pick(game); if (AUDIO.music) AUDIO.start(tune); };
  const m = $("#tgm"), x = $("#tgs");
  if (m) m.onclick = () => { AUDIO.music = !AUDIO.music; store.set("music", AUDIO.music); tune = AUDIO.pick(game); AUDIO.music ? AUDIO.start(tune) : AUDIO.stop(); m.textContent = AUDIO.music ? "Nhạc: bật" : "Nhạc: tắt"; m.setAttribute("aria-pressed", AUDIO.music); };
  if (x) x.onclick = () => { AUDIO.sfx = !AUDIO.sfx; store.set("sfx", AUDIO.sfx); x.textContent = AUDIO.sfx ? "Âm thanh: bật" : "Âm thanh: tắt"; x.setAttribute("aria-pressed", AUDIO.sfx); AUDIO.fx("tap"); };
  AUDIO.start(tune);
}

/* ---------- thang điểm ---------- */
const SCALE = {
  ket: { anchors: [[0, 82], [45, 100], [67, 120], [77, 133], [87, 140], [100, 150]],
    grade: s => s >= 140 ? "Grade A (B1)" : s >= 133 ? "Grade B (A2)" : s >= 120 ? "Grade C (A2)" : s >= 100 ? "Chứng nhận A1" : "Chưa đạt A1" },
  pet: { anchors: [[0, 102], [47, 120], [72, 140], [84, 153], [91, 160], [100, 170]],
    grade: s => s >= 160 ? "Grade A (B2)" : s >= 153 ? "Grade B (B1)" : s >= 140 ? "Grade C (B1)" : s >= 120 ? "Chứng nhận A2" : "Chưa đạt A2" }
};
function toScale(level, pct) {
  const sc = SCALE[level]; if (!sc) return null;
  const a = sc.anchors; for (let i = 1; i < a.length; i++) if (pct <= a[i][0]) {
    const [x0, y0] = a[i - 1], [x1, y1] = a[i]; return Math.round(y0 + (y1 - y0) * (pct - x0) / (x1 - x0));
  }
  return a[a.length - 1][1];
}
const shields = pct => pct >= 90 ? 5 : pct >= 75 ? 4 : pct >= 55 ? 3 : pct >= 35 ? 2 : 1;
const shieldSvg = on => `<svg class="shield" viewBox="0 0 26 30" aria-hidden="true"><path d="M13 1 25 5v9c0 8-6 13-12 15C7 27 1 22 1 14V5z" fill="${on ? "var(--sun)" : "var(--line)"}" stroke="${on ? "#c98a00" : "none"}"/></svg>`;
function levelResult(level, pct) {
  if (level === "flyers" || level === "movers") { const n = shields(pct); return { label: n + "/5 khiên", html: `<div class="shields" title="${n} khiên">${[1, 2, 3, 4, 5].map(i => shieldSvg(i <= n)).join("")}</div>` }; }
  const s = toScale(level, pct); return { label: s + " điểm, " + SCALE[level].grade(s), html: `<b style="font-size:28px">${s}</b> <span class="mute">/ ${level === "ket" ? 150 : 170}</span><div>${SCALE[level].grade(s)}</div>` };
}

/* ---------- router ---------- */
const VIEWS = { home: viewHome, learn: viewLearn, tests: viewTests, games: viewGames, music: viewMusic, report: viewReport, update: viewUpdate };
let current = null, cleanup = null;
function route() {
  const h = location.hash.slice(1) || "home";
  const v = VIEWS[h] ? h : "home";
  if (cleanup) { cleanup(); cleanup = null; }
  TTS.stop();
  if (RUN && v !== "tests") RUN = null;
  if (GAME && v !== "games") { clearInterval(GAME.timer); GAME = null; }
  if (v !== "games") AUDIO.stop();
  current = v;
  document.querySelectorAll("nav a").forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + v));
  document.documentElement.style.setProperty("--lv", LEVELS[S.level].color);
  document.querySelectorAll(".lvpick button").forEach(b => b.classList.toggle("on", b.dataset.lv === S.level));
  VIEWS[v]();
  window.scrollTo(0, 0);
}
function setLevel(lv) { S.level = lv; save("level"); RUN = null; route(); }
const main = () => $("#main");

/* ---------- Trang chủ ---------- */
function viewHome() {
  const c = content(); const lv = LEVELS[S.level];
  const hist = S.history.filter(h => h.level === S.level);
  const avg = hist.length ? Math.round(hist.reduce((a, h) => a + h.pct, 0) / hist.length) : null;
  const mastered = Object.entries(S.words).filter(([k, r]) => k.startsWith(S.level + ":") && r.ok >= 2 && r.ok > r.bad).length;
  const deco = { movers: `<svg width="140" height="140" viewBox="0 0 100 100"><circle cx="30" cy="75" r="14" fill="#fff"/><circle cx="75" cy="75" r="14" fill="#fff"/><path d="M30 75 50 40h20l5 35M45 40h-10" stroke="#fff" stroke-width="8" fill="none"/></svg>`,
    flyers: `<svg width="140" height="140" viewBox="0 0 100 100"><path d="M10 60 90 20 60 90 50 60z" fill="#fff"/></svg>`,
    ket: `<svg width="140" height="140" viewBox="0 0 100 100"><circle cx="35" cy="50" r="22" fill="none" stroke="#fff" stroke-width="10"/><path d="M55 50h40M80 50v18M92 50v12" stroke="#fff" stroke-width="10"/></svg>`,
    pet: `<svg width="140" height="140" viewBox="0 0 100 100"><path d="M50 10 95 30 50 50 5 30z" fill="#fff"/><path d="M25 40v25c15 12 35 12 50 0V40" fill="#fff"/></svg>` };
  main().innerHTML = `
  <section class="band"><div class="wrap">
    <h1>Luyện thi Cambridge cho học sinh</h1>
    <p>Chọn cấp độ, làm đề theo đúng định dạng thi, chơi game từ vựng và xem báo cáo điểm sau mỗi bài. App chạy ngay trên máy, không cần mạng.</p>
    <div class="levels">${Object.entries(LEVELS).map(([k, l]) => `
      <button class="lvcard ${k === S.level ? "sel" : ""}" data-lv="${k}" style="background:${l.color}">
        ${deco[k]}
        <span><b>${l.name}</b><br>${l.full}</span>
        <span>Trình độ ${l.cefr}<br>${l.age}</span>
      </button>`).join("")}</div>
  </div></section>
  <div class="wrap">
    <div class="stats">
      <div class="stat"><span class="mute small">Chuỗi ngày học</span><b>${S.streak.n}</b></div>
      <div class="stat"><span class="mute small">Điểm kinh nghiệm (XP)</span><b>${S.xp}</b></div>
      <div class="stat"><span class="mute small">Bài đã làm (${lv.name})</span><b>${hist.length}</b></div>
      <div class="stat"><span class="mute small">Điểm trung bình</span><b>${avg == null ? "–" : avg + "%"}</b></div>
      <div class="stat"><span class="mute small">Từ đã thuộc</span><b>${mastered}/${c.vocab.length}</b></div>
    </div>
    <h2>Hôm nay học gì?</h2>
    <div class="grid">
      <div class="card"><h3>Làm đề thi thử</h3><p class="mute">${c.tests.length} đề ${lv.name} theo đúng cấu trúc Cambridge, có giờ làm bài và chấm điểm tự động.</p><a class="btn" href="#tests">Vào phòng thi</a></div>
      <div class="card"><h3>Chơi game từ vựng</h3><p class="mute">5 trò chơi với ${c.vocab.length} từ vựng ${lv.name}: lật thẻ, đánh vần, xếp chữ, đua 60 giây, giải cứu bóng bay.</p><a class="btn sun" href="#games">Chơi ngay</a></div>
      <div class="card"><h3>Ôn kiến thức</h3><p class="mute">Cấu trúc đề, ${c.grammar.length} chủ điểm ngữ pháp, mẹo làm bài và lộ trình 8 tuần.</p><a class="btn alt" href="#learn">Xem kiến thức</a></div>
      <div class="card"><h3>Học qua bài hát</h3><p class="mute">Bài hát tiếng Anh nổi tiếng từ thập niên 1960 đến nay, kèm từ vựng và bài tập nhỏ.</p><a class="btn alt" href="#music">Nghe và học</a></div>
      <div class="card"><h3>Báo cáo kết quả</h3><p class="mute">Điểm từng kỹ năng, quy đổi thang điểm Cambridge, biểu đồ tiến bộ và các từ cần ôn.</p><a class="btn alt" href="#report">Xem báo cáo</a></div>
    </div>
  </div>`;
  main().querySelectorAll(".lvcard").forEach(b => b.onclick = () => setLevel(b.dataset.lv));
}

/* ---------- Kiến thức ---------- */
let learnTab = "format", vocabTopic = "", vocabQ = "";
function viewLearn() {
  const c = content(); const lv = LEVELS[S.level];
  const tabs = [["format", "Cấu trúc đề"], ["grammar", "Ngữ pháp"], ["vocab", "Từ vựng"], ["tips", "Mẹo làm bài"], ["plan", "Lộ trình 8 tuần"]];
  let body = "";
  if (learnTab === "format" && c.format) {
    const f = c.format;
    body = `<p><b>${esc(f.name)}</b> · Trình độ ${esc(f.cefr)} · ${esc(f.age)}</p>
    <div class="grid">${f.papers.map(p => `<div class="card"><h3>${esc(p.name)}</h3><p class="mute">${esc(p.time)} · ${esc(p.detail)}</p><ol>${p.parts.map(x => `<li>${esc(x)}</li>`).join("")}</ol></div>`).join("")}</div>
    <div class="card" style="margin-top:14px"><h3>Cách tính điểm</h3><p>${esc(f.scoring)}</p><p class="small mute">Định dạng đề đã đối chiếu với trang chính thức cambridgeenglish.org, tháng ${FORMAT_CHECKED}.</p></div>`;
  } else if (learnTab === "grammar") {
    body = `<div class="grid">${c.grammar.map(g => `<div class="card"><h3>${esc(g.t)}</h3><p>${esc(g.d)}</p><ul>${g.ex.map(e => `<li><i>${esc(e)}</i></li>`).join("")}</ul></div>`).join("")}</div>
    <p style="margin-top:16px"><button class="btn" id="qz">Làm 10 câu ngữ pháp ngẫu nhiên</button></p>`;
  } else if (learnTab === "vocab") {
    const topics = [...new Set(c.vocab.map(v => v[2]))];
    const list = c.vocab.filter(v => (!vocabTopic || v[2] === vocabTopic) && (!vocabQ || (v[0] + " " + v[1]).toLowerCase().includes(vocabQ.toLowerCase())));
    body = `<div class="row"><input type="search" id="vq" placeholder="Tìm từ (Anh hoặc Việt)" value="${esc(vocabQ)}" style="max-width:320px"><span class="mute small">${list.length} từ</span></div>
    <div class="chips"><button data-t="" class="${!vocabTopic ? "on" : ""}">Tất cả</button>${topics.map(t => `<button data-t="${esc(t)}" class="${vocabTopic === t ? "on" : ""}">${esc(t)}</button>`).join("")}</div>
    <div class="vocab">${list.map(v => { const k = S.level + ":" + v[0]; return `<div class="vc"><div class="row" style="justify-content:space-between"><b>${esc(v[0])}</b><span class="row"><button class="btn sm alt" data-say="${esc(v[0])}" aria-label="Nghe phát âm ${esc(v[0])}">Nghe</button><button class="btn sm ${S.known[k] ? "" : "alt"}" data-known="${esc(v[0])}">${S.known[k] ? "Đã thuộc" : "Đánh dấu thuộc"}</button></span></div><div>${esc(v[1])}</div><div class="mute small"><i>${esc(v[3] || "")}</i></div></div>`; }).join("")}</div>`;
  } else if (learnTab === "tips") {
    body = `<div class="grid">${c.tips.map((t, i) => `<div class="card"><span class="qn">${i + 1}</span>${esc(t)}</div>`).join("")}</div>`;
  } else if (learnTab === "plan") {
    const plan = [["Tuần 1", "Làm 1 đề thử để biết điểm xuất phát. Đọc kỹ cấu trúc đề. Học 10 từ mỗi ngày."],
      ["Tuần 2", "Ôn ngữ pháp nền tảng (các thì, so sánh). Luyện Reading Part 1 và Part 2. Chơi game Lật thẻ mỗi ngày."],
      ["Tuần 3", "Luyện Listening: nghe 2 lần, ghi chú từ khóa. Chơi game Đánh vần để quen chính tả."],
      ["Tuần 4", "Luyện Writing: viết 2 bài mỗi tuần, tự chấm theo tiêu chí, so với bài mẫu."],
      ["Tuần 5", "Làm đề đầy đủ có bấm giờ. Xem báo cáo, chọn phần yếu nhất để luyện thêm."],
      ["Tuần 6", "Ôn lại các từ sai trong báo cáo. Luyện open cloze (điền 1 từ): giới từ, mạo từ, trợ động từ."],
      ["Tuần 7", "Thi thử lần 2 với điều kiện như thi thật. Luyện nói: tự giới thiệu, tả tranh, nêu ý kiến."],
      ["Tuần 8", "Ôn nhẹ, xem lại mẹo làm bài, ngủ đủ. Làm lại các câu từng sai."]];
    body = `<p class="mute">Lộ trình tham khảo, kết hợp các cách học phổ biến ở trung tâm: học theo chủ đề, luyện kỹ năng riêng, thi thử có bấm giờ và ôn lại lỗi sai.</p>
    <div class="bars">${plan.map(([w, d], i) => `<div class="card" style="margin:8px 0;display:grid;grid-template-columns:auto minmax(0,1fr);gap:14px;align-items:center"><span class="qn" style="height:44px;min-width:70px">${w}</span><span>${d}</span></div>`).join("")}</div>`;
  }
  main().innerHTML = `<div class="wrap"><h1>Kiến thức ${lv.name}</h1><div class="tabs">${tabs.map(([k, n]) => `<button data-tab="${k}" class="${learnTab === k ? "on" : ""}">${n}</button>`).join("")}</div>${body}</div>`;
  main().querySelectorAll("[data-tab]").forEach(b => b.onclick = () => { learnTab = b.dataset.tab; viewLearn(); });
  main().querySelectorAll("[data-t]").forEach(b => b.onclick = () => { vocabTopic = b.dataset.t; viewLearn(); });
  main().querySelectorAll("[data-say]").forEach(b => b.onclick = () => TTS.say(b.dataset.say));
  main().querySelectorAll("[data-known]").forEach(b => b.onclick = () => { const k = S.level + ":" + b.dataset.known; S.known[k] = !S.known[k]; if (!S.known[k]) delete S.known[k]; save("known"); viewLearn(); });
  const vq = $("#vq"); if (vq) { vq.oninput = () => { vocabQ = vq.value; const pos = vq.selectionStart; viewLearn(); const n = $("#vq"); n.focus(); n.setSelectionRange(pos, pos); }; }
  const qz = $("#qz"); if (qz) qz.onclick = () => startTest(quickGrammar());
}

/* ---------- Đề thi ---------- */
let RUN = null; // {test, ans:{}, start, part, plays:{}, done, result}
function quickGrammar() {
  const c = content();
  return { id: "quick-grammar-" + S.level, title: "Luyện nhanh: 10 câu ngữ pháp", paper: "Ngữ pháp", skill: "grammar", min: 10, quick: true,
    parts: [{ title: "Ngữ pháp", type: "mcq", instr: "Chọn đáp án đúng.", qs: pick(c.quiz, 10) }] };
}
function quickVocab() {
  const c = content(); const vs = pick(c.vocab, 10);
  return { id: "quick-vocab-" + S.level, title: "Luyện nhanh: 10 câu từ vựng", paper: "Từ vựng", skill: "vocab", min: 8, quick: true,
    parts: [{ title: "Nghĩa của từ", type: "mcq", instr: "Chọn nghĩa tiếng Việt đúng của từ.", qs: vs.map(v => {
      const o = shuffle([v[1], ...pick(c.vocab.filter(x => x[0] !== v[0] && x[1] !== v[1]), 3).map(x => x[1])]);
      return { q: v[0], o, a: o.indexOf(v[1]), ex: v[3] || "", word: v[0] };
    }) }] };
}
function viewTests() {
  if (RUN) return RUN.done ? renderResult() : renderRun();
  const c = content(); const lv = LEVELS[S.level];
  const best = id => { const h = S.history.filter(x => x.testId === id); return h.length ? Math.max(...h.map(x => x.pct)) : null; };
  main().innerHTML = `<div class="wrap"><h1>Phòng thi ${lv.name}</h1>
    <p class="mute">Mỗi đề có giờ làm bài như thi thật. Phần Listening được đọc bằng giọng máy, mỗi đoạn nghe tối đa 2 lần. Nộp bài để xem điểm, đáp án và giải thích.</p>
    <div class="grid">${c.tests.map(t => { const b = best(t.id); const n = t.parts.reduce((a, p) => a + (p.type === "writing" ? 1 : p.qs.length), 0); return `
      <div class="card"><span class="pill">${esc(t.paper)}</span><h3 style="margin-top:8px">${esc(t.title)}</h3>
      <p class="mute small">${t.parts.length} phần · ${n} câu · ${t.min} phút${b != null ? ` · Điểm cao nhất: <b>${b}%</b>` : ""}</p>
      <button class="btn" data-start="${esc(t.id)}">Bắt đầu</button></div>`; }).join("")}
      <div class="card"><span class="pill">Luyện nhanh</span><h3 style="margin-top:8px">10 câu ngữ pháp</h3><p class="mute small">Câu hỏi ngẫu nhiên, mỗi lần một khác.</p><button class="btn sun" id="qg">Bắt đầu</button></div>
      <div class="card"><span class="pill">Luyện nhanh</span><h3 style="margin-top:8px">10 câu từ vựng</h3><p class="mute small">Chọn nghĩa đúng, tạo từ kho từ vựng ${lv.name}.</p><button class="btn sun" id="qv">Bắt đầu</button></div>
    </div></div>`;
  main().querySelectorAll("[data-start]").forEach(b => b.onclick = () => startTest(c.tests.find(t => t.id === b.dataset.start)));
  $("#qg").onclick = () => startTest(quickGrammar());
  $("#qv").onclick = () => startTest(quickVocab());
}
function startTest(t) {
  if (!t) return;
  RUN = { test: t, ans: {}, start: Date.now(), part: 0, plays: {}, done: false };
  store.set("draft", RUN);
  if (current !== "tests") location.hash = "tests"; else renderRun();
}
const draftSave = () => { if (RUN && !RUN.done) store.set("draft", RUN); };
let tick = null;
function renderRun() {
  const t = RUN.test, p = t.parts[RUN.part], pi = RUN.part;
  const hasText = !!p.text;
  const audioBtn = (key, lines, label) => {
    const used = RUN.plays[key] || 0;
    return `<div class="audio"><button class="btn sm" data-play="${key}" ${used >= 2 ? "disabled" : ""}>${used >= 2 ? "Đã nghe 2 lần" : used ? "Nghe lần 2" : "Nghe"}</button><button class="btn sm alt" data-stop>Dừng</button><span class="small">${label || "Được nghe 2 lần"}</span></div>`;
  };
  const qHtml = (q, qi) => {
    const k = pi + "-" + qi, v = RUN.ans[k];
    let inner = "";
    if (p.type === "mcq") inner = q.o.map((o, oi) => `<label class="opt"><input type="radio" name="q${k}" value="${oi}" ${v === oi ? "checked" : ""} data-k="${k}"><span><b>${L[oi]}</b> ${esc(o)}</span></label>`).join("");
    else if (p.type === "match") inner = `<select data-k="${k}" aria-label="Câu ${qi + 1}"><option value="">Chọn...</option>${p.options.map(o => `<option value="${esc(o[0])}" ${v === o[0] ? "selected" : ""}>${esc(o[0])}. ${esc(o[1])}</option>`).join("")}</select>`;
    else if (p.type === "gap") inner = `<input type="text" data-k="${k}" value="${esc(v || "")}" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Câu ${qi + 1}">`;
    return `<div class="q"><div class="qt"><span class="qn">${qi + 1}</span>${esc(q.q)}</div>${q.audio ? audioBtn(pi + "-" + qi, q.audio) : ""}${inner}</div>`;
  };
  let body;
  if (p.type === "writing") {
    const v = RUN.ans[pi + "-w"] || "";
    body = `${p.pictures ? `<div class="pics">${p.pictures.map(x => `<div class="pic">${esc(x)}</div>`).join("")}</div>` : ""}
      ${p.prompt ? `<div class="prompt">${esc(p.prompt)}</div>` : ""}
      <p><textarea id="wtxt" data-k="${pi}-w" placeholder="Viết bài bằng tiếng Anh ở đây...">${esc(v)}</textarea></p>
      <p class="small"><b id="wc">${words(v)}</b> từ <span class="mute">(yêu cầu ${p.min === 100 ? "khoảng 100" : "tối thiểu " + p.min} từ)</span></p>`;
  } else {
    body = `${p.audio ? audioBtn(pi + "-p", p.audio) : ""}${p.options && p.type === "match" && !hasText ? `<div class="passage" style="margin-bottom:12px">${p.options.map(o => `<div><b>${esc(o[0])}</b> ${esc(o[1])}</div>`).join("")}</div>` : ""}${p.qs.map(qHtml).join("")}`;
    if (hasText) body = `<div class="split two"><div class="passage">${esc(p.text)}${p.type === "match" ? `<hr>${p.options.map(o => `<div><b>${esc(o[0])}</b> ${esc(o[1])}</div>`).join("")}` : ""}</div><div>${body}</div></div>`;
  }
  const answered = (i) => { const pp = t.parts[i]; return pp.type === "writing" ? (RUN.ans[i + "-w"] ? 1 : 0) : pp.qs.filter((_, qi) => RUN.ans[i + "-" + qi] !== undefined && RUN.ans[i + "-" + qi] !== "").length; };
  const total = i => t.parts[i].type === "writing" ? 1 : t.parts[i].qs.length;
  main().innerHTML = `<div class="wrap">
    <div class="runner-top"><div class="row" style="justify-content:space-between">
      <div><b>${esc(t.title)}</b></div>
      <div class="row"><span class="timer" id="timer"></span><button class="btn sun" id="submit">Nộp bài</button><button class="btn alt sm" id="quit">Thoát</button></div></div>
      <div class="tabs" style="margin:8px 0 0">${t.parts.map((pp, i) => `<button data-part="${i}" class="${i === pi ? "on" : ""}">${esc(pp.title)} <span class="small">${answered(i)}/${total(i)}</span></button>`).join("")}</div>
    </div>
    <h2>${esc(p.title)}</h2><p>${esc(p.instr)}</p>
    ${body}
    <div class="row" style="margin-top:20px;justify-content:space-between">
      <button class="btn alt" id="prev" ${pi === 0 ? "disabled" : ""}>Phần trước</button>
      ${pi < t.parts.length - 1 ? `<button class="btn" id="next">Phần tiếp</button>` : `<button class="btn sun" id="submit2">Nộp bài</button>`}
    </div></div>`;
  const m = main();
  m.querySelectorAll("[data-part]").forEach(b => b.onclick = () => { TTS.stop(); RUN.part = +b.dataset.part; draftSave(); renderRun(); });
  m.querySelectorAll("input[type=radio]").forEach(r => r.onchange = () => { RUN.ans[r.dataset.k] = +r.value; draftSave(); });
  m.querySelectorAll("select[data-k],input[type=text][data-k]").forEach(el => el.oninput = el.onchange = () => { RUN.ans[el.dataset.k] = el.value; draftSave(); });
  const w = $("#wtxt"); if (w) w.oninput = () => { RUN.ans[w.dataset.k] = w.value; $("#wc").textContent = words(w.value); draftSave(); };
  m.querySelectorAll("[data-play]").forEach(b => b.onclick = () => {
    const key = b.dataset.play; const [a, c] = key.split("-");
    const lines = c === "p" ? t.parts[+a].audio : t.parts[+a].qs[+c].audio;
    RUN.plays[key] = (RUN.plays[key] || 0) + 1; draftSave();
    TTS.play(lines); b.textContent = RUN.plays[key] >= 2 ? "Đã nghe 2 lần" : "Nghe lần 2"; if (RUN.plays[key] >= 2) b.disabled = true;
  });
  m.querySelectorAll("[data-stop]").forEach(b => b.onclick = () => TTS.stop());
  const go = d => { TTS.stop(); RUN.part += d; draftSave(); renderRun(); };
  $("#prev").onclick = () => go(-1);
  if ($("#next")) $("#next").onclick = () => go(1);
  const sub = () => confirmBox(`Nộp bài và xem kết quả?`, finishTest);
  $("#submit").onclick = sub; if ($("#submit2")) $("#submit2").onclick = sub;
  $("#quit").onclick = () => confirmBox("Thoát bài thi? Bài làm sẽ không được chấm.", () => { RUN = null; store.set("draft", null); viewTests(); });
  clearInterval(tick);
  const upd = () => { const el = $("#timer"); if (!el || !RUN || RUN.done) { clearInterval(tick); return; }
    const left = RUN.test.min * 60 - Math.floor((Date.now() - RUN.start) / 1000);
    const a = Math.abs(left); el.textContent = (left < 0 ? "Quá giờ " : "") + Math.floor(a / 60) + ":" + String(a % 60).padStart(2, "0"); el.classList.toggle("late", left < 60); };
  upd(); tick = setInterval(upd, 1000); cleanup = () => clearInterval(tick);
}
function confirmBox(msg, ok) {
  const d = document.createElement("div"); d.className = "modal";
  d.innerHTML = `<div role="dialog" aria-modal="true"><p style="font-size:18px">${esc(msg)}</p><div class="row" style="justify-content:flex-end"><button class="btn alt" data-x>Huỷ</button><button class="btn" data-y>Đồng ý</button></div></div>`;
  document.body.append(d);
  d.querySelector("[data-x]").onclick = () => d.remove();
  d.querySelector("[data-y]").onclick = () => { d.remove(); ok(); };
  d.querySelector("[data-y]").focus();
}

/* chấm điểm */
function gradeQ(p, q, v) {
  if (v === undefined || v === "") return false;
  if (p.type === "mcq") return v === q.a;
  if (p.type === "match") return v === q.a;
  if (p.type === "gap") { const acc = Array.isArray(q.a) ? q.a : String(q.a).split("|"); return acc.some(x => norm(x) === norm(v)); }
  return false;
}
const LINKERS = ["and", "but", "so", "because", "then", "after", "before", "when", "while", "although", "however", "finally", "first", "next", "also", "suddenly", "later"];
function estimateWriting(p, text) {
  const wc = words(text), low = " " + text.toLowerCase().replace(/[^a-z' ]/g, " ") + " ";
  const hits = (p.points || []).map(pt => pt.kw.some(k => low.includes(" " + k.toLowerCase())));
  const ratio = hits.length ? hits.filter(Boolean).length / hits.length : 0;
  const lenOk = Math.min(1, wc / p.min);
  const linkers = LINKERS.filter(l => low.includes(" " + l + " ")).length;
  const uniq = new Set(low.split(" ").filter(Boolean)).size;
  if (!wc) return { wc, hits, crit: p.rubric === "yle" ? [0] : [0, 0, 0, 0] };
  if (p.rubric === "yle") return { wc, hits, crit: [Math.round(5 * Math.min(ratio, lenOk))] };
  const content = Math.round(5 * ratio * lenOk);
  const comm = Math.round(Math.min(5, 1 + 4 * lenOk * (ratio > .5 ? 1 : .6)));
  const org = Math.min(5, Math.round(1 + linkers * .8) * (lenOk > .6 ? 1 : 0.6) | 0);
  const lang = Math.min(5, Math.round((uniq / Math.max(wc, 1)) * 4 + lenOk * 2));
  const cap = ratio < .5 || lenOk < .6 ? 2 : 5;
  return { wc, hits, crit: [content, comm, org, lang].map(x => Math.max(0, Math.min(cap, x))) };
}
const CRIT = { cambridge: ["Nội dung (Content)", "Hiệu quả giao tiếp (Communicative Achievement)", "Bố cục (Organisation)", "Ngôn ngữ (Language)"], yle: ["Điểm bài viết (0 đến 5)"] };

function computeResult() {
  const t = RUN.test; const parts = []; const sk = {};
  t.parts.forEach((p, pi) => {
    const skill = p.skill || (p.type === "writing" ? "writing" : t.skill);
    sk[skill] = sk[skill] || { c: 0, t: 0 };
    if (p.type === "writing") {
      const text = RUN.ans[pi + "-w"] || "";
      const est = RUN.wscore?.[pi] ? { ...estimateWriting(p, text), crit: RUN.wscore[pi] } : estimateWriting(p, text);
      const max = est.crit.length * 5, got = est.crit.reduce((a, b) => a + b, 0);
      parts.push({ title: p.title, c: got, t: max, writing: true });
      sk[skill].c += got / max; sk[skill].t += 1;
    } else {
      let c = 0; p.qs.forEach((q, qi) => { if (gradeQ(p, q, RUN.ans[pi + "-" + qi])) c++; });
      parts.push({ title: p.title, c, t: p.qs.length });
      sk[skill].c += c; sk[skill].t += p.qs.length;
    }
  });
  const skills = {}; for (const [k, v] of Object.entries(sk)) skills[k] = Math.round(100 * v.c / v.t);
  const vals = Object.values(skills); const pct = Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
  return { parts, skills, pct };
}
function finishTest() {
  TTS.stop(); clearInterval(tick);
  RUN.done = true; RUN.dur = Math.round((Date.now() - RUN.start) / 1000);
  const r = computeResult();
  const t = RUN.test;
  // ghi nhận từ vựng cho bài luyện từ
  t.parts.forEach((p, pi) => p.qs?.forEach((q, qi) => { if (q.word) markWord(q.word, gradeQ(p, q, RUN.ans[pi + "-" + qi])); }));
  const correct = r.parts.filter(x => !x.writing).reduce((a, x) => a + x.c, 0);
  addXP(10 + correct * 2);
  RUN.hid = Date.now();
  S.history.push({ id: RUN.hid, testId: t.id, title: t.title, level: S.level, date: RUN.hid, pct: r.pct, skills: r.skills, parts: r.parts, dur: RUN.dur, quick: !!t.quick,
    review: t.quick ? null : { ans: RUN.ans, wscore: RUN.wscore || null } });
  if (S.history.length > 300) S.history = S.history.slice(-300);
  save("history"); store.set("draft", null);
  renderResult();
}
function updateHistoryEntry() {
  const r = computeResult(); const h = S.history.find(x => x.id === RUN.hid);
  if (h) { Object.assign(h, { pct: r.pct, skills: r.skills, parts: r.parts }); if (h.review) h.review.wscore = RUN.wscore; save("history"); }
  return r;
}
const SKILLN = { reading: "Đọc (Reading)", listening: "Nghe (Listening)", writing: "Viết (Writing)", grammar: "Ngữ pháp", vocab: "Từ vựng" };
function renderResult() {
  const t = RUN.test; const r = computeResult(); const lr = levelResult(S.level, r.pct);
  const weakest = r.parts.slice().sort((a, b) => a.c / a.t - b.c / b.t)[0];
  const advice = r.pct >= 85 ? "Rất tốt! Hãy thử đề khó hơn hoặc luyện thêm phần Speaking." : r.pct >= 65 ? "Khá tốt. Xem lại các câu sai bên dưới và luyện thêm phần yếu nhất." : "Cần ôn thêm. Bắt đầu từ phần yếu nhất, học lại từ vựng trong game và làm lại đề sau vài ngày.";
  const review = t.parts.map((p, pi) => {
    if (p.type === "writing") {
      const text = RUN.ans[pi + "-w"] || ""; const est = estimateWriting(p, text); const crit = RUN.wscore?.[pi] || est.crit;
      return `<div class="card" style="margin:14px 0"><h3>${esc(p.title)}: bài viết</h3>
        <p class="small mute">Số từ: <b>${est.wc}</b> (yêu cầu ${p.min === 100 ? "khoảng 100" : "tối thiểu " + p.min})</p>
        <ul>${(p.points || []).map((pt, i) => `<li class="${est.hits[i] ? "ok" : "bad"}">${est.hits[i] ? "Có" : "Thiếu"}: <span style="color:var(--ink);font-weight:400">${esc(pt.label)}</span></li>`).join("")}</ul>
        <div class="prompt" style="white-space:pre-wrap">${esc(text) || "<i>Chưa viết</i>"}</div>
        <h3 style="margin-top:14px">Chấm điểm</h3><p class="small mute">Điểm dưới đây do app ước tính tự động. Hãy so với bài mẫu và kéo thanh để chấm lại (hoặc nhờ thầy cô chấm).</p>
        ${CRIT[p.rubric || "cambridge"].map((cn, ci) => `<div class="crit"><label for="cr${pi}-${ci}">${cn}</label><span><input type="range" min="0" max="5" step="1" id="cr${pi}-${ci}" data-w="${pi}" data-c="${ci}" value="${crit[ci]}"> <b>${crit[ci]}</b>/5</span></div>`).join("")}
        <details style="margin-top:10px"><summary><b>Bài mẫu</b></summary><div class="script" style="white-space:pre-wrap">${esc(p.sample || "")}</div></details></div>`;
    }
    return `<div class="card" style="margin:14px 0"><h3>${esc(p.title)}</h3>${p.text ? `<details><summary>Xem lại bài đọc</summary><div class="passage" style="margin-top:8px">${esc(p.text)}</div></details>` : ""}
      ${p.audio ? `<details><summary>Lời thoại (transcript)</summary><div class="script">${p.audio.map(l => `<div><b>${l[0]}:</b> ${esc(l[1])}</div>`).join("")}</div></details>` : ""}
      ${p.qs.map((q, qi) => { const v = RUN.ans[pi + "-" + qi]; const ok = gradeQ(p, q, v);
        const right = p.type === "mcq" ? L[q.a] + ". " + q.o[q.a] : p.type === "match" ? q.a + ". " + (p.options.find(o => o[0] === q.a)?.[1] || "") : (Array.isArray(q.a) ? q.a : String(q.a).split("|"))[0];
        const yours = v === undefined || v === "" ? "(bỏ trống)" : p.type === "mcq" ? L[v] + ". " + q.o[v] : p.type === "match" ? v + ". " + (p.options.find(o => o[0] === v)?.[1] || "") : v;
        return `<div class="q"><div class="qt"><span class="qn">${qi + 1}</span>${esc(q.q)}</div>
          <div class="${ok ? "ok" : "bad"}">${ok ? "Đúng" : "Sai"}: ${esc(yours)}</div>
          ${ok ? "" : `<div class="fb">Đáp án: <b>${esc(right)}</b></div>`}
          ${q.ex ? `<div class="fb mute">${esc(q.ex)}</div>` : ""}
          ${q.audio ? `<details><summary class="small">Lời thoại</summary><div class="script">${q.audio.map(l => `<div><b>${l[0]}:</b> ${esc(l[1])}</div>`).join("")}</div></details><button class="btn sm alt" data-replay="${pi}-${qi}">Nghe lại</button>` : ""}
        </div>`; }).join("")}</div>`;
  }).join("");
  main().innerHTML = `<div class="wrap"><h1>Kết quả: ${esc(t.title)}</h1>
    <div class="score-hero card">
      <div><div class="big" id="bigpct">${r.pct}%</div><div class="mute">Điểm tổng (trung bình các kỹ năng)</div></div>
      <div><div class="mute small">Quy đổi ${LEVELS[S.level].full} (ước tính)</div><div id="lres">${lr.html}</div></div>
      <div><div class="mute small">Thời gian làm bài</div><b style="font-size:28px">${Math.floor(RUN.dur / 60)} phút ${RUN.dur % 60} giây</b></div>
    </div>
    <h2 style="margin-top:22px">Điểm từng phần</h2>
    <div class="bars" id="pbars">${r.parts.map(x => `<div class="r"><span>${esc(x.title)}</span><div class="bar"><i style="width:${Math.round(100 * x.c / x.t)}%"></i></div><b>${x.c}/${x.t}</b></div>`).join("")}</div>
    <div class="card" style="margin-top:14px"><b>Nhận xét:</b> ${advice} ${weakest && weakest.c / weakest.t < .8 ? `Phần cần luyện nhất: <b>${esc(weakest.title)}</b>.` : ""}</div>
    <div class="row" style="margin-top:14px"><button class="btn" id="again">Làm lại đề này</button><a class="btn alt" href="#report">Xem báo cáo tổng</a><button class="btn alt" id="back">Danh sách đề</button></div>
    <h2 style="margin-top:26px">Xem lại đáp án</h2>${review}</div>`;
  main().querySelectorAll("input[type=range][data-w]").forEach(el => el.oninput = () => {
    const pi = +el.dataset.w; RUN.wscore = RUN.wscore || {};
    const p = t.parts[pi]; RUN.wscore[pi] = RUN.wscore[pi] || estimateWriting(p, RUN.ans[pi + "-w"] || "").crit.slice();
    RUN.wscore[pi][+el.dataset.c] = +el.value; el.nextElementSibling.textContent = el.value;
    const nr = updateHistoryEntry(); $("#bigpct").textContent = nr.pct + "%"; $("#lres").innerHTML = levelResult(S.level, nr.pct).html;
    $("#pbars").innerHTML = nr.parts.map(x => `<div class="r"><span>${esc(x.title)}</span><div class="bar"><i style="width:${Math.round(100 * x.c / x.t)}%"></i></div><b>${x.c}/${x.t}</b></div>`).join("");
  });
  main().querySelectorAll("[data-replay]").forEach(b => b.onclick = () => { const [a, c] = b.dataset.replay.split("-"); TTS.play(t.parts[+a].qs[+c].audio); });
  $("#again").onclick = () => startTest(t.quick ? (t.skill === "vocab" ? quickVocab() : quickGrammar()) : t);
  $("#back").onclick = () => { RUN = null; viewTests(); };
}

/* ---------- Trò chơi ---------- */
let GAME = null;
const GAMES = [
  ["memory", "Lật thẻ ghép cặp", "Lật hai thẻ, ghép từ tiếng Anh với nghĩa tiếng Việt."],
  ["spell", "Nghe và đánh vần", "Nghe máy đọc từ, gõ lại cho đúng chính tả."],
  ["scramble", "Xếp chữ", "Sắp xếp các chữ cái bị xáo trộn thành từ đúng."],
  ["speed", "Đua 60 giây", "Chọn nghĩa đúng nhanh nhất có thể trong 60 giây."],
  ["balloon", "Giải cứu bóng bay", "Đoán từng chữ cái trước khi bóng bay vỡ hết."],
  ["shop", "Đi mua sắm", "Nghe khách đặt hàng bằng tiếng Anh, chọn đúng váy áo, phụ kiện và tính tiền."]
];
/* trò Đi mua sắm: đồ vật vẽ bằng SVG */
const SHOP_COLORS = { pink: ["#ff8fc8", "hồng"], purple: ["#9b6bff", "tím"], blue: ["#3d7bff", "xanh dương"], red: ["#ff4d4d", "đỏ"], yellow: ["#ffd23f", "vàng"], green: ["#2fbf71", "xanh lá"], white: ["#ffffff", "trắng"] };
const SHOP_ITEMS = {
  dress: ["dress", "váy liền", c => `<path d="M24 8h16l-2 12 12 36H14l12-36z" fill="${c}"/><path d="M24 20h16" stroke="#1b1530" stroke-width="2"/>`],
  skirt: ["skirt", "chân váy", c => `<path d="M18 14h28l10 38H8z" fill="${c}"/><path d="M18 20h28" stroke="#1b1530" stroke-width="2"/>`],
  tshirt: ["T-shirt", "áo phông", c => `<path d="M20 10 8 18l6 10 6-4v30h24V24l6 4 6-10-12-8c-2 4-6 6-12 6s-10-2-12-6z" fill="${c}"/>`],
  hat: ["hat", "mũ", c => `<ellipse cx="32" cy="44" rx="28" ry="8" fill="${c}"/><path d="M16 44c0-22 32-22 32 0z" fill="${c}"/><path d="M17 38h30" stroke="#1b1530" stroke-width="3"/>`],
  shoes: ["pair of shoes", "đôi giày", c => `<path d="M4 46V32h10l6 7 12 3v4z" fill="${c}"/><path d="M30 54V40h10l6 7 12 3v4z" fill="${c}"/>`],
  bag: ["bag", "túi xách", c => `<path d="M22 26c0-16 20-16 20 0" fill="none" stroke="${c === "#ffffff" ? "#999" : c}" stroke-width="5"/><rect x="10" y="24" width="44" height="30" rx="7" fill="${c}"/><circle cx="32" cy="36" r="3" fill="#1b1530"/>`],
  clip: ["hair clip", "kẹp tóc", c => `<path d="M32 32 8 16v32zM32 32l24-16v32z" fill="${c}"/><circle cx="32" cy="32" r="7" fill="${c}"/>`],
  necklace: ["necklace", "vòng cổ", c => `<path d="M12 10c0 30 40 30 40 0" fill="none" stroke="#c9a227" stroke-width="3"/><path d="M32 36l8 8-8 10-8-10z" fill="${c}"/>`],
  glasses: ["pair of sunglasses", "kính râm", c => `<circle cx="18" cy="34" r="12" fill="#1b1530"/><circle cx="46" cy="34" r="12" fill="#1b1530"/><path d="M30 32h4M6 30 2 24M58 30l4-6" stroke="${c === "#ffffff" ? "#999" : c}" stroke-width="5"/><circle cx="18" cy="34" r="12" fill="none" stroke="${c}" stroke-width="4"/><circle cx="46" cy="34" r="12" fill="none" stroke="${c}" stroke-width="4"/>`],
  umbrella: ["umbrella", "cái ô", c => `<path d="M6 32a26 26 0 0 1 52 0z" fill="${c}"/><path d="M32 32v20c0 6-8 6-8 0" stroke="#555" stroke-width="3" fill="none"/>`],
  teddy: ["teddy bear", "gấu bông", c => `<circle cx="18" cy="14" r="7" fill="${c}"/><circle cx="46" cy="14" r="7" fill="${c}"/><circle cx="32" cy="24" r="14" fill="${c}"/><ellipse cx="32" cy="48" rx="15" ry="13" fill="${c}"/><circle cx="27" cy="22" r="2" fill="#1b1530"/><circle cx="37" cy="22" r="2" fill="#1b1530"/><ellipse cx="32" cy="28" rx="3" ry="2" fill="#1b1530"/>`],
  cake: ["cake", "bánh kem", c => `<rect x="10" y="30" width="44" height="22" rx="4" fill="${c}"/><path d="M10 34c6 6 10 0 15 4s10-4 15 0 10 2 14-4v-4H10z" fill="#fff"/><path d="M32 30V18" stroke="#1b1530" stroke-width="3"/><path d="M32 18c-3-3 0-8 0-8s3 5 0 8" fill="#ff9d2e"/>`]
};
const shopSvg = (type, color, size = 64) => `<svg width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true"><g stroke="#1b1530" stroke-width="1.5" stroke-linejoin="round">${SHOP_ITEMS[type][2](SHOP_COLORS[color][0])}</g></svg>`;
const NUM = ["zero", "a", "two", "three"];
function shopName(it, q) {
  const n = SHOP_ITEMS[it.type][0];
  if (q === 1) { if (n.startsWith("pair of ")) return "a pair of " + it.color + " " + n.slice(8); const w = it.color + " " + n; return (/^[aeiou]/.test(w) ? "an " : "a ") + w; }
  if (n.startsWith("pair of ")) return NUM[q] + " pairs of " + it.color + " " + n.slice(8).replace(/s?$/, "s").replace("ess", "es").replace("glasseses", "glasses");
  const pl = /(ss|sh|ch|x)$/.test(n) ? n + "es" : n + "s";
  return NUM[q] + " " + it.color + " " + pl;
}
function shopRound() {
  const cfg = { movers: [1, 2, 1], flyers: [2, 2, 2], ket: [2, 3, 2], pet: [3, 3, 3] }[S.level] || [2, 2, 2];
  const types = shuffle(Object.keys(SHOP_ITEMS)), colors = Object.keys(SHOP_COLORS);
  const n = cfg[0] + Math.floor(Math.random() * (cfg[1] - cfg[0] + 1));
  const want = types.slice(0, n).map(t => ({ type: t, color: pick(colors, 1)[0], q: 1 + Math.floor(Math.random() * cfg[2]) }));
  const shelf = want.map(w => ({ type: w.type, color: w.color }));
  for (const w of want) for (const c of pick(colors.filter(c => c !== w.color), 1)) shelf.push({ type: w.type, color: c });
  for (const t of types.slice(n)) { if (shelf.length >= 9) break; shelf.push({ type: t, color: pick(colors, 1)[0] }); }
  shelf.forEach(x => x.price = 2 + Math.floor(Math.random() * 11));
  const sh = shuffle(shelf); sh.forEach((x, i) => x.id = i);
  const parts = want.map(w => shopName(w, w.q));
  const said = "I'd like " + (parts.length > 1 ? parts.slice(0, -1).join(", ") + " and " + parts[parts.length - 1] : parts[0]) + ", please.";
  return { want, shelf: sh, said, basket: {}, step: "pick", msg: "" };
}
function viewGames() {
  const c = content();
  if (c.vocab.length < 8) { main().innerHTML = `<div class="wrap"><p>Chưa đủ từ vựng để chơi.</p></div>`; return; }
  if (!GAME) {
    AUDIO.stop();
    main().innerHTML = `<div class="wrap"><h1>Trò chơi từ vựng ${LEVELS[S.level].name}</h1><p class="mute">Mỗi câu đúng được 5 XP. App ghi nhớ từ bạn hay sai để đưa vào phần "Từ cần ôn" trong báo cáo.</p>
      <div class="grid">${GAMES.map(([k, n, d]) => `<div class="card"><h3>${n}</h3><p class="mute">${d}</p><button class="btn sun" data-g="${k}">Chơi</button></div>`).join("")}</div>
      <div class="card" style="margin-top:14px"><label class="row"><input type="checkbox" id="weak" ${store.get("weakOnly", false) ? "checked" : ""} style="width:22px;height:22px"> <span>Ưu tiên các từ hay sai</span></label></div></div>`;
    main().querySelectorAll("[data-g]").forEach(b => b.onclick = () => { GAME = { kind: b.dataset.g }; viewGames(); });
    $("#weak").onchange = e => store.set("weakOnly", e.target.checked);
    return;
  }
  const pool = () => {
    if (store.get("weakOnly", false)) {
      const weak = c.vocab.filter(v => { const r = S.words[S.level + ":" + v[0]]; return r && r.bad >= r.ok; });
      if (weak.length >= 6) return shuffle(weak.concat(pick(c.vocab, 6)));
    }
    return shuffle(c.vocab);
  };
  const head = (title, extra = "") => `<div class="row" style="justify-content:space-between"><h1>${title}</h1><div class="row">${extra}${soundBtns()}<button class="btn alt" id="gback">Đổi trò chơi</button></div></div>`;
  const bindBack = () => { bindSound(GAME.kind); $("#gback").onclick = () => { clearInterval(GAME.timer); TTS.stop(); GAME = null; viewGames(); }; };
  const G = GAME;
  cleanup = () => clearInterval(G.timer);

  if (G.kind === "memory") {
    if (!G.cards) { const ws = pool().filter(v => v[0].length <= 16).slice(0, 6); G.cards = shuffle(ws.flatMap((v, i) => [{ id: i, t: v[0], en: 1, w: v[0] }, { id: i, t: v[1], en: 0, w: v[0] }])); G.up = []; G.done = new Set(); G.moves = 0; G.t0 = Date.now(); }
    main().innerHTML = `<div class="wrap">${head("Lật thẻ ghép cặp", `<span class="pill">Lượt: ${G.moves}</span>`)}<div class="mem">${G.cards.map((c2, i) => `<button data-i="${i}" class="${G.done.has(c2.id) ? "done" : G.up.includes(i) ? "up" : ""}" ${G.done.has(c2.id) ? "disabled" : ""}>${G.done.has(c2.id) || G.up.includes(i) ? esc(c2.t) : "?"}</button>`).join("")}</div>
      ${G.done.size === 6 ? `<div class="gamebox" style="margin-top:16px"><h2>Hoàn thành!</h2><p>${G.moves} lượt, ${Math.round((Date.now() - G.t0) / 1000)} giây.</p><button class="btn sun" id="again">Chơi ván mới</button></div>` : ""}</div>`;
    bindBack();
    main().querySelectorAll("[data-i]").forEach(b => b.onclick = () => {
      const i = +b.dataset.i; if (G.up.length === 2 || G.up.includes(i)) return;
      G.up.push(i); AUDIO.fx("tap"); if (G.cards[i].en) TTS.say(G.cards[i].t);
      if (G.up.length === 2) {
        G.moves++; const [a, b2] = G.up.map(x => G.cards[x]);
        if (a.id === b2.id) { G.done.add(a.id); G.up = []; markWord(a.w, true); addXP(5); AUDIO.fx(G.done.size === 6 ? "win" : "ok"); viewGames(); }
        else { AUDIO.fx("bad"); viewGames(); setTimeout(() => { G.up = []; if (GAME === G) viewGames(); }, 900); return; }
      } else viewGames();
    });
    if ($("#again")) $("#again").onclick = () => { GAME = { kind: "memory" }; viewGames(); };
    return;
  }


  if (G.kind === "shop") {
    if (!G.round) { G.n = 0; G.score = 0; G.round = shopRound(); }
    const R = G.round, total = G.round.want.reduce((a, w) => a + w.q * R.shelf.find(x => x.type === w.type && x.color === w.color).price, 0);
    if (G.n >= 5) {
      main().innerHTML = `<div class="wrap">${head("Đi mua sắm")}<div class="gamebox"><h2>Đóng cửa hàng!</h2><p style="font-size:20px">Bạn được <b>${G.score}/10</b> điểm sau 5 vị khách.</p><button class="btn sun" id="again">Chơi lại</button></div></div>`;
      bindBack(); $("#again").onclick = () => { GAME = { kind: "shop" }; viewGames(); }; return;
    }
    const bitems = Object.entries(R.basket).filter(([, q]) => q > 0).map(([id, q]) => ({ ...R.shelf[+id], q }));
    const showText = S.level === "movers" || S.level === "flyers" || R.reveal;
    main().innerHTML = `<div class="wrap">${head("Đi mua sắm", `<span class="pill">Khách ${G.n + 1}/5 · Điểm ${G.score}</span>`)}
      <div class="gamebox" style="background:color-mix(in srgb,#ff8fc8 18%,var(--card))">
        <div class="row" style="align-items:flex-start;gap:16px">
          <svg width="72" height="72" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="26" r="16" fill="#ffd9b8" stroke="#1b1530" stroke-width="1.5"/><path d="M14 24c0-16 36-16 36 0-6-6-12-8-18-8s-12 2-18 8z" fill="#5a3a22"/><circle cx="26" cy="26" r="2" fill="#1b1530"/><circle cx="38" cy="26" r="2" fill="#1b1530"/><path d="M27 33q5 4 10 0" stroke="#1b1530" stroke-width="2" fill="none"/><path d="M14 64c0-14 8-20 18-20s18 6 18 20z" fill="#9b6bff"/></svg>
          <div style="flex:1"><b>Khách hàng:</b> <span style="font-size:19px">${showText ? esc(R.said) : "<i>Bấm Nghe để nghe khách nói</i>"}</span>
            <div class="row" style="margin-top:8px"><button class="btn sm" id="hear">Nghe</button>${showText ? "" : `<button class="btn sm alt" id="reveal">Xem chữ</button>`}<span class="small mute">Gợi ý: "I'd like..." = "Tôi muốn mua..."</span></div></div>
        </div>
      </div>
      <h3 style="margin-top:16px">Kệ hàng: bấm để cho vào giỏ</h3>
      <div class="mem" style="grid-template-columns:repeat(auto-fill,minmax(min(100%,120px),1fr))">${R.shelf.map(x => `<button data-item="${x.id}" style="background:var(--bg);color:var(--ink);border:2px solid var(--line);display:grid;justify-items:center;gap:2px;min-height:130px" ${R.step !== "pick" ? "disabled" : ""} aria-label="${esc(x.color + " " + SHOP_ITEMS[x.type][0])}, $${x.price}">${shopSvg(x.type, x.color)}<span class="small">${esc(x.color)} ${esc(SHOP_ITEMS[x.type][0].replace("pair of ", ""))}</span><span class="pill" style="background:var(--sun);color:#1b1530">$${x.price}</span></button>`).join("")}</div>
      <div class="card" style="margin-top:14px"><h3>Giỏ hàng</h3>
        ${bitems.length ? `<div class="row">${bitems.map(x => `<span class="pill" style="display:inline-flex;align-items:center;gap:6px;padding:4px 10px;font-size:15px">${shopSvg(x.type, x.color, 28)} ${x.q} × ${esc(x.color)} ${esc(SHOP_ITEMS[x.type][0].replace("pair of ", ""))} <button class="btn sm alt" data-rm="${x.id}" ${R.step !== "pick" ? "disabled" : ""} aria-label="Bớt 1">−</button></span>`).join("")}</div>` : `<p class="mute">Giỏ đang trống.</p>`}
        ${R.step === "pick" ? `<p><button class="btn sun" id="check" ${bitems.length ? "" : "disabled"}>Đưa đồ cho khách</button></p>` : ""}
        ${R.step === "pay" ? `<form id="payf" class="row" style="margin-top:10px"><label for="pay"><b>How much is it altogether?</b> <span class="mute small">(Tất cả hết bao nhiêu đô la?)</span></label><input type="text" inputmode="numeric" id="pay" style="max-width:120px" autocomplete="off"><button class="btn">Tính tiền</button></form>` : ""}
        <p id="smsg">${R.msg}</p>
        ${R.step === "done" ? `<button class="btn" id="nextc">Khách tiếp theo</button>` : ""}
      </div></div>`;
    bindBack();
    const say = () => TTS.play([["W", R.said]]);
    $("#hear").onclick = say; if ($("#reveal")) $("#reveal").onclick = () => { R.reveal = true; viewGames(); };
    if (!R.spoken) { R.spoken = true; setTimeout(say, 300); }
    main().querySelectorAll("[data-item]").forEach(b => b.onclick = () => { R.basket[b.dataset.item] = (R.basket[b.dataset.item] || 0) + 1; AUDIO.fx("tap"); TTS.say(R.shelf[+b.dataset.item].color + " " + SHOP_ITEMS[R.shelf[+b.dataset.item].type][0]); viewGames(); });
    main().querySelectorAll("[data-rm]").forEach(b => b.onclick = () => { R.basket[b.dataset.rm]--; viewGames(); });
    if ($("#check")) $("#check").onclick = () => {
      const ok = R.want.every(w => { const it = R.shelf.find(x => x.type === w.type && x.color === w.color); return (R.basket[it.id] || 0) === w.q; }) && bitems.reduce((a, x) => a + x.q, 0) === R.want.reduce((a, w) => a + w.q, 0);
      const list = R.want.map(w => `${w.q} × ${w.color} ${SHOP_ITEMS[w.type][0].replace("pair of ", "")} (${SHOP_ITEMS[w.type][1]} ${SHOP_COLORS[w.color][1]})`).join(", ");
      if (ok) { G.score++; addXP(5); AUDIO.fx("ok"); R.msg = `<span class="ok">Đúng rồi!</span> Khách cần: ${esc(list)}.`; }
      else { AUDIO.fx("bad"); R.msg = `<span class="bad">Chưa đúng.</span> Khách cần: <b>${esc(list)}</b>. App đã đổi giỏ cho đúng.`; R.basket = {}; R.want.forEach(w => { R.basket[R.shelf.find(x => x.type === w.type && x.color === w.color).id] = w.q; }); }
      R.step = "pay"; R.reveal = true; viewGames(); $("#pay")?.focus();
    };
    if ($("#payf")) $("#payf").onsubmit = e => { e.preventDefault();
      const v = parseInt($("#pay").value, 10); const ok = v === total;
      if (ok) { G.score++; addXP(5); AUDIO.fx("ok"); } else AUDIO.fx("bad");
      R.msg += `<br>${ok ? `<span class="ok">Chính xác! That's $${total}, please.</span>` : `<span class="bad">Chưa đúng.</span> Tổng tiền là <b>$${total}</b>.`} <span class="mute">Thank you! Goodbye!</span>`;
      R.step = "done"; TTS.play([["W", ok ? `That's ${total} dollars. Thank you!` : `It's ${total} dollars altogether.`]]); viewGames();
    };
    if ($("#nextc")) $("#nextc").onclick = () => { G.n++; if (G.n >= 5) AUDIO.fx("win"); G.round = G.n < 5 ? shopRound() : G.round; viewGames(); };
    return;
  }
  if (!G.q) { G.q = pool().filter(v => G.kind !== "scramble" && G.kind !== "balloon" || /^[a-z]+$/i.test(v[0])).slice(0, 10); G.i = 0; G.score = 0; }
  const v = G.q[G.i];
  const endBox = () => `<div class="gamebox"><h2>Kết thúc!</h2><p style="font-size:20px">Bạn đúng <b>${G.score}/${G.q.length}</b> từ.</p><button class="btn sun" id="again">Chơi lại</button></div>`;
  const again = () => { if ($("#again")) $("#again").onclick = () => { GAME = { kind: G.kind }; viewGames(); }; };
  const nextQ = ok => { AUDIO.fx(ok ? "ok" : "bad"); if (G.i + 1 >= G.q.length) setTimeout(() => AUDIO.fx("win"), 500); markWord(v[0], ok); if (ok) { G.score++; addXP(5); } G.i++; G.cur = null; setTimeout(() => GAME === G && viewGames(), ok ? 700 : 1600); };

  if (G.kind === "spell") {
    if (G.i >= G.q.length) { main().innerHTML = `<div class="wrap">${head("Nghe và đánh vần")}${endBox()}</div>`; bindBack(); again(); return; }
    const ex = (v[3] || "").replace(new RegExp(v[0].replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "ig"), "_____");
    main().innerHTML = `<div class="wrap">${head("Nghe và đánh vần", `<span class="pill">Câu ${G.i + 1}/${G.q.length} · Đúng ${G.score}</span>`)}
      <div class="gamebox"><div class="row"><button class="btn sun" id="say">Nghe từ</button><button class="btn alt sm" id="hint">Gợi ý chữ đầu</button></div>
      <p style="font-size:18px;margin-top:14px">Nghĩa: <b>${esc(v[1])}</b></p><p class="mute"><i>${esc(ex)}</i></p>
      <form id="f" class="row"><input type="text" id="ans" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Gõ từ bạn nghe được" style="max-width:340px"><button class="btn">Kiểm tra</button></form><p id="fbk"></p></div></div>`;
    bindBack(); setTimeout(() => TTS.say(v[0]), 300);
    $("#say").onclick = () => TTS.say(v[0]);
    $("#hint").onclick = () => { $("#ans").value = v[0][0]; $("#ans").focus(); };
    $("#ans").focus();
    $("#f").onsubmit = e => { e.preventDefault(); const ok = norm($("#ans").value) === norm(v[0]); $("#fbk").innerHTML = ok ? `<span class="ok">Chính xác!</span>` : `<span class="bad">Chưa đúng.</span> Đáp án: <b>${esc(v[0])}</b>`; $("#f button").disabled = true; nextQ(ok); };
    return;
  }

  if (G.kind === "scramble") {
    if (G.i >= G.q.length) { main().innerHTML = `<div class="wrap">${head("Xếp chữ")}${endBox()}</div>`; bindBack(); again(); return; }
    if (!G.cur) { let s; do { s = shuffle(v[0].split("")); } while (s.join("") === v[0] && v[0].length > 1); G.cur = { letters: s, used: [] }; }
    const cur = G.cur; const built = cur.used.map(i => cur.letters[i]).join("");
    main().innerHTML = `<div class="wrap">${head("Xếp chữ", `<span class="pill">Câu ${G.i + 1}/${G.q.length} · Đúng ${G.score}</span>`)}
      <div class="gamebox"><p style="font-size:18px">Nghĩa: <b>${esc(v[1])}</b></p><div class="slot">${esc(built) || "&nbsp;"}</div>
      <div class="tiles">${cur.letters.map((ch, i) => `<button class="tile" data-i="${i}" ${cur.used.includes(i) ? "disabled" : ""}>${esc(ch)}</button>`).join("")}</div>
      <div class="row"><button class="btn alt" id="undo">Xoá chữ cuối</button><button class="btn alt" id="skip">Bỏ qua</button></div><p id="fbk"></p></div></div>`;
    bindBack();
    main().querySelectorAll(".tile").forEach(b => b.onclick = () => {
      AUDIO.fx("tap"); cur.used.push(+b.dataset.i); const w = cur.used.map(i => cur.letters[i]).join("");
      if (w.length === v[0].length) { const ok = w.toLowerCase() === v[0].toLowerCase(); viewGames(); $("#fbk").innerHTML = ok ? `<span class="ok">Chính xác! ${esc(v[0])}</span>` : `<span class="bad">Chưa đúng.</span> Đáp án: <b>${esc(v[0])}</b>`; if (ok) TTS.say(v[0]); main().querySelectorAll(".tile,#undo,#skip").forEach(x => x.disabled = true); nextQ(ok); }
      else viewGames();
    });
    $("#undo").onclick = () => { cur.used.pop(); viewGames(); };
    $("#skip").onclick = () => { $("#fbk").innerHTML = `Đáp án: <b>${esc(v[0])}</b>`; nextQ(false); };
    return;
  }

  if (G.kind === "speed") {
    if (!G.t0) { G.t0 = Date.now(); G.q = pool(); G.combo = 0; G.best = 0; }
    const left = 60 - Math.floor((Date.now() - G.t0) / 1000);
    if (left <= 0 || G.i >= G.q.length) {
      clearInterval(G.timer); if (!G.ended) { G.ended = true; AUDIO.fx("win"); } const best = store.get("speedBest_" + S.level, 0); if (G.score > best) store.set("speedBest_" + S.level, G.score);
      main().innerHTML = `<div class="wrap">${head("Đua 60 giây")}<div class="gamebox"><h2>Hết giờ!</h2><p style="font-size:20px">Bạn trả lời đúng <b>${G.score}</b> từ. Chuỗi đúng dài nhất: <b>${G.best}</b>.</p><p class="mute">Kỷ lục ${LEVELS[S.level].name}: ${Math.max(best, G.score)}</p><button class="btn sun" id="again">Chơi lại</button></div></div>`;
      bindBack(); again(); return;
    }
    if (!G.cur) { const o = shuffle([v[1], ...pick(c.vocab.filter(x => x[0] !== v[0] && x[1] !== v[1]), 3).map(x => x[1])]); G.cur = { o }; }
    main().innerHTML = `<div class="wrap">${head("Đua 60 giây", `<span class="pill" id="left">${left} giây</span><span class="pill">Đúng ${G.score} · Chuỗi ${G.combo}</span>`)}
      <div class="gamebox"><div class="word" style="letter-spacing:1px">${esc(v[0])}</div><p class="mute">Chọn nghĩa đúng</p>
      <div class="choices">${G.cur.o.map((o, i) => `<button data-i="${i}">${esc(o)}</button>`).join("")}</div></div></div>`;
    bindBack();
    clearInterval(G.timer); G.timer = setInterval(() => { const l = 60 - Math.floor((Date.now() - G.t0) / 1000); const el = $("#left"); if (el) el.textContent = l + " giây"; if (l <= 0) { clearInterval(G.timer); if (GAME === G) viewGames(); } }, 250);
    main().querySelectorAll(".choices button").forEach(b => b.onclick = () => {
      const ok = G.cur.o[+b.dataset.i] === v[1]; b.classList.add(ok ? "right" : "wrong");
      if (!ok) main().querySelectorAll(".choices button").forEach(x => { if (G.cur.o[+x.dataset.i] === v[1]) x.classList.add("right"); });
      main().querySelectorAll(".choices button").forEach(x => x.disabled = true);
      AUDIO.fx(ok ? "ok" : "bad"); markWord(v[0], ok); if (ok) { G.score++; G.combo++; G.best = Math.max(G.best, G.combo); addXP(5); } else G.combo = 0;
      G.i++; G.cur = null; setTimeout(() => GAME === G && viewGames(), ok ? 250 : 900);
    });
    return;
  }

  if (G.kind === "balloon") {
    if (G.i >= G.q.length) { main().innerHTML = `<div class="wrap">${head("Giải cứu bóng bay")}${endBox()}</div>`; bindBack(); again(); return; }
    if (!G.cur) G.cur = { got: new Set(), miss: 0 };
    const cur = G.cur, w = v[0].toLowerCase();
    const shown = w.split("").map(ch => cur.got.has(ch) ? ch : "_").join("");
    const lives = 6 - cur.miss; const win = !shown.includes("_"), lose = lives <= 0;
    const balloon = (i, on) => `<svg width="34" height="52" viewBox="0 0 34 52" aria-hidden="true">${on ? `<ellipse cx="17" cy="17" rx="14" ry="16" fill="${["#ff5d5d", "#ffc93c", "#2a3fd6", "#13a36b", "#ff8fd0", "#8a5cff"][i]}"/><path d="M17 33 15 37h4zM17 37q-4 7 0 15" stroke="var(--mute)" fill="none"/>` : `<path d="M8 14 26 20M10 22 24 10" stroke="var(--mute)" stroke-width="2"/>`}</svg>`;
    main().innerHTML = `<div class="wrap">${head("Giải cứu bóng bay", `<span class="pill">Câu ${G.i + 1}/${G.q.length} · Đúng ${G.score}</span>`)}
      <div class="gamebox"><div class="balloons">${[0, 1, 2, 3, 4, 5].map(i => balloon(i, i < lives)).join("")}</div>
      <p>Gợi ý: <b>${esc(v[1])}</b> · ${w.length} chữ cái</p><div class="word">${esc(shown)}</div>
      <div class="keys" style="margin-top:12px">${"abcdefghijklmnopqrstuvwxyz".split("").map(ch => `<button data-ch="${ch}" ${cur.got.has(ch) || cur.tried?.has(ch) || win || lose ? "disabled" : ""}>${ch}</button>`).join("")}</div>
      <p id="fbk">${win ? `<span class="ok">Giải cứu thành công: ${esc(v[0])}!</span>` : lose ? `<span class="bad">Bóng bay vỡ hết.</span> Từ đúng: <b>${esc(v[0])}</b>` : ""}</p></div></div>`;
    bindBack();
    main().querySelectorAll("[data-ch]").forEach(b => b.onclick = () => {
      const ch = b.dataset.ch; cur.tried = cur.tried || new Set(); cur.tried.add(ch);
      if (w.includes(ch)) { cur.got.add(ch); AUDIO.fx("tap"); } else { cur.miss++; AUDIO.fx("pop"); }
      const s2 = w.split("").every(x => cur.got.has(x)), l2 = 6 - cur.miss <= 0;
      viewGames(); if (s2 || l2) { if (s2) TTS.say(v[0]); nextQ(s2); }
    });
    return;
  }
}


/* ---------- Âm nhạc: học tiếng Anh qua bài hát ---------- */
let musicEra = "", musicQ = "", musicOpen = null, musicQuiz = null;
function allSongs() {
  const list = (window.SONGS || []).slice();
  for (const p of allPacks()) for (const x of (p.songs || [])) if (!list.some(y => y.t === x.t && y.a === x.a)) list.push(x);
  return list.sort((a, b) => a.y - b.y);
}
const era = y => Math.floor(y / 10) * 10;
const ytLink = s => "https://www.youtube.com/results?search_query=" + encodeURIComponent(s.a + " " + s.t + " official");
function viewMusic() {
  const songs = allSongs(); const heard = store.get("heard", {});
  const eras = [...new Set(songs.map(s => era(s.y)))];
  const list = songs.filter(s => (!musicEra || era(s.y) === +musicEra) && (!musicQ || (s.t + " " + s.a).toLowerCase().includes(musicQ.toLowerCase())));
  const key = s => s.a + "|" + s.t;
  const quizHtml = s => {
    if (!musicQuiz || musicQuiz.key !== key(s)) {
      const pool = songs.flatMap(x => x.v).filter(v => !s.v.some(w => w[1] === v[1]));
      musicQuiz = { key: key(s), qs: s.v.map(v => { const o = shuffle([v[1], ...pick(pool, 3).map(x => x[1])]); return { w: v[0], o, a: o.indexOf(v[1]), pick: null }; }) };
    }
    return musicQuiz.qs.map((q, qi) => `<div class="q"><div class="qt"><span class="qn">${qi + 1}</span>"${esc(q.w)}" nghĩa là gì?</div><div class="choices">${q.o.map((o, oi) => `<button data-mq="${qi}-${oi}" class="${q.pick == null ? "" : oi === q.a ? "right" : oi === q.pick ? "wrong" : ""}" ${q.pick != null ? "disabled" : ""}>${esc(o)}</button>`).join("")}</div></div>`).join("");
  };
  main().innerHTML = `<div class="wrap"><h1>Vừa nghe nhạc vừa học tiếng Anh</h1>
    <p class="mute">Những bài hát tiếng Anh nổi tiếng qua các thời kỳ, chọn bài phù hợp với học sinh. Mỗi bài có từ vựng, điểm ngữ pháp, thử thách khi nghe và bài tập nhỏ.</p>
    <div class="card"><b>Cách học với một bài hát:</b>
      <ol style="margin:.4em 0 0"><li>Nghe lần 1 thật thoải mái, đoán xem bài hát nói về điều gì.</li><li>Học 3 đến 4 từ vựng bên dưới, bấm Nghe để nghe phát âm.</li><li>Nghe lần 2 và làm thử thách: tìm từ, đếm số lần nghe thấy tên bài.</li><li>Làm bài tập nhỏ, rồi hát theo phần điệp khúc.</li></ol>
      <p class="small mute" style="margin:.6em 0 0">App chỉ lưu thông tin bài hát và gợi ý học, không lưu nhạc hay lời bài hát (thuộc bản quyền của nghệ sĩ). Nút "Nghe trên YouTube" mở trang tìm kiếm trên YouTube; hãy chọn video từ kênh chính thức của nghệ sĩ. Phụ huynh nên xem trước video cùng con.</p></div>
    <div class="row" style="margin-top:14px"><input type="search" id="mq" placeholder="Tìm bài hát hoặc ca sĩ" value="${esc(musicQ)}" style="max-width:320px"><span class="mute small">${list.length} bài · đã nghe ${Object.keys(heard).length}</span></div>
    <div class="chips"><button data-era="" class="${!musicEra ? "on" : ""}">Tất cả</button>${eras.map(e => `<button data-era="${e}" class="${+musicEra === e ? "on" : ""}">Thập niên ${e}</button>`).join("")}</div>
    <div class="vocab" style="grid-template-columns:repeat(auto-fill,minmax(min(100%,330px),1fr))">${list.map(s => { const k = key(s), open = musicOpen === k; return `
      <div class="vc" style="${open ? "grid-column:1/-1" : ""}">
        <div class="row" style="justify-content:space-between;align-items:flex-start"><div><b>${esc(s.t)}</b><div class="mute small">${esc(s.a)} · ${esc(s.y)}</div></div><span class="pill">${esc(s.lv)}</span></div>
        <p class="small" style="margin:.5em 0">${esc(s.f)}</p>
        <div class="chips" style="margin:4px 0">${s.v.map(v => `<button data-say="${esc(v[0])}" title="Nghe phát âm">${esc(v[0])}: <span style="font-weight:400">${esc(v[1])}</span></button>`).join("")}</div>
        <div class="row"><a class="btn sm" href="${esc(ytLink(s))}" target="_blank" rel="noopener">Nghe trên YouTube</a><button class="btn sm sun" data-open="${esc(k)}">${open ? "Đóng bài học" : "Học bài này"}</button><button class="btn sm ${heard[k] ? "" : "alt"}" data-heard="${esc(k)}">${heard[k] ? "Đã nghe" : "Đánh dấu đã nghe"}</button></div>
        ${open ? `<div style="margin-top:12px"><div class="audio" style="display:block"><b>Thử thách khi nghe:</b> đếm xem bạn nghe thấy cụm "${esc(s.t.replace(/[!?.]$/, ""))}" bao nhiêu lần, và giơ tay mỗi khi nghe thấy một từ vựng ở trên.</div>
          <h3 style="margin-top:12px">Bài tập nhỏ</h3>${quizHtml(s)}<p id="mres"></p></div>` : ""}
      </div>`; }).join("")}</div></div>`;
  const m = main();
  m.querySelectorAll("[data-era]").forEach(b => b.onclick = () => { musicEra = b.dataset.era; viewMusic(); });
  m.querySelectorAll("[data-say]").forEach(b => b.onclick = () => TTS.say(b.dataset.say));
  m.querySelectorAll("[data-open]").forEach(b => b.onclick = () => { musicOpen = musicOpen === b.dataset.open ? null : b.dataset.open; musicQuiz = null; viewMusic(); });
  m.querySelectorAll("[data-heard]").forEach(b => b.onclick = () => { const h = store.get("heard", {}); h[b.dataset.heard] ? delete h[b.dataset.heard] : (h[b.dataset.heard] = Date.now(), addXP(5)); store.set("heard", h); viewMusic(); });
  m.querySelectorAll("[data-mq]").forEach(b => b.onclick = () => {
    const [qi, oi] = b.dataset.mq.split("-").map(Number); const q = musicQuiz.qs[qi]; q.pick = oi; const ok = oi === q.a;
    AUDIO.fx(ok ? "ok" : "bad"); if (ok) addXP(5);
    if (musicQuiz.qs.every(x => x.pick != null)) { const n = musicQuiz.qs.filter(x => x.pick === x.a).length; setTimeout(() => AUDIO.fx("win"), 400); toast(`Bạn đúng ${n}/${musicQuiz.qs.length} câu!`); }
    viewMusic();
  });
  const mq = $("#mq"); if (mq) mq.oninput = () => { musicQ = mq.value; const pos = mq.selectionStart; viewMusic(); const n = $("#mq"); n.focus(); n.setSelectionRange(pos, pos); };
}

/* ---------- Báo cáo ---------- */
function viewReport() {
  const lv = LEVELS[S.level]; const hist = S.history.filter(h => h.level === S.level);
  const full = hist.filter(h => !h.quick);
  const skillAvg = {};
  for (const h of hist.slice(-10)) for (const [k, v] of Object.entries(h.skills || {})) (skillAvg[k] = skillAvg[k] || []).push(v);
  const avg = a => Math.round(a.reduce((x, y) => x + y, 0) / a.length);
  const lastFull = full.length ? full[full.length - 1] : null;
  const weak = Object.entries(S.words).filter(([k, r]) => k.startsWith(S.level + ":") && r.bad > 0 && r.bad >= r.ok).sort((a, b) => (b[1].bad - b[1].ok) - (a[1].bad - a[1].ok)).slice(0, 30);
  const vmap = Object.fromEntries(content().vocab.map(v => [v[0], v[1]]));
  main().innerHTML = `<div class="wrap"><h1>Báo cáo kết quả ${lv.name}</h1>
    ${hist.length ? "" : `<div class="card"><p>Chưa có bài làm nào ở cấp độ ${lv.name}. <a href="#tests">Làm đề đầu tiên</a> để xem báo cáo.</p></div>`}
    ${hist.length ? `
    <div class="stats">
      <div class="stat"><span class="mute small">Số bài đã làm</span><b>${hist.length}</b></div>
      <div class="stat"><span class="mute small">Điểm trung bình</span><b>${avg(hist.map(h => h.pct))}%</b></div>
      <div class="stat"><span class="mute small">Điểm cao nhất</span><b>${Math.max(...hist.map(h => h.pct))}%</b></div>
      <div class="stat"><span class="mute small">Đề thi thử gần nhất</span><b style="font-size:20px">${lastFull ? esc(levelResult(S.level, lastFull.pct).label) : "–"}</b></div>
    </div>
    <h2>Điểm trung bình theo kỹ năng</h2><p class="mute small">Tính trên 10 bài gần nhất.</p>
    <div class="bars">${Object.entries(skillAvg).map(([k, a]) => `<div class="r"><span>${SKILLN[k] || esc(k)}</span><div class="bar"><i style="width:${avg(a)}%"></i></div><b>${avg(a)}%</b></div>`).join("")}</div>
    <h2 style="margin-top:22px">Tiến bộ qua các bài</h2><svg id="chart" width="100%" height="220" role="img" aria-label="Biểu đồ điểm qua các bài"></svg>
    <h2 style="margin-top:22px">Lịch sử làm bài</h2>
    <div class="scroll"><table class="stack"><thead><tr><th>Ngày</th><th>Bài</th><th>Điểm</th><th>Quy đổi</th><th></th></tr></thead><tbody>
    ${hist.slice().reverse().map(h => `<tr><td>${fmtDate(h.date)}</td><td>${esc(h.title)}</td><td><b>${h.pct}%</b></td><td>${h.quick ? "–" : esc(levelResult(S.level, h.pct).label)}</td><td>${h.review ? `<button class="btn sm alt" data-rev="${h.id}">Xem lại</button>` : ""}</td></tr>`).join("")}
    </tbody></table></div>` : ""}
    <h2 style="margin-top:22px">Từ cần ôn</h2>
    ${weak.length ? `<div class="vocab">${weak.map(([k, r]) => { const w = k.split(":").slice(1).join(":"); return `<div class="vc"><b>${esc(w)}</b> <span class="mute">${esc(vmap[w] || "")}</span><div class="small mute">Sai ${r.bad} lần, đúng ${r.ok} lần</div></div>`; }).join("")}</div><p><a class="btn sun" href="#games" id="practiceweak">Ôn các từ này trong game</a></p>` : `<p class="mute">Chưa có từ nào cần ôn. Chơi game từ vựng để app theo dõi.</p>`}
    <h2 style="margin-top:22px">Sao lưu tiến độ</h2>
    <div class="card"><p class="small">Dữ liệu được lưu trong trình duyệt của máy này. Sao chép mã sao lưu để chuyển sang máy khác hoặc gửi cho thầy cô.</p>
    <div class="row"><button class="btn alt" id="copyb">Sao chép mã sao lưu</button><button class="btn alt" id="showb">Dán mã để khôi phục</button></div>
    <div id="bk"></div></div></div>`;
  const svg = $("#chart");
  if (svg) {
    const draw = () => { const W = svg.clientWidth || 600, H = 220, pad = 34; const pts = hist.slice(-20);
      if (!pts.length) return; const x = i => pad + (pts.length === 1 ? (W - 2 * pad) / 2 : i * (W - 2 * pad) / (pts.length - 1)); const y = v => H - pad - v * (H - 2 * pad) / 100;
      svg.innerHTML = [0, 50, 100].map(v => `<line x1="${pad}" x2="${W - 10}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="4" y="${y(v) + 4}" font-size="12" fill="var(--mute)">${v}%</text>`).join("")
        + `<polyline fill="none" stroke="var(--lv)" stroke-width="3" points="${pts.map((h, i) => x(i) + "," + y(h.pct)).join(" ")}"/>`
        + pts.map((h, i) => `<circle cx="${x(i)}" cy="${y(h.pct)}" r="5" fill="var(--lv)"><title>${esc(h.title)}: ${h.pct}%</title></circle>`).join(""); };
    const ro = new ResizeObserver(draw); ro.observe(svg); cleanup = () => ro.disconnect();
  }
  main().querySelectorAll("[data-rev]").forEach(b => b.onclick = () => {
    const h = S.history.find(x => x.id === +b.dataset.rev); const t = allPacks().flatMap(p => p.tests || []).find(t => t.id === h.testId);
    if (!t) return toast("Không tìm thấy đề này (gói nội dung đã bị xoá).");
    RUN = { test: t, ans: h.review.ans, wscore: h.review.wscore, done: true, dur: h.dur, hid: h.id, plays: {} }; location.hash = "tests";
  });
  if ($("#practiceweak")) $("#practiceweak").onclick = () => store.set("weakOnly", true);
  $("#copyb").onclick = async () => {
    const data = JSON.stringify({ app: "luyen-thi", v: 1, level: S.level, xp: S.xp, streak: S.streak, history: S.history, words: S.words, known: S.known });
    try { await navigator.clipboard.writeText(data); toast("Đã sao chép mã sao lưu."); }
    catch { $("#bk").innerHTML = `<p class="small">Không sao chép tự động được. Hãy chọn và sao chép đoạn dưới đây:</p><textarea readonly style="min-height:120px">${esc(data)}</textarea>`; }
  };
  $("#showb").onclick = () => {
    $("#bk").innerHTML = `<p><textarea id="bkin" style="min-height:120px" placeholder="Dán mã sao lưu vào đây"></textarea></p><button class="btn" id="restore">Khôi phục</button>`;
    $("#restore").onclick = () => { try { const d = JSON.parse($("#bkin").value); if (d.app !== "luyen-thi") throw 0;
      confirmBox("Ghép dữ liệu sao lưu vào tiến độ hiện tại?", () => {
        const ids = new Set(S.history.map(h => h.id)); S.history = S.history.concat((d.history || []).filter(h => !ids.has(h.id))).sort((a, b) => a.date - b.date);
        S.xp = Math.max(S.xp, d.xp || 0); Object.assign(S.words, d.words || {}); Object.assign(S.known, d.known || {});
        ["history", "xp", "words", "known"].forEach(save); toast("Đã khôi phục."); viewReport(); });
    } catch { toast("Mã sao lưu không hợp lệ."); } };
  };
}

/* ---------- Cập nhật nội dung ---------- */
const TEMPLATE = {
  id: "my-pack-2027-01", version: "2027.01", level: "ket", title: "Đề mới tháng 1/2027",
  vocab: [["volunteer", "tình nguyện viên", "Work", "She works as a volunteer."]],
  grammar: [{ t: "Tên chủ điểm", d: "Giải thích ngắn", ex: ["Câu ví dụ"] }],
  tips: ["Mẹo làm bài mới"],
  quiz: [{ q: "I ___ here since 2020.", o: ["live", "have lived", "lived"], a: 1, ex: "since → hiện tại hoàn thành" }],
  tests: [{ id: "my-ket-rw-2", title: "KET Reading: Đề 2", paper: "Reading & Writing", skill: "reading", min: 60, parts: [
    { title: "Part 1", type: "mcq", instr: "Chọn câu đúng.", qs: [{ q: "Nội dung thông báo...", o: ["A...", "B...", "C..."], a: 0, ex: "Giải thích" }] },
    { title: "Part 5", type: "gap", instr: "Điền 1 từ.", text: "Thanks (1) ______ your email.", qs: [{ q: "(1)", a: ["for"] }] },
    { title: "Part 2", type: "match", instr: "Nối.", options: [["A", "Lucas"], ["B", "Hana"]], qs: [{ q: "Who ...?", a: "A" }] },
    { title: "Listening Part 1", type: "mcq", skill: "listening", instr: "Nghe và chọn.", qs: [{ q: "What time...?", o: ["9", "10", "11"], a: 1, audio: [["W", "Let's meet at ten."], ["M", "OK."]] }] },
    { title: "Part 6", type: "writing", skill: "writing", rubric: "cambridge", min: 25, instr: "Viết email.", prompt: "Write an email...", points: [{ label: "Ý 1", kw: ["film"] }], sample: "Bài mẫu" }
  ] }]
};
function validatePack(p) {
  if (!p || typeof p !== "object") return "Không phải đối tượng JSON.";
  if (!p.id || !p.version || !LEVELS[p.level]) return "Thiếu id, version hoặc level (flyers, ket, pet).";
  for (const t of (p.tests || [])) {
    if (!t.id || !t.title || !Array.isArray(t.parts)) return "Đề thiếu id, title hoặc parts.";
    for (const pt of t.parts) {
      if (!["mcq", "match", "gap", "writing"].includes(pt.type)) return `Loại phần không hợp lệ: ${pt.type}`;
      if (pt.type !== "writing" && !Array.isArray(pt.qs)) return "Phần thiếu danh sách câu hỏi qs.";
    }
  }
  return null;
}
function viewUpdate() {
  const packs = allPacks();
  main().innerHTML = `<div class="wrap"><h1>Cập nhật nội dung</h1>
    <p>App chạy độc lập, không cần máy chủ. Nội dung mới (đề thi, từ vựng, ngữ pháp, mẹo) được đóng thành <b>gói nội dung</b> dạng JSON. Khi có gói mới, nhập vào đây là dùng được ngay, kể cả khi không có mạng.</p>
    <div class="card"><b>Phiên bản app:</b> ${APP_VERSION} · <b>Định dạng đề kiểm tra lần cuối:</b> tháng ${FORMAT_CHECKED} với trang chính thức của Cambridge English (A2 Key và B1 Preliminary theo bản sửa đổi 2020, A2 Flyers theo bản 2018).</div>
    <h2 style="margin-top:22px">Gói đang cài</h2>
    <div class="scroll"><table class="stack"><thead><tr><th>Gói</th><th>Cấp độ</th><th>Phiên bản</th><th>Nội dung</th><th></th></tr></thead><tbody>
    ${packs.map(p => `<tr><td>${esc(p.title || p.id)}</td><td>${esc(LEVELS[p.level]?.name || p.level)}</td><td>${esc(p.version)}</td><td>${(p.tests || []).length} đề, ${(p.vocab || []).length} từ, ${(p.quiz || []).length} câu ngữ pháp</td><td>${p.builtin ? `<span class="pill">Có sẵn</span>` : `<button class="btn sm alt" data-del="${esc(p.id)}">Gỡ</button>`}</td></tr>`).join("")}
    </tbody></table></div>
    <h2 style="margin-top:22px">Nhập gói mới</h2>
    <div class="card"><p><label class="btn alt" for="pf" style="cursor:pointer">Chọn tệp .json</label> <input type="file" id="pf" accept=".json,application/json" style="display:none"></p>
    <p class="small mute">Hoặc dán nội dung JSON:</p><textarea id="pj" style="min-height:140px" placeholder='{"id": "...", "version": "...", "level": "ket", ...}'></textarea>
    <p><button class="btn" id="pimp">Cài gói</button></p></div>
    <h2 style="margin-top:22px">Mẫu gói nội dung</h2>
    <p class="mute">Giáo viên hoặc phụ huynh có thể tự soạn đề theo mẫu này, hoặc nhờ Claude trong dự án soạn gói đề mới mỗi tháng. Các loại phần: <b>mcq</b> (trắc nghiệm, a là số thứ tự đáp án từ 0), <b>match</b> (nối, a là chữ cái), <b>gap</b> (điền từ, a là danh sách đáp án chấp nhận), <b>writing</b> (bài viết). Thêm <b>audio</b> là danh sách [người nói, lời thoại] để tạo bài nghe; người nói: M (đàn ông), W (phụ nữ), B (bé trai), G (bé gái).</p>
    <div class="row"><button class="btn alt" id="cpt">Sao chép mẫu</button></div>
    <pre class="card small" style="max-height:360px">${esc(JSON.stringify(TEMPLATE, null, 2))}</pre></div>`;
  main().querySelectorAll("[data-del]").forEach(b => b.onclick = () => confirmBox("Gỡ gói này? Lịch sử làm bài vẫn được giữ.", () => { S.packs = S.packs.filter(p => p.id !== b.dataset.del); save("packs"); viewUpdate(); }));
  const install = txt => {
    let p; try { p = JSON.parse(txt); } catch { return toast("JSON không hợp lệ."); }
    const list = Array.isArray(p) ? p : [p];
    for (const x of list) { const err = validatePack(x); if (err) return toast("Gói không hợp lệ: " + err); }
    for (const x of list) { S.packs = S.packs.filter(q => q.id !== x.id); S.packs.push(x); }
    save("packs"); toast(`Đã cài ${list.length} gói.`); viewUpdate();
  };
  $("#pf").onchange = e => { const f = e.target.files[0]; if (!f) return; f.text().then(install); };
  $("#pimp").onclick = () => install($("#pj").value);
  $("#cpt").onclick = async () => { try { await navigator.clipboard.writeText(JSON.stringify(TEMPLATE, null, 2)); toast("Đã sao chép mẫu."); } catch { toast("Hãy chọn và sao chép đoạn mẫu bên dưới."); } };
}

/* ---------- khởi động ---------- */
document.querySelectorAll(".lvpick button").forEach(b => b.onclick = () => setLevel(b.dataset.lv));
const draft = store.get("draft", null);
if (draft && draft.test && !draft.done) {
  setTimeout(() => confirmBox(`Bạn đang làm dở "${draft.test.title}". Làm tiếp?`, () => { RUN = draft; location.hash === "#tests" ? route() : (location.hash = "tests"); }), 300);
}
document.querySelectorAll("nav a").forEach(a => a.addEventListener("click", () => {
  if (a.getAttribute("href") === (location.hash || "#home")) { if (RUN?.done) RUN = null; if (GAME) { clearInterval(GAME.timer); GAME = null; } route(); }
}));
addEventListener("hashchange", route);
route();
$("#year").textContent = new Date().getFullYear();
}
