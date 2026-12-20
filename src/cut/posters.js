// Static backgrounds for the two scenes. The character + scribbles are sprites on top.
//   RAW — pencil on a cutting mat.   CUT — the graded, finished frame.

export const C = {
  cream: '#F2E3C6', mustard: '#D4A017', maroon: '#7A2230', teal: '#1F5E5B',
  ink: '#1A1410', ochre: '#C46A1F', hi: '#FFF6E2', red: '#B0202A'
};

function rng(seed) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}

function makeCanvas(W, H, dpr) {
  const c = document.createElement('canvas');
  c.width = Math.round(W * dpr);
  c.height = Math.round(H * dpr);
  const ctx = c.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return [c, ctx];
}

export function drawRaw(W, H, dpr, face) {
  const [cv, ctx] = makeCanvas(W, H, dpr);
  const r = rng(412);
  ctx.fillStyle = C.cream;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(26,20,16,0.05)';
  for (let i = 0; i < (W * H) / 900; i++) ctx.fillRect(r() * W, r() * H, 1 + r() * 2, 1);
  ctx.lineWidth = 1;
  for (let x = 0; x < W; x += 200) {
    ctx.strokeStyle = 'rgba(31,94,91,0.05)';
    ctx.beginPath(); ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, H); ctx.stroke();
  }
  for (let y = 0; y < H; y += 200) {
    ctx.strokeStyle = 'rgba(31,94,91,0.05)';
    ctx.beginPath(); ctx.moveTo(0, y + 0.5); ctx.lineTo(W, y + 0.5); ctx.stroke();
  }
  // a pencil registration circle behind the head
  ctx.strokeStyle = 'rgba(26,20,16,0.09)';
  ctx.setLineDash([4, 7]);
  ctx.beginPath(); ctx.arc(face.x, face.y, face.r * 1.35, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.moveTo(face.x - face.r * 1.6, face.y); ctx.lineTo(face.x + face.r * 1.6, face.y);
  ctx.moveTo(face.x, face.y - face.r * 1.6); ctx.lineTo(face.x, face.y + face.r * 1.6);
  ctx.stroke();

  ctx.font = `400 ${Math.max(10, Math.min(13, W / 90))}px "JetBrains Mono", ui-monospace, monospace`;
  ctx.fillStyle = 'rgba(26,20,16,0.55)';
  if (W >= 600) ctx.fillText('BIN / RAW — take_01.MOV', Math.max(20, W * 0.05), H - 78);
  return cv;
}

export function drawCut(W, H, dpr, face) {
  const [cv, ctx] = makeCanvas(W, H, dpr);
  // the final cut is an inked take: near-black, like the reference's dark tabs
  ctx.fillStyle = '#1E1B18';
  ctx.fillRect(0, 0, W, H);
  const g = ctx.createRadialGradient(face.x, face.y, 0, face.x, face.y, Math.max(W, H) * 0.75);
  g.addColorStop(0, 'rgba(255,246,226,0.14)');
  g.addColorStop(1, 'rgba(26,20,16,0.32)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // halo disc behind the head
  ctx.fillStyle = 'rgba(212,160,23,0.9)';
  ctx.beginPath(); ctx.arc(face.x, face.y, face.r * 1.35, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1E1B18';
  ctx.beginPath(); ctx.arc(face.x, face.y, face.r * 1.27, 0, Math.PI * 2); ctx.fill();
  // crop marks
  ctx.strokeStyle = 'rgba(212,160,23,0.7)';
  ctx.lineWidth = 1.5;
  const m = Math.max(10, Math.min(W, H) * 0.025), k = 18;
  [[m, m, 1, 1], [W - m, m, -1, 1], [m, H - m, 1, -1], [W - m, H - m, -1, -1]].forEach(([x, y, sx, sy]) => {
    ctx.beginPath(); ctx.moveTo(x, y + sy * k); ctx.lineTo(x, y); ctx.lineTo(x + sx * k, y); ctx.stroke();
  });
  ctx.font = `400 ${Math.max(10, Math.min(13, W / 90))}px "JetBrains Mono", ui-monospace, monospace`;
  ctx.fillStyle = C.mustard;
  if (W >= 600) ctx.fillText('FINAL_CUT_v1.mp4', Math.max(20, W * 0.05), H - 78);
  return cv;
}
