// Sound: everything is synthesized with Web Audio — no files, no licences, one hand-made texture.
// Off by default (and browsers block audio until a gesture anyway); the choice is remembered.
//   sfx: short, quiet, mostly filtered noise + soft sines, so they sit under the page rather than on it.
//   bgm: a generative lo-fi track (see the BGM section) — fades in/out with the toggle.

const KEY = 'sound';
const VKEY = 'soundVol';
// Volume: slider 0..1 → gain with a squared (roughly perceptual) taper. Top of the slider is +18 dB,
// the default (0.84) sits at +15 dB. A limiter + soft clipper after it keep the loud end clean.
const VOL_MAX = 7.94; // +18 dB
const VOL_DEFAULT = 0.84; // ≈ +15 dB
const volGain = (v) => VOL_MAX * v * v;
// transparent below 0.8, then rounds peaks off smoothly so nothing ever passes 0.98 (input range ±2)
function softClip(n = 4096) {
  const c = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const a = (i / (n - 1)) * 4 - 2, m = Math.abs(a);
    c[i] = Math.sign(a) * (m <= 0.8 ? m : 0.8 + 0.18 * Math.tanh((m - 0.8) / 0.18));
  }
  return c;
}

function createSound() {
  let ctx = null, master = null, sfxBus = null, bgmBus = null, noiseBuf = null, volNode = null;
  let on = false, vol = VOL_DEFAULT;
  try { on = localStorage.getItem(KEY) === 'on'; } catch {}
  try { const s = parseFloat(localStorage.getItem(VKEY)); if (s >= 0 && s <= 1) vol = s; } catch {}
  const listeners = new Set();
  const last = {}; // per-effect rate limiting

  function boot() {
    if (ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0.9;
    // gentle glue: a soft compressor keeps everything polite
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18; comp.ratio.value = 3; comp.attack.value = 0.01; comp.release.value = 0.2;
    // volume → limiter → soft clip: loud without crackle, whatever the slider says
    volNode = ctx.createGain(); volNode.gain.value = volGain(vol);
    const lim = ctx.createDynamicsCompressor();
    lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.002; lim.release.value = 0.12;
    const pre = ctx.createGain(); pre.gain.value = 0.5; // the clip curve spans ±2
    const clip = ctx.createWaveShaper(); clip.curve = softClip(); clip.oversample = '4x';
    master.connect(comp).connect(volNode).connect(lim).connect(pre).connect(clip).connect(ctx.destination);
    sfxBus = ctx.createGain(); sfxBus.gain.value = 1.24; sfxBus.connect(master);
    bgmBus = ctx.createGain(); bgmBus.gain.value = 0; bgmBus.connect(master);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return true;
  }

  /* ---------------- building blocks ---------------- */
  const now = () => ctx.currentTime;
  function env(g, t, a, peak, dec) {
    g.gain.cancelScheduledValues(t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec);
  }
  function noise({ t = now(), dur = 0.2, type = 'bandpass', f0 = 2000, f1 = f0, q = 1, peak = 0.3, a = 0.005, out = sfxBus, rate = 1 }) {
    const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.playbackRate.value = rate;
    const f = ctx.createBiquadFilter(); f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + dur);
    const g = ctx.createGain(); env(g, t, a, peak, dur);
    s.connect(f).connect(g).connect(out);
    s.start(t, Math.random() * 1.5); s.stop(t + a + dur + 0.05);
  }
  function tone({ t = now(), f0 = 440, f1 = f0, dur = 0.2, type = 'sine', peak = 0.2, a = 0.004, out = sfxBus, glide = dur }) {
    const o = ctx.createOscillator(); o.type = type;
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + glide);
    const g = ctx.createGain(); env(g, t, a, peak, dur);
    o.connect(g).connect(out); o.start(t); o.stop(t + a + dur + 0.05);
  }
  const limit = (name, ms) => {
    const t = performance.now();
    if (last[name] && t - last[name] < ms) return false;
    last[name] = t; return true;
  };

  /* ---------------- sound effects ---------------- */
  const SFX = {
    // paper: a quick crinkle of band-passed noise
    pickup() { noise({ dur: 0.09, f0: 3800, f1: 2200, q: 0.8, peak: 0.16 }); noise({ t: now() + 0.05, dur: 0.07, f0: 5200, f1: 3000, q: 1, peak: 0.1 }); },
    drop() { noise({ dur: 0.12, f0: 1800, f1: 900, q: 0.7, peak: 0.14 }); tone({ f0: 220, f1: 140, dur: 0.12, peak: 0.08 }); },
    // the arm stretching out / snapping back
    whoosh(up = true) { noise({ dur: 0.28, f0: up ? 500 : 2400, f1: up ? 2400 : 400, q: 1.6, peak: 0.12, a: 0.06 }); },
    // the clench: low thump + knuckle click
    impact() {
      tone({ f0: 150, f1: 48, dur: 0.32, peak: 0.5, glide: 0.22 });
      noise({ dur: 0.05, type: 'highpass', f0: 2500, q: 0.5, peak: 0.22 });
      noise({ t: now() + 0.01, dur: 0.18, type: 'lowpass', f0: 900, f1: 200, q: 0.7, peak: 0.18 });
    },
    snap() { noise({ dur: 0.16, f0: 1200, f1: 4200, q: 2, peak: 0.13, a: 0.01 }); tone({ f0: 320, f1: 900, dur: 0.1, peak: 0.05, type: 'triangle' }); },
    // tool-call chips: tiny pentatonic blips
    chip(i = 0) { const f = [659, 784, 880, 1047, 1175][i % 5]; tone({ f0: f, dur: 0.09, peak: 0.07, type: 'triangle' }); tone({ t: now() + 0.03, f0: f * 2, dur: 0.05, peak: 0.02 }); },
    // a clip landing on the timeline: tape-machine tick
    clip() { noise({ dur: 0.035, type: 'highpass', f0: 3000, q: 0.6, peak: 0.12 }); tone({ f0: 180, f1: 120, dur: 0.06, peak: 0.07 }); },
    // the resume press: one dry stroke per printed line, and the page ripping off
    press(i = 0) { noise({ dur: 0.045, f0: i % 2 ? 1500 : 1150, f1: 800, q: 1.4, peak: 0.08 }); tone({ f0: 95, f1: 70, dur: 0.04, peak: 0.06 }); },
    tear() { const t = now(); for (let i = 0; i < 6; i++) noise({ t: t + i * 0.032, dur: 0.05, f0: 2600 + i * 420, f1: 1800 + i * 300, q: 0.7, peak: 0.13 }); },
    done() { const t = now(); tone({ t, f0: 784, dur: 0.5, peak: 0.08, type: 'sine' }); tone({ t: t + 0.11, f0: 1175, dur: 0.7, peak: 0.07, type: 'sine' }); },
    // the card slides in / out
    open() { noise({ dur: 0.35, f0: 300, f1: 1600, q: 0.9, peak: 0.1, a: 0.05 }); },
    close() { noise({ dur: 0.3, f0: 1600, f1: 300, q: 0.9, peak: 0.09, a: 0.03 }); },
    // the face: a rubbery grab and a boing on release
    grab() { tone({ f0: 260, f1: 200, dur: 0.08, peak: 0.08, type: 'triangle' }); },
    boing() {
      const t = now(), o = ctx.createOscillator(), g = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(180, t); o.frequency.exponentialRampToValueAtTime(320, t + 0.35);
      lfo.frequency.value = 14; lg.gain.setValueAtTime(40, t); lg.gain.exponentialRampToValueAtTime(1, t + 0.4);
      lfo.connect(lg).connect(o.frequency);
      env(g, t, 0.005, 0.12, 0.42); o.connect(g).connect(sfxBus);
      o.start(t); lfo.start(t); o.stop(t + 0.5); lfo.stop(t + 0.5);
    },
    sneeze() { noise({ dur: 0.22, f0: 2500, f1: 700, q: 0.6, peak: 0.2, a: 0.02 }); },
    // razor cut / final-cut wipe: a snip, then a short tape slide
    cut(on = true) { noise({ dur: 0.04, type: 'highpass', f0: 4500, q: 0.5, peak: 0.2 }); noise({ t: now() + 0.03, dur: 0.4, f0: on ? 700 : 2200, f1: on ? 2200 : 600, q: 3, peak: 0.07 }); },
    hold() { tone({ f0: 110, f1: 165, dur: 0.4, peak: 0.06, type: 'triangle', a: 0.05 }); },
    // a hover tile: the faintest paper tick (heavily rate-limited)
    tick() { if (limit('tick', 90)) noise({ dur: 0.025, type: 'highpass', f0: 5000, q: 0.5, peak: 0.025 }); },
    toggleOn() { const t = now(); tone({ t, f0: 523, dur: 0.12, peak: 0.08, type: 'triangle' }); tone({ t: t + 0.08, f0: 784, dur: 0.2, peak: 0.08, type: 'triangle' }); }
  };

  /* ---------------- BGM: an upbeat generative nu-disco track ---------------- */
  // 116 BPM, bright F major. Arranged so it keeps moving:
  //   intro (filtered groove) → build (riser + snare roll) → DROP → arp groove → breakdown → build → DROP …
  // Four-on-the-floor kick with a hard sidechain pump, claps, off-beat open hats, 16th shakers,
  // octave disco bass, off-beat piano stabs, a pluck arpeggio and a hook on bell + saw pluck.
  const BPM = 116, beat = 60 / BPM, bar = beat * 4, s16 = beat / 4;
  const PROG = [ // [bass, voicing…] — I · V · vi · IV, then a lift back to V
    [41, 57, 60, 64, 67],   // Fmaj9
    [36, 55, 60, 62, 67],   // Cadd9
    [38, 57, 60, 62, 65],   // Dm7
    [46, 57, 62, 65, 69],   // Bbmaj7
    [41, 57, 60, 64, 67],   // Fmaj9
    [36, 55, 60, 62, 67],   // Cadd9
    [46, 57, 62, 65, 69],   // Bbmaj7
    [36, 55, 60, 65, 67]    // Csus4 → pulls back to F
  ];
  // the hook, two bars each: [beat offset, midi, length in beats]
  const MOTIFS = [
    [[0, 72, 0.5], [0.5, 74, 0.5], [1, 77, 0.75], [2, 76, 0.5], [2.5, 74, 0.5], [3, 72, 1], [4.5, 69, 0.5], [5, 72, 0.5], [5.5, 74, 1], [7, 72, 0.5], [7.5, 69, 0.5]],
    [[0, 77, 0.5], [0.5, 76, 0.25], [0.75, 74, 0.25], [1, 72, 1], [2.5, 74, 0.5], [3, 77, 1], [4, 79, 0.75], [5, 77, 0.5], [5.5, 76, 0.5], [6, 74, 1.5]]
  ];
  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
  let bgmTimer = null, nextBar = 0, barN = 0, crackle = null, G = null;

  function graph() {
    if (G) return G;
    G = {};
    // mix: everything → tone filter → bgmBus; reverb + echo returns join before the filter
    G.mix = ctx.createGain();
    G.tone = ctx.createBiquadFilter(); G.tone.type = 'lowpass'; G.tone.frequency.value = 2200; G.tone.Q.value = 0.4;
    G.mix.connect(G.tone).connect(bgmBus);
    // reverb: a generated stereo impulse (2.6 s, darkening tail)
    const len = Math.round(ctx.sampleRate * 2.6), ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch); let lp = 0;
      for (let i = 0; i < len; i++) { const k = i / len; lp += ((Math.random() * 2 - 1) - lp) * (0.5 - k * 0.42); d[i] = lp * Math.pow(1 - k, 2.4); }
    }
    G.verb = ctx.createConvolver(); G.verb.buffer = ir;
    const vRet = ctx.createGain(); vRet.gain.value = 0.55;
    G.verb.connect(vRet).connect(G.mix);
    // echo: dotted eighth, filtered feedback
    G.echo = ctx.createDelay(2); G.echo.delayTime.value = beat * 0.75;
    const fb = ctx.createGain(); fb.gain.value = 0.32;
    const eLp = ctx.createBiquadFilter(); eLp.type = 'lowpass'; eLp.frequency.value = 2200;
    const ePan = ctx.createStereoPanner(); ePan.pan.value = -0.35;
    G.echo.connect(eLp).connect(fb).connect(G.echo);
    eLp.connect(ePan).connect(G.mix); eLp.connect(G.verb);
    // keys: tremolo → sidechain duck → mix
    G.keys = ctx.createGain(); G.duck = ctx.createGain();
    G.keys.connect(G.duck).connect(G.mix);
    const keysVerb = ctx.createGain(); keysVerb.gain.value = 0.35; G.duck.connect(keysVerb).connect(G.verb);
    const trem = ctx.createOscillator(), tremD = ctx.createGain();
    trem.frequency.value = 4.2; tremD.gain.value = 0.14; trem.connect(tremD).connect(G.keys.gain); trem.start();
    // tape wow & flutter: one slow + one fast wobble, sent to every pitched voice's detune
    G.wow = ctx.createGain(); G.wow.gain.value = 1;
    for (const [f, cents] of [[0.31, 7], [5.3, 1.6]]) {
      const o = ctx.createOscillator(), d = ctx.createGain(); o.frequency.value = f; d.gain.value = cents; o.connect(d).connect(G.wow); o.start();
    }
    // the rest of the band
    G.bass = ctx.createGain(); G.bass.gain.value = 0.9; G.bass.connect(G.mix);
    G.drums = ctx.createGain(); G.drums.gain.value = 0.85; G.drums.connect(G.mix);
    const dVerb = ctx.createGain(); dVerb.gain.value = 0.12; G.drums.connect(dVerb).connect(G.verb);
    G.hats = ctx.createStereoPanner(); G.hats.pan.value = 0.28; G.hats.connect(G.drums);
    G.bell = ctx.createStereoPanner(); G.bell.pan.value = 0.18; G.bell.connect(G.mix);
    const bSend = ctx.createGain(); bSend.gain.value = 0.5; G.bell.connect(bSend); bSend.connect(G.verb); bSend.connect(G.echo);
    return G;
  }
  const human = () => (Math.random() - 0.5) * 0.012; // ±6 ms: played, not sequenced

  function rhodes(t, midi, dur, vel) {
    const f = mtof(midi);
    const car = ctx.createOscillator(), mod = ctx.createOscillator(), mg = ctx.createGain(), body = ctx.createOscillator(), bg = ctx.createGain(), g = ctx.createGain();
    car.type = 'sine'; mod.type = 'sine'; body.type = 'triangle';
    car.frequency.value = f; mod.frequency.value = f; body.frequency.value = f * 0.5;
    // FM bark on the attack, mellowing as it rings
    mg.gain.setValueAtTime(f * 1.6, t); mg.gain.exponentialRampToValueAtTime(f * 0.12, t + 0.35);
    mod.connect(mg).connect(car.frequency);
    bg.gain.value = 0.25; body.connect(bg).connect(g);
    for (const o of [car, mod, body]) G.wow.connect(o.detune);
    car.connect(g); g.connect(G.keys);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vel, t + 0.012);
    g.gain.exponentialRampToValueAtTime(vel * 0.4, t + 0.6);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    for (const o of [car, mod, body]) { o.start(t); o.stop(t + dur + 0.05); }
  }
  function bassNote(t, midi, dur, vel) {
    const f = mtof(midi), o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), g2 = ctx.createGain(), lp = ctx.createBiquadFilter();
    o.type = 'sine'; o2.type = 'triangle'; o.frequency.value = f; o2.frequency.value = f * 2;
    g2.gain.value = 0.12; lp.type = 'lowpass'; lp.frequency.value = 420;
    G.wow.connect(o.detune); G.wow.connect(o2.detune);
    o.connect(g); o2.connect(g2).connect(g); g.connect(lp).connect(G.bass);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vel, t + 0.02);
    g.gain.setTargetAtTime(vel * 0.6, t + 0.1, 0.3);
    g.gain.setTargetAtTime(0.0001, t + dur - 0.06, 0.04);
    o.start(t); o2.start(t); o.stop(t + dur + 0.3); o2.stop(t + dur + 0.3);
  }
  function bell(t, midi, dur, vel) {
    const f = mtof(midi), o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), g2 = ctx.createGain();
    o.type = 'sine'; o2.type = 'sine'; o.frequency.value = f; o2.frequency.value = f * 3.01;
    g2.gain.setValueAtTime(vel * 0.35, t); g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
    G.wow.connect(o.detune); G.wow.connect(o2.detune);
    o.connect(g); o2.connect(g2).connect(G.bell); g.connect(G.bell);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vel, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.6, dur * 1.6));
    o.start(t); o2.start(t); o.stop(t + dur * 1.6 + 0.7); o2.stop(t + 0.3);
  }
  function kick(t, v = 1) {
    tone({ t, f0: 160, f1: 46, dur: 0.32, peak: 0.5 * v, glide: 0.07, out: G.drums });
    noise({ t, dur: 0.012, type: 'highpass', f0: 3000, peak: 0.05 * v, a: 0.001, out: G.drums });
    // sidechain: the keys breathe around the kick
    const d = G.duck.gain; d.cancelScheduledValues(t); d.setValueAtTime(1, t); d.linearRampToValueAtTime(0.35, t + 0.012); d.setTargetAtTime(1, t + 0.05, 0.09);
  }
  function snare(t, v = 1) {
    noise({ t, dur: 0.22, f0: 1900, f1: 1300, q: 0.7, peak: 0.11 * v, a: 0.003, out: G.drums });
    tone({ t, f0: 210, f1: 170, dur: 0.09, peak: 0.06 * v, out: G.drums });
  }
  function hat(t, v, open = false) { noise({ t, dur: open ? 0.32 : 0.045, type: 'highpass', f0: open ? 6500 : 8200, q: 0.5, peak: v, out: G.hats }); }

  function pluck(t, midi, dur, vel, out = G.mix, bright = 3800) {
    const f = mtof(midi), o = ctx.createOscillator(), o2 = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = 'sawtooth'; o2.type = 'square'; o.frequency.value = f; o2.frequency.value = f * 1.004;
    lp.type = 'lowpass'; lp.Q.value = 4;
    lp.frequency.setValueAtTime(bright, t); lp.frequency.exponentialRampToValueAtTime(420, t + 0.18);
    G.wow.connect(o.detune);
    const g2 = ctx.createGain(); g2.gain.value = 0.35;
    o.connect(lp); o2.connect(g2).connect(lp); lp.connect(g).connect(out);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vel, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.12, dur));
    o.start(t); o2.start(t); o.stop(t + dur + 0.1); o2.stop(t + dur + 0.1);
  }
  function discoBass(t, midi, dur, vel) {
    const f = mtof(midi), o = ctx.createOscillator(), sub = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = ctx.createGain(), sg = ctx.createGain();
    o.type = 'sawtooth'; sub.type = 'sine'; o.frequency.value = f; sub.frequency.value = f;
    lp.type = 'lowpass'; lp.Q.value = 6;
    lp.frequency.setValueAtTime(1400, t); lp.frequency.exponentialRampToValueAtTime(260, t + 0.12);
    sg.gain.value = 0.8;
    o.connect(lp).connect(g); sub.connect(sg).connect(g); g.connect(G.bass);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vel, t + 0.006);
    g.gain.setTargetAtTime(0.0001, t + dur * 0.8, 0.03);
    o.start(t); sub.start(t); o.stop(t + dur + 0.2); sub.stop(t + dur + 0.2);
  }
  function clap(t, v = 1) {
    for (const [d, p] of [[0, 0.07], [0.011, 0.06], [0.022, 0.09]]) noise({ t: t + d, dur: d === 0.022 ? 0.16 : 0.012, f0: 1300, q: 1.2, peak: p * v, a: 0.001, out: G.drums });
  }
  function shaker(t, v) { noise({ t, dur: 0.03, type: 'highpass', f0: 9500, q: 0.4, peak: v, a: 0.004, out: G.hats }); }
  function riser(t, len) {
    const src = ctx.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
    const hp = ctx.createBiquadFilter(); hp.type = 'bandpass'; hp.Q.value = 1.2;
    hp.frequency.setValueAtTime(400, t); hp.frequency.exponentialRampToValueAtTime(7000, t + len);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.09, t + len * 0.98); g.gain.linearRampToValueAtTime(0, t + len + 0.02);
    src.connect(hp).connect(g).connect(G.mix); g.connect(G.verb);
    src.start(t); src.stop(t + len + 0.05);
  }

  // 0 intro · 1 build · 2 drop · 3 arp groove · 4 breakdown — after the intro: build 4, drop 8, groove 8, breakdown 4, (build 4 …)
  function section(n) {
    // a short 2-bar intro, so the groove arrives a few seconds after you switch music on
    if (n < 2) return [0, n];
    if (n < 6) return [1, n - 2];
    const c = (n - 6) % 24;
    return c < 8 ? [2, c] : c < 16 ? [3, c - 8] : c < 20 ? [4, c - 16] : [1, c - 20];
  }
  function scheduleBar(t, n) {
    const [sec, k] = section(n), i = n % 8, [root, ...voicing] = PROG[i];
    const full = sec === 2 || sec === 3;
    // tone filter: the intro and builds open up bar by bar, the drop is wide open
    const cutoff = sec === 0 ? 2200 + k * 700 : sec === 1 ? 2800 + k * 1100 : sec === 4 ? 1700 : 7000;
    G.tone.frequency.setTargetAtTime(cutoff, t, sec === 1 || sec === 0 ? bar * 0.5 : 0.08);
    // KICK — four on the floor (not in the breakdown; the last build bar drops out for tension)
    const kickOn = sec === 0 || sec === 2 || sec === 3 || (sec === 1 && k < 3);
    for (let b = 0; b < 4; b++) {
      const bt = t + b * beat;
      if (kickOn) kick(bt);
      if ((full || (sec === 1 && k < 3)) && (b === 1 || b === 3)) clap(bt + human());
      // off-beat open hat, 16th shakers
      if (sec !== 4) hat(bt + beat / 2 + human(), full ? 0.05 : 0.035, true);
      if (full || sec === 1) for (let q = 0; q < 4; q++) if (q !== 2) shaker(bt + q * s16 + human(), q === 0 ? 0.03 : 0.018 + Math.random() * 0.01);
    }
    // build: noise riser over the 4 bars, snare roll speeding up in the last two
    if (sec === 1 && k === 0) riser(t, bar * 4);
    if (sec === 1 && k >= 2) {
      const steps = k === 2 ? 8 : 16, st = bar / steps;
      for (let q = 0; q < steps; q++) snare(t + q * st, 0.25 + (q / steps) * (k === 2 ? 0.35 : 0.65));
    }
    // CHORDS — off-beat piano stabs (long pads in the breakdown)
    if (sec === 4) voicing.forEach((m, v) => rhodes(t + v * 0.02, m, bar * 0.95, 0.05));
    else {
      const hits = full ? [0.5, 1.5, 2.5, 3.25] : [0.5, 1.5, 2.5, 3.5];
      for (const h of hits) voicing.forEach((m, v) => rhodes(t + h * beat + v * 0.006 + human(), m + 12, beat * 0.32, full ? 0.04 : 0.032));
    }
    // BASS — octave disco bass in 8ths, with a fill into the next chord
    if (sec !== 0 && sec !== 4 && !(sec === 1 && k === 3)) {
      const nextRoot = PROG[(i + 1) % 8][0];
      for (let e = 0; e < 8; e++) {
        const up = e % 2 === 1;
        const note = e === 7 ? nextRoot + (nextRoot > root ? -2 : 2) : root + (up ? 12 : 0);
        discoBass(t + e * (beat / 2) + human(), note, beat * 0.42, e === 0 ? 0.24 : up ? 0.15 : 0.19);
      }
    } else if (sec === 4) bassNote(t, root, bar * 0.9, 0.18);
    // ARP — bright 16th pluck arpeggio over the chord (groove, breakdown, and the drop's second half)
    if (sec === 3 || sec === 4 || (sec === 2 && k >= 4)) {
      const tones = [voicing[0] + 12, voicing[1] + 12, voicing[2] + 12, voicing[3] + 12, voicing[2] + 12, voicing[1] + 12];
      for (let q = 0; q < 16; q++) pluck(t + q * s16 + human(), tones[q % tones.length], s16 * 1.4, sec === 4 ? 0.025 : 0.03, G.bell, 2600 + (q % 4) * 400);
    }
    // HOOK — on the drop (and softly in the breakdown)
    if ((sec === 2 || sec === 4) && i % 2 === 0) {
      const motif = MOTIFS[(i / 2) % MOTIFS.length];
      for (const [off, m, len] of motif) {
        const vt = t + off * beat + human();
        bell(vt, m, len * beat, sec === 4 ? 0.05 : 0.07);
        if (sec === 2) pluck(vt, m, len * beat * 0.9, 0.04, G.bell, 5000);
      }
    }
  }
  function startCrackle() {
    const len = ctx.sampleRate * 4, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * 0.01 + (Math.random() < 0.0005 ? (Math.random() * 2 - 1) * 0.5 : 0);
    const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2400; f.Q.value = 0.5;
    const g = ctx.createGain(); g.gain.value = 0.4;
    s.connect(f).connect(g).connect(bgmBus); s.start();
    return s;
  }
  function bgmStart() {
    if (bgmTimer) return;
    graph();
    nextBar = now() + 0.05; barN = 0;
    crackle = startCrackle();
    const pump = () => { while (nextBar < now() + 0.8) { scheduleBar(nextBar, barN++); nextBar += bar; } };
    pump(); // the first bar goes out on the click itself, not on the timer's first tick
    bgmTimer = setInterval(pump, 150);
    bgmBus.gain.cancelScheduledValues(now());
    bgmBus.gain.setTargetAtTime(0.76, now(), 0.3); // quick fade in (~1 s to full)
  }
  function bgmStop() {
    if (!bgmTimer) return;
    clearInterval(bgmTimer); bgmTimer = null;
    bgmBus.gain.cancelScheduledValues(now());
    bgmBus.gain.setTargetAtTime(0, now(), 0.25);
    const c = crackle; crackle = null;
    setTimeout(() => c && c.stop(), 1500);
  }

  /* ---------------- public api ---------------- */
  function set(v) {
    on = v;
    try { localStorage.setItem(KEY, v ? 'on' : 'off'); } catch {}
    if (v) {
      if (!boot()) return;
      ctx.resume();
      SFX.toggleOn();
      bgmStart();
    } else if (ctx) bgmStop();
    listeners.forEach((f) => f(v));
  }
  // remembered "on": audio may only start after a gesture, so wait for the first one
  if (on) {
    const wake = () => { removeEventListener('pointerdown', wake); removeEventListener('keydown', wake); if (on && boot()) { ctx.resume(); bgmStart(); } };
    addEventListener('pointerdown', wake); addEventListener('keydown', wake);
  }
  // pause music when the tab is hidden
  document.addEventListener('visibilitychange', () => {
    if (!ctx || !on) return;
    if (document.hidden) ctx.suspend(); else ctx.resume();
  });

  function play(name, ...args) {
    if (!on || !ctx || ctx.state !== 'running' || !SFX[name]) return;
    try { SFX[name](...args); } catch {}
  }
  function setVolume(v) {
    vol = Math.min(1, Math.max(0, v));
    try { localStorage.setItem(VKEY, String(vol)); } catch {}
    if (volNode) volNode.gain.setTargetAtTime(volGain(vol), now(), 0.03);
  }
  return {
    play, set, setVolume, toggle: () => set(!on),
    get on() { return on; }, get volume() { return vol; },
    onChange: (f) => listeners.add(f)
  };
}

export const sound = createSound();
