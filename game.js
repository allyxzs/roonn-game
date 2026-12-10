// Roonn: Caça às Estrelas ⭐ — versão PIXEL ART
// Canvas interno de 240×320, ampliado com image-rendering: pixelated.
// Todos os personagens e itens são sprites desenhados pixel a pixel
// a partir de grades de texto — sem imagens externas.
// Criado por roonn e Allyson.

"use strict";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const W = canvas.width;   // 240
const H = canvas.height;  // 320
ctx.imageSmoothingEnabled = false;

const scoreEl = document.getElementById("score");
const highScoreEl = document.getElementById("highScore");
const levelEl = document.getElementById("level");
const livesEl = document.getElementById("lives");
const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlayTitle");
const overlayText = document.getElementById("overlayText");
const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const soundBtn = document.getElementById("soundBtn");
const leftBtn = document.getElementById("leftBtn");
const rightBtn = document.getElementById("rightBtn");

// ---------- Sprites pixel art ----------
// '.' = transparente. Cada letra é uma cor da paleta.
const PALETTE = {
  B: "#2563eb", L: "#60a5fa", D: "#1e40af",
  Y: "#ffd700", O: "#f59e0b", W: "#ffffff", K: "#0f172a",
  C: "#4da6ff", P: "#ff6bdf", M: "#c026d3",
  G: "#94a3b8", S: "#64748b",
};

const SPRITES = {
  // Roonn: estrela azul 16×16 (olhos desenhados à parte, em pixels)
  roonn: [
    ".......BB.......",
    ".......BB.......",
    "......BBBB......",
    "......BBBB......",
    "...BBBBBBBBBB...",
    "..BBBBBBBBBBBB..",
    ".BBBBBBBBBBBBBB.",
    "BBBBBBBBBBBBBBBB",
    ".BBBBBBBBBBBBBB.",
    "..BBBBBBBBBBBB..",
    "...BBBBBBBBBB...",
    "..BBBB....BBBB..",
    ".BBBB......BBBB.",
    ".BBB........BBB.",
  ],
  // Estrela dourada 12×12
  star: [
    ".....YY.....",
    ".....YY.....",
    "....YYYY....",
    "....YYYY....",
    ".YYYYYYYYYY.",
    "YYYYYYYYYYYY",
    ".YYYYYYYYYY.",
    "..YYYYYYYY..",
    ".YYYY..YYYY.",
    "YYYY....YYYY",
    "YYY......YYY",
    "YY........YY",
  ],
  // Gema azul 12×12
  gem: [
    "....CCCC....",
    "...CCCCCC...",
    "..CCCCCCCC..",
    ".CCCCCCCCCC.",
    "CCCCCCCCCCCC",
    ".CCCCCCCCCC.",
    "..CCCCCCCC..",
    "...CCCCCC...",
    "....CCCC....",
    ".....CC.....",
    "............",
    "............",
  ],
  // Coração rosa 12×12
  heart: [
    "..PP..PP....",
    ".PPPPPPPP...",
    "PPPPPPPPPP..",
    "PPPPPPPPPP..",
    "PPPPPPPPPP..",
    ".PPPPPPPP...",
    "..PPPPPP....",
    "...PPPP.....",
    "....PP......",
    "............",
    "............",
    "............",
  ],
  // Nuvem cinza 16×8
  cloud: [
    ".....GGGG.......",
    "...GGGGGGGG.....",
    "..GGGGGGGGGG....",
    ".GGGGGGGGGGGG...",
    "GGGGGGGGGGGGGG..",
    "GGGGGGGGGGGGGG..",
    ".SSSSSSSSSSSS...",
    "................",
  ],
  // Floco de neve 11×11
  snow: [
    "....W....",
    "....W....",
    "..W.W.W..",
    "...WWW...",
    "WWWWWWWWW",
    "...WWW...",
    "..W.W.W..",
    "....W....",
    "....W....",
    ".........",
    ".........",
  ],
};

function drawSprite(name, cx, cy, scale = 1) {
  const grid = SPRITES[name];
  const rows = grid.length;
  const cols = Math.max(...grid.map((r) => r.length));
  const x0 = Math.round(cx - (cols * scale) / 2);
  const y0 = Math.round(cy - (rows * scale) / 2);
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < grid[y].length; x++) {
      const ch = grid[y][x];
      if (ch === "." || !PALETTE[ch]) continue;
      ctx.fillStyle = PALETTE[ch];
      ctx.fillRect(x0 + x * scale, y0 + y * scale, scale, scale);
    }
  }
}

// ---------- Estado ----------
let state = "menu"; // menu | playing | paused | over
let score = 0;
let lives = 3;
let level = 1;
let timeLeft = 60;
let mode = "60";
let highScore = Number(localStorage.getItem("roonn-game-highscore") || 0);
let lastTime = 0;
let spawnTimer = 0;
let elapsed = 0;
let combo = 0;
let soundOn = true;

const player = { x: W / 2, y: H - 32, r: 9, speed: 115 };
const keys = {};
let items = [];
let particles = [];
let starsBg = [];
for (let i = 0; i < 60; i++) {
  starsBg.push({ x: Math.floor(Math.random() * W), y: Math.floor(Math.random() * (H - 40)), tw: Math.random() * Math.PI * 2 });
}

// ---------- Som (WebAudio, sem arquivos) ----------
let audioCtx = null;
function beep(freq, dur = 0.12, type = "sine", vol = 0.15) {
  if (!soundOn) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type; osc.frequency.value = freq; gain.gain.value = vol;
    osc.connect(gain); gain.connect(audioCtx.destination);
    osc.start();
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
    osc.stop(audioCtx.currentTime + dur);
  } catch (e) { /* sem som neste navegador, o jogo continua */ }
}
const sfx = {
  collect: () => beep(880, 0.12, "square", 0.12),
  gem: () => { beep(660, 0.1, "square", 0.12); setTimeout(() => beep(990, 0.12, "square", 0.12), 60); },
  heart: () => { beep(523, 0.12, "square", 0.14); setTimeout(() => beep(784, 0.15, "square", 0.14), 90); },
  hurt: () => beep(160, 0.25, "sawtooth", 0.16),
  level: () => { beep(523, 0.1, "square", 0.1); setTimeout(() => beep(784, 0.14, "square", 0.1), 100); },
  over: () => { beep(392, 0.2, "square", 0.14); setTimeout(() => beep(262, 0.3, "square", 0.14), 180); },
};

// ---------- Itens que caem ----------
const TYPES = {
  star: { sprite: "star", color: "#ffd700", points: 10, weight: 52, speed: 1.0, r: 7 },
  gem: { sprite: "gem", color: "#4da6ff", points: 15, weight: 20, speed: 1.2, r: 6 },
  snow: { sprite: "snow", color: "#ffffff", points: 5, weight: 14, speed: 0.8, r: 6 },
  heart: { sprite: "heart", color: "#ff6bdf", points: 25, weight: 6, speed: 0.9, r: 7, heals: true },
  cloud: { sprite: "cloud", color: "#64748b", points: 0, weight: 8, speed: 1.1, r: 9, bad: true },
};

function pickType() {
  const total = Object.values(TYPES).reduce((s, t) => s + t.weight, 0);
  let roll = Math.random() * total;
  for (const [name, t] of Object.entries(TYPES)) {
    roll -= t.weight;
    if (roll <= 0) return name;
  }
  return "star";
}

function spawnItem() {
  const type = pickType();
  const def = TYPES[type];
  const speed = (52 + level * 9) * def.speed * (0.85 + Math.random() * 0.3);
  items.push({ type, x: 14 + Math.random() * (W - 28), y: -12, vy: speed, r: def.r });
}

function burst(x, y, color) {
  for (let i = 0; i < 8; i++) {
    particles.push({ x, y, vx: (Math.random() - 0.5) * 70, vy: (Math.random() - 0.5) * 70, life: 0.4, color });
  }
}

// ---------- Desenho ----------
function drawPlayer() {
  drawSprite("roonn", player.x, player.y, 2); // 16×16 ×2 = 32 px de largura
  // olhinhos em pixels (2×2), por cima do sprite
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(Math.round(player.x) - 6, Math.round(player.y) - 3, 4, 4);
  ctx.fillRect(Math.round(player.x) + 2, Math.round(player.y) - 3, 4, 4);
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(Math.round(player.x) - 5, Math.round(player.y) - 2, 2, 2);
  ctx.fillRect(Math.round(player.x) + 3, Math.round(player.y) - 2, 2, 2);
  // boquinha em pixels
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(Math.round(player.x) - 2, Math.round(player.y) + 4, 4, 1);
}

function drawBackground(t) {
  // céu em faixas de pixels (sem gradiente suave: pixel art de verdade)
  const bands = ["#081022", "#0a1730", "#0d1e42", "#102650", "#122e5e", "#1e3a8a"];
  for (let i = 0; i < bands.length; i++) {
    ctx.fillStyle = bands[i];
    ctx.fillRect(0, Math.floor((H * i) / bands.length), W, Math.ceil(H / bands.length) + 1);
  }
  // lua pixelada (no centro, para não cobrir o HUD dos cantos)
  ctx.fillStyle = "#ffd700";
  ctx.fillRect(Math.floor(W / 2) - 9, 14, 18, 18);
  ctx.fillStyle = "#eab308";
  ctx.fillRect(Math.floor(W / 2) - 5, 18, 4, 4);
  ctx.fillRect(Math.floor(W / 2) + 3, 24, 4, 4);
  // estrelas do fundo piscando, em pixels de 2×2
  for (const s of starsBg) {
    ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t / 900 + s.tw));
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(s.x, s.y, 2, 2);
  }
  ctx.globalAlpha = 1;
  // chão de neve pixelado
  ctx.fillStyle = "#eaf6ff";
  ctx.fillRect(0, H - 10, W, 10);
  ctx.fillStyle = "#cbd5e1";
  for (let x = 0; x < W; x += 16) ctx.fillRect(x, H - 12, 8, 2);
}

function drawItems() {
  for (const it of items) {
    const def = TYPES[it.type];
    drawSprite(def.sprite, it.x, it.y, 1);
  }
}

function drawParticles(dt) {
  for (const p of particles) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
    ctx.globalAlpha = Math.max(0, p.life * 2.5);
    ctx.fillStyle = p.color;
    ctx.fillRect(Math.round(p.x), Math.round(p.y), 2, 2);
  }
  ctx.globalAlpha = 1;
  particles = particles.filter((p) => p.life > 0);
}

function drawHUDInCanvas() {
  ctx.fillStyle = "#ffffff";
  ctx.font = "8px monospace";
  ctx.textAlign = "left";
  if (mode === "60") ctx.fillText(Math.max(0, Math.ceil(timeLeft)) + "s", 6, 12);
  else ctx.fillText(Math.floor(elapsed) + "s", 6, 12);
  if (combo >= 3) {
    ctx.fillStyle = "#ffd700";
    ctx.textAlign = "right";
    ctx.fillText("COMBO x" + combo, W - 6, 12);
    ctx.textAlign = "left";
  }
}

// ---------- Lógica ----------
function updateHUD() {
  scoreEl.textContent = score;
  highScoreEl.textContent = highScore;
  levelEl.textContent = level;
  livesEl.textContent = "💙".repeat(Math.max(0, lives)) + "🤍".repeat(Math.max(0, 3 - lives));
  document.title = "(" + score + ") Roonn: Caça às Estrelas";
}

function setOverlay(title, text, btn) {
  overlayTitle.textContent = title;
  overlayText.textContent = text;
  startBtn.textContent = btn;
  overlay.classList.remove("hidden");
}

function startGame() {
  mode = document.querySelector('input[name="mode"]:checked')?.value || "60";
  score = 0; lives = 3; level = 1; timeLeft = 60; elapsed = 0; combo = 0;
  items = []; particles = [];
  player.x = W / 2;
  overlay.classList.add("hidden");
  state = "playing";
  lastTime = performance.now();
  updateHUD();
  beep(523, 0.1, "square", 0.12);
  setTimeout(() => beep(784, 0.12, "square", 0.12), 100);
}

function endGame(win) {
  state = "over";
  const isRecord = score > highScore;
  if (isRecord) {
    highScore = score;
    localStorage.setItem("roonn-game-highscore", String(highScore));
  }
  sfx.over();
  setOverlay(
    win ? "Tempo! Você brilhou! ⭐" : "Fim de jogo 💙",
    isRecord
      ? "Novo recorde: " + score + " pontos! O Roonn está orgulhoso de você!"
      : "Você fez " + score + " pontos (recorde: " + highScore + "). Quer tentar de novo?",
    "↻ JOGAR DE NOVO"
  );
  updateHUD();
}

function update(dt) {
  elapsed += dt;
  if (mode === "60") {
    timeLeft -= dt;
    if (timeLeft <= 0) { endGame(true); return; }
  }
  const newLevel = Math.floor(score / 100) + 1;
  if (newLevel !== level) { level = newLevel; sfx.level(); }

  let dir = 0;
  if (keys["ArrowLeft"] || keys["a"] || keys["A"]) dir -= 1;
  if (keys["ArrowRight"] || keys["d"] || keys["D"]) dir += 1;
  player.x += dir * player.speed * dt;
  player.x = Math.max(18, Math.min(W - 18, player.x));

  spawnTimer -= dt;
  const interval = Math.max(0.28, 0.75 - level * 0.06);
  if (spawnTimer <= 0) { spawnItem(); spawnTimer = interval * (0.7 + Math.random() * 0.6); }

  for (let i = items.length - 1; i >= 0; i--) {
    const it = items[i];
    it.y += it.vy * dt;
    const dx = it.x - player.x;
    const dy = it.y - player.y;
    const dist = Math.hypot(dx, dy);
    if (dist < it.r + player.r - 2) {
      const def = TYPES[it.type];
      burst(it.x, it.y, def.color);
      if (def.bad) {
        lives -= 1; combo = 0; sfx.hurt();
        if (lives <= 0) { items.splice(i, 1); updateHUD(); endGame(false); return; }
      } else {
        score += def.points;
        combo += 1;
        if (def.heals && lives < 3) lives += 1;
        if (it.type === "gem") sfx.gem();
        else if (it.type === "heart") sfx.heart();
        else sfx.collect();
      }
      items.splice(i, 1);
      updateHUD();
      continue;
    }
    if (it.y > H + 20) {
      if (!TYPES[it.type].bad) combo = 0;
      items.splice(i, 1);
    }
  }
}

function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (now - lastTime) / 1000 || 0);
  lastTime = now;
  drawBackground(now);
  if (state === "playing") update(dt);
  drawItems();
  drawParticles(dt);
  if (state === "playing" || state === "menu") drawPlayer();
  if (state === "playing" || state === "paused") drawHUDInCanvas();
  if (state === "paused") {
    ctx.fillStyle = "rgba(8,16,34,0.6)";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 16px monospace";
    ctx.textAlign = "center";
    ctx.fillText("PAUSADO", W / 2, H / 2);
    ctx.textAlign = "left";
  }
}

// ---------- Controles ----------
window.addEventListener("keydown", (e) => {
  keys[e.key] = true;
  if (e.key === " " || e.key === "Enter") {
    e.preventDefault();
    if (state === "menu" || state === "over") startGame();
    else if (state === "playing") { state = "paused"; pauseBtn.textContent = "▶ CONTINUAR"; }
    else if (state === "paused") { state = "playing"; pauseBtn.textContent = "⏸ PAUSAR"; }
  }
  if (e.key === "p" || e.key === "P") {
    if (state === "playing") { state = "paused"; pauseBtn.textContent = "▶ CONTINUAR"; }
    else if (state === "paused") { state = "playing"; pauseBtn.textContent = "⏸ PAUSAR"; }
  }
});
window.addEventListener("keyup", (e) => { keys[e.key] = false; });

function movePlayerTo(clientX) {
  const rect = canvas.getBoundingClientRect();
  const x = ((clientX - rect.left) / rect.width) * W;
  player.x = Math.max(18, Math.min(W - 18, x));
}
canvas.addEventListener("pointerdown", (e) => { movePlayerTo(e.clientX); });
canvas.addEventListener("pointermove", (e) => { if (e.buttons) movePlayerTo(e.clientX); });

let holdTimer = null;
function startHold(dir) {
  clearInterval(holdTimer);
  holdTimer = setInterval(() => { player.x = Math.max(18, Math.min(W - 18, player.x + dir * 6)); }, 16);
}
function stopHold() { clearInterval(holdTimer); }
leftBtn.addEventListener("pointerdown", () => startHold(-1));
rightBtn.addEventListener("pointerdown", () => startHold(1));
[leftBtn, rightBtn].forEach((b) => {
  b.addEventListener("pointerup", stopHold);
  b.addEventListener("pointerleave", stopHold);
});

startBtn.addEventListener("click", startGame);
pauseBtn.addEventListener("click", () => {
  if (state === "playing") { state = "paused"; pauseBtn.textContent = "▶ CONTINUAR"; }
  else if (state === "paused") { state = "playing"; pauseBtn.textContent = "⏸ PAUSAR"; }
});
soundBtn.addEventListener("click", () => {
  soundOn = !soundOn;
  soundBtn.textContent = soundOn ? "🔊 SOM: ON" : "🔇 SOM: OFF";
});
document.getElementById("resetScoreBtn").addEventListener("click", () => {
  if (confirm("Zerar o recorde do Roonn?")) {
    highScore = 0;
    localStorage.removeItem("roonn-game-highscore");
    updateHUD();
  }
});

// ---------- Início ----------
updateHUD();
requestAnimationFrame(loop);
