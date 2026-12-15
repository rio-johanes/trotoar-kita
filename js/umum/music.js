/* ===== MUSIK & EFEK SUARA LEVEL 3 (WebAudio, tanpa file suara) =====
   Semua bunyi dibuat langsung oleh browser.
   MUS.play('pagi')   ganti suasana musik (lama musik pudar, baru masuk perlahan)
   MUS.stop(detik)    musik berhenti pelan       MUS.cut()  musik berhenti mendadak
   MUS.amb('birds', true)   suara latar: birds, crickets, crowd, traffic, wind, siren, monitor
   MUS.engine(true, 0..1)   suara mesin motor pemain
   MUS.sfx.horn() / brake() / impact() / heartbeat() / ring() / phone() / item() / done() / stinger() / whoosh() / revUp() / engineOff()
   Musik otomatis mengecil saat dialog tampil supaya teks tetap jelas terdengar. */

const MOODS = {};   // diisi di bawah

const MUS = (() => {
  let ctx = null, master, musBus, duckG, sfxBus, ambBus, verb, noiseBuf, brownBuf;
  let cur = null, intensity = 0, ducked = false, started = false;
  const amb = { birds: false, crickets: false, crowd: null, traffic: null, wind: null, siren: null, monitor: false };
  const timers = { birds: 0, crickets: 0, crowdTalk: 0, monitor: 0, siren: 0 };
  let eng = null;

  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

  function init() {
    if (ctx) return true;
    if (!SND.init()) return false;
    ctx = SND.ctx;
    master = ctx.createGain(); master.gain.value = SND.on ? 1 : 0;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16; comp.ratio.value = 4;
    master.connect(comp).connect(ctx.destination);
    musBus = ctx.createGain(); musBus.gain.value = 0.5;
    duckG = ctx.createGain(); duckG.gain.value = 1;
    musBus.connect(duckG).connect(master);
    sfxBus = ctx.createGain(); sfxBus.gain.value = 0.75; sfxBus.connect(master);
    ambBus = ctx.createGain(); ambBus.gain.value = 0.55; ambBus.connect(master);
    // gema sederhana (delay berumpan balik) untuk musik
    verb = ctx.createDelay(1); verb.delayTime.value = 0.23;
    const fb = ctx.createGain(); fb.gain.value = 0.32;
    const vf = ctx.createBiquadFilter(); vf.type = 'lowpass'; vf.frequency.value = 2200;
    const vOut = ctx.createGain(); vOut.gain.value = 0.35;
    verb.connect(vf).connect(fb).connect(verb); vf.connect(vOut).connect(musBus);
    // bunyi derau (putih & coklat)
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    brownBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const n = noiseBuf.getChannelData(0), b = brownBuf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < n.length; i++) {
      n[i] = Math.random() * 2 - 1;
      last = (last + 0.02 * n[i]) / 1.02; b[i] = last * 3.5;
    }
    setInterval(tick, 25);
    return true;
  }

  /* ---------- alat musik ---------- */
  function env(g, t, a, peak, dur, rel) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.setTargetAtTime(0.0001, t + Math.max(a, dur), rel);
  }
  function tone(dest, type, f, t, dur, vol, o) {
    o = o || {};
    const osc = ctx.createOscillator(), g = ctx.createGain();
    if (type === 'pulse') osc.setPeriodicWave(SND.wave(o.duty || 0.25)); else osc.type = type;
    osc.frequency.setValueAtTime(f, t);
    if (o.slide) osc.frequency.exponentialRampToValueAtTime(o.slide, t + dur);
    if (o.det) osc.detune.value = o.det;
    let node = osc;
    if (o.lp) { const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = o.lp; fl.Q.value = o.q || 0.7; node.connect(fl); node = fl; }
    node.connect(g);
    env(g, t, o.a || 0.005, vol, dur, o.rel || dur * 0.35 + 0.02);
    g.connect(dest);
    if (o.send) g.connect(verb);
    osc.start(t); osc.stop(t + dur + (o.rel || dur * 0.35) * 6 + 0.1);
    return osc;
  }
  function noise(dest, t, dur, vol, o) {
    o = o || {};
    const s = ctx.createBufferSource(); s.buffer = o.brown ? brownBuf : noiseBuf;
    const f = ctx.createBiquadFilter(); f.type = o.type || 'highpass'; f.frequency.value = o.f || 6000; f.Q.value = o.q || 0.8;
    if (o.sweep) f.frequency.exponentialRampToValueAtTime(o.sweep, t + dur);
    const g = ctx.createGain();
    s.connect(f).connect(g);
    env(g, t, o.a || 0.002, vol, dur, o.rel || dur * 0.3);
    if (o.pan !== undefined && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = o.pan; g.connect(p).connect(dest); } else g.connect(dest);
    s.start(t, Math.random()); s.stop(t + dur * 4 + 0.3);
  }
  const I = {
    pad(d, notes, t, dur, vol, lp) { notes.forEach((m) => { tone(d, 'sawtooth', mtof(m), t, dur, vol, { a: dur * 0.3, lp: lp || 900, det: 7, rel: dur * 0.4, send: true }); tone(d, 'triangle', mtof(m), t, dur, vol * 0.8, { a: dur * 0.3, det: -6, rel: dur * 0.4 }); }); },
    pluck(d, m, t, vol, type) { tone(d, type || 'triangle', mtof(m), t, 0.05, vol, { rel: 0.12, send: true }); },
    sq(d, m, t, vol, duty) { tone(d, 'pulse', mtof(m), t, 0.05, vol, { duty: duty || 0.25, rel: 0.07, lp: 3200 }); },
    bass(d, m, t, dur, vol, type) { tone(d, type || 'triangle', mtof(m), t, dur, vol, { lp: 700, rel: 0.06 }); },
    saw(d, m, t, dur, vol, lp) { tone(d, 'sawtooth', mtof(m), t, dur, vol, { lp: lp || 500, q: 4, rel: 0.05 }); },
    piano(d, m, t, vol) {
      tone(d, 'triangle', mtof(m), t, 0.05, vol, { rel: 0.9, send: true });
      tone(d, 'sine', mtof(m + 12), t, 0.03, vol * 0.35, { rel: 0.5 });
    },
    bell(d, m, t, vol) { tone(d, 'sine', mtof(m), t, 0.02, vol, { rel: 1.2, send: true }); tone(d, 'sine', mtof(m) * 2.76, t, 0.02, vol * 0.2, { rel: 0.4 }); },
    kick(d, t, vol) { tone(d, 'sine', 140, t, 0.12, vol, { slide: 42, rel: 0.08 }); },
    snare(d, t, vol) { noise(d, t, 0.08, vol, { type: 'bandpass', f: 1900, q: 0.6, rel: 0.06 }); tone(d, 'triangle', 190, t, 0.05, vol * 0.5, { rel: 0.04 }); },
    hat(d, t, vol, open) { noise(d, t, open ? 0.12 : 0.025, vol, { f: 7500, rel: open ? 0.08 : 0.02 }); },
    shaker(d, t, vol) { noise(d, t, 0.05, vol, { type: 'bandpass', f: 5200, q: 1.2, a: 0.02, rel: 0.03 }); },
  };

  /* ---------- pengatur musik ---------- */
  function play(name, fade) {
    if (!init()) return;
    if (cur && cur.name === name) return;
    fade = fade === undefined ? 1.6 : fade;
    const now = ctx.currentTime;
    if (cur) { const g = cur.g; g.gain.cancelScheduledValues(now); g.gain.setValueAtTime(g.gain.value, now); g.gain.linearRampToValueAtTime(0, now + fade); setTimeout(() => g.disconnect(), fade * 1000 + 3000); }
    const def = MOODS[name];
    if (!def) { cur = null; return; }
    const g = ctx.createGain(); g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(def.vol || 1, now + Math.max(0.05, fade));
    g.connect(musBus);
    cur = { name, def, g, step: 0, t: now + 0.08 };
  }
  function stop(fade) {
    if (!ctx || !cur) return;
    const g = cur.g, now = ctx.currentTime;
    fade = fade === undefined ? 2 : fade;
    g.gain.cancelScheduledValues(now); g.gain.setValueAtTime(g.gain.value, now); g.gain.linearRampToValueAtTime(0, now + fade);
    setTimeout(() => g.disconnect(), fade * 1000 + 3000);
    cur = null;
  }
  function cut() { stop(0.04); }

  function tick() {
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    if (cur) {
      const d = cur.def, sp = 60 / d.bpm / 4;
      while (cur.t < now + 0.15) {
        const s = cur.step, bar = Math.floor(s / 16), st = s % 16;
        const ch = d.chords[bar % d.chords.length];
        try { d.step(I, cur.g, st, bar, cur.t, ch, intensity, sp); } catch (e) { /* abaikan */ }
        cur.step++; cur.t += sp;
      }
    }
    ambTick(now);
  }

  /* ---------- suara latar ---------- */
  function loopNoise(o) {
    const s = ctx.createBufferSource(); s.buffer = o.brown ? brownBuf : noiseBuf; s.loop = true;
    const f = ctx.createBiquadFilter(); f.type = o.type || 'lowpass'; f.frequency.value = o.f || 500; f.Q.value = o.q || 0.7;
    const g = ctx.createGain(); g.gain.value = 0;
    s.connect(f).connect(g).connect(ambBus); s.start();
    g.gain.linearRampToValueAtTime(o.vol, ctx.currentTime + (o.fade || 1));
    return { s, f, g };
  }
  function killLoop(L, fade) {
    if (!L) return;
    const t = ctx.currentTime;
    L.g.gain.cancelScheduledValues(t); L.g.gain.setValueAtTime(L.g.gain.value, t); L.g.gain.linearRampToValueAtTime(0, t + (fade || 1));
    setTimeout(() => { try { L.s.stop(); } catch (e) { /* abaikan */ } }, (fade || 1) * 1000 + 200);
  }
  function setAmb(name, on, level) {
    if (!init()) return;
    level = level === undefined ? 1 : level;
    if (name === 'birds' || name === 'crickets' || name === 'monitor') { amb[name] = on ? level : false; return; }
    if (name === 'siren') { amb.siren = on ? level : null; return; }
    if (!on) { killLoop(amb[name], 1.2); amb[name] = null; return; }
    if (amb[name]) { amb[name].g.gain.setTargetAtTime(levelOf(name) * level, ctx.currentTime, 0.4); return; }
    if (name === 'crowd') {
      amb.crowd = loopNoise({ type: 'bandpass', f: 700, q: 0.9, vol: 0.22 * level, fade: 1.5 });
      const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 3.3; lg.gain.value = 0.09 * level;
      lfo.connect(lg).connect(amb.crowd.g.gain); lfo.start(); amb.crowd.lfo = lfo;
    }
    if (name === 'traffic') amb.traffic = loopNoise({ brown: true, f: 380, vol: 0.5 * level, fade: 1.5 });
    if (name === 'wind') {
      amb.wind = loopNoise({ type: 'bandpass', f: 500, q: 0.6, vol: 0.12 * level, fade: 2 });
      const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 0.13; lg.gain.value = 300;
      lfo.connect(lg).connect(amb.wind.f.frequency); lfo.start();
    }
  }
  function levelOf(n) { return { crowd: 0.22, traffic: 0.5, wind: 0.12 }[n] || 0.3; }

  function chirp(t, vol) {
    const f0 = 2600 + Math.random() * 2200, n = 2 + Math.floor(Math.random() * 4), pan = Math.random() * 1.6 - 0.8;
    for (let i = 0; i < n; i++) {
      const tt = t + i * (0.09 + Math.random() * 0.05);
      const osc = ctx.createOscillator(), g = ctx.createGain(); osc.type = 'sine';
      osc.frequency.setValueAtTime(f0, tt); osc.frequency.exponentialRampToValueAtTime(f0 * (1.3 + Math.random() * 0.4), tt + 0.05);
      osc.frequency.exponentialRampToValueAtTime(f0 * 0.9, tt + 0.08);
      env(g, tt, 0.004, vol, 0.06, 0.02);
      let out = g; if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; g.connect(p); out = p; }
      osc.connect(g); out.connect(ambBus); osc.start(tt); osc.stop(tt + 0.2);
    }
  }
  function ambTick(now) {
    if (amb.birds && now > timers.birds) { chirp(now + 0.05, 0.05 * amb.birds); timers.birds = now + 0.8 + Math.random() * 2.6; }
    if (amb.crickets && now > timers.crickets) {
      for (let i = 0; i < 3; i++) tone(ambBus, 'sine', 4300 + Math.random() * 300, now + 0.05 + i * 0.06, 0.03, 0.025 * amb.crickets, { rel: 0.02 });
      timers.crickets = now + 0.35 + Math.random() * 0.5;
    }
    if (amb.crowd && now > timers.crowdTalk) {
      // potongan suara orang mengobrol / pedagang menawarkan
      const f = 180 + Math.random() * 260, n = 3 + Math.floor(Math.random() * 6), pan = Math.random() * 1.6 - 0.8;
      for (let i = 0; i < n; i++) {
        const t = now + 0.05 + i * 0.085;
        const osc = ctx.createOscillator(), g = ctx.createGain(), fl = ctx.createBiquadFilter();
        osc.type = 'sawtooth'; osc.frequency.setValueAtTime(f * (0.9 + Math.random() * 0.3), t);
        fl.type = 'bandpass'; fl.frequency.value = 900 + Math.random() * 900; fl.Q.value = 2;
        env(g, t, 0.01, 0.018, 0.05, 0.03);
        let out = g; if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; g.connect(p); out = p; }
        osc.connect(fl).connect(g); out.connect(ambBus); osc.start(t); osc.stop(t + 0.2);
      }
      timers.crowdTalk = now + 0.25 + Math.random() * 0.8;
    }
    if (amb.monitor && now > timers.monitor) { tone(ambBus, 'sine', 1180, now + 0.03, 0.09, 0.04, { rel: 0.03 }); timers.monitor = now + 1.05; }
    if (amb.siren && now > timers.siren) {
      // sirene ambulans di kejauhan: nada naik-turun
      const osc = ctx.createOscillator(), g = ctx.createGain(), fl = ctx.createBiquadFilter();
      osc.type = 'triangle'; fl.type = 'lowpass'; fl.frequency.value = 1200;
      const t = now + 0.05;
      osc.frequency.setValueAtTime(620, t); osc.frequency.linearRampToValueAtTime(880, t + 0.9); osc.frequency.linearRampToValueAtTime(620, t + 1.8);
      env(g, t, 0.3, 0.05 * amb.siren, 1.5, 0.3);
      osc.connect(fl).connect(g).connect(ambBus); osc.start(t); osc.stop(t + 2.4);
      timers.siren = now + 1.8;
    }
  }

  /* ---------- mesin motor pemain ---------- */
  function engine(on, k) {
    if (!init()) return;
    if (!on) {
      if (eng) { const e = eng; eng = null; const t = ctx.currentTime; e.g.gain.setTargetAtTime(0, t, 0.12); setTimeout(() => { try { e.o1.stop(); e.o2.stop(); e.lfo.stop(); } catch (x) { /* abaikan */ } }, 900); }
      return;
    }
    if (!eng) {
      const o1 = ctx.createOscillator(), o2 = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(), trem = ctx.createGain();
      const lfo = ctx.createOscillator(), lg = ctx.createGain();
      o1.type = 'sawtooth'; o2.type = 'square'; f.type = 'lowpass'; f.frequency.value = 520; f.Q.value = 3;
      lfo.type = 'square'; lfo.frequency.value = 22; lg.gain.value = 0.35; trem.gain.value = 0.65;
      lfo.connect(lg).connect(trem.gain);
      o1.connect(f); o2.connect(f); f.connect(trem).connect(g).connect(sfxBus);
      g.gain.value = 0; g.gain.setTargetAtTime(0.11, ctx.currentTime, 0.2);
      o1.start(); o2.start(); lfo.start();
      eng = { o1, o2, f, g, lfo };
    }
    const t = ctx.currentTime, kk = Math.max(0, Math.min(1.3, k || 0));
    eng.o1.frequency.setTargetAtTime(48 + kk * 70, t, 0.15);
    eng.o2.frequency.setTargetAtTime(24 + kk * 35, t, 0.15);
    eng.lfo.frequency.setTargetAtTime(16 + kk * 30, t, 0.15);
    eng.f.frequency.setTargetAtTime(380 + kk * 900, t, 0.15);
  }

  /* ---------- efek suara ---------- */
  const sfx = {
    horn(pan, pitch) {
      if (!init()) return;
      const t = ctx.currentTime + 0.02, f = (pitch || 1) * (360 + Math.random() * 140), dur = 0.18 + Math.random() * 0.35;
      [1, 1.26].forEach((m) => {
        const o = ctx.createOscillator(), g = ctx.createGain(), fl = ctx.createBiquadFilter();
        o.type = 'square'; o.frequency.value = f * m; fl.type = 'lowpass'; fl.frequency.value = 1800;
        env(g, t, 0.01, 0.05, dur, 0.03);
        let out = g; if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan === undefined ? Math.random() * 1.4 - 0.7 : pan; g.connect(p); out = p; }
        o.connect(fl).connect(g); out.connect(sfxBus); o.start(t); o.stop(t + dur + 0.3);
      });
    },
    brake() {
      if (!init()) return;
      const t = ctx.currentTime + 0.01;
      tone(sfxBus, 'sawtooth', 2700, t, 0.7, 0.05, { slide: 1700, lp: 4000, q: 8, rel: 0.1 });
      noise(sfxBus, t, 0.7, 0.18, { type: 'bandpass', f: 3200, q: 3, sweep: 1800, rel: 0.1 });
    },
    impact() {
      if (!init()) return;
      const t = ctx.currentTime + 0.01;
      tone(sfxBus, 'sine', 120, t, 0.3, 0.9, { slide: 35, rel: 0.2 });
      noise(sfxBus, t, 0.25, 0.7, { type: 'lowpass', f: 1800, rel: 0.2 });
      noise(sfxBus, t + 0.03, 0.18, 0.35, { f: 2500, rel: 0.1 });
      for (let i = 0; i < 5; i++) noise(sfxBus, t + 0.12 + Math.random() * 0.4, 0.03, 0.12, { type: 'bandpass', f: 3000 + Math.random() * 3000, q: 4 });
    },
    muffled() {   // benturan samar (kilas balik)
      if (!init()) return;
      const t = ctx.currentTime + 0.01;
      tone(sfxBus, 'sine', 90, t, 0.4, 0.5, { slide: 30, rel: 0.4 });
      noise(sfxBus, t, 0.4, 0.3, { type: 'lowpass', f: 400, rel: 0.4 });
    },
    heartbeat(vol) {
      if (!init()) return;
      const t = ctx.currentTime + 0.01, v = vol || 0.7;
      tone(sfxBus, 'sine', 70, t, 0.09, v, { slide: 40, rel: 0.06 });
      tone(sfxBus, 'sine', 62, t + 0.24, 0.09, v * 0.75, { slide: 38, rel: 0.06 });
    },
    ring() {   // denging di telinga setelah benturan
      if (!init()) return;
      const t = ctx.currentTime + 0.01;
      tone(sfxBus, 'sine', 4200, t, 2.6, 0.035, { a: 0.05, rel: 0.8 });
    },
    phone() {
      if (!init()) return;
      const t = ctx.currentTime + 0.02;
      for (let r = 0; r < 2; r++) for (let i = 0; i < 10; i++) {
        const tt = t + r * 0.55 + i * 0.04;
        tone(sfxBus, 'pulse', i % 2 ? 1320 : 1180, tt, 0.03, 0.05, { duty: 0.5, rel: 0.01 });
      }
    },
    item() {
      if (!init()) return;
      const t = ctx.currentTime + 0.01;
      [76, 81, 88].forEach((m, i) => tone(sfxBus, 'pulse', mtof(m), t + i * 0.07, 0.06, 0.07, { duty: 0.25, rel: 0.05 }));
    },
    done() {
      if (!init()) return;
      const t = ctx.currentTime + 0.01;
      [72, 76, 79, 84, 79, 84, 88].forEach((m, i) => tone(sfxBus, 'pulse', mtof(m), t + i * 0.09, i === 6 ? 0.4 : 0.07, 0.07, { duty: 0.25, rel: 0.08 }));
      [48, 55, 60].forEach((m) => tone(sfxBus, 'triangle', mtof(m), t + 0.54, 0.5, 0.08, { rel: 0.3 }));
    },
    stinger() {   // dentuman berat "THIS ACTION WILL HAVE CONSEQUENCES"
      if (!init()) return;
      const t = ctx.currentTime + 0.01;
      tone(sfxBus, 'sine', 55, t, 2.2, 0.8, { slide: 38, rel: 1.2 });
      tone(sfxBus, 'sawtooth', 55, t, 1.8, 0.12, { lp: 300, rel: 1 });
      tone(sfxBus, 'sawtooth', 58.3, t, 1.8, 0.1, { lp: 300, rel: 1 });
      noise(sfxBus, t, 1.5, 0.15, { type: 'lowpass', f: 300, rel: 0.8 });
    },
    whoosh() {
      if (!init()) return;
      noise(sfxBus, ctx.currentTime + 0.01, 0.7, 0.18, { type: 'bandpass', f: 300, q: 1.5, sweep: 3000, a: 0.4, rel: 0.2 });
    },
    revUp() {
      if (!init()) return;
      tone(sfxBus, 'sawtooth', 60, ctx.currentTime + 0.01, 0.6, 0.08, { slide: 150, lp: 900, rel: 0.2 });
    },
    engineOff() {
      if (!init()) return;
      tone(sfxBus, 'sawtooth', 70, ctx.currentTime + 0.01, 0.5, 0.06, { slide: 25, lp: 500, rel: 0.2 });
      noise(sfxBus, ctx.currentTime + 0.5, 0.03, 0.1, { type: 'bandpass', f: 1500, q: 3 });
    },
    thud() {
      if (!init()) return;
      tone(sfxBus, 'sine', 100, ctx.currentTime + 0.01, 0.1, 0.4, { slide: 50, rel: 0.05 });
    },
    voice(f) {   // suara orang dari kejauhan (kilas balik), terdengar teredam
      if (!init()) return;
      const t = ctx.currentTime + 0.02;
      for (let i = 0; i < 7; i++) tone(sfxBus, 'sawtooth', (f || 260) * (0.9 + Math.random() * 0.3), t + i * 0.09, 0.05, 0.03, { lp: 600, rel: 0.05 });
    },
  };

  function duck(on) {
    if (!ctx || ducked === on) return;
    ducked = on;
    duckG.gain.setTargetAtTime(on ? 0.4 : 1, ctx.currentTime, 0.25);
  }
  function setMaster(on) { if (ctx) master.gain.setTargetAtTime(on ? 1 : 0, ctx.currentTime, 0.05); }
  function pause(p) { if (!ctx) return; if (p) ctx.suspend(); else ctx.resume(); }
  function allOff() {
    stop(1); engine(false);
    ['crowd', 'traffic', 'wind'].forEach((n) => setAmb(n, false));
    amb.birds = amb.crickets = amb.monitor = false; amb.siren = null;
  }

  return {
    init, play, stop, cut, amb: setAmb, engine, sfx, duck, pause, setMaster, allOff,
    setIntensity(k) { intensity = k; },
    get mood() { return cur && cur.name; },
  };
})();

// Tombol 🔊 juga mengatur musik & efek suara
(function () {
  const orig = SND.setOn.bind(SND);
  SND.setOn = (on) => { orig(on); MUS.setMaster(on); };
})();

/* ---------- Suasana musik ----------
   chords = [nada dasar (MIDI), [interval akor]]; step() dipanggil tiap 1/16 ketukan. */
const C_ = (r, iv) => [r, iv];
const MAJ7 = [0, 4, 7, 11], MIN7 = [0, 3, 7, 10], MAJ = [0, 4, 7], MIN = [0, 3, 7], SIX = [0, 4, 7, 9];

Object.assign(MOODS, {
  // malam: pad lembut + denting lonceng jarang
  malam: { bpm: 60, vol: 0.8, chords: [C_(45, [0, 7, 10, 14]), C_(41, [0, 7, 11, 16])],
    step(I, d, s, bar, t, [r, iv], k, sp) {
      if (s === 0) I.pad(d, iv.map((x) => r + 12 + x), t, sp * 16, 0.03, 600);
      if (s % 6 === 0 && Math.random() < 0.4) I.bell(d, r + 24 + [0, 3, 7, 10, 12, 14][Math.floor(Math.random() * 6)], t, 0.04);
    } },
  // pagi di rumah: hangat dan tenang
  pagi: { bpm: 88, vol: 0.9, chords: [C_(48, MAJ7), C_(45, MIN7), C_(41, MAJ7), C_(43, SIX)],
    step(I, d, s, bar, t, [r, iv], k, sp) {
      if (s === 0) { I.pad(d, iv.map((x) => r + 12 + x), t, sp * 16, 0.022, 1100); I.bass(d, r - 12, t, sp * 6, 0.12, 'sine'); }
      if (s === 8) I.bass(d, r - 5, t, sp * 6, 0.08, 'sine');
      if (s % 2 === 0) { const pat = [0, 2, 1, 3, 2, 1, 3, 2]; const n = iv[pat[(s / 2) % 8] % iv.length]; if (s % 4 === 0 || Math.random() < 0.6) I.pluck(d, r + 24 + n, t, 0.06); }
    } },
  // pasar: ringan dan riang
  pasar: { bpm: 112, vol: 0.75, chords: [C_(41, MAJ), C_(48, MAJ), C_(50, MIN), C_(48, MAJ)],
    step(I, d, s, bar, t, [r, iv], k, sp) {
      if (s % 4 === 0) I.bass(d, (s % 8 === 0 ? r : r + 7) - 12, t, sp * 2, 0.13);
      if (s % 4 === 2) I.hat(d, t, 0.04);
      if (s % 2 === 1) I.shaker(d, t, 0.02);
      const pent = [0, 2, 4, 7, 9];
      if ((s % 2 === 0 && Math.random() < 0.55) || s === 0) I.sq(d, 60 + (r % 12) + pent[Math.floor(Math.random() * 5)] + (Math.random() < 0.3 ? 12 : 0), t, 0.035, 0.25);
      if (s === 0) I.pad(d, iv.map((x) => r + 12 + x), t, sp * 16, 0.012, 1400);
    } },
  // naik motor: cepat dan menegangkan (intensity 0..1 menambah lapisan)
  ride: { bpm: 136, vol: 0.85, chords: [C_(45, MIN), C_(41, MAJ), C_(48, MAJ), C_(43, MAJ)],
    step(I, d, s, bar, t, [r, iv], k, sp) {
      if (s % 2 === 0) I.saw(d, r - 12 + (s % 8 === 6 ? 12 : 0), t, sp * 1.6, 0.09, 380 + k * 500);
      if (s % 4 === 0) I.kick(d, t, 0.35);
      if (s % 4 === 2) I.hat(d, t, 0.05);
      if (k > 0.35 && (s === 4 || s === 12)) I.snare(d, t, 0.12);
      const n = iv[[0, 1, 2, 1][s % 4]] + (s >= 8 ? 12 : 0);
      I.sq(d, r + 24 + n, t, 0.02 + k * 0.015, 0.125);
      if (s === 0) I.pad(d, iv.map((x) => r + 12 + x), t, sp * 16, 0.012, 1000);
    } },
  // kemacetan: denyut satu nada, disonan, makin naik
  macet: { bpm: 140, vol: 0.85, chords: [C_(45, MIN), C_(45, MIN), C_(46, MAJ), C_(45, MIN)],
    step(I, d, s, bar, t, [r, iv], k, sp) {
      if (s % 2 === 0) I.saw(d, 33, t, sp * 1.2, 0.11, 300 + (bar % 4) * 150);
      if (s === 0 || s === 6 || s === 10) I.kick(d, t, 0.38);
      I.hat(d, t, s % 4 === 2 ? 0.05 : 0.02);
      if (s === 0) { I.pad(d, [r + 12, r + 13, r + 19], t, sp * 16, 0.02, 700); }
      if (s === 8 && bar % 2 === 1) I.sq(d, r + 25, t, 0.04, 0.5);
    } },
  // menjelang tabrakan: detak jantung + nada tinggi bergetar
  tegang: { bpm: 96, vol: 1, chords: [C_(45, MIN)],
    step(I, d, s, bar, t, [r, iv], k, sp) {
      if (s === 0 || s === 8) { I.kick(d, t, 0.55); }
      if (s === 2 || s === 10) { I.kick(d, t, 0.35); }
      if (s % 2 === 0) I.sq(d, 81 + (bar % 2), t, 0.025, 0.125);
      if (s === 0) I.pad(d, [57, 58, 64], t, sp * 16, 0.025, 600);
    } },
  // ending kabur: gelap & psikologis
  kabur: { bpm: 76, vol: 0.95, chords: [C_(50, MIN), C_(46, MAJ), C_(43, MIN), C_(45, MAJ)],
    step(I, d, s, bar, t, [r, iv], k, sp) {
      if (s === 0) { I.pad(d, iv.map((x) => r + x), t, sp * 16, 0.03, 450); I.bass(d, r - 12, t, sp * 14, 0.14, 'sine'); }
      if (s % 4 === 0 && Math.random() < 0.55) I.piano(d, r + 12 + iv[Math.floor(Math.random() * iv.length)] + (Math.random() < 0.3 ? 12 : 0), t, 0.07);
      if (k > 0.3 && s % 2 === 0) I.saw(d, r - 12, t, sp, 0.05 + k * 0.04, 260);
      if (k > 0.5 && s % 4 === 2) I.hat(d, t, 0.03);
      if (k > 0.65 && s === 12) I.sq(d, r + 25, t, 0.03, 0.5);
      if (k > 0.3 && s === 0) I.kick(d, t, 0.25);
    } },
  // ending membantu: mendesak tetapi ada harapan
  bantu: { bpm: 128, vol: 0.85, chords: [C_(50, MIN), C_(46, MAJ), C_(41, MAJ), C_(48, MAJ)],
    step(I, d, s, bar, t, [r, iv], k, sp) {
      if (s % 2 === 0) I.saw(d, r - 12, t, sp * 1.5, 0.08, 500);
      if (s % 4 === 0) I.kick(d, t, 0.32);
      if (s % 4 === 2) I.hat(d, t, 0.045);
      if (s === 4 || s === 12) I.snare(d, t, 0.08);
      I.sq(d, r + 24 + iv[[0, 1, 2, 1, 2, 1, 0, 2][s % 8]], t, 0.022, 0.25);
      if (s === 0) I.pad(d, iv.map((x) => r + 12 + x), t, sp * 16, 0.016, 1300);
    } },
  // rumah sakit: emosional & tenang
  rs: { bpm: 64, vol: 0.9, chords: [C_(41, MAJ7), C_(45, MIN7), C_(50, MIN7), C_(46, MAJ7)],
    step(I, d, s, bar, t, [r, iv], k, sp) {
      if (s === 0) { I.pad(d, iv.map((x) => r + 12 + x), t, sp * 16, 0.02, 900); I.bass(d, r - 12, t, sp * 12, 0.1, 'sine'); }
      if (s % 2 === 0) { const n = iv[[0, 1, 2, 3, 2, 1, 2, 3][(s / 2) % 8]]; I.piano(d, r + 12 + n + (s >= 8 ? 12 : 0), t, 0.05); }
    } },
  // ending bersabar: tenang dan positif
  sabar: { bpm: 94, vol: 0.9, chords: [C_(43, MAJ), C_(50, MAJ), C_(52, MIN), C_(48, MAJ)],
    step(I, d, s, bar, t, [r, iv], k, sp) {
      if (s === 0) { I.pad(d, iv.map((x) => r + 12 + x), t, sp * 16, 0.022, 1200); I.bass(d, r - 12, t, sp * 8, 0.12); }
      if (s === 8) I.bass(d, r - 5, t, sp * 6, 0.09);
      if (s % 4 === 0) I.kick(d, t, 0.16);
      if (s % 2 === 0 && (s % 4 === 0 || Math.random() < 0.5)) I.pluck(d, r + 24 + iv[[0, 1, 2, 1][(s / 2) % 4]], t, 0.06);
    } },
});
