// WebGL2 renderer.
//  • Scene RAW and scene CUT are each rendered to an offscreen target:
//    static background texture + the animated face/scribble sprites.
//  • Flow pass: cursor stamps into a 128² ping-pong buffer that drifts & dissipates.
//  • Composite: square cells read the flow and grow rounded tiles that reveal CUT
//    through RAW; per-cell thresholds re-roll on the stepped tick → sparkle.
//  • Stepped tick every 16 rendered frames (≈3.75 Hz @60): boil, grain, dither crawl.

const VERT = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() { vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }`;

const BG = `#version 300 es
precision highp float;
in vec2 vUv; out vec4 o;
uniform sampler2D uTex;
void main() { o = texture(uTex, vUv); }`;

const SPRITE_V = `#version 300 es
in vec2 aPos;
out vec2 vUv;
uniform vec2 uRes;      // px
uniform vec2 uCenter;   // px, y down
uniform mat2 uM;        // local (y down, -1..1) → px offset: stretch · rotation · half-size
void main() {
  vUv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
  vec2 px = uCenter + uM * vec2(aPos.x, -aPos.y);
  gl_Position = vec4(px.x / uRes.x * 2.0 - 1.0, 1.0 - px.y / uRes.y * 2.0, 0.0, 1.0);
}`;

const SPRITE_F = `#version 300 es
precision highp float;
in vec2 vUv; out vec4 o;
uniform sampler2D uTex;
uniform float uVis;     // 1 = solid; <1 = blue-noise-ish dither dissolve
uniform float uTick;
float ign(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
void main() {
  vec4 t = texture(uTex, vUv);
  float a = step(0.1, t.a);                                   // hard alpha
  float dither = 1.0 - uVis * 0.98;
  a *= step(dither, ign(gl_FragCoord.xy * 0.5 + uTick * 7.13));
  if (a < 0.5) discard;
  o = vec4(t.rgb / max(t.a, 0.001), 1.0);
}`;

const FLOW = `#version 300 es
precision highp float;
in vec2 vUv; out vec4 o;
uniform sampler2D uPrev;
uniform vec2 uMouse;
uniform vec2 uVel;
uniform float uAspect;
uniform float uTime;
uniform float uStamp;
void main() {
  // no drift: tiles stay where the cursor was, then wink out within ~1s
  float prev = texture(uPrev, vUv).r * 0.955 - 0.006;
  vec2 d = vUv - uMouse; d.x *= uAspect;
  float speed = clamp(length(uVel * vec2(uAspect, 1.0)) * 40.0, 0.0, 1.0);
  // hovering alone reveals; moving widens the brush a little
  float r = 0.075 + speed * 0.05;
  float stamp = smoothstep(r, r * 0.45, length(d)) * (0.35 + speed * 0.65) * uStamp;
  o = vec4(clamp(prev + stamp, 0.0, 1.0), 0.0, 0.0, 1.0);
}`;

const COMP = `#version 300 es
precision highp float;
in vec2 vUv; out vec4 o;
uniform sampler2D uRaw, uCut, uFlow;
uniform vec2 uRes;
uniform float uCell, uTick, uBoil, uHold, uWipe;
uniform vec2 uMouse, uWipeAt;
uniform vec3 uFace;   // face centre (device px, y up) + radius: hovering the face never reveals
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float sdRoundBox(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
void main() {
  vec2 px = vUv * uRes;
  vec2 cell = floor(px / uCell);
  vec2 cc = (cell + 0.5) * uCell / uRes;
  float diag = length(uRes);
  float m = texture(uFlow, cc).r;
  m *= smoothstep(uFace.z, uFace.z + uCell * 0.75, length(cc * uRes - uFace.xy));
  float dH = length((cc - uMouse) * uRes);
  // click-and-hold: a circle of whole tiles opens around the cursor onto the full FINAL CUT screen
  float rH = uHold * diag * 0.16;
  // soft rim: the outer ring of tiles lands half-dissolved (stippled), like the reference
  float mw = step(0.5, uHold) * (1.0 - smoothstep(rH - uCell * 1.2, rH + uCell * 0.8, dH)) + step(dH, uCell * 0.75) * step(0.3, uHold);
  mw *= 1.0 - 0.3 * hash(cell + 3.1); // a slightly ragged edge, tile by tile
  float dW = length((cc - uWipeAt) * uRes);
  float rW = uWipe * diag * 1.05;
  mw = max(mw, 1.0 - smoothstep(rW - uCell * 4.0, rW, dW));
  m = max(m, mw);
  // each tile has its own fixed threshold, so the edge of the trail is ragged but stable
  float n = 0.2 + hash(cell) * 0.35;
  float a = smoothstep(n - 0.22, n, m);              // 0 → off, 1 → solid tile
  vec2 local = (px - (cell + 0.5) * uCell) / uCell;
  // seal: during the full-screen wipe the gaps between tabs close smoothly instead of popping shut —
  // a soft wave trailing the wipe front fills tiles it has passed, and the last 30% of the wipe seals the rest
  float behind = rW - dW;
  float seal = max(smoothstep(uCell * 4.0, diag * 0.45, behind), smoothstep(0.7, 1.0, uWipe)) * step(0.001, uWipe);
  float sd = sdRoundBox(local, vec2(mix(0.485, 0.53, seal)), mix(0.16, 0.0, seal)); // rounded tabs → square, gapless cells
  // dissolve: a fading tile is drawn as a dithered (screen-door) tile, never a shrinking dot
  float dz = hash(floor(px / (2.0 * max(1.0, uRes.x / 1600.0))) + vec2(uTick * 1.7, uTick * 0.9)); // coarse, noisy stipple
  float wiped = step(0.995, uWipe);                   // safety net only: the seal above has already closed every gap by here
  float mask = max(wiped, step(sd, 0.0) * step(dz, a) * step(0.04, a));
  vec2 j = uBoil * vec2(
    sin(vUv.y * 38.0 + uTick * 2.17) + (hash(vec2(uTick, 1.0)) - 0.5),
    cos(vUv.x * 33.0 + uTick * 1.73) + (hash(vec2(uTick, 7.0)) - 0.5)) * 0.9 / uRes;
  vec3 raw = texture(uRaw, vUv + j).rgb;
  // subtle animated film grain on the RAW take, stepped with the boil tick (like the reference video)
  raw += (hash(floor(px / 1.5) + vec2(uTick * 3.17, uTick * 1.31)) - 0.5) * 0.05;
  vec2 cuv = vUv + j * 0.6;
  vec3 cut = texture(uCut, cuv).rgb;
  vec3 col = mix(raw, cut, mask);
  col += (hash(px + uTick * 13.1) - 0.5) * 0.045;
  vec2 v = vUv - 0.5;
  col *= 1.0 - dot(v, v) * 0.35;
  o = vec4(col, 1.0);
}`;

/** row-major [a b; c d] = S · R(rot) · diag(hw, hh), uploaded column-major */
export function spriteMatrix(s) {
  const c = Math.cos(s.rot || 0), n = Math.sin(s.rot || 0);
  let a = c * s.hw, b = -n * s.hh, cc = n * s.hw, d = c * s.hh;
  if (s.S) {
    const [p, q, r, t] = s.S;
    [a, b, cc, d] = [p * a + q * cc, p * b + q * d, r * a + t * cc, r * b + t * d];
  }
  return new Float32Array([a, cc, b, d]);
}

function compile(gl, type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
  return s;
}
function program(gl, vs, fs) {
  const p = gl.createProgram();
  gl.attachShader(p, compile(gl, gl.VERTEX_SHADER, vs));
  gl.attachShader(p, compile(gl, gl.FRAGMENT_SHADER, fs));
  gl.bindAttribLocation(p, 0, 'aPos');
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u = {};
  const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) {
    const name = gl.getActiveUniform(p, i).name;
    u[name] = gl.getUniformLocation(p, name);
  }
  return { p, u };
}
function makeTex(gl, w, h, filter) {
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter || gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter || gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  if (w) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  return t;
}
function target(gl, w, h) {
  const tex = makeTex(gl, w, h);
  const fb = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  return { tex, fb, w, h };
}

/**
 * Quality tier from the GPU the browser reports:
 *  low  — software WebGL (hardware acceleration off, blocklisted driver, VMs). Every frame is drawn
 *         and then copied to the screen on the CPU, ~25 ms each whatever the size, so render rarely.
 *  high — discrete GPUs and Apple silicon: full resolution.
 *  mid  — everything else (Intel / AMD integrated, phone GPUs, unknown): capped resolution.
 * main.js also steps down a tier at runtime if the device still can't keep up.
 */
export function gpuTier(name) {
  if (/swiftshader|basic render|llvmpipe|softpipe|software|microsoft basic/i.test(name)) return 'low';
  if (/nvidia|geforce|quadro|rtx|gtx|radeon (rx|pro)|\brx ?\d{3,4}|arc\(tm\)|intel.*\barc\b|apple m\d/i.test(name)) return 'high';
  return 'mid';
}

export function createRenderer(canvas) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const dbg = gl.getExtension('WEBGL_debug_renderer_info');
  const gpuName = String(dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
  const tier = gpuTier(gpuName);

  const P = {
    bg: program(gl, VERT, BG),
    sprite: program(gl, SPRITE_V, SPRITE_F),
    flow: program(gl, VERT, FLOW),
    comp: program(gl, VERT, COMP)
  };

  const tri = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, tri);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  const useBuf = (b) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); };

  const FLOW_SIZE = 128;
  const flow = [target(gl, FLOW_SIZE, FLOW_SIZE), target(gl, FLOW_SIZE, FLOW_SIZE)];
  flow.forEach((f) => { gl.bindFramebuffer(gl.FRAMEBUFFER, f.fb); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); });
  let scenes = null; // { raw, cut } render targets
  const bgTex = { raw: makeTex(gl), cut: makeTex(gl) };
  const sprites = new Map(); // id → { raw: tex, cut: tex }
  let ping = 0;
  let W = 1, H = 1, dpr = 1;

  function upload(tex, src) {
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  }

  function setSize(w, h, d, rawBg, cutBg) {
    W = w; H = h; dpr = d;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    upload(bgTex.raw, rawBg);
    upload(bgTex.cut, cutBg);
    if (scenes) [scenes.raw, scenes.cut].forEach((t) => { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fb); });
    scenes = { raw: target(gl, canvas.width, canvas.height), cut: target(gl, canvas.width, canvas.height) };
  }

  /** register a sprite with raw + cut canvases (sprites are sampled unflipped) */
  function setSprite(id, rawCanvas, cutCanvas) {
    let s = sprites.get(id);
    if (!s) { s = { raw: makeTex(gl, 0, 0, gl.LINEAR), cut: makeTex(gl, 0, 0, gl.LINEAR) }; sprites.set(id, s); }
    for (const [k, c] of [['raw', rawCanvas], ['cut', cutCanvas]]) {
      gl.bindTexture(gl.TEXTURE_2D, s[k]);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    }
  }

  function drawScene(which, list, tick) {
    const t = scenes[which];
    gl.bindFramebuffer(gl.FRAMEBUFFER, t.fb);
    gl.viewport(0, 0, t.w, t.h);
    gl.useProgram(P.bg.p);
    useBuf(tri);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, bgTex[which]);
    gl.uniform1i(P.bg.u.uTex, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.useProgram(P.sprite.p);
    useBuf(quad);
    const u = P.sprite.u;
    gl.uniform2f(u.uRes, W, H);
    gl.uniform1i(u.uTex, 0);
    gl.uniform1f(u.uTick, tick);
    // vertex shader maps y-down px → NDC, so the composite's vUv lines up with the screen
    for (const s of list) {
      const tex = sprites.get(s.id);
      if (!tex) continue;
      gl.bindTexture(gl.TEXTURE_2D, tex[which]);
      gl.uniform2f(u.uCenter, s.x, s.y);
      gl.uniformMatrix2fv(u.uM, false, spriteMatrix(s));
      gl.uniform1f(u.uVis, s.vis == null ? 1 : s.vis);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
  }

  /**
   * frame({ list, tick, time, mouse:[u,v], vel:[du,dv], stamp, hold, wipe, wipeAt, boil })
   * list: sprites { id, x, y (px, y down), hw, hh (px, signed), rot, vis }
   */
  function frame(f) {
    if (!scenes) return;
    drawScene('raw', f.list, f.tick);
    drawScene('cut', f.list, f.tick);

    // flow
    const src = flow[ping], dst = flow[1 - ping];
    gl.bindFramebuffer(gl.FRAMEBUFFER, dst.fb);
    gl.viewport(0, 0, FLOW_SIZE, FLOW_SIZE);
    gl.useProgram(P.flow.p);
    useBuf(tri);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, src.tex);
    const fu = P.flow.u;
    gl.uniform1i(fu.uPrev, 0);
    gl.uniform2f(fu.uMouse, f.mouse[0], f.mouse[1]);
    gl.uniform2f(fu.uVel, f.vel[0], f.vel[1]);
    gl.uniform1f(fu.uAspect, W / H);
    gl.uniform1f(fu.uTime, f.time);
    gl.uniform1f(fu.uStamp, f.stamp);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    ping = 1 - ping;

    // composite
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(P.comp.p);
    const u = P.comp.u;
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, scenes.raw.tex); gl.uniform1i(u.uRaw, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, scenes.cut.tex); gl.uniform1i(u.uCut, 1);
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, dst.tex); gl.uniform1i(u.uFlow, 2);
    gl.activeTexture(gl.TEXTURE0);
    gl.uniform2f(u.uRes, canvas.width, canvas.height);
    gl.uniform1f(u.uCell, Math.round(Math.max(40, Math.min(96, W * 0.05)) * dpr));
    gl.uniform1f(u.uTick, f.tick);
    gl.uniform1f(u.uBoil, f.boil * dpr);
    gl.uniform2f(u.uMouse, f.mouse[0], f.mouse[1]);
    gl.uniform1f(u.uHold, f.hold);
    const fc = f.face || { x: -1e4, y: 0, r: 0 };
    gl.uniform3f(u.uFace, fc.x * dpr, (H - fc.y) * dpr, fc.r * dpr);
    gl.uniform2f(u.uWipeAt, f.wipeAt[0], f.wipeAt[1]);
    gl.uniform1f(u.uWipe, f.wipe);
    gl.activeTexture(gl.TEXTURE0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  return { setSize, setSprite, frame, tier, gpuName };
}
