/* ═══════════════════════════════════════════════════════
   script.js
   Cuenta regresiva → Celebracion
   Hora objetivo: 4 mayo 2026, 00:00 Honduras (UTC-6)
   ═══════════════════════════════════════════════════════ */

// ── CONFIGURACION ──────────────────────────────────────
const TARGET   = new Date('2026-05-04T00:00:00-06:00').getTime();
const CD_START = new Date('2026-05-01T00:00:00-06:00').getTime();

// ── ELEMENTOS ──────────────────────────────────────────
const elDays    = document.getElementById('cd-days');
const elHours   = document.getElementById('cd-hours');
const elMins    = document.getElementById('cd-minutes');
const elSecs    = document.getElementById('cd-seconds');
const elFill    = document.getElementById('progress-fill');
const elNote    = document.getElementById('cd-note');
const viewCD    = document.getElementById('countdown-view');
const viewCeleb = document.getElementById('celebration-view');

// ── NOTAS ROTATIVAS ────────────────────────────────────
const notes = [
  'Cada segundo me acerca mas a celebrarte',
  'Estoy contando los momentos para ti',
  'Pronto llegara tu gran dia',
  'El tiempo vuela cuando pienso en ti',
  'Eres lo mas bonito de mi vida',
  'Te mereces todo lo bueno del mundo',
];
let noteIdx = 0;

function rotateNote() {
  elNote.style.opacity = '0';
  setTimeout(() => {
    noteIdx = (noteIdx + 1) % notes.length;
    elNote.textContent  = notes[noteIdx];
    elNote.style.opacity = '1';
  }, 500);
}

// ── HELPERS ────────────────────────────────────────────
function pad(n) { return String(n).padStart(2, '0'); }

function setNum(el, val) {
  const str = pad(val);
  if (el.textContent !== str) {
    el.classList.remove('tick');
    void el.offsetWidth;       // forzar reflow para reiniciar la animacion CSS
    el.classList.add('tick');
    el.textContent = str;
    setTimeout(() => el.classList.remove('tick'), 380);
  }
}

// ── ACTUALIZAR COUNTDOWN ───────────────────────────────
function updateCountdown() {
  const now  = Date.now();
  const diff = TARGET - now;

  if (diff <= 0) {
    celebrate();
    return;
  }

  const days = Math.floor(diff / 86_400_000);
  const hrs  = Math.floor((diff % 86_400_000) / 3_600_000);
  const mins = Math.floor((diff % 3_600_000)  /    60_000);
  const secs = Math.floor((diff % 60_000)     /     1_000);

  setNum(elDays,  days);
  setNum(elHours, hrs);
  setNum(elMins,  mins);
  setNum(elSecs,  secs);

  // Barra de progreso
  const total   = TARGET - CD_START;
  const elapsed = Math.max(0, now - CD_START);
  const pct     = Math.min(100, (elapsed / total) * 100);
  elFill.style.width = pct + '%';
}

// ── CELEBRACION ────────────────────────────────────────
function celebrate() {
  clearInterval(window.countdownTimer);
  clearInterval(window.noteTimer);

  // Fade out vista countdown
  viewCD.style.transition = 'opacity 0.9s ease';
  viewCD.style.opacity    = '0';

  setTimeout(() => {
    viewCD.classList.remove('active');

    viewCeleb.style.opacity    = '0';
    viewCeleb.style.transition = 'none';
    viewCeleb.classList.add('active');

    // Pequeño delay para que el navegador pinte la vista antes del fade in
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        viewCeleb.style.transition = 'opacity 1.1s ease';
        viewCeleb.style.opacity    = '1';
      });
    });
  }, 900);

  launchConfetti();

  // Reproducir audio (requiere que el usuario haya interactuado con la pagina antes)
  const audio = document.getElementById('birthday-audio');
  if (audio) audio.play().catch(() => {});
}

// ── CONFETI PASTEL ─────────────────────────────────────
function launchConfetti() {
  const canvas = document.getElementById('confetti-canvas');
  canvas.style.display = 'block';
  const ctx = canvas.getContext('2d');

  function resize() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  // Paleta pastel para el confeti, sin emojis
  const colors = [
    '#f4b8cb', '#d5b8e8', '#b8d8f0',
    '#f4cdb0', '#b8e8d5', '#fce4ec',
    '#e8d5f9', '#d4eaff', '#ffe8d5',
    '#f9e4f0', '#e4f9f0',
  ];

  const pieces = [];
  for (let i = 0; i < 180; i++) {
    // Tipo: 0 = rectangulo, 1 = circulo, 2 = linea
    const type = Math.floor(Math.random() * 3);
    pieces.push({
      x:       Math.random() * window.innerWidth,
      y:       Math.random() * window.innerHeight - window.innerHeight,
      w:       Math.random() * 13 + 5,
      h:       Math.random() * 7  + 3,
      r:       Math.random() * 6  + 2,
      color:   colors[Math.floor(Math.random() * colors.length)],
      vx:      (Math.random() - 0.5) * 2.2,
      vy:      Math.random() * 3 + 1.2,
      rot:     Math.random() * 360,
      vr:      (Math.random() - 0.5) * 4,
      opacity: Math.random() * 0.55 + 0.45,
      type:    type,
    });
  }

  let running    = true;
  let startTime  = performance.now();
  const duration = 11_000; // confeti visible 11 segundos

  function draw(now) {
    if (!running) return;

    const elapsed = now - startTime;
    const fade    = elapsed > duration * 0.7
                    ? 1 - (elapsed - duration * 0.7) / (duration * 0.3)
                    : 1;

    if (elapsed >= duration) {
      running = false;
      canvas.style.display = 'none';
      return;
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    pieces.forEach(p => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot * Math.PI / 180);
      ctx.globalAlpha = p.opacity * Math.max(0, fade);
      ctx.fillStyle   = p.color;
      ctx.strokeStyle = p.color;

      if (p.type === 0) {
        // Rectangulo redondeado
        ctx.beginPath();
        ctx.roundRect(-p.w / 2, -p.h / 2, p.w, p.h, 3);
        ctx.fill();
      } else if (p.type === 1) {
        // Circulo
        ctx.beginPath();
        ctx.arc(0, 0, p.r, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Linea fina
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-p.w / 2, 0);
        ctx.lineTo(p.w / 2, 0);
        ctx.stroke();
      }

      ctx.restore();

      // Mover
      p.x   += p.vx;
      p.y   += p.vy;
      p.rot += p.vr;

      // Reusar pieza cuando sale por abajo
      if (p.y > canvas.height + 20) {
        p.y = -20;
        p.x = Math.random() * canvas.width;
      }
    });

    requestAnimationFrame(draw);
  }

  requestAnimationFrame(draw);
}

// ── MUSICA ─────────────────────────────────────────────
let musicPlaying = false;

function toggleMusic() {
  const audio = document.getElementById('birthday-audio');
  const btn   = document.getElementById('music-btn');
  if (!audio) return;

  if (musicPlaying) {
    audio.pause();
    btn.textContent = 'Reproducir nuestra cancion';
  } else {
    audio.play().catch(() => {});
    btn.textContent = 'Pausar';
  }
  musicPlaying = !musicPlaying;
}

// ── INICIAR ────────────────────────────────────────────
// Si la fecha ya paso, ir directo a celebracion sin mostrar countdown
if (Date.now() >= TARGET) {
  celebrate();
} else {
  updateCountdown();
  window.countdownTimer = setInterval(updateCountdown, 1000);
  window.noteTimer      = setInterval(rotateNote, 8_000);
}

window.addEventListener('resize', () => {
  const c = document.getElementById('confetti-canvas');
  if (c.style.display !== 'none') {
    c.width  = window.innerWidth;
    c.height = window.innerHeight;
  }
});
