/* La clessidra disegnata: vetro, telaio e sabbia che scende. Ogni <canvas class="cles"> della pagina è animato qui.
   Il tavolo si ridisegna spesso: i livelli si ricordano per nome (data-nome), così la sabbia continua a scorrere senza scatti */
const CL = { w: 100, h: 132, su: 17, giu: 109, collo: 63 }, CLESS_MAX = 6;
// Forma del vetro: metà larghezza a una data altezza
function vetroCl(y) { const d = Math.min(1, Math.abs(y - CL.collo) / (CL.giu - CL.collo)), k = Math.min(1, d / .66); return 2.1 + 28.5 * (1 - Math.cos(Math.PI * k)) / 2 * (d > .66 ? 1 - .13 * ((d - .66) / .34) ** 2 : 1) }
const VETRO_CL = [...Array(47)].map((_, i) => CL.su + i * 2);
function sagomaCl(c, da = CL.su, a = CL.giu, m = 0) {
  const l = VETRO_CL.filter(y => y > da && y < a); l.unshift(da); l.push(a); c.beginPath();
  l.forEach((y, i) => c[i ? 'lineTo' : 'moveTo'](50 - vetroCl(y) + m, y)); for (const y of l.reverse()) c.lineTo(50 + vetroCl(y) - m, y); c.closePath();
}
const sfumaCl = (c, col, x0, y0, x1, y1) => { const g = c.createLinearGradient(x0, y0, x1, y1); col.forEach((k, i) => g.addColorStop(i / (col.length - 1), k)); return g };
// Il telaio non cambia: si disegna una volta sola per misura e stile, poi si copia
const telaiCl = new Map();
function telaioCl(tipo, W, H) {
  const k = tipo + W; if (telaiCl.has(k)) return telaiCl.get(k);
  const x = CLESSIDRE_E[tipo] || CLESSIDRE_E.base, t = document.createElement('canvas'); t.width = W; t.height = H; const c = t.getContext('2d'); c.scale(W / CL.w, H / CL.h); c.lineJoin = c.lineCap = 'round';
  const [sc, md, ch, lu] = x.met, met = (y, h) => sfumaCl(c, [lu, ch, md, sc], 0, y, 0, y + h), lato = (a, b) => sfumaCl(c, [sc, ch, lu, md, sc], a, 0, b, 0), bordo = '#14060e';
  // riflessi del vetro
  c.save(); sagomaCl(c); c.clip(); c.lineWidth = 3.2; c.strokeStyle = '#ffffff70'; c.beginPath(); for (const [a, b] of [[24, 48], [80, 103]]) for (let y = a; y <= b; y += 2) c[y === a ? 'moveTo' : 'lineTo'](50 - vetroCl(y) + 6.5, y); c.stroke(); c.lineWidth = 1.6; c.strokeStyle = '#ffffff45'; c.beginPath(); for (const [a, b] of [[26, 40], [88, 104]]) for (let y = a; y <= b; y += 2) c[y === a ? 'moveTo' : 'lineTo'](50 + vetroCl(y) - 5, y); c.stroke(); c.restore();
  sagomaCl(c); c.lineWidth = 2.2; c.strokeStyle = x.vetro; c.stroke();
  // colonne
  for (const s of [-1, 1]) {
    const X = 50 + s * 39; c.lineWidth = 1.6; c.strokeStyle = bordo;
    if (x.forma === 'torti') { for (let y = 17; y < 109; y += 7.7) { c.beginPath(); c.ellipse(X, y + 3.8, 4.6, 4.6, 0, 0, 7); c.fillStyle = lato(X - 5, X + 5); c.fill(); c.stroke(); c.beginPath(); c.moveTo(X - 3.6, y + 5.8); c.lineTo(X + 3.6, y + 1.8); c.strokeStyle = sc; c.stroke(); c.strokeStyle = bordo } }
    else if (x.forma === 'rami') { for (const [f, l] of [[0, 4.6], [Math.PI, 3.4]]) { c.beginPath(); for (let y = 15; y <= 111; y += 2) c[y === 15 ? 'moveTo' : 'lineTo'](X + Math.sin(y / 9 + f) * 3.6, y); c.lineWidth = l + 2.4; c.strokeStyle = bordo; c.stroke(); c.lineWidth = l; c.strokeStyle = lato(X - 6, X + 6); c.stroke() } for (const y of [32, 58, 86]) { c.beginPath(); c.ellipse(X + s * 4, y, 5, 2.6, s * -.7, 0, 7); c.fillStyle = x.gemma; c.fill(); c.lineWidth = 1; c.strokeStyle = bordo; c.stroke() } }
    else if (x.forma === 'ossa') { for (const y of [17, 47.5, 78]) { c.beginPath(); c.roundRect(X - 2.6, y + 3, 5.2, 25, 2); for (const [a, b] of [[-3, 4], [3, 4], [-3, 27], [3, 27]]) { c.moveTo(X + a + 3.5, y + b); c.arc(X + a, y + b, 3.5, 0, 7) } c.stroke(); c.fillStyle = lato(X - 6, X + 6); c.fill() } }
    else { const l = x.forma === 'cristallo' ? 6.4 : 3.6; c.beginPath(); if (x.forma === 'cristallo') { c.moveTo(X, 13); c.lineTo(X + l, 30); c.lineTo(X + l * .6, 63); c.lineTo(X + l, 96); c.lineTo(X, 113); c.lineTo(X - l, 96); c.lineTo(X - l * .6, 63); c.lineTo(X - l, 30); c.closePath() } else c.rect(X - l, 14, l * 2, 98); c.fillStyle = lato(X - l, X + l); c.fill(); c.stroke();
      if (x.forma !== 'cristallo') for (const y of [23, 63, 103]) { c.beginPath(); c.ellipse(X, y, 6.2, y === 63 ? 6.2 : 3.6, 0, 0, 7); c.fillStyle = lato(X - 6, X + 6); c.fill(); c.stroke(); if (y === 63) { c.beginPath(); c.arc(X, y, 2.9, 0, 7); c.fillStyle = x.gemma; c.fill() } } }
  }
  // piatti
  c.lineWidth = 1.8; c.strokeStyle = bordo;
  const piatto = (y, h, m) => { c.beginPath(); c.roundRect(m, y, 100 - 2 * m, h, 3.5); c.fillStyle = met(y, h); c.fill(); c.stroke() };
  piatto(12, 6, 13); piatto(108, 6, 13); piatto(5, 8.5, 4);
  c.beginPath(); c.roundRect(2, 113, 96, 17, 5); c.fillStyle = met(113, 17); c.fill(); c.stroke(); c.beginPath(); c.roundRect(8, 116.5, 84, 10, 5); c.fillStyle = '#1b0a14'; c.fill();
  // cimasa
  c.fillStyle = met(0, 8);
  if (x.forma === 'cristallo' || x.forma === 'corona') { for (const [a, h] of [[14, 5], [32, 6], [50, 6], [68, 6], [86, 5]]) { c.beginPath(); c.moveTo(a - 7, 7); c.lineTo(a, 7 - h); c.lineTo(a + 7, 7); c.closePath(); c.fill(); c.stroke() } c.beginPath(); c.roundRect(4, 5.5, 92, 8, 3); c.fill(); c.stroke() }
  c.beginPath(); c.arc(50, 8.6, 5.4, 0, 7); c.fillStyle = met(3, 11); c.fill(); c.stroke(); c.beginPath(); c.arc(50, 8.6, 3.2, 0, 7); c.fillStyle = x.gemma; c.fill(); c.beginPath(); c.arc(49, 7.5, 1, 0, 7); c.fillStyle = '#fffc'; c.fill();
  if (telaiCl.size > 60) telaiCl.clear(); telaiCl.set(k, t); return t;
}
const ORE_CL = ['#ff9db0', '#ffb52e', '#cf86f5', '#5fdccb'];
const casoCl = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x) };
/* liv: sabbia raccolta sotto, da 0 a 6. In alto ne resta sempre un po', così continua a scendere.
   verso > 0: ne sta arrivando di nuova e il filo si fa più grosso */
function disegnaClessidra(cv, liv, t, verso = 0) {
  const c = cv.getContext('2d'), W = cv.width, H = cv.height, d = cv.dataset, x = CLESSIDRE_E[d.stile] || CLESSIDRE_E.base, S1 = SABBIE_E[d.sabbia] || SABBIE_E.base, [scu, med, chi] = S1.col;
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); c.setTransform(W / CL.w, 0, 0, H / CL.h, 0, 0);
  sagomaCl(c); c.fillStyle = sfumaCl(c, x.fondo, 0, CL.su, 0, CL.giu); c.fill();
  c.save(); sagomaCl(c, CL.su, CL.giu, 1.1); c.clip();
  const q = Math.max(0, Math.min(1, liv / CLESS_MAX)), alto = CL.collo - 7 - 33 * (1 - q * .82) ** .62, conca = 5.5 + 1.2 * Math.sin(t / 700), r = vetroCl(alto);
  const tinta = (y0, y1) => S1.arco ? sfumaCl(c, S1.arco.map((_, i, l) => l[(i + (t / 900 | 0)) % l.length]), 0, y0, 0, y1) : sfumaCl(c, [chi, med, scu], 0, y0, 0, y1);
  // sabbia in alto, con la conca al centro
  c.beginPath(); c.moveTo(50 - r - 2, alto); c.quadraticCurveTo(50 - r * .45, alto + conca * .35, 50, alto + conca); c.quadraticCurveTo(50 + r * .45, alto + conca * .35, 50 + r + 2, alto); c.lineTo(54, CL.collo + 1); c.lineTo(46, CL.collo + 1); c.closePath(); c.fillStyle = tinta(alto, CL.collo); c.fill(); c.lineWidth = 1.3; c.strokeStyle = chi; c.beginPath(); c.moveTo(50 - r, alto); c.quadraticCurveTo(50 - r * .45, alto + conca * .35, 50, alto + conca); c.quadraticCurveTo(50 + r * .45, alto + conca * .35, 50 + r, alto); c.stroke();
  // mucchio in basso
  const base = CL.giu + 1, cima = base - 5 - 36 * q ** .8, piede = base - 1 - 27 * q ** 1.15;
  c.beginPath(); c.moveTo(12, base); c.lineTo(12, piede + 2); c.quadraticCurveTo(38, piede - 1, 50, cima); c.quadraticCurveTo(62, piede - 1, 88, piede + 2); c.lineTo(88, base); c.closePath(); c.fillStyle = tinta(cima, base); c.fill(); c.lineWidth = 1.3; c.strokeStyle = chi; c.stroke();
  // grana: nel mucchio è ferma, in alto scivola verso il collo
  for (let i = 0; i < 46; i++) { const a = casoCl(i), b = casoCl(i + 60), y = cima + 3 + (base - cima) * b; c.fillStyle = i % 3 ? scu + '90' : chi + 'd0'; c.fillRect(18 + a * 64, y + Math.abs(a - .5) * 14, 1.5, 1.5) }
  for (let i = 0; i < 26; i++) { const p = (casoCl(i + 9) + t / 5200) % 1, y = alto + 4 + (CL.collo - alto - 4) * p, l = vetroCl(y) - 2; c.fillStyle = i % 3 ? scu + '90' : chi + 'd0'; c.fillRect(50 + (casoCl(i + 31) * 2 - 1) * l, y + (1 - p) * conca * .4, 1.5, 1.5) }
  // il filo che scende: una traccia chiara e i granelli che accelerano, poi rotolano sui fianchi
  const largo = verso > 0 ? 2.6 : 1.5, giu = cima - CL.collo + 1; c.fillStyle = med + 'b0'; c.fillRect(50 - largo / 2, CL.collo - 2, largo, giu);
  for (let i = 0; i < 15; i++) { const p = (i / 15 + t / 620) % 1; c.fillStyle = i % 2 ? chi : med; c.fillRect(49.2 + (casoCl(i + 80) * 2 - 1) * (.5 + 2.1 * p) * (verso > 0 ? 1.7 : 1), CL.collo + giu * p ** 1.7, 1.7, 2.3) }
  for (let i = 0; i < 12; i++) { const p = (casoCl(i + 40) + t / 900) % 1, s = i % 2 ? 1 : -1, X = s * p * 24; c.globalAlpha = 1 - p; c.fillStyle = chi; c.fillRect(50 + X, cima + (piede - cima) * Math.min(1, (p * 24 / 38) ** .8 * 1.25) - Math.sin(p * Math.PI * 3) ** 2 * 3 * (1 - p) - 1.4, 1.7, 1.7) } c.globalAlpha = 1;
  if (S1.luce) for (let i = 0; i < 7; i++) { const f = Math.sin(t / 420 + i * 2.1); if (f < .2) continue; const X = 24 + casoCl(i + 5) * 52, Y = cima + 7 + casoCl(i + 15) * (base - cima - 6); c.globalAlpha = f; c.fillStyle = '#fff'; c.fillRect(X - 2.6, Y - .5, 5.2, 1); c.fillRect(X - .5, Y - 2.6, 1, 5.2) } c.globalAlpha = 1;
  c.restore(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(telaioCl(CLESSIDRE_E[d.stile] ? d.stile : 'base', W, H), 0, 0); c.setTransform(W / CL.w, 0, 0, H / CL.h, 0, 0);
  // le quattro ore incastonate nella base
  const ore = d.ore || ''; for (let h = 0; h < 4; h++) { const X = 20 + h * 20, su = ore[h] === '1'; if (su) { c.globalAlpha = .45; c.beginPath(); c.arc(X, 121.5, 7, 0, 7); c.fillStyle = ORE_CL[h]; c.fill(); c.globalAlpha = 1 } c.beginPath(); c.arc(X, 121.5, 4.7, 0, 7); c.fillStyle = su ? ORE_CL[h] : '#4a3340'; c.fill(); if (su) { c.beginPath(); c.arc(X - 1.4, 120, 1.4, 0, 7); c.fillStyle = '#fffc'; c.fill() } }
}
const livelliCl = {}, tuttiCl = document.getElementsByClassName('cles'); let girandoCl = false, ultimoCl = 0;
const clessidra = (nome, liv, { stile, sabbia, ore = '', w = 44 } = {}) => `<canvas class="cles" data-nome="${nome}" data-liv="${liv}" data-stile="${stile || 'base'}" data-sabbia="${sabbia || 'base'}" data-ore="${ore}" data-w="${w}" width="${Math.round(w * Math.min(3, devicePixelRatio || 1))}" height="${Math.round(w * 1.32 * Math.min(3, devicePixelRatio || 1))}" aria-hidden="true"></canvas>`;
function passaCl(ora, dt) {
  for (const cv of tuttiCl) {
    const d = cv.dataset, k = d.nome, a = +d.liv; let l = livelliCl[k] ?? a; const v = a - l;
    if (dt) { const q = cv.getBoundingClientRect(); if (q.bottom < 0 || q.top > innerHeight) continue }
    l = ridotto() || Math.abs(v) < .02 ? a : l + v * Math.min(1, dt / 420); livelliCl[k] = l; disegnaClessidra(cv, l, ridotto() ? 300 : ora, v > .05 ? 1 : 0);
  }
}
// Da chiamare dopo aver messo una clessidra nella pagina: la disegna subito e tiene acceso il movimento finché ce n'è una
function muoviClessidre() {
  passaCl(performance.now(), 0); if (girandoCl || ridotto()) return; girandoCl = true; ultimoCl = performance.now();
  const f = ora => { if (!tuttiCl.length || ridotto()) { girandoCl = false; return } requestAnimationFrame(f); const dt = ora - ultimoCl; if (dt < (document.body.classList.contains('leggero') ? 64 : 30)) return; ultimoCl = ora; passaCl(ora, Math.min(200, dt)) }; requestAnimationFrame(f);
}
