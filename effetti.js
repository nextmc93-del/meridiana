// Effetti visivi: un solo canvas per le particelle, più copie delle carte che volano, si girano e si frantumano.
const strato = document.createElement('div'), tela = document.createElement('canvas'); strato.id = 'fx'; tela.id = 'tela'; document.body.append(strato, tela);
const pen = tela.getContext('2d'), polvere = []; let quadro = 0, ultimo = 0, clima = -1;
const sistemaCalmo = matchMedia('(prefers-reduced-motion: reduce)');
const ridotto = () => S?.anim ? S.anim === 2 : sistemaCalmo.matches && !window.MeridianaApp; // 0 segue il dispositivo, 1 sempre, 2 mai. Nell'app Android no: lì il risparmio energetico le spegnerebbe tutte
const aggiornaMoto = () => document.body.classList.toggle('fermo', ridotto());
sistemaCalmo.addEventListener('change', () => aggiornaMoto());
const ritmo = ms => ms * (S?.rapido ? .55 : 1);
const caso = (a, b) => a + Math.random() * (b - a);
const TINTE = [['#ffd0c2', '#ff8fa0', '#fff1c4'], ['#ffc53d', '#ff6a2b', '#fff7cf'], ['#ff9fc0', '#ffb06b', '#c86bd6'], ['#8fe6d8', '#c9ff9a', '#5fb7c9']];
function misura() { const d = Math.min(1.5, devicePixelRatio || 1); tela.width = innerWidth * d; tela.height = innerHeight * d; pen.setTransform(d, 0, 0, d, 0, 0) }
addEventListener('resize', misura); misura();
function particella(p) { if (polvere.length < 600) polvere.push({ vx: 0, vy: 0, g: 0, a: 0, r: 0, vr: 0, attr: .98, f: 'o', o: 1, ...p, m: p.v }); if (!quadro) { ultimo = performance.now(); quadro = requestAnimationFrame(muovi) } }
function muovi(ora) {
  const dt = Math.max(0, Math.min(.04, (ora - ultimo) / 1000)); ultimo = ora; pen.clearRect(0, 0, innerWidth, innerHeight);
  if (clima >= 0 && !ridotto() && !document.hidden && Math.random() < dt * 5) aria();
  for (let i = polvere.length; i--;) {
    const p = polvere[i]; p.v -= dt; if (p.v <= 0) { polvere.splice(i, 1); continue }
    const k = p.v / p.m; p.vy += p.g * dt; p.vx *= p.attr ** (dt * 60); p.vy *= p.attr ** (dt * 60); p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
    pen.globalAlpha = p.o * (p.f === 'c' ? Math.sin(k * Math.PI) : Math.min(1, k * 2)); pen.fillStyle = pen.strokeStyle = p.c;
    if (p.f === 'a') { pen.lineWidth = 7 * k + .5; pen.beginPath(); pen.arc(p.x, p.y, p.s * (1 - k * k * k), 0, 7); pen.stroke() }
    else if (p.f === 's') { pen.lineWidth = p.s * k + .4; pen.beginPath(); pen.moveTo(p.x, p.y); pen.lineTo(p.x - p.vx * .045, p.y - p.vy * .045); pen.stroke() }
    else if (p.f === 't' || p.f === 'p') { pen.save(); pen.translate(p.x, p.y); pen.rotate(p.r); pen.beginPath(); if (p.f === 't') { pen.moveTo(-p.s, p.s * .7); pen.lineTo(p.s, p.s * .3); pen.lineTo(0, -p.s) } else pen.ellipse(0, 0, p.s, p.s * .5 * Math.abs(Math.cos(p.r * 1.7)) + .6, 0, 0, 7); pen.fill(); pen.restore() }
    else { pen.beginPath(); pen.arc(p.x, p.y, p.s * (p.f === 'c' ? 1 : k), 0, 7); pen.fill() }
  }
  pen.globalAlpha = 1; quadro = polvere.length || clima >= 0 ? requestAnimationFrame(muovi) : 0;
}
// Aria dell'ora in corso: petali, braci, pulviscolo, lucciole
function aria() {
  const W = innerWidth, H = innerHeight, c = TINTE[clima][Math.random() * 3 | 0];
  if (clima === 0) particella({ x: caso(0, W), y: -10, vx: caso(-30, 10), vy: caso(35, 60), attr: 1, v: 9, s: caso(4, 7), c, f: 'p', vr: caso(-2, 2), o: .75 });
  if (clima === 1) particella({ x: caso(0, W), y: H + 5, vx: caso(-14, 14), vy: caso(-110, -50), attr: 1, v: 5, s: caso(1.5, 3.5), c, o: .85 });
  if (clima === 2) particella({ x: caso(0, W), y: caso(0, H), vx: caso(8, 26), vy: caso(-8, 8), attr: 1, v: 5, s: caso(1.5, 4), c, f: 'c', o: .5 });
  if (clima === 3) particella({ x: caso(0, W), y: caso(H * .1, H), vx: caso(-14, 14), vy: caso(-16, 4), attr: 1, v: 4, s: caso(1.5, 3), c: '#c9ff9a', f: 'c', o: .8 });
}
function impostaClima(k) { clima = ridotto() ? -1 : k; if (clima >= 0 && !quadro) { ultimo = performance.now(); quadro = requestAnimationFrame(muovi) } }
function scoppio(x, y, col, { n = 20, vel = 260, f = 'o', g = 300, vita = .7, s = 4, su = 0, largo = 0 } = {}) {
  if (ridotto()) return;
  for (let i = 0; i < n; i++) { const a = caso(0, 6.28), w = vel * caso(.25, 1); particella({ x: x + caso(-largo, largo), y: y + caso(-largo, largo), vx: Math.cos(a) * w, vy: Math.sin(a) * w - su, g, v: vita * caso(.5, 1.1), s: s * caso(.5, 1.3), c: col[i % col.length], f, r: caso(0, 6), vr: caso(-9, 9) }) }
}
const anello = (x, y, c, s = 90, v = .5) => { if (!ridotto()) particella({ x, y, c, s, v, f: 'a' }) };
const posto = x => { if (!x) return null; const r = x.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, l: r.left, t: r.top } };
const muta = (x, k, ms, o = {}) => !x ? Promise.resolve() : x.animate(k, { duration: Math.max(1, ridotto() ? 1 : ritmo(ms)), easing: 'ease-out', ...o }).finished.catch(() => { });
function copia(x, r = posto(x)) { const c = x.cloneNode(true); for (const k of ['data-u', 'data-mano', 'id']) c.removeAttribute(k); c.classList.remove('punta', 'pronta', 'bers', 'sel'); c.inert = true; c.style.cssText = `position:fixed;left:${r.l}px;top:${r.t}px;width:${r.w}px;height:${r.h}px;margin:0;transform:none;visibility:visible`; strato.append(c); return c }
const scuoti = (forza = 6) => { const t = $('.tavolo'); if (t && !ridotto()) t.animate([0, 1, -.8, .55, -.3, 0].map((k, i) => ({ transform: `translate(${k * forza * .5}px,${(i % 2 ? .3 : -.25) * k * forza}px)` })), { duration: 280 }) };
function lampo(col, o = .3) { if (ridotto()) return; const d = document.createElement('i'); d.className = 'lampo'; d.style.background = col; strato.append(d); d.animate([{ opacity: o }, { opacity: 0 }], { duration: 380 }).onfinish = () => d.remove() }
// La carta si spacca in schegge irregolari
function frantuma(x, casa) {
  if (ridotto() || !x) return Promise.resolve(); const r = posto(x), C = 3, R = 4, P = [];
  for (let j = 0; j <= R; j++) for (let i = 0; i <= C; i++) P.push([(i + (i % C ? caso(-.3, .3) : 0)) / C * 100, (j + (j % R ? caso(-.3, .3) : 0)) / R * 100]);
  const fine = [];
  for (let j = 0; j < R; j++) for (let i = 0; i < C; i++) {
    const q = [j * (C + 1) + i, j * (C + 1) + i + 1, (j + 1) * (C + 1) + i + 1, (j + 1) * (C + 1) + i].map(k => P[k]), c = copia(x, r), cx = (i + .5) / C - .5, cy = (j + .5) / R - .5;
    c.style.clipPath = `polygon(${q.map(p => `${p[0]}% ${p[1]}%`).join()})`; c.style.transformOrigin = `${(cx + .5) * 100}% ${(cy + .5) * 100}%`; c.style.boxShadow = 'none';
    const dx = cx * r.w * caso(1.4, 2.8), dy = cy * r.h * caso(1, 1.8), a = caso(-150, 150);
    const k = c.animate([{ transform: 'none', opacity: 1, filter: 'brightness(2.4)' }, { transform: `translate(${dx * .6}px,${dy * .6 - 14}px) rotate(${a * .35}deg)`, opacity: 1, filter: 'brightness(1)', offset: .35 }, { transform: `translate(${dx * 1.3}px,${dy + 130}px) rotate(${a}deg) scale(.6)`, opacity: 0, filter: 'brightness(.7)' }], { duration: ritmo(caso(650, 900)), easing: 'cubic-bezier(.2,.6,.5,1)' });
    fine.push(k.finished.catch(() => { }).then(() => c.remove()));
  }
  scoppio(r.x, r.y, TINTE[casa], { n: 34, vel: 330, f: 't', s: 6, largo: r.w * .3 }); scoppio(r.x, r.y, ['#fff', ...TINTE[casa]], { n: 16, vel: 420, f: 's', g: 0, vita: .4 }); anello(r.x, r.y, TINTE[casa][0], r.w);
  return Promise.all(fine);
}
// Segno del fendente, diverso per Casa
function fendente(x, y, casa, dim) {
  if (ridotto()) return; const s = document.createElement('div'), t = TINTE[casa]; s.className = 'fendente'; s.style.cssText = `left:${x}px;top:${y}px;width:${dim}px;height:${dim}px`;
  const lama = '<path d="M-90 40Q0-34 92-46Q6-8-90 40Z"/>';
  s.innerHTML = `<svg viewBox="-100 -100 200 200" fill="${t[0]}" stroke="#fff" stroke-width="3">${[`<g>${lama}</g>`, `<g transform="translate(0 -28)">${lama}</g>${lama}<g transform="translate(0 28)">${lama}</g>`, `${lama}<g transform="scale(-1 1)">${lama}</g>`, `<g transform="rotate(-38)">${lama}</g><g transform="rotate(-38) translate(0 34) scale(.8)">${lama}</g>`][casa]}</svg>`;
  strato.append(s); s.animate([{ clipPath: 'inset(0 100% 0 0)', opacity: 1 }, { clipPath: 'inset(0 0 0 0)', opacity: 1, offset: .35 }, { clipPath: 'inset(0 0 0 60%)', opacity: 0 }], { duration: ritmo(380) }).onfinish = () => s.remove();
}
// Carica, slancio, impatto e ritorno. "ferma": l'insidia blocca il colpo a metà strada
async function assalto(a, b, casa, { ferma = false, forza = 100, diretto = false } = {}) {
  if (!a || !b) return; const A = posto(a), B = posto(b), g = copia(a), dx = B.x - A.x, dy = (B.y - A.y) * (diretto ? .9 : .72), ang = Math.max(-16, Math.min(16, dx / 26)) * (dy > 0 ? -1 : 1);
  a.style.visibility = 'hidden';
  await muta(g, [{ transform: 'none' }, { transform: `translate(${-dx * .08}px,${-dy * .14}px) scale(1.14) rotate(${-ang * .4}deg)` }], 230, { fill: 'forwards' });
  suona('attacco'); // il fendente arriva insieme all'impatto
  const k = ferma ? .5 : 1, meta = `translate(${dx * k}px,${dy * k}px) scale(1.1) rotate(${ang}deg)`; let vivo = !ridotto();
  const scia = () => { if (!vivo) return; const q = posto(g); scoppio(q.x, q.y, TINTE[casa], { n: 4, vel: 60, g: 0, vita: .4, s: 6, largo: q.w * .3 }); requestAnimationFrame(scia) }; scia();
  await muta(g, [{ transform: `translate(${-dx * .08}px,${-dy * .14}px) scale(1.14) rotate(${-ang * .4}deg)` }, { transform: meta }], 170, { easing: 'cubic-bezier(.7,0,1,.6)', fill: 'forwards' }); vivo = false;
  if (ferma) { suona('parata'); const q = posto(g); anello(q.x, q.y, '#fff', 120); scoppio(q.x, q.y, ['#fff', '#ffd98a'], { n: 24, f: 's', g: 0, vel: 380, vita: .4 }) }
  else {
    suona('colpo'); fendente(B.x, B.y, casa, Math.max(150, B.w * 1.5)); scoppio(B.x, B.y, ['#fff', ...TINTE[casa]], { n: 30, vel: 520, f: 's', g: 200, vita: .45, s: 4 }); anello(B.x, B.y, '#fff', 110, .35); scuoti(Math.min(16, 5 + forza / 26));
    muta(b, [{ transform: 'none', filter: 'brightness(2.6)' }, { transform: `translate(${dx * .06}px,${dy * .07}px) rotate(${ang * .5}deg)`, filter: 'brightness(1.5)', offset: .3 }, { transform: 'none', filter: 'none' }], 340);
  }
  await muta(g, [{ transform: meta }, { transform: meta, offset: .22 }, { transform: 'none' }], 360, { easing: 'ease-in-out', fill: 'forwards' });
  g.remove(); a.style.visibility = '';
}
// Un globo di luce viaggia da un punto all'altro
function dardo(da, a, col, ms = 380) {
  if (ridotto() || !da || !a) return Promise.resolve(); const d = ritmo(ms), t0 = performance.now(), cx = (da.x + a.x) / 2 + (da.y - a.y) * .3, cy = (da.y + a.y) / 2 + (a.x - da.x) * .3; setTimeout(() => suona('dardo'), ritmo(170)); // il suono si chiude quando il globo arriva
 
  return new Promise(ok => { const passo = t => { const k = Math.max(0, Math.min(1, (t - t0) / d)), e = k * k, x = (1 - e) ** 2 * da.x + 2 * (1 - e) * e * cx + e * e * a.x, y = (1 - e) ** 2 * da.y + 2 * (1 - e) * e * cy + e * e * a.y; particella({ x, y, v: .12, s: 13, c: '#fff' }); scoppio(x, y, col, { n: 4, vel: 70, g: 0, vita: .45, s: 7 }); k < 1 ? requestAnimationFrame(passo) : ok() }; requestAnimationFrame(passo) });
}
// Una carta vola da un riquadro al suo posto e ci cade sopra
async function atterra(x, da, casa, piatto) {
  if (!x || !da || ridotto()) return; const r = posto(x), g = copia(x, r); x.style.visibility = 'hidden';
  if (!piatto) setTimeout(() => suona('evoca'), ritmo(230));
  const k = da.w / r.w; await muta(g, [{ transform: `translate(${da.x - r.x}px,${da.y - r.y}px) scale(${k})` }, { transform: `translate(${(da.x - r.x) * .25}px,${(da.y - r.y) * .25 - 34}px) scale(1.25) rotate(-5deg)`, offset: .62 }, { transform: 'none' }], piatto ? 280 : 430, { easing: 'ease-in' });
  g.remove(); x.style.visibility = ''; if (piatto) return suona('gioca');
  scoppio(r.x, r.y + r.h * .45, ['#fdeee0', ...TINTE[casa]], { n: 18, vel: 200, g: 60, vita: .5, s: 5, largo: r.w * .35 });
}
// Il sigillo si spezza e la carta si gira
async function apertura(vecchia, x, casa) {
  if (!x || ridotto()) return; const r = posto(x); x.style.visibility = 'hidden';
  if (vecchia) { const g = copia(vecchia, r); await muta(g, [0, -1.5, 2, -2.5, 3, 0].map((a, i) => ({ transform: `rotate(${a}deg) scale(${1 + i * .02})`, filter: `brightness(${1 + i * .22})` })), 300); suona('risveglio'); await muta(g, [{ transform: 'scaleX(1.1)', filter: 'brightness(2)' }, { transform: 'scaleX(0)', filter: 'brightness(3)' }], 110, { easing: 'ease-in' }); g.remove() } else suona('risveglio');
  x.style.visibility = ''; anello(r.x, r.y, '#fff3c9', r.w * 1.2, .6); anello(r.x, r.y, TINTE[casa][1], r.w * .8, .45);
  scoppio(r.x, r.y, ['#ffd98a', ...TINTE[casa]], { n: 26, vel: 300, f: 't', s: 5, g: 240 }); scoppio(r.x, r.y, ['#fff3c9'], { n: 14, vel: 360, f: 's', g: 0, vita: .5 });
  await muta(x, [{ transform: 'scaleX(0) scaleY(1.1)', filter: 'brightness(3)' }, { transform: 'scale(1.12)', filter: 'brightness(1.4)', offset: .55 }, { transform: 'none', filter: 'none' }], 300);
}
function raggi(casa) { return `<svg class="raggi" viewBox="-100 -100 200 200" aria-hidden="true" fill="${TINTE[casa][2]}">${[...Array(14)].map((_, i) => `<path d="M0 0L-9-100H9Z" transform="rotate(${i * 360 / 14})" opacity="${i % 2 ? .5 : .25}"/>`).join('')}</svg>` }
/* Festa per la vittoria: due cannoni dagli angoli in basso, poi una pioggia leggera. Ha una tela propria, che sta sopra le finestre */
const COLORI_FESTA = [['#ffd98a', '#b57722'], ['#fff3d0', '#c9a868'], ['#ff7f8f', '#a02a48'], ['#8fe8dc', '#2b8078'], ['#c9a0ff', '#6c3fa8'], ['#ffab5c', '#b3541a']];
let festa = null;
function festeggia(piena = true) {
  contaPremio(); if (ridotto()) return; festa?.fine(); suona('festa');
  const t = document.createElement('canvas'), c = t.getContext('2d'), d = Math.min(1.5, devicePixelRatio || 1), W = innerWidth, H = innerHeight, P = [], k = Math.min(1.5, Math.max(.8, W / 520));
  t.id = 'festa'; t.setAttribute('aria-hidden', 'true'); t.width = W * d; t.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
  if (t.showPopover) { t.popover = 'manual'; document.body.append(t); t.showPopover() } else finestra.append(t);
  const pezzo = o => P.push({ t: 0, col: COLORI_FESTA[Math.random() * 6 | 0], s: caso(.75, 1.35) * k, f: Math.random() < .12 ? 'nastro' : Math.random() < .14 ? 'sole' : Math.random() < .25 ? 'tondo' : 'foglio', r: caso(0, 6.3), vr: caso(-3, 3), g: caso(0, 6.3), vg: caso(5, 13) * (Math.random() < .5 ? 1 : -1), o: caso(0, 6.3), w: caso(1.5, 3.5), ...o });
  const spara = n => { for (const l of [0, 1]) for (let i = 0; i < n; i++) { const a = caso(.98, 1.46), v = H * 1.62 * caso(.35, 1); pezzo({ x: l ? W + 6 : -6, y: H * .93, vx: Math.cos(a) * v * (l ? -1 : 1) * Math.min(1, W / H * 1.35), vy: -Math.sin(a) * v }) } };
  const eventi = piena ? [[0, () => spara(62)], [.16, () => spara(34)], [1.1, () => spara(30)], ...[...Array(26)].map((_, i) => [1.3 + i * .07, () => { for (let j = 0; j < 2; j++) pezzo({ x: caso(0, W), y: -16, vx: caso(-20, 20), vy: caso(40, 120) }) }])] : [[0, () => spara(44)]];
  let prima = performance.now(), passato = 0, quadro = 0;
  const giro = ora => {
    const dt = Math.min(.04, Math.max(0, (ora - prima) / 1000)); prima = ora; passato += dt; while (eventi.length && eventi[0][0] <= passato) eventi.shift()[1](); c.clearRect(0, 0, W, H);
    for (let i = P.length; i--;) {
      const p = P[i], a = Math.exp(-1.6 * dt); p.t += dt; p.vx *= a; p.vy = p.vy * a + 250 * dt; p.x += (p.vx + Math.sin(p.t * p.w + p.o) * 34) * dt; p.y += p.vy * dt; p.r += p.vr * dt; p.g += p.vg * dt;
      if (p.y > H + 60 || p.t > 7) { P.splice(i, 1); continue }
      const q = Math.cos(p.g), s = p.s; c.globalAlpha = p.t > 6 ? 7 - p.t : 1; c.fillStyle = c.strokeStyle = p.col[q > 0 ? 0 : 1]; c.save(); c.translate(p.x, p.y); c.rotate(p.r);
      if (p.f === 'nastro') { c.lineWidth = 3.4 * s; c.lineCap = 'round'; c.beginPath(); for (let j = 0; j < 13; j++) c.lineTo(Math.sin(j * .85 + p.g * .5) * 5.5 * s, (j - 6) * 3.6 * s); c.stroke() }
      else {
        c.scale(Math.abs(q) * .92 + .08, 1); c.beginPath();
        if (p.f === 'tondo') c.arc(0, 0, 4.6 * s, 0, 7); else if (p.f === 'sole') for (let j = 0; j < 16; j++) { const b = j * Math.PI / 8, z = (j % 2 ? 3.6 : 7.6) * s; c.lineTo(Math.cos(b) * z, Math.sin(b) * z) } else c.rect(-4 * s, -6.5 * s, 8 * s, 13 * s);
        c.fill(); if (q > .82 && p.f !== 'tondo') { c.globalAlpha *= (q - .82) * 3.4; c.fillStyle = '#fff'; c.fill() } // luccica quando è di piatto
      }
      c.restore();
    }
    c.globalAlpha = 1; if (P.length || eventi.length) quadro = requestAnimationFrame(giro); else festa?.fine();
  };
  festa = { fine() { cancelAnimationFrame(quadro); t.remove(); festa = null } }; quadro = requestAnimationFrame(giro);
}
finestra.addEventListener('close', () => festa?.fine());
// I granelli vinti salgono da zero al totale
function contaPremio() {
  if ($('.guadagnati', finestra)) setTimeout(() => suona('granelli'), 1100);
  const b = $('.guadagnati b', finestra), n = parseInt(b?.textContent.replace('+', '')); if (!n || ridotto()) return; const t0 = performance.now() + 350;
  const f = t => { const k = Math.max(0, Math.min(1, (t - t0) / 900)); b.textContent = '+' + Math.round(n * (1 - (1 - k) ** 3)); if (k < 1 && b.isConnected) requestAnimationFrame(f) }; f(0);
}
