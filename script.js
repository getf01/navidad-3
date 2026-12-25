/* =========================================================
   Tarjeta Navideña para Heidi — Música Vibrante & Cuponera
   ========================================================= */

(() => {
  'use strict';

  /* -------------------------------------------------------
     1. Twinkling Stars, Snowfall, Fireworks & Shooting Stars
     ------------------------------------------------------- */
  const canvas = document.getElementById('snow-canvas');
  const ctx = canvas.getContext('2d');

  let width = 0;
  let height = 0;
  let stars = [];
  let snowflakes = [];
  let sparkles = [];
  let fireworkParticles = [];
  let shootingStars = [];
  let floatingHearts = [];
  let sleigh = null;
  let sleighTrail = [];
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resizeCanvas() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (stars.length === 0) {
      for (let i = 0; i < 42; i++) stars.push(createStar());
    } else {
      stars.forEach((st) => {
        st.x = Math.min(st.x, width);
        st.y = Math.min(st.y, height * 0.84);
      });
    }

    const targetFlakes = Math.max(48, Math.min(115, Math.floor((width * height) / 13500)));
    if (snowflakes.length < targetFlakes) {
      while (snowflakes.length < targetFlakes) snowflakes.push(createSnowflake(true));
    } else if (snowflakes.length > targetFlakes) {
      snowflakes.length = targetFlakes;
    }
  }

  function createStar() {
    return {
      x: Math.random() * width,
      y: Math.random() * height * 0.82,
      size: 0.9 + Math.random() * 1.9,
      phase: Math.random() * Math.PI * 2,
      speed: 0.014 + Math.random() * 0.024,
      gold: Math.random() > 0.34,
    };
  }

  function createSnowflake(randomY = false) {
    const depth = Math.random();
    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -12 - Math.random() * 20,
      radius: 1.0 + depth * 2.8,
      speedY: 0.45 + depth * 1.15,
      drift: (Math.random() - 0.5) * 0.42,
      swayPhase: Math.random() * Math.PI * 2,
      swaySpeed: 0.008 + Math.random() * 0.015,
      swayAmp: 0.25 + depth * 0.55,
      opacity: 0.32 + depth * 0.56,
    };
  }

  function spawnSparkles(x, y, count = 26, gentle = false) {
    const colors = ['#fff6d1', '#f3d27a', '#ffcf6e', '#ffffff', '#e8b94f'];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const speed = gentle ? 0.7 + Math.random() * 1.9 : 1.7 + Math.random() * 4.4;
      sparkles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (gentle ? 0.5 : 1.0),
        size: gentle ? 1.4 + Math.random() * 2.0 : 2.0 + Math.random() * 3.4,
        life: 1,
        decay: gentle ? 0.024 + Math.random() * 0.02 : 0.013 + Math.random() * 0.017,
        color: colors[Math.floor(Math.random() * colors.length)],
        spin: Math.random() * Math.PI,
      });
    }
  }

  function spawnFirework(x, y, count = 46) {
    const palette = ['#fff6d1', '#f3d27a', '#ffcf6e', '#ff6472', '#4ee093', '#ffffff'];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.22;
      const speed = 1.9 + Math.random() * 5.2;
      fireworkParticles.push({
        x,
        y,
        prevX: x,
        prevY: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 1.7 + Math.random() * 2.5,
        life: 1,
        decay: 0.0085 + Math.random() * 0.011,
        color: palette[Math.floor(Math.random() * palette.length)],
        starShape: i % 4 === 0,
      });
    }
  }

  function spawnShootingStar() {
    const startX = width * (0.04 + Math.random() * 0.44);
    const startY = height * (0.04 + Math.random() * 0.16);
    shootingStars.push({
      x: startX,
      y: startY,
      vx: 8.5 + Math.random() * 3.5,
      vy: 3.1 + Math.random() * 1.8,
      tail: 95 + Math.random() * 60,
      life: 1,
      decay: 0.013,
    });
  }

  function spawnHearts(x, y, count = 14) {
    const colors = ['#ff6b7a', '#f3d27a', '#fff1c2', '#e03e52'];
    for (let i = 0; i < count; i++) {
      floatingHearts.push({
        x: x + (Math.random() - 0.5) * 32,
        y: y + (Math.random() - 0.5) * 16,
        vx: (Math.random() - 0.5) * 1.8,
        vy: -1.4 - Math.random() * 2.0,
        size: 6 + Math.random() * 6,
        life: 1,
        decay: 0.012 + Math.random() * 0.01,
        color: colors[Math.floor(Math.random() * colors.length)],
        wobble: Math.random() * Math.PI * 2,
      });
    }
  }

  function launchSleigh() {
    if (sleigh) return;
    sleigh = {
      x: -170,
      y: Math.max(76, height * (0.11 + Math.random() * 0.08)),
      baseY: 0,
      vx: Math.max(2.1, width / 420),
      phase: 0,
    };
    sleigh.baseY = sleigh.y;
  }

  function drawHeart(cx, cy, size) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.beginPath();
    ctx.moveTo(0, size * 0.35);
    ctx.bezierCurveTo(-size, -size * 0.45, -size * 0.55, -size * 1.15, 0, -size * 0.42);
    ctx.bezierCurveTo(size * 0.55, -size * 1.15, size, -size * 0.45, 0, size * 0.35);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Minimalist golden silhouette of Santa's sleigh pulled by 2 reindeer
  function drawSleighSilhouette(x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = 'rgba(243, 210, 122, 0.88)';
    ctx.strokeStyle = 'rgba(255, 240, 190, 0.68)';
    ctx.lineWidth = 1.25;
    ctx.lineCap = 'round';
    ctx.shadowColor = 'rgba(243, 210, 122, 0.55)';
    ctx.shadowBlur = 10;

    // Reins connecting sleigh to reindeer
    ctx.beginPath();
    ctx.moveTo(22, -2);
    ctx.lineTo(54, -4);
    ctx.moveTo(68, -4);
    ctx.lineTo(94, -5);
    ctx.stroke();

    // Sleigh runners
    ctx.beginPath();
    ctx.moveTo(-24, 10);
    ctx.quadraticCurveTo(4, 12, 22, 6);
    ctx.quadraticCurveTo(28, 3, 26, -2);
    ctx.stroke();

    // Sleigh body
    ctx.beginPath();
    ctx.moveTo(-20, 8);
    ctx.lineTo(-24, -4);
    ctx.quadraticCurveTo(-12, -2, -6, 0);
    ctx.lineTo(14, 0);
    ctx.quadraticCurveTo(22, -4, 24, -9);
    ctx.lineTo(20, 6);
    ctx.closePath();
    ctx.fill();

    // Santa silhouette & gift sack
    ctx.beginPath();
    ctx.arc(-8, -7, 6.5, 0, Math.PI * 2); // sack
    ctx.arc(3, -9, 5, 0, Math.PI * 2);    // torso
    ctx.arc(4, -17, 3.2, 0, Math.PI * 2); // head
    ctx.fill();

    // 2 tiny reindeer
    [60, 100].forEach((rx, idx) => {
      const bounce = Math.sin(sleigh.phase * 2.4 + idx * 1.4) * 1.8;
      ctx.save();
      ctx.translate(rx, -4 + bounce);
      // Body
      ctx.beginPath();
      ctx.ellipse(0, 0, 8.5, 3.6, -0.1, 0, Math.PI * 2);
      ctx.fill();
      // Neck + Head
      ctx.beginPath();
      ctx.moveTo(6, -1);
      ctx.lineTo(11, -7);
      ctx.lineTo(15, -6.5);
      ctx.lineTo(10, 0);
      ctx.closePath();
      ctx.fill();
      // Antlers
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(11, -7);
      ctx.lineTo(10, -13);
      ctx.moveTo(10.5, -10);
      ctx.lineTo(14, -12);
      ctx.stroke();
      // Legs
      ctx.beginPath();
      ctx.moveTo(-5, 3);
      ctx.lineTo(-9, 8);
      ctx.moveTo(5, 3);
      ctx.lineTo(9, 7);
      ctx.stroke();
      ctx.restore();
    });

    ctx.restore();
  }

  function drawStar(cx, cy, r, rotation) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rotation);
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const outer = (Math.PI / 2) * i;
      const inner = outer + Math.PI / 4;
      if (i === 0) ctx.moveTo(Math.cos(outer) * r, Math.sin(outer) * r);
      else ctx.lineTo(Math.cos(outer) * r, Math.sin(outer) * r);
      ctx.lineTo(Math.cos(inner) * (r * 0.34), Math.sin(inner) * (r * 0.34));
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function animateCanvas() {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < stars.length; i++) {
      const st = stars[i];
      st.phase += st.speed;
      const alpha = 0.22 + ((Math.sin(st.phase) + 1) / 2) * 0.64;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = st.gold ? '#f8dfa0' : '#fffaf0';
      drawStar(st.x, st.y, st.size * (0.9 + alpha * 0.35), 0);
    }
    ctx.globalAlpha = 1;

    for (let i = 0; i < snowflakes.length; i++) {
      const f = snowflakes[i];
      f.swayPhase += f.swaySpeed;
      f.x += f.drift + Math.sin(f.swayPhase) * f.swayAmp;
      f.y += f.speedY;

      if (f.y > height + 12) {
        snowflakes[i] = createSnowflake(false);
        continue;
      }
      if (f.x < -12) f.x = width + 10;
      if (f.x > width + 12) f.x = -10;

      ctx.beginPath();
      ctx.fillStyle = `rgba(255, 250, 238, ${f.opacity})`;
      ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = sparkles.length - 1; i >= 0; i--) {
      const s = sparkles[i];
      s.x += s.vx;
      s.y += s.vy;
      s.vy += 0.055;
      s.vx *= 0.984;
      s.life -= s.decay;
      s.spin += 0.08;

      if (s.life <= 0) {
        sparkles.splice(i, 1);
        continue;
      }

      ctx.globalAlpha = Math.max(0, s.life);
      ctx.fillStyle = s.color;
      drawStar(s.x, s.y, s.size * (0.7 + s.life * 0.6), s.spin);
    }

    for (let i = fireworkParticles.length - 1; i >= 0; i--) {
      const p = fireworkParticles[i];
      p.prevX = p.x;
      p.prevY = p.y;
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.055;
      p.vx *= 0.978;
      p.vy *= 0.985;
      p.life -= p.decay;

      if (p.life <= 0) {
        fireworkParticles.splice(i, 1);
        continue;
      }

      ctx.globalAlpha = Math.max(0, p.life * 0.72);
      ctx.strokeStyle = p.color;
      ctx.lineWidth = p.size * 0.9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(p.prevX, p.prevY);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();

      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      if (p.starShape) {
        drawStar(p.x, p.y, p.size * 1.45, p.life * Math.PI);
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    for (let i = shootingStars.length - 1; i >= 0; i--) {
      const ss = shootingStars[i];
      ss.x += ss.vx;
      ss.y += ss.vy;
      ss.life -= ss.decay;

      if (ss.life <= 0 || ss.x > width + ss.tail || ss.y > height + 40) {
        shootingStars.splice(i, 1);
        continue;
      }

      const norm = Math.hypot(ss.vx, ss.vy) || 1;
      const tailX = ss.x - (ss.vx / norm) * ss.tail;
      const tailY = ss.y - (ss.vy / norm) * ss.tail;

      const grad = ctx.createLinearGradient(ss.x, ss.y, tailX, tailY);
      grad.addColorStop(0, `rgba(255, 248, 214, ${ss.life})`);
      grad.addColorStop(0.35, `rgba(243, 210, 122, ${ss.life * 0.65})`);
      grad.addColorStop(1, 'rgba(243, 210, 122, 0)');

      ctx.globalAlpha = 1;
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(ss.x, ss.y);
      ctx.stroke();

      ctx.globalAlpha = Math.max(0, ss.life);
      ctx.fillStyle = '#fff9df';
      drawStar(ss.x, ss.y, 5.2, ss.life * 2);
    }

    // Floating hearts (hero star Easter egg)
    for (let i = floatingHearts.length - 1; i >= 0; i--) {
      const h = floatingHearts[i];
      h.wobble += 0.06;
      h.x += h.vx + Math.sin(h.wobble) * 0.45;
      h.y += h.vy;
      h.life -= h.decay;

      if (h.life <= 0) {
        floatingHearts.splice(i, 1);
        continue;
      }

      ctx.globalAlpha = Math.max(0, h.life);
      ctx.fillStyle = h.color;
      drawHeart(h.x, h.y, h.size);
    }

    // Gliding Santa's sleigh + golden stardust trail
    if (sleigh) {
      sleigh.x += sleigh.vx;
      sleigh.phase += 0.06;
      sleigh.y = sleigh.baseY + Math.sin(sleigh.phase) * 8;

      if (Math.random() < 0.75) {
        sleighTrail.push({
          x: sleigh.x - 22,
          y: sleigh.y + (Math.random() - 0.5) * 10,
          size: 1.3 + Math.random() * 2.2,
          life: 1,
          decay: 0.018 + Math.random() * 0.014,
        });
      }

      drawSleighSilhouette(sleigh.x, sleigh.y);

      if (sleigh.x > width + 180) {
        sleigh = null;
      }
    }

    for (let i = sleighTrail.length - 1; i >= 0; i--) {
      const t = sleighTrail[i];
      t.life -= t.decay;
      if (t.life <= 0) {
        sleighTrail.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = Math.max(0, t.life * 0.75);
      ctx.fillStyle = '#ffe9a6';
      drawStar(t.x, t.y, t.size, t.life * 3);
    }

    ctx.globalAlpha = 1;
    requestAnimationFrame(animateCanvas);
  }

  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();
  requestAnimationFrame(animateCanvas);

  document.addEventListener('pointerdown', (e) => {
    spawnSparkles(e.clientX, e.clientY, 7, true);
  });

  /* -------------------------------------------------------
     2. Bright, Uplifting & Emotional Holiday Music Engine
        Voices: Crisp Concert Piano + Sparkling Celesta + Sleigh Bells
        3 Tracks (auto-advance + skip button):
          1. Auld Lang Syne (Himno de Amistad)
          2. Feliz Navidad
          3. We Wish You a Merry Christmas
     ------------------------------------------------------- */
  const musicToggle = document.getElementById('music-toggle');
  const musicNext = document.getElementById('music-next');
  const musicIcon = document.getElementById('music-icon');
  const musicLabel = document.getElementById('music-label');

  const NOTE_HZ = {
    F2: 87.31, G2: 98.0, A2: 110.0, Bb2: 116.54, C3: 130.81, D3: 146.83, E3: 164.81,
    F3: 174.61, G3: 196.0, A3: 220.0, Bb3: 233.08, B3: 246.94,
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, Bb4: 466.16, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0,
  };

  const TRACKS = [
    {
      name: 'Auld Lang Syne',
      beat: 0.36,
      sleighBeats: [0, 2],
      bars: [
        { len: 1, chord: null, notes: [['C4', 0, 1, 0.72]] },
        { len: 4, chord: ['F2', 'C3', 'F3', 'A3'], notes: [['F4', 0, 1.5, 0.92], ['F4', 1.5, 0.5, 0.76], ['F4', 2, 1, 0.85], ['A4', 3, 1, 0.92]] },
        { len: 4, chord: ['C3', 'G3', 'Bb3', 'E4'], notes: [['G4', 0, 1.5, 0.9], ['F4', 1.5, 0.5, 0.76], ['G4', 2, 1, 0.86], ['A4', 3, 1, 0.9]] },
        { len: 4, chord: ['F2', 'C3', 'F3', 'A3'], notes: [['F4', 0, 1.5, 0.92], ['F4', 1.5, 0.5, 0.78], ['A4', 2, 1, 0.92], ['C5', 3, 1, 0.98]] },
        { len: 4, chord: ['Bb2', 'F3', 'Bb3', 'D4'], notes: [['D5', 0, 3, 1.0], ['D5', 3, 1, 0.88]] },
        { len: 4, chord: ['F2', 'C3', 'F3', 'A3'], notes: [['C5', 0, 1.5, 0.95], ['A4', 1.5, 0.5, 0.8], ['A4', 2, 1, 0.88], ['F4', 3, 1, 0.86]] },
        { len: 4, chord: ['C3', 'G3', 'Bb3', 'E4'], notes: [['G4', 0, 1.5, 0.9], ['F4', 1.5, 0.5, 0.78], ['G4', 2, 1, 0.88], ['A4', 3, 1, 0.9]] },
        { len: 4, chord: ['D3', 'A3', 'D4', 'F4'], notes: [['F4', 0, 1.5, 0.9], ['D4', 1.5, 0.5, 0.76], ['D4', 2, 1, 0.84], ['C4', 3, 1, 0.8]] },
        { len: 4, chord: ['F2', 'C3', 'F3', 'A3'], notes: [['F4', 0, 3, 0.96], ['D5', 3, 1, 0.94]] },
        // Chorus
        { len: 4, chord: ['F2', 'C3', 'F3', 'A3'], notes: [['C5', 0, 1.5, 1.0], ['A4', 1.5, 0.5, 0.82], ['A4', 2, 1, 0.9], ['F4', 3, 1, 0.88]] },
        { len: 4, chord: ['C3', 'G3', 'Bb3', 'E4'], notes: [['G4', 0, 1.5, 0.92], ['F4', 1.5, 0.5, 0.8], ['G4', 2, 1, 0.9], ['D5', 3, 1, 0.98]] },
        { len: 4, chord: ['F2', 'C3', 'F3', 'A3'], notes: [['C5', 0, 1.5, 1.0], ['A4', 1.5, 0.5, 0.84], ['A4', 2, 1, 0.92], ['C5', 3, 1, 0.98]] },
        { len: 4, chord: ['Bb2', 'F3', 'Bb3', 'D4'], notes: [['D5', 0, 3, 1.0], ['F5', 3, 1, 1.0]] },
        { len: 4, chord: ['F2', 'C3', 'F3', 'A3'], notes: [['C5', 0, 1.5, 0.98], ['A4', 1.5, 0.5, 0.84], ['A4', 2, 1, 0.9], ['F4', 3, 1, 0.88]] },
        { len: 4, chord: ['C3', 'G3', 'Bb3', 'E4'], notes: [['G4', 0, 1.5, 0.92], ['F4', 1.5, 0.5, 0.8], ['G4', 2, 1, 0.88], ['A4', 3, 1, 0.9]] },
        { len: 4, chord: ['Bb2', 'F3', 'Bb3', 'D4'], notes: [['F4', 0, 1.5, 0.9], ['D4', 1.5, 0.5, 0.78], ['D4', 2, 1, 0.84], ['C4', 3, 1, 0.8]] },
        { len: 4.5, chord: ['F2', 'C3', 'F3', 'A3'], notes: [['F4', 0, 3.6, 0.96], ['C5', 0.1, 3.4, 0.42]] },
      ],
    },
    {
      name: 'Feliz Navidad',
      beat: 0.28,
      sleighBeats: [0, 1, 2, 3],
      bars: [
        { len: 4, chord: ['F3', 'A3', 'C4', 'F4'], notes: [['G4', 0, 0.5, 0.82], ['C5', 0.5, 1, 0.98], ['B4', 1.5, 0.5, 0.85], ['C5', 2, 0.75, 0.95], ['A4', 2.75, 1.2, 0.9]] },
        { len: 4, chord: ['G2', 'D3', 'G3', 'B3'], notes: [['A4', 0, 0.5, 0.82], ['D5', 0.5, 1, 0.98], ['C5', 1.5, 0.5, 0.85], ['B4', 2, 0.75, 0.92], ['G4', 2.75, 1.2, 0.88]] },
        { len: 4, chord: ['C3', 'G3', 'C4', 'E4'], notes: [['E4', 0, 0.5, 0.8], ['G4', 0.5, 0.5, 0.86], ['E4', 1, 0.5, 0.8], ['C5', 1.5, 0.8, 0.98], ['B4', 2.3, 0.5, 0.86], ['C5', 2.8, 0.7, 0.96], ['A4', 3.5, 0.5, 0.9]] },
        { len: 4, chord: ['F3', 'A3', 'C4', 'F4'], notes: [['A4', 0, 0.5, 0.88], ['A4', 0.5, 0.5, 0.86], ['G4', 1, 0.5, 0.86], ['F4', 1.5, 0.5, 0.84], ['E4', 2, 0.5, 0.84], ['D4', 2.5, 0.75, 0.86], ['C4', 3.25, 0.75, 0.92]] },
        // "I wanna wish you a Merry Christmas"
        { len: 4, chord: ['F3', 'A3', 'C4', 'F4'], notes: [['E5', 0, 0.5, 0.96], ['E5', 0.5, 0.5, 0.92], ['E5', 1, 0.5, 0.94], ['E5', 1.5, 0.5, 0.92], ['D5', 2, 0.5, 0.9], ['C5', 2.5, 0.5, 0.88], ['A4', 3, 1, 0.94]] },
        { len: 4, chord: ['G2', 'D3', 'G3', 'B3'], notes: [['D5', 0, 0.5, 0.94], ['D5', 0.5, 0.5, 0.9], ['D5', 1, 0.5, 0.92], ['D5', 1.5, 0.5, 0.9], ['C5', 2, 0.5, 0.88], ['B4', 2.5, 0.5, 0.86], ['G4', 3, 1, 0.92]] },
        { len: 4, chord: ['C3', 'G3', 'C4', 'E4'], notes: [['C5', 0, 0.5, 0.94], ['C5', 0.5, 0.5, 0.9], ['C5', 1, 0.5, 0.92], ['C5', 1.5, 0.5, 0.9], ['B4', 2, 0.5, 0.88], ['A4', 2.5, 0.5, 0.86], ['G4', 3, 1, 0.92]] },
        { len: 4.5, chord: ['C3', 'G3', 'C4', 'E4'], notes: [['A4', 0, 0.5, 0.88], ['A4', 0.5, 0.5, 0.88], ['A4', 1, 0.5, 0.9], ['G4', 1.5, 0.5, 0.88], ['A4', 2, 0.5, 0.9], ['B4', 2.5, 0.5, 0.92], ['C5', 3, 1.5, 1.0]] },
      ],
    },
    {
      name: 'Merry Christmas',
      beat: 0.34,
      sleighBeats: [0],
      bars: [
        { len: 1, chord: null, notes: [['C4', 0, 1, 0.78]] },
        { len: 3, chord: ['F2', 'C3', 'F3', 'A3'], notes: [['F4', 0, 1, 0.94], ['F4', 1, 0.5, 0.82], ['G4', 1.5, 0.5, 0.86], ['F4', 2, 0.5, 0.82], ['E4', 2.5, 0.5, 0.8]] },
        { len: 3, chord: ['D3', 'A3', 'D4', 'F4'], notes: [['D4', 0, 1, 0.9], ['D4', 1, 1, 0.86], ['D4', 2, 1, 0.88]] },
        { len: 3, chord: ['G2', 'D3', 'G3', 'B3'], notes: [['G4', 0, 1, 0.94], ['G4', 1, 0.5, 0.84], ['A4', 1.5, 0.5, 0.88], ['G4', 2, 0.5, 0.84], ['F4', 2.5, 0.5, 0.82]] },
        { len: 3, chord: ['C3', 'G3', 'C4', 'E4'], notes: [['E4', 0, 1, 0.92], ['C4', 1, 1, 0.84], ['C4', 2, 1, 0.86]] },
        { len: 3, chord: ['F2', 'C3', 'F3', 'A3'], notes: [['A4', 0, 1, 0.96], ['A4', 1, 0.5, 0.84], ['Bb4', 1.5, 0.5, 0.9], ['A4', 2, 0.5, 0.84], ['G4', 2.5, 0.5, 0.82]] },
        { len: 3, chord: ['Bb2', 'F3', 'Bb3', 'D4'], notes: [['F4', 0, 1, 0.92], ['D4', 1, 1, 0.84], ['C4', 2, 0.5, 0.78], ['C4', 2.5, 0.5, 0.8]] },
        { len: 3, chord: ['C3', 'G3', 'Bb3', 'E4'], notes: [['D4', 0, 1, 0.88], ['G4', 1, 1, 0.94], ['E4', 2, 1, 0.9]] },
        { len: 3, chord: ['F2', 'C3', 'F3', 'A3'], notes: [['F4', 0, 2, 0.98], ['C4', 2, 1, 0.82]] },
        // Good tidings we bring
        { len: 3, chord: ['F2', 'C3', 'F3', 'A3'], notes: [['F4', 0, 1, 0.94], ['F4', 1, 1, 0.92], ['F4', 2, 1, 0.92]] },
        { len: 3, chord: ['C3', 'G3', 'C4', 'E4'], notes: [['E4', 0, 2, 0.94], ['E4', 2, 1, 0.86]] },
        { len: 3, chord: ['D3', 'A3', 'D4', 'F4'], notes: [['F4', 0, 1, 0.94], ['E4', 1, 1, 0.9], ['D4', 2, 1, 0.88]] },
        { len: 3, chord: ['C3', 'G3', 'C4', 'E4'], notes: [['C4', 0, 2, 0.9], ['G4', 2, 1, 0.92]] },
        { len: 3, chord: ['F2', 'C3', 'F3', 'A3'], notes: [['A4', 0, 1, 0.98], ['G4', 1, 0.5, 0.86], ['G4', 1.5, 0.5, 0.86], ['F4', 2, 0.5, 0.84], ['F4', 2.5, 0.5, 0.84]] },
        { len: 3, chord: ['C3', 'G3', 'C4', 'E4'], notes: [['C5', 0, 1, 1.0], ['C4', 1, 1, 0.84], ['C4', 2, 0.5, 0.8], ['C4', 2.5, 0.5, 0.82]] },
        { len: 3, chord: ['Bb2', 'F3', 'Bb3', 'D4'], notes: [['D4', 0, 1, 0.88], ['G4', 1, 1, 0.94], ['E4', 2, 1, 0.9]] },
        { len: 3.8, chord: ['F2', 'C3', 'F3', 'A3'], notes: [['F4', 0, 2.8, 0.98], ['A4', 0.08, 2.6, 0.45], ['C5', 0.16, 2.4, 0.36]] },
      ],
    },
  ];

  let audioCtx = null;
  let masterGain = null;
  let dryBus = null;
  let noiseBuffer = null;
  let isPlaying = false;
  let barTimer = null;
  let trackIndex = 0;
  let barIndex = 0;

  function createReverbImpulse(ctxNode, duration = 1.9, decay = 3.2) {
    const sampleRate = ctxNode.sampleRate;
    const length = Math.floor(sampleRate * duration);
    const impulse = ctxNode.createBuffer(2, length, sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
      }
    }
    return impulse;
  }

  function createNoiseBuffer(ctxNode) {
    const len = Math.floor(ctxNode.sampleRate * 0.25);
    const buf = ctxNode.createBuffer(1, len, ctxNode.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  }

  function initAudio() {
    if (audioCtx) return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    audioCtx = new AudioContextClass();
    noiseBuffer = createNoiseBuffer(audioCtx);

    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.001;

    // Bright, crisp open-air master filter (5200 Hz — lively, never muffled!)
    const brightFilter = audioCtx.createBiquadFilter();
    brightFilter.type = 'lowpass';
    brightFilter.frequency.value = 5200;
    brightFilter.Q.value = 0.5;

    dryBus = audioCtx.createGain();
    dryBus.gain.value = 0.85;

    const convolver = audioCtx.createConvolver();
    convolver.buffer = createReverbImpulse(audioCtx, 1.9, 3.2);

    const reverbGain = audioCtx.createGain();
    reverbGain.gain.value = 0.28;

    dryBus.connect(brightFilter);
    dryBus.connect(convolver);
    convolver.connect(reverbGain);
    reverbGain.connect(brightFilter);

    brightFilter.connect(masterGain);
    masterGain.connect(audioCtx.destination);
  }

  // Crisp bright concert piano + sparkling celesta overtone
  function playBrightPiano(freq, startTime, durationSec, velocity = 0.9, sparkle = true) {
    if (!audioCtx || !freq) return;

    const env = audioCtx.createGain();
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(3800, startTime);
    filter.frequency.exponentialRampToValueAtTime(1400, startTime + Math.max(durationSec, 0.45));

    const osc1 = audioCtx.createOscillator();
    const osc2 = audioCtx.createOscillator();
    const g2 = audioCtx.createGain();

    osc1.type = 'triangle';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(freq, startTime);
    osc2.frequency.setValueAtTime(freq * 2, startTime);
    g2.gain.value = sparkle ? 0.24 : 0.08;

    const peak = 0.2 * velocity;
    const decayTime = Math.max(durationSec + 0.45, 0.72);

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(peak, startTime + 0.012);
    env.gain.exponentialRampToValueAtTime(peak * 0.42, startTime + 0.14);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + decayTime);

    osc1.connect(filter);
    osc2.connect(g2);
    g2.connect(filter);
    filter.connect(env);
    env.connect(dryBus);

    const stopAt = startTime + decayTime + 0.06;
    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(stopAt);
    osc2.stop(stopAt);

    // Subtle high celesta bell sparkle on melody notes
    if (sparkle && freq >= 320) {
      const bell = audioCtx.createOscillator();
      const bellGain = audioCtx.createGain();
      bell.type = 'sine';
      bell.frequency.setValueAtTime(freq * 2, startTime);
      bellGain.gain.setValueAtTime(0.0001, startTime);
      bellGain.gain.linearRampToValueAtTime(0.042 * velocity, startTime + 0.008);
      bellGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.38);
      bell.connect(bellGain);
      bellGain.connect(dryBus);
      bell.start(startTime);
      bell.stop(startTime + 0.42);
    }
  }

  // Light sparkling sleigh-bell shimmer
  function playSleighBell(startTime, volume = 0.032) {
    if (!audioCtx || !noiseBuffer) return;
    const src = audioCtx.createBufferSource();
    src.buffer = noiseBuffer;

    const hp = audioCtx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(6800, startTime);
    hp.Q.value = 3.2;

    const g = audioCtx.createGain();
    g.gain.setValueAtTime(0.0001, startTime);
    g.gain.linearRampToValueAtTime(volume, startTime + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.14);

    src.connect(hp);
    hp.connect(g);
    g.connect(dryBus);

    src.start(startTime);
    src.stop(startTime + 0.16);
  }

  function updateMusicButton() {
    const track = TRACKS[trackIndex];
    musicToggle.classList.toggle('is-playing', isPlaying);
    musicToggle.setAttribute('aria-pressed', String(isPlaying));
    musicToggle.setAttribute('aria-label', isPlaying ? 'Pausar música navideña' : 'Activar música navideña');
    musicIcon.textContent = '♪';
    musicLabel.textContent = isPlaying ? track.name : 'Música';
  }

  function scheduleNextBar() {
    if (!isPlaying || !audioCtx) return;

    const track = TRACKS[trackIndex];
    const bar = track.bars[barIndex];
    const beatSec = track.beat;
    const barSec = bar.len * beatSec;
    const now = audioCtx.currentTime + 0.05;

    // Lively left-hand bass + warm rhythmic chord pulse
    if (bar.chord) {
      const bassHz = NOTE_HZ[bar.chord[0]];
      if (bassHz) playBrightPiano(bassHz, now, beatSec * 1.9, 0.56, false);

      const chordNotes = bar.chord.slice(1);
      // Light rhythmic strum on beat 0 and upbeat accent on longer bars
      chordNotes.forEach((n, i) => {
        const hz = NOTE_HZ[n];
        if (!hz) return;
        playBrightPiano(hz, now + i * 0.018, beatSec * 1.6, 0.24, false);
        if (bar.len >= 3) {
          playBrightPiano(hz, now + beatSec * (bar.len >= 4 ? 2 : 1) + i * 0.018, beatSec * 1.3, 0.22, false);
        }
      });

      // Sleigh bells on rhythmic strong beats
      track.sleighBeats.forEach((sb) => {
        if (sb < bar.len) playSleighBell(now + sb * beatSec, sb === 0 ? 0.036 : 0.024);
      });
    }

    // Crisp soaring melody
    bar.notes.forEach(([noteName, startBeat, durBeats, vel]) => {
      const hz = NOTE_HZ[noteName];
      if (!hz) return;
      playBrightPiano(hz, now + startBeat * beatSec, durBeats * beatSec, vel, true);
    });

    barIndex += 1;
    if (barIndex >= track.bars.length) {
      barIndex = 0;
      trackIndex = (trackIndex + 1) % TRACKS.length;
      updateMusicButton();
    }

    barTimer = window.setTimeout(scheduleNextBar, barSec * 1000);
  }

  function startMusic() {
    try {
      initAudio();
      if (!audioCtx) return;
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
      // Silent 1-sample unlock for strict iOS Safari audio policies
      const unlockBuf = audioCtx.createBuffer(1, 1, audioCtx.sampleRate);
      const unlockSrc = audioCtx.createBufferSource();
      unlockSrc.buffer = unlockBuf;
      unlockSrc.connect(audioCtx.destination);
      unlockSrc.start(0);

      if (isPlaying) return;

      isPlaying = true;
      const now = audioCtx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(Math.max(masterGain.gain.value, 0.001), now);
      masterGain.gain.linearRampToValueAtTime(0.86, now + 0.35);

      updateMusicButton();
      scheduleNextBar();
    } catch {
      // Fail silently if audio is restricted
    }
  }

  function stopMusic() {
    isPlaying = false;
    window.clearTimeout(barTimer);
    if (audioCtx && masterGain) {
      const now = audioCtx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(Math.max(masterGain.gain.value, 0.001), now);
      masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.3);
    }
    updateMusicButton();
  }

  function nextTrack() {
    window.clearTimeout(barTimer);
    trackIndex = (trackIndex + 1) % TRACKS.length;
    barIndex = 0;
    if (!isPlaying) {
      startMusic();
    } else {
      updateMusicButton();
      scheduleNextBar();
    }
  }

  function playChime(freq, duration = 0.75, volume = 0.6) {
    if (audioCtx && audioCtx.state === 'running') {
      playBrightPiano(freq, audioCtx.currentTime + 0.01, duration, volume, true);
    }
  }

  musicToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    if (isPlaying) stopMusic();
    else startMusic();
  });

  if (musicNext) {
    musicNext.addEventListener('click', (e) => {
      e.stopPropagation();
      nextTrack();
    });
  }

  /* -------------------------------------------------------
     3. Scroll-Triggered Reveal Animations
     ------------------------------------------------------- */
  const revealEls = document.querySelectorAll('.reveal');

  function initScrollReveals() {
    revealEls.forEach((el, idx) => {
      if (idx < 2) el.classList.add('is-in-view');
    });

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-in-view');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: '0px 0px -24px 0px' }
      );
      revealEls.forEach((el) => observer.observe(el));
    } else {
      revealEls.forEach((el) => el.classList.add('is-in-view'));
    }
  }

  /* -------------------------------------------------------
     4. Magic Toast, Scroll Progress & Envelope Open
     ------------------------------------------------------- */
  const scrollProgress = document.getElementById('scroll-progress');
  const magicToast = document.getElementById('magic-toast');
  const envelopeFlash = document.getElementById('envelope-flash');
  let toastTimer = null;

  function showToast(message, duration = 3600) {
    if (!magicToast) return;
    window.clearTimeout(toastTimer);
    magicToast.textContent = message;
    magicToast.classList.add('is-visible');
    toastTimer = window.setTimeout(() => {
      magicToast.classList.remove('is-visible');
    }, duration);
  }

  function updateScrollProgress() {
    if (!scrollProgress) return;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const pct = maxScroll > 0 ? Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100)) : 0;
    scrollProgress.style.width = `${pct}%`;
  }

  window.addEventListener('scroll', updateScrollProgress, { passive: true });

  const envelope = document.getElementById('envelope');
  const envelopeScreen = document.getElementById('envelope-screen');
  const cardContent = document.getElementById('card-content');
  let opened = false;

  function openEnvelope() {
    if (opened) return;
    opened = true;

    const rect = envelope.getBoundingClientRect();
    spawnSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, 52);

    envelope.classList.add('is-opening');
    startMusic();

    if (envelopeFlash) {
      window.setTimeout(() => {
        envelopeFlash.classList.add('is-flashing');
      }, 680);
    }

    window.setTimeout(() => envelopeScreen.classList.add('is-leaving'), 980);

    window.setTimeout(() => {
      envelopeScreen.classList.add('is-gone');
      cardContent.classList.remove('is-hidden');
      cardContent.setAttribute('aria-hidden', 'false');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      updateScrollProgress();

      requestAnimationFrame(() => {
        initScrollReveals();
        spawnSparkles(window.innerWidth / 2, 160, 34);
      });

      // Gentle sleigh fly-by shortly after opening, then every 26 seconds
      window.setTimeout(launchSleigh, 3800);
      window.setInterval(launchSleigh, 26000);
    }, 1620);
  }

  envelope.addEventListener('click', openEnvelope);
  envelope.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openEnvelope();
    }
  });

  /* -------------------------------------------------------
     4b. Heartfelt In-Person Promises & Virtual Hug Button
     ------------------------------------------------------- */
  const promiseCards = document.querySelectorAll('.promise-card');
  const hugBtn = document.getElementById('hug-btn');

  promiseCards.forEach((card) => {
    function togglePromise() {
      const open = card.classList.toggle('is-open');
      card.setAttribute('aria-expanded', String(open));
      if (open) {
        const rect = card.getBoundingClientRect();
        spawnSparkles(rect.left + rect.width / 2, rect.top + 28, 16);
        playChime(659.25, 0.65, 0.45);
      }
    }

    card.addEventListener('click', togglePromise);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        togglePromise();
      }
    });
  });

  if (hugBtn) {
    hugBtn.addEventListener('click', () => {
      const rect = hugBtn.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      spawnHearts(cx, cy, 24);
      spawnSparkles(cx, cy, 32);

      // Warm 3-note major chord chime (F5 - A5 - C6)
      playChime(523.25, 0.85, 0.48);
      window.setTimeout(() => playChime(659.25, 0.9, 0.5), 90);
      window.setTimeout(() => playChime(783.99, 1.1, 0.55), 180);

      showToast('¡Abrazo recibido! Guardado hasta que nos veamos en persona 🫂❤️', 4200);
    });
  }

  /* -------------------------------------------------------
     5. Flip Cards Interaction (6 Personalized Cards)
     ------------------------------------------------------- */
  const flipCards = document.querySelectorAll('.flip-card');

  flipCards.forEach((card) => {
    function toggleCard() {
      const flipped = card.classList.toggle('is-flipped');
      card.setAttribute('aria-pressed', String(flipped));
      if (flipped) {
        const rect = card.getBoundingClientRect();
        spawnSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, 18);
        playChime(659.25, 0.55, 0.48);
      }
    }

    card.addEventListener('click', toggleCard);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleCard();
      }
    });
  });

  /* -------------------------------------------------------
     6. Interactive Prescription Stamp (La Receta Navideña)
     ------------------------------------------------------- */
  const rxStampBtn = document.getElementById('rx-stamp-btn');
  const rxStamp = document.getElementById('rx-stamp');
  let rxStamped = false;

  if (rxStampBtn && rxStamp) {
    rxStampBtn.addEventListener('click', () => {
      if (rxStamped) return;
      rxStamped = true;

      rxStamp.classList.add('is-stamped');
      rxStampBtn.classList.add('is-done');
      rxStampBtn.textContent = '¡Receta sellada con éxito! ✓';

      const rect = rxStamp.getBoundingClientRect();
      spawnSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, 30);

      playChime(587.33, 0.65, 0.6);
      window.setTimeout(() => playChime(880.0, 0.9, 0.68), 110);
    });
  }

  /* -------------------------------------------------------
     7. Interactive Vouchers (Cuponera Navideña)
     ------------------------------------------------------- */
  const vouchers = document.querySelectorAll('.voucher-card');
  let allVouchersToasted = false;

  vouchers.forEach((voucher) => {
    function toggleVoucher() {
      const claimed = voucher.classList.toggle('is-claimed');
      voucher.setAttribute('aria-pressed', String(claimed));
      if (claimed) {
        const rect = voucher.getBoundingClientRect();
        spawnSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, 22);
        playChime(783.99, 0.6, 0.55);

        const claimedCount = document.querySelectorAll('.voucher-card.is-claimed').length;
        if (claimedCount === vouchers.length && !allVouchersToasted) {
          allVouchersToasted = true;
          spawnSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, 36);
          showToast('¡Los 3 vales son tuyos! Mándame captura cuando quieras canjearlos 🎟️✨', 4200);
        }
      }
    }

    voucher.addEventListener('click', toggleVoucher);
    voucher.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleVoucher();
      }
    });
  });

  /* -------------------------------------------------------
     7b. Secret Easter Eggs (Hero Star & Wax Seal)
     ------------------------------------------------------- */
  const heroStar = document.getElementById('hero-star');
  const letterSeal = document.getElementById('letter-seal');

  if (heroStar) {
    function triggerStarEgg() {
      const rect = heroStar.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      spawnShootingStar();
      spawnHearts(cx, cy, 14);
      spawnSparkles(cx, cy, 24);
      playChime(1046.5, 0.9, 0.6);
      showToast('Una estrella fugaz solo para ti, Heidi ✨');
    }

    heroStar.addEventListener('click', triggerStarEgg);
    heroStar.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        triggerStarEgg();
      }
    });
  }

  if (letterSeal) {
    function triggerSealEgg() {
      letterSeal.classList.remove('is-pulsing');
      void letterSeal.offsetWidth;
      letterSeal.classList.add('is-pulsing');

      const rect = letterSeal.getBoundingClientRect();
      spawnSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, 26);
      playChime(880.0, 0.85, 0.58);
      showToast('P.D. En serio, gracias por estos +5 años, Heidi ❤️', 4000);
    }

    letterSeal.addEventListener('click', triggerSealEgg);
    letterSeal.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        triggerSealEgg();
      }
    });
  }

  /* -------------------------------------------------------
     7c. Subtle 3D Foil Tilt & Specular Sheen (Desktop only)
     ------------------------------------------------------- */
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const tiltTargets = document.querySelectorAll('.rx-card, .voucher-card');
    tiltTargets.forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const rect = el.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        const ry = (px - 0.5) * 8;
        const rx = (0.5 - py) * 7;
        el.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
        el.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
        el.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
        el.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
        el.style.setProperty('--sheen-op', '1');
      });

      el.addEventListener('pointerleave', () => {
        el.style.setProperty('--rx', '0deg');
        el.style.setProperty('--ry', '0deg');
        el.style.setProperty('--sheen-op', '0');
      });
    });
  }

  /* -------------------------------------------------------
     8. Interactive Christmas Tree & Grand Finale Celebration
     ------------------------------------------------------- */
  const wishBtn = document.getElementById('wish-btn');
  const wishDisplay = document.getElementById('wish-display');
  const wishBox = document.querySelector('.wish-box');
  const wishTree = document.getElementById('wish-tree');
  const finaleBanner = document.getElementById('finale-banner');
  const moreFireworksBtn = document.getElementById('more-fireworks-btn');
  const treeOrnaments = Array.from(wishTree.querySelectorAll('.tree-ornament'));
  const treeStar = wishTree.querySelector('.tree-star');

  const WISHES = [
    'Que nunca te falten motivos para reír a carcajadas ni abrazos que te hagan sentir en casa, Heidi. 🎄',
    'Que te vaya increíble en esta última etapa de Medicina: ya falta muy poco para verte brillar como la tremenda doctora que vas a ser. 🩺✨',
    'Que el próximo año te regale salud, tranquilidad y todos esos sueños bonitos que guardas en tu corazón enorme. 🌟',
    'Que sigamos mandándonos alv de broma y queriéndonos de verdad por muchísimos años más. 🤭💛',
    'Que nunca pierdas esa luz, esa fuerza y esa vibra tan bonita que convierte los días normales en recuerdos inolvidables. ✨',
    'Que hoy y siempre te sientas muy querida y muy amada, mi pequeña duende… porque para mí eres una de las personas más especiales del mundo. ❤️',
  ];

  const CHIME_SCALE = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
  const litSet = new Set();
  let finaleTimers = [];

  function clearFinaleTimers() {
    finaleTimers.forEach((id) => window.clearTimeout(id));
    finaleTimers = [];
  }

  function launchFireworksSalvo() {
    clearFinaleTimers();

    spawnShootingStar();
    launchSleigh();
    finaleTimers.push(window.setTimeout(spawnShootingStar, 950));
    finaleTimers.push(window.setTimeout(spawnShootingStar, 1950));

    const bursts = [
      { delay: 60, x: 0.22, y: 0.28, count: 44 },
      { delay: 380, x: 0.78, y: 0.25, count: 44 },
      { delay: 760, x: 0.5, y: 0.18, count: 56 },
      { delay: 1180, x: 0.18, y: 0.42, count: 42 },
      { delay: 1560, x: 0.82, y: 0.4, count: 42 },
      { delay: 1960, x: 0.36, y: 0.26, count: 48 },
      { delay: 2340, x: 0.64, y: 0.24, count: 48 },
      { delay: 2780, x: 0.5, y: 0.32, count: 60 },
    ];
    bursts.forEach((b) => {
      finaleTimers.push(window.setTimeout(() => spawnFirework(width * b.x, height * b.y, b.count), b.delay));
    });

    if (audioCtx && audioCtx.state === 'running') {
      const baseTime = audioCtx.currentTime + 0.05;
      CHIME_SCALE.forEach((freq, i) => {
        playBrightPiano(freq, baseTime + i * 0.09, 1.2, 0.55, true);
      });
    }
  }

  function launchFinaleCelebration() {
    if (wishBox) wishBox.classList.add('is-complete');
    wishTree.classList.add('is-complete');
    if (treeStar) {
      treeStar.classList.add('is-lit');
      const sRect = treeStar.getBoundingClientRect();
      window.setTimeout(() => {
        spawnSparkles(sRect.left + sRect.width / 2, sRect.top + sRect.height / 2, 46);
      }, 180);
    }

    if (finaleBanner) {
      finaleBanner.hidden = false;
      requestAnimationFrame(() => finaleBanner.classList.add('is-visible'));
    }

    launchFireworksSalvo();
  }

  function lightWish(wishNumber) {
    const ornament = wishTree.querySelector(`.tree-ornament[data-wish="${wishNumber}"]`);
    const wish = WISHES[wishNumber - 1];
    if (!ornament || !wish) return;

    const alreadyLit = litSet.has(wishNumber);
    litSet.add(wishNumber);
    ornament.classList.add('is-lit');

    const oRect = ornament.getBoundingClientRect();
    spawnSparkles(oRect.left + oRect.width / 2, oRect.top + oRect.height / 2, 18);
    playChime(CHIME_SCALE[(wishNumber - 1) % CHIME_SCALE.length], 0.85, 0.58);

    const litCount = litSet.size;

    wishDisplay.innerHTML = '';
    const countEl = document.createElement('span');
    countEl.className = 'wish-count';
    countEl.textContent =
      litCount === WISHES.length
        ? `¡Árbol encendido! Deseo ${wishNumber} de ${WISHES.length} ★`
        : `Deseo ${wishNumber} de ${WISHES.length} ✦`;

    const textEl = document.createElement('p');
    textEl.className = 'wish-text';
    textEl.textContent = wish;

    wishDisplay.appendChild(countEl);
    wishDisplay.appendChild(textEl);

    wishBtn.textContent =
      litCount < WISHES.length
        ? `Encender otro deseo (${litCount}/${WISHES.length}) ✨`
        : 'Volver a encender el árbol ✨';

    if (!alreadyLit && litCount === WISHES.length) {
      launchFinaleCelebration();
    }
  }

  function resetTree() {
    clearFinaleTimers();
    litSet.clear();
    treeOrnaments.forEach((o) => o.classList.remove('is-lit'));
    if (treeStar) treeStar.classList.remove('is-lit');
    if (wishBox) wishBox.classList.remove('is-complete');
    wishTree.classList.remove('is-complete');
    if (finaleBanner) {
      finaleBanner.classList.remove('is-visible');
      finaleBanner.hidden = true;
    }

    wishDisplay.innerHTML = '';
    const placeholder = document.createElement('p');
    placeholder.className = 'wish-placeholder';
    placeholder.textContent = 'Tu árbol vuelve a brillar cuando tú quieras...';
    wishDisplay.appendChild(placeholder);

    wishBtn.textContent = 'Encender un deseo ✨';
  }

  treeOrnaments.forEach((ornament) => {
    const wishNumber = Number(ornament.getAttribute('data-wish'));
    ornament.addEventListener('click', (e) => {
      e.stopPropagation();
      lightWish(wishNumber);
    });
    ornament.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        lightWish(wishNumber);
      }
    });
  });

  wishBtn.addEventListener('click', () => {
    const btnRect = wishBtn.getBoundingClientRect();
    spawnSparkles(btnRect.left + btnRect.width / 2, btnRect.top + btnRect.height / 2, 24);

    if (litSet.size < WISHES.length) {
      for (let n = 1; n <= WISHES.length; n++) {
        if (!litSet.has(n)) {
          lightWish(n);
          break;
        }
      }
    } else {
      resetTree();
    }
  });

  if (moreFireworksBtn) {
    moreFireworksBtn.addEventListener('click', () => launchFireworksSalvo());
  }
})();
