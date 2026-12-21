/* =====================================================
   CONFIGURACIÓN: edita solo esta parte
   ===================================================== */
const CONFIG = {
  nombre: 'Masaki',
  nombreCompleto: 'Masaki Ian Takeuchi Amaguaña',

  // Fecha y hora de la fiesta (hora de Ecuador, UTC-5)
  fechaISO: '2026-12-27T11:30:00-05:00',
  fechaFinISO: '2026-12-27T16:30:00-05:00', // finaliza a las 4:30 p. m.

  // Música: si existe este archivo se usa; si no, suena una melodía de selva
  // generada por el navegador (sin derechos de autor).
  musica: 'audio/musica-selva.mp3',

  lugar: 'MAM Bebé Mundo, Mall El Jardín, Quito',
  // Si tienes el enlace exacto de Google Maps, pégalo aquí:
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=MAM+Bebe+Mundo+Mall+El+Jardin+Quito',

  // WhatsApp sin "+" ni espacios
  whatsapp: '593987731166',

  // Fotos de la galería (reemplaza los archivos en la carpeta "images"
  // o cambia aquí los nombres, por ejemplo 'images/foto-1.jpg')
  fotos: [
    'images/foto-1.jpg',
    'images/foto-2.jpg',
    'images/foto-3.jpg',
    'images/foto-4.jpg',
    'images/foto-5.jpg',
    'images/foto-6.jpg',
    'images/foto-7.jpg',
    'images/foto-8.jpg',
    'images/foto-9.jpg'
  ],

  // Datos para transferencia (completa lo que falte)
  banco: {
    'Banco': 'PICHINCHA',
    'Tipo de cuenta': 'AHORROS',
    'N.º de cuenta': '5624882400',
    'Titular': 'VICTORIA AMAGUAÑA',
    'Cédula': '1722247283'
  }
};

/* =====================================================
   A partir de aquí no es necesario modificar nada
   ===================================================== */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const target = new Date(CONFIG.fechaISO).getTime();

  /* ---------- Cuenta regresiva ---------- */
  const pad = (n) => String(n).padStart(2, '0');

  function tick() {
    const now = Date.now();
    let diff = target - now;
    const msg = $('cd-message');

    if (diff <= 0) {
      const finished = now > new Date(CONFIG.fechaFinISO).getTime();
      ['days', 'hours', 'mins', 'secs'].forEach((k) => ($('cd-' + k).textContent = '00'));
      msg.textContent = finished
        ? '¡Gracias por celebrar con nosotros! 💛'
        : '¡La fiesta es ahora! 🎉';
      return;
    }

    const d = Math.floor(diff / 86400000); diff -= d * 86400000;
    const h = Math.floor(diff / 3600000);  diff -= h * 3600000;
    const m = Math.floor(diff / 60000);    diff -= m * 60000;
    const s = Math.floor(diff / 1000);

    $('cd-days').textContent = pad(d);
    $('cd-hours').textContent = pad(h);
    $('cd-mins').textContent = pad(m);
    $('cd-secs').textContent = pad(s);

    msg.textContent = d === 0 ? '¡Es hoy! 🦁' : (d === 1 ? '¡Es mañana! 🐘' : '');
  }
  tick();
  setInterval(tick, 1000);

  /* ---------- Enlaces ---------- */
  $('btn-mapa').href = CONFIG.mapsUrl;

  /* ---------- Calendario (.ics) ---------- */
  $('btn-calendario').addEventListener('click', () => {
    const fmt = (t) => new Date(t).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const end = new Date(CONFIG.fechaFinISO).getTime();
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Invitacion Masaki//ES',
      'BEGIN:VEVENT',
      'UID:masaki-primer-anio-2026@invitacion',
      'DTSTAMP:' + fmt(Date.now()),
      'DTSTART:' + fmt(target),
      'DTEND:' + fmt(end),
      'SUMMARY:Primer añito de ' + CONFIG.nombre + ' 🦁',
      'LOCATION:' + CONFIG.lugar,
      'DESCRIPTION:Ropa de verano. Se ingresa sin zapatos a la zona de bebés.',
      'BEGIN:VALARM',
      'TRIGGER:-P1D',
      'ACTION:DISPLAY',
      'DESCRIPTION:Mañana es el cumpleaños de ' + CONFIG.nombre,
      'END:VALARM',
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'cumpleanos-masaki.ics';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });

  /* ---------- Datos bancarios ---------- */
  const bank = $('bank-data');
  Object.entries(CONFIG.banco).forEach(([k, v]) => {
    const row = document.createElement('div');
    const dt = document.createElement('dt');
    const dd = document.createElement('dd');
    dt.textContent = k;
    dd.textContent = v;
    if (String(v).toUpperCase().startsWith('COMPLETAR')) dd.className = 'pending';
    row.append(dt, dd);
    bank.appendChild(row);
  });

  $('btn-copiar').addEventListener('click', async () => {
    const val = CONFIG.banco['N.º de cuenta'];
    const fb = $('copy-feedback');
    if (!val || String(val).toUpperCase().startsWith('COMPLETAR')) {
      fb.textContent = 'Pronto compartiremos el número de cuenta.';
      return;
    }
    try {
      await navigator.clipboard.writeText(val);
      fb.textContent = '¡Número copiado! 💛';
    } catch (e) {
      fb.textContent = 'No se pudo copiar. Selecciona el número manualmente.';
    }
  });

  /* ---------- Galería + visor ---------- */
  const gallery = $('gallery');
  const lb = $('lightbox');
  const lbImg = $('lb-img');
  let current = 0;

  CONFIG.fotos.forEach((src, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', 'Ver foto ' + (i + 1));
    const img = document.createElement('img');
    img.src = src;
    img.alt = 'Foto ' + (i + 1) + ' de ' + CONFIG.nombre;
    img.loading = 'lazy';
    b.appendChild(img);
    b.addEventListener('click', () => open(i));
    gallery.appendChild(b);
  });

  function show(i) {
    current = (i + CONFIG.fotos.length) % CONFIG.fotos.length;
    lbImg.src = CONFIG.fotos[current];
    lbImg.alt = 'Foto ' + (current + 1) + ' de ' + CONFIG.nombre;
  }
  function open(i) { show(i); lb.hidden = false; document.body.style.overflow = 'hidden'; $('lb-close').focus(); }
  function close() { lb.hidden = true; document.body.style.overflow = ''; }

  $('lb-close').addEventListener('click', close);
  $('lb-prev').addEventListener('click', () => show(current - 1));
  $('lb-next').addEventListener('click', () => show(current + 1));
  lb.addEventListener('click', (e) => { if (e.target === lb) close(); });
  document.addEventListener('keydown', (e) => {
    if (lb.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') show(current - 1);
    if (e.key === 'ArrowRight') show(current + 1);
  });

  /* ---------- Confirmación por WhatsApp ---------- */
  const form = $('rsvp-form');
  const personasBox = $('rsvp-personas-box');

  form.addEventListener('change', () => {
    const va = form.asistencia.value;
    personasBox.style.display = va === 'si' ? '' : 'none';
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const nombre = form.nombre.value.trim();
    const err = $('rsvp-error');
    if (!nombre) {
      err.textContent = 'Por favor escribe tu nombre.';
      form.nombre.focus();
      return;
    }
    err.textContent = '';

    const asiste = form.asistencia.value === 'si';
    const adultos = parseInt(form.adultos.value, 10);
    const ninos = parseInt(form.ninos.value, 10);
    const extra = form.mensaje.value.trim();

    let texto;
    if (asiste) {
      texto = '¡Hola, Victoria! 😊💚\n\n';
      texto += 'Soy ' + nombre + '.\n\n';
      texto += '🎂 ¡Confirmo nuestra asistencia al primer añito de ' + CONFIG.nombre + '! 🦁🎈\n\n';
      texto += '👨‍👩‍👧 Adultos: ' + adultos + '\n';
      texto += '👶 Bebés o niños: ' + ninos + '\n\n';
      texto += '💌 ¡Estamos muy felices de acompañarlos en este día tan especial!\n\n';
      texto += '¡Nos vemos pronto! 🎉🥳';
    } else {
      texto = '¡Hola, Victoria! 😊💚\n\n';
      texto += 'Soy ' + nombre + '.\n\n';
      texto += '💌 Muchas gracias por la invitación al primer añito de Masaki.\n\n';
      texto += 'Lamentablemente, esta vez no podremos acompañarlos, pero le enviamos a Masaki un abrazo enorme y nuestros mejores deseos en su primer cumpleaños. 🦁🎂💛\n\n';
      texto += '¡Esperamos celebrar juntos muy pronto! 🌷';
    }
    if (extra) texto += '\n\n💬 Mensaje adicional: ' + extra;

    window.open('https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(texto), '_blank', 'noopener');
  });

  /* ---------- Música de la selva ---------- */
  (function music() {
    const btn = $('btn-musica');
    const hint = $('music-hint');
    let mode = null;        // 'file' | 'synth'
    let playing = false;
    let fileAudio = null;
    let ctx = null, master = null, step = 0, nextTime = 0, sched = null;

    const N = { C3: 130.81, F3: 174.61, G3: 196.0, A3: 220.0,
                C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, A5: 880.0 };
    const MEL  = ['E5','G5','A5','G5','E5','D5','C5',null,'D5','E5','G5','E5','D5','C5','D5',null];
    const BASS = ['C3',null,null,null,'G3',null,null,null,'A3',null,null,null,'F3',null,null,null];
    const STEP = 0.27; // segundos por paso

    function unlock() {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = 0.0;
        master.connect(ctx.destination);
      }
      if (ctx.state === 'suspended') ctx.resume();
    }

    function tone(freq, t, dur, type, vol) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type;
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(master);
      o.start(t); o.stop(t + dur + 0.05);
    }

    function schedule() {
      while (nextTime < ctx.currentTime + 0.4) {
        const i = step % 16;
        if (MEL[i])  tone(N[MEL[i]],  nextTime, 0.55, 'triangle', 0.16);
        if (BASS[i]) tone(N[BASS[i]], nextTime, 1.0,  'sine',     0.22);
        nextTime += STEP;
        step++;
      }
    }

    function chirp() {
      if (mode !== 'synth') return;
      if (playing) {
        const t0 = ctx.currentTime + 0.05;
        const n = 2 + Math.floor(Math.random() * 3);
        const base = 1800 + Math.random() * 1400;
        for (let i = 0; i < n; i++) {
          const t = t0 + i * 0.14;
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.type = 'sine';
          o.frequency.setValueAtTime(base, t);
          o.frequency.exponentialRampToValueAtTime(base * 1.45, t + 0.08);
          g.gain.setValueAtTime(0.0001, t);
          g.gain.exponentialRampToValueAtTime(0.05, t + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
          o.connect(g); g.connect(master);
          o.start(t); o.stop(t + 0.12);
        }
      }
      setTimeout(chirp, 2500 + Math.random() * 3500);
    }

    function startSynth() {
      if (!ctx) return;
      if (!sched) {
        nextTime = ctx.currentTime + 0.1;
        step = 0;
        sched = setInterval(schedule, 100);
        chirp();
      }
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.linearRampToValueAtTime(0.9, ctx.currentTime + 1.2);
      if (ctx.state === 'suspended') ctx.resume();
    }

    function stopSynth() {
      if (!ctx) return;
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.linearRampToValueAtTime(0.0, ctx.currentTime + 0.4);
      setTimeout(() => { if (!playing && ctx) ctx.suspend(); }, 500);
    }

    function setUI(on) {
      playing = on;
      btn.classList.toggle('on', on);
      btn.classList.remove('attention');
      btn.setAttribute('aria-pressed', String(on));
      btn.setAttribute('aria-label', on ? 'Silenciar música' : 'Activar música');
      btn.textContent = on ? '🔊' : '🎵';
      hint.classList.add('hide');
    }

    async function start() {
      unlock(); // dentro del toque del usuario, para que iOS lo permita
      if (mode === null) {
        if (CONFIG.musica) {
          try {
            fileAudio = new Audio(CONFIG.musica);
            fileAudio.loop = true;
            fileAudio.volume = 0.5;
            await fileAudio.play();
            mode = 'file';
          } catch (e) {
            fileAudio = null;
            mode = null;
            hint.textContent = 'Toca el botón 🎵 para escuchar la música de la fiesta';
            return;
          }
        } else {
          mode = 'synth';
        }
      } else if (mode === 'file') {
        await fileAudio.play();
      }
      if (mode === 'synth') startSynth();
      setUI(true);
    }

    function stop() {
      if (mode === 'file' && fileAudio) fileAudio.pause();
      if (mode === 'synth') stopSynth();
      setUI(false);
    }

    btn.addEventListener('click', () => { playing ? stop() : start(); });

    // Intento de reproducción automática. Los navegadores pueden exigir
    // una interacción del usuario; en ese caso queda disponible el botón.
    window.addEventListener('load', () => {
      start().catch(() => {
        hint.textContent = 'Toca el botón 🎵 para activar la música';
        hint.classList.remove('hide');
      });
    }, { once: true });

    // Pausa al cambiar de pestaña y reanuda al volver
    let wasPlaying = false;
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        wasPlaying = playing;
        if (playing) stop();
      } else if (wasPlaying) {
        start();
        wasPlaying = false;
      }
    });

    // El aviso desaparece solo
    setTimeout(() => hint.classList.add('hide'), 9000);
  })();

  /* ---------- Animación al hacer scroll ---------- */
  const items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('visible'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    items.forEach((el) => io.observe(el));
  } else {
    items.forEach((el) => el.classList.add('visible'));
  }
})();
