const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const vista = $('#vista'), finestra = $('#finestra');
const TIPI = { creatura: 'Creatura', strategia: 'Strategia', insidia: 'Insidia', arena: 'Arena' };
const QUANDO = { attack: 'Si attiva quando subisci un attacco', direct: 'Si attiva su un attacco diretto', open: 'Si attiva su un Risveglio nemico', death: 'Si attiva quando perdi una creatura' };

/* Musica, volumi e animazioni */
const comandi = () => `<label class="volume">Musica <input type="range" id="v-musica" min="0" max="100" step="5" value="${S.musica}"></label><label class="volume">Effetti <input type="range" id="v-effetti" min="0" max="100" step="5" value="${S.effetti}"></label>
  <button class="tasto vuoto" data-anim>Animazioni: ${ridotto() ? 'ridotte' : 'complete'}</button><button class="tasto vuoto" data-rapido>Velocità: ${S.rapido ? 'rapida' : 'normale'}</button>${puoPieno() && !pienoNegato ? `<button class="tasto vuoto" data-pieno>${ePieno() ? 'Esci dallo schermo intero' : 'Schermo intero'}</button>` : ''}`;
// Schermo intero: parte al primo tocco e non ritorna da solo se il giocatore ne esce. Dove il browser non lo permette il pulsante non c'è
const radice = document.documentElement, puoPieno = () => !!(radice.requestFullscreen && document.fullscreenEnabled !== false || radice.webkitRequestFullscreen), ePieno = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
let pienoNegato = false;
async function schermoIntero() { try { await (radice.requestFullscreen ? radice.requestFullscreen({ navigationUI: 'hide' }) : radice.webkitRequestFullscreen()) } catch { pienoNegato = true } disegnaPieno() }
function disegnaPieno() { for (const b of $$('[data-pieno]')) { b.hidden = !puoPieno() || pienoNegato; b.setAttribute('aria-pressed', ePieno()); b.setAttribute('aria-label', ePieno() ? 'Esci dallo schermo intero' : 'Schermo intero'); if (b.classList.contains('tasto')) b.textContent = ePieno() ? 'Esci dallo schermo intero' : 'Schermo intero' } }
document.addEventListener('click', e => {
  if (e.target.closest('[data-pieno]')) { if (ePieno()) { S && (S.finestra = true, salva()); (document.exitFullscreen || document.webkitExitFullscreen).call(document) } else { S && (S.finestra = false, salva()); schermoIntero() } return }
  if (!ePieno() && puoPieno() && !pienoNegato && S && !S.finestra && matchMedia('(pointer:coarse)').matches) schermoIntero();
}, true);
let eraPieno = false;
for (const t of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(t, () => { if (eraPieno && !ePieno() && S) S.finestra = true; eraPieno = ePieno(); disegnaPieno() }); // uscito con il gesto Indietro
let primaMusica = 60;
function disegnaNota() { const b = $('#nota'); b.hidden = !S; if (S) { b.setAttribute('aria-pressed', S.musica > 0); b.title = S.musica ? 'Spegni la musica' : 'Accendi la musica' } }
$('#nota').addEventListener('click', () => { if (S.musica) { primaMusica = S.musica; S.musica = 0 } else S.musica = primaMusica; salva(); regolaVolumi(); disegnaNota() });
document.addEventListener('input', e => { const k = { 'v-musica': 'musica', 'v-effetti': 'effetti' }[e.target.id]; if (k) { S[k] = +e.target.value; regolaVolumi(); disegnaNota() } });
document.addEventListener('change', e => { if (/^v-/.test(e.target.id)) { salva(); if (e.target.id === 'v-effetti') suona('bene') } });
document.addEventListener('click', e => {
  const a = e.target.closest('[data-anim]'), r = e.target.closest('[data-rapido]'); if (!a && !r) return;
  if (a) { S.anim = ridotto() ? 1 : 2; aggiornaMoto(); impostaClima(document.body.dataset.vista === 'duello' ? V.ora : -1); a.textContent = `Animazioni: ${ridotto() ? 'ridotte' : 'complete'}` }
  if (r) { S.rapido = !S.rapido; r.textContent = `Velocità: ${S.rapido ? 'rapida' : 'normale'}` }
  salva();
});

/* Carte */
const ICONA = {
  spada: '<svg class="ic" viewBox="0 0 20 20" aria-hidden="true"><path d="M18 1L16 7L8.5 14.5L5.5 11.5L13 4ZM3 11L9 17L7.5 18.500L5.6 16.600L3 19L1 17L3.4 14.400L1.5 12.500Z"/></svg>',
  scudo: '<svg class="ic" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1L18 4V10C18 15 14 18 10 19.500C6 18 2 15 2 10V4Z"/></svg>'
};
// La rarità si riconosce dalla forma, non solo dal colore
const FORMA = ['', '<circle cx="10" cy="10" r="5.5"/>', '<path d="M10 2L18 10L10 18L2 10Z"/>', '<path d="M10 1L12.6 7.200L19 7.700L14 12L15.7 18.500L10 15L4.3 18.500L6 12L1 7.700L7.4 7.200Z"/>', '<path d="M10 0L12.5 7.500L20 10L12.5 12.500L10 20L7.5 12.500L0 10L7.5 7.500Z"/><path d="M4 4L8 6L6 8ZM16 4L14 8L12 6ZM4 16L6 12L8 14ZM16 16L12 14L14 12Z"/>', '<path d="M1 16L0 5L5.5 9L10 1L14.5 9L20 5L19 16ZM1 17.500H19V20H1Z"/>', '<path fill-rule="evenodd" d="M10-1L13 3L18 2L17 7L21 10L17 13L18 18L13 17L10 21L7 17L2 18L3 13L-1 10L3 7L2 2L7 3ZM10 5L15 10L10 15L5 10Z"/><circle cx="10" cy="10" r="2"/>'];
const gemma = r => `<svg class="gemma g${r}" viewBox="-2 -2 24 24" role="img" aria-label="${RARITA[r]}">${FORMA[r]}</svg>`;
const mecDi = c => Object.keys(MECCANICHE).filter(m => c.effetti?.some(e => e.nome.split(' e ').includes(m)));
const evidenzia = t => t.replace(/^(Quando [^:]+):/, '<strong>$1:</strong>').replace(/(Scegli|Rinuncia):/g, '<strong>$1:</strong>').replace(' oppure ', ' <strong>oppure</strong> ');
// Un effetto per riga: nome, momento in cui scatta, cosa fa
const righeEffetti = c => c.effetti.map(e => `<span class="eff"><strong>${e.nome}</strong>${e.quando ? ` <i class="quando">(${e.quando})</i>` : ''}<strong>:</strong> ${e.testo}</span>`).join('');
// I rintocchi di viaggio, sempre in alto a sinistra: un piccolo quadrante con uno spicchio per rintocco. In campo si spengono quelli già suonati
const arco = (a, b, r) => { const p = g => { const t = (g - 90) * Math.PI / 180; return (50 + r * Math.cos(t)).toFixed(1) + ' ' + (50 + r * Math.sin(t)).toFixed(1) }; return `M${p(a)}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${p(b)}` };
function quadranteR(n, tot = n) {
  tot = Math.max(n, tot); const passo = 360 / tot, vuoto = 10;
  const spicchi = tot < 2 ? `<circle class="${tot ? 'on' : ''}" cx="50" cy="50" r="38"/>` : [...Array(tot)].map((_, i) => `<path class="${i >= tot - n ? 'on' : ''}" d="${arco(i * passo + vuoto, (i + 1) * passo - vuoto, 38)}"/>`).join('');
  return `<svg class="quadranteR" viewBox="0 0 100 100" role="img" aria-label="Viaggio ${n}"><circle class="cassa" cx="50" cy="50" r="48"/><g class="spicchi">${spicchi}</g><text x="50" y="52">${n}</text></svg>`;
}
const STELLA = '<svg class="ic" viewBox="0 0 20 20" aria-label="Costellazione"><path d="M10 0L12.4 7.600L20 10L12.4 12.400L10 20L7.6 12.400L0 10L7.6 7.600Z"/></svg>';
// Il segno in alto a sinistra di ogni carta: i rintocchi per le creature, la stella per le Costellazioni, il simbolo del tipo per le altre
const distintivo = c => c.tipo === 'creatura' ? `<span class="attesaN">${c.stella ? STELLA : quadranteR(c.r)}</span>` : segnoTipo(c.tipo);
const testoCarta = c => (c.stella ? `<strong>Unione:</strong> ${c.materiali}.<br>` : '') + testoBase(c);
const testoBase = c => c.tipo === 'arena' ? `<strong>Bonus arena:</strong> ${c.bonusArena}<br><strong>Bonus possessore:</strong> ${c.bonusPossessore}` : (c.kw ? `<strong>${PAROLE[c.kw][0]}.</strong> ` : '') + (c.effetti ? righeEffetti(c) : evidenzia(c.testo));
const espansione = c => ESPANSIONI[(c.serie || 1) - 1];
// Pellicola olografica: il disegno sta tutto nel CSS, qui solo gli strati. Rara: iride e luce. Epica: anche polvere. Leggendaria e mitica: anche stelle
const olografia = r => r > 2 ? `<span class="olo o${r}" aria-hidden="true"><i class="iride"></i>${r > 3 ? '<i class="polvere"></i>' : ''}${r > 4 ? '<i class="stelle"></i>' : ''}<i class="luce"></i></span>` : '';
// Carta in formato standard, 63 × 88 mm. Tutte le misure interne seguono la larghezza, quindi la carta è identica a ogni dimensione
const breve = n => n.split(',')[0]; // sulle carte piccole il titolo delle leggendarie si omette
// Il disegno di stelle di ogni archetipo: punti e linee su una griglia 100x100
const FIGURE_CIELO = {
  custodi: ['50,8 84,20 80,58 50,92 20,58 16,20', '0-1-2-3-4-5-0 0-3'], stormo: ['6,34 30,22 50,46 70,22 94,34 50,68 40,90 60,90', '0-1-2-3-4 2-5-6 5-7 6-7'],
  legione: ['50,6 66,30 34,30 50,38 50,92 28,56 72,56', '0-1-3-2-0 3-4 5-4-6'], braci: ['50,6 70,34 82,64 50,94 18,64 34,42 50,56', '0-1-2-3-4-5-0 5-6-1'],
  compagnia: ['12,18 50,28 88,18 80,62 50,92 20,62 36,46 64,46', '0-1-2-3-4-5-0 6-1-7'], ladri: ['50,6 62,44 50,62 38,44 26,64 74,64 50,92', '0-1-2-3-0 4-2-5 2-6'],
  branco: ['16,8 36,32 64,32 84,8 82,54 50,92 18,54', '0-1-2-3-4-5-6-0 6-1 2-4'], defunti: ['12,24 32,46 50,12 68,46 88,24 80,74 20,74 50,90', '0-1-2-3-4-5-6-0 6-7-5'],
  automi: ['50,8 80,20 92,50 80,80 50,92 20,80 8,50 20,20 50,50', '0-1-2-3-4-5-6-7-0 0-8-4 2-8-6'], ciurma: ['50,8 50,86 30,28 70,28 12,56 88,56 26,80 74,80', '0-1 2-3 4-6-1-7-5'],
  maschere: ['10,30 50,18 90,30 82,62 50,84 18,62 34,42 66,42', '0-1-2-3-4-5-0 6-1-7'], saltimbanchi: ['50,8 36,34 64,34 20,62 50,62 80,62 8,90 92,90', '0-1-3-6 0-2-5-7 1-2 3-4-5 1-4-2'],
  astrali: ['12,34 24,60 50,70 76,60 88,34 50,40 50,10', '0-1-2-3-4 2-5-6 1-5-3'], meteore: ['88,8 62,34 44,40 20,64 26,88 52,80 60,56 72,66', '0-1-2-3-4-5-6-1 6-7-0'],
  silvani: ['50,92 50,58 26,40 74,40 12,18 40,10 60,10 88,18', '0-1 1-2-4 2-5 1-3-7 3-6'], fatati: ['50,50 18,18 82,18 8,52 92,52 28,82 72,82 50,92', '0-1-3-0-2-4-0 3-5-0-6-4 0-7'],
  miraggi: ['6,70 28,40 46,58 66,26 94,70 50,88 78,10', '0-1-2-3-4-5-0 3-6'], dinastia: ['50,8 30,40 70,40 10,76 50,76 90,76 50,94', '0-1-3-4-5-2-0 1-2 0-4-6'],
  glaciali: ['50,6 50,94 12,28 88,72 88,28 12,72 50,50 36,14 64,86', '0-6-1 2-6-3 4-6-5 7-0 8-1'], norreni: ['6,56 26,78 74,78 94,56 50,78 50,12 82,44 18,44', '0-1-4-2-3 4-5-6-7-5'],
  sognatori: ['62,8 36,18 22,46 34,76 62,90 46,66 44,36 84,30 90,58', '0-1-2-3-4-5-6-0 7-8'], incubi: ['6,50 28,24 50,16 72,24 94,50 72,76 50,84 28,76 50,38 50,62', '0-1-2-3-4-5-6-7-0 2-8-9-6']
};
const figuraCielo = arc => { const p = FIGURE_CIELO[arc][0].split(' ').map(x => x.split(',')); return `<svg class="filigrana figuraC" viewBox="0 0 100 100" aria-hidden="true"><path d="${FIGURE_CIELO[arc][1].split(' ').map(l => 'M' + l.split('-').map(i => p[i].join(' ')).join('L')).join('')}"/>${p.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? 2.6 : 4}"/>`).join('')}</svg>` };
function cartaGrande(id) {
  const c = DB[id], regola = testoCarta(c).trim(), piena = c.rar > 3 || c.tipo === 'arena';
  const piede = { strategia: 'Si usa nello Schieramento', arena: 'Resta in campo', insidia: QUANDO[c.when] }[c.tipo];
  return `<article class="grande t-${c.tipo} ${c.stella ? 'stella' : ''} k${c.casa} rar${c.rar} ${piena ? 'piena' : ''}"><div class="interno">${piena ? `<div class="scena">${illustra(id)}</div>` : ''}<div class="foglia">
  <div class="quadro">${piena ? '' : illustra(id)}</div>
  <header class="testata">${c.tipo === 'creatura' ? `<span class="attesaN" ${c.stella ? '' : 'title="Viaggio: rintocchi prima del risveglio"'}>${c.stella ? STELLA : quadranteR(c.r)}</span>` : segnoTipo(c.tipo)}<h3>${c.nome}</h3>${c.el ? elemento(c.el) : stemma(c.casa, 'segnoC')}</header>
  <div class="genere"><span>${stemma(c.casa, 'simbolo')}${c.stella ? 'Costellazione' : `${TIPI[c.tipo]}, ${CASE[c.casa].nome}`}${c.arc ? `<b class="arc">${ARCHETIPI[c.arc].nome}</b>` : ''}</span><span>${RARITA[c.rar] + gemma(c.rar)}</span></div>
  <div class="regola">${c.stella ? figuraCielo(c.arc) : segno('casa-' + c.casa, 'filigrana')}${regola ? `<span>${regola}</span>` : ''}<em>${c.storia}</em></div>
  <footer class="base">${c.tipo === 'creatura' ? `<span class="nf" title="Forza">${ICONA.spada}<b>${c.f}</b></span>` : ''}<small>${c.tipo === 'creatura' ? '' : `<b>${piede}</b>`}<span>${espansione(c).nome}${c.tipo === 'creatura' ? '<br>' : ' '}${c.numero}/${RACCOLTA.filter(x => x.serie === c.serie).length}</span></small>${c.tipo === 'creatura' ? `<span class="nt" title="Vigore">${ICONA.scudo}<b>${c.t}</b></span>` : ''}</footer></div></div></article>`;
}
// I riquadri hanno misure fisse su ogni carta: se un testo non entra, si riduce il testo. Le misure sono in cqw, quindi il risultato vale per ogni dimensione
const MISURE = [['.genere', 4.5, 3.2], ['.testata h3', 6.6, 3.4], ['.regola', 5.1, 3.2], ['.base small', 3.9, 2.8]];
const adatta = g => {
  const prova = (e, max, min) => { let v = max; e.style.fontSize = v + 'cqw'; while (v > min && (e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1)) e.style.fontSize = (v = +(v - .1).toFixed(1)) + 'cqw'; return v };
  // Se gli effetti verrebbero troppo piccoli, si riduce prima la frase di ambientazione
  for (const [q, max, min] of MISURE) { const e = g.querySelector(q); if (!e || !e.clientWidth) continue; e.classList.remove('fitta'); if (prova(e, max, min) < 4.2 && q === '.regola') { e.classList.add('fitta'); prova(e, max, min) } }
};
const adattaTutte = (r = document) => r.querySelectorAll?.('.grande').forEach(adatta);
new MutationObserver(l => { for (const m of l) for (const n of m.addedNodes) if (n.nodeType === 1) n.matches('.grande') ? adatta(n) : adattaTutte(n) }).observe(document.body, { childList: true, subtree: true });
document.fonts?.addEventListener('loadingdone', () => adattaTutte());
// Significato delle parole chiave, fuori dalla cornice
const glossario = id => { const c = DB[id], v = [USO[c.tipo], ...mecDi(c).map(m => [m, MECCANICHE[m]]), c.kw && PAROLE[c.kw], c.el && [`Elemento ${ELEMENTI[c.el].nome}`, `Prevale su ${ELEMENTI[ELEMENTI[c.el].batte].nome}: quando lo attacca ottiene +${REGOLE.bonusElemento} Forza. Quando attacca ${Object.values(ELEMENTI).find(e => e.batte === c.el).nome} perde ${REGOLE.bonusElemento} Forza.`], c.arc && [`Legame ${DEGLI[c.arc]}`, `${ARCHETIPI[c.arc].legame} Si attiva con almeno due creature ${DEGLI[c.arc]} risvegliate sul tuo campo.`], c.stella && ['Costellazione', 'Non sta nel mazzo ma nel Firmamento. Entra in campo unendo le creature indicate, anche se sono in viaggio, e può attaccare subito.'], ...TERMINI.filter(t => t[0].test(c.bonusPossessore || c.testo)).map(t => t.slice(1))].filter(Boolean); return v.length ? `<dl class="glossario">${v.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>` : '' };
const statistiche = (f, t, cf = '', ct = '') => `<span class="ft"><b class="nf ${cf}">${ICONA.spada}${f}</b><b class="nt ${ct}">${ICONA.scudo}${t}</b></span>`;
function cartina(id, pigra) {
  const c = DB[id];
  return `<span class="cartina t-${c.tipo} ${c.stella ? 'stella' : ''} k${c.casa} rar${c.rar}"><span class="interno">${illustra(id, pigra)}${olografia(c.rar)}<span class="targa"><span class="nome ${/\S{12}/.test(breve(c.nome)) ? 'n4' : breve(c.nome).length > 19 || /\S{10}/.test(breve(c.nome)) ? 'n3' : ''}">${breve(c.nome)}</span>${c.tipo === 'creatura' ? statistiche(c.f, c.t) : `<span class="ft tipo">${TIPI[c.tipo]}</span>`}</span>${distintivo(c)}${c.tipo === 'creatura' ? elemento(c.el) : ''}${c.stella ? '' : gemma(c.rar)}</span></span>`;
}
const dorso = `<span class="dorso">${segno('dorso', '')}</span>`;

function apriFinestra(html, classe = '') { finestra.className = classe; finestra.innerHTML = html + '<button class="chiudi" data-chiudi aria-label="Chiudi">×</button>'; if (!finestra.open) finestra.showModal() }
finestra.addEventListener('click', e => { if (e.target === finestra || e.target.closest('[data-chiudi]')) finestra.close() });
function mostraCarta(id) {
  const raccolta = ['mazzo', 'elenco'].includes(document.body.dataset.vista), k6 = DB[id].rar === 6, crea = raccolta && !k6 && (S.coll[id] || 0) < maxCopie(id), k = COSTO_CREA[DB[id].rar];
  const ecc = raccolta ? eccesso(id) : 0;
  apriFinestra(cartaGrande(id) + glossario(id) + (ecc ? `<div class="converti" data-id="${id}" data-n="1"><p><b>${ecc}</b> ${ecc === 1 ? 'copia' : 'copie'} in eccesso. Puoi tenerle o convertirle in granelli.</p><div><button data-quante="-1" aria-label="Una in meno">−</button><output>1</output><button data-quante="1" aria-label="Una in più">+</button><button class="mini" data-quante="${ecc}">Tutte</button></div><button class="tasto" data-converti></button></div>` : '') + (crea ? `<button class="tasto crea" data-crea="${id}" ${S.soldi < k ? 'disabled' : ''}>Crea una copia: ${k} granelli</button>` : '') + (raccolta && S.coll[id] ? `<button class="tasto crea" data-guida="${id}">Crea un mazzo con questa carta</button>` : '') + (raccolta && k6 && !S.coll[id] ? '<p class="soloBustine">Si trova soltanto nelle bustine.</p>' : ''), 'solo');
  aggiornaConverti();
}
function aggiornaConverti(d = 0) {
  const x = $('.converti', finestra); if (!x) return; const max = eccesso(x.dataset.id), n = Math.max(1, Math.min(max, +x.dataset.n + d)); x.dataset.n = n;
  $('output', x).textContent = n; $('[data-converti]', x).textContent = `Converti ${n}: +${n * RIMBORSO[DB[x.dataset.id].rar]} granelli`; $('[data-quante="-1"]', x).disabled = n <= 1; $('[data-quante="1"]', x).disabled = n >= max;
}
finestra.addEventListener('click', e => {
  const q = e.target.closest('[data-quante]'); if (q) return aggiornaConverti(+q.dataset.quante);
  const v = e.target.closest('[data-converti]'); if (v) { const x = v.closest('.converti'), g = converti(x.dataset.id, +x.dataset.n), y = scrollY; finestra.close(); suona('granelli'); soldi(); VISTE[document.body.dataset.vista](); scrollTo(0, y); avvisa(`Hai ricevuto ${g} granelli.`); return }
  const mz = e.target.closest('[data-prendi]'); if (mz) return prendiMazzo(+mz.dataset.prendi);
  const pv = e.target.closest('[data-prova]'); if (pv) { finestra.close(); provaMazzo(+pv.dataset.prova, ricomincia); return iniziaLezione(0) }
  if (e.target.closest('[data-ricomincia]')) { finestra.close(); ricomincia = true; return vai('gioca') }
  const b = e.target.closest('[data-crea]'); if (!b || b.disabled) return; const id = b.dataset.crea, k = COSTO_CREA[DB[id].rar];
  if (S.soldi < k || (S.coll[id] || 0) >= maxCopie(id)) return;
  S.soldi -= k; S.coll[id] = (S.coll[id] || 0) + 1; suona('bene'); finestra.close(); premia(); salva(); soldi();
  const y = scrollY; VISTE[document.body.dataset.vista](); scrollTo(0, y);
});
let timerAvviso;
function avvisa(t) { if ($('#duello') && !finestra.open) return avvisaTavolo(t); const a = $('#avviso'); a.textContent = t; a.classList.add('su'); clearTimeout(timerAvviso); timerAvviso = setTimeout(() => a.classList.remove('su'), 4200) }
function premia() { const d = controllaDoti(), n = controllaTraguardi(); if (d.length) { avvisa(`Premi dei nuovi rivali: ${d.join(' e ')}`); suona('granelli'); salva() } if (n.length) { avvisa(n.length > 2 ? `${n.length} traguardi raggiunti: +${n.reduce((a, t) => a + t[2], 0)} granelli` : n.map(t => `${t[3]}: +${t[2]} granelli`).join('. ')); suona('granelli') } return n }

function soldi() { $('#soldi').innerHTML = S ? `<b>${S.soldi}</b> granelli` : '' }

let ricomincia = false;
const sceltaProva = () => `<button class="tasto" data-prendi="${prova.h}">Ottieni</button><a class="tasto vuoto" href="#gioca">Cambia mazzo</a>`;
function prendiMazzo(h) {
  if (finestra.open) finestra.close(); esciProva();
  // I progressi salvati su un altro dispositivo possono arrivare durante la scelta: non vanno mai sostituiti senza conferma
  if (S && !ricomincia) { vai('gioca'); return avvisa('Abbiamo ritrovato la tua partita: il mazzo non è stato cambiato.') }
  ricomincia = false; nuovaPartita(h); suona('ora'); vai(S.stat.tutorial ? 'gioca' : 'lezioni'); avvisa(`Hai ottenuto il mazzo ${INIZIALI[h].nome}.`);
}
function mostraMazzo(h) {
  const I = INIZIALI[h], m = mazzoIniziale(h), unici = [...new Set(m)].sort((a, b) => DB[b].rar - DB[a].rar);
  apriFinestra(`<div class="guida mazzoI"><h2>${I.nome}</h2><p>${I.come}</p><div class="tasti"><button class="tasto vuoto" data-prova="${h}">Prova mazzo</button><button class="tasto" data-prendi="${h}">Ottieni</button></div><p class="spiega"><b>Prova mazzo:</b> giochi il tutorial con queste carte e alla fine scegli se ottenerlo o cambiarlo. <b>Ottieni:</b> inizi subito con questo mazzo.</p><div class="griglia">${unici.map(id => `<div><button data-carta="${id}" disabled>${cartina(id, true)}</button><small>${m.filter(x => x === id).length} ${m.filter(x => x === id).length === 1 ? 'copia' : 'copie'}</small></div>`).join('')}</div></div>`);
}
// Mazzo automatico: si sceglie una carta, si vede la proposta e si decide dove salvarla
let proposta = null;
const senzaAccenti = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/’/g, "'").toLowerCase();
function scegliGuida() {
  const mie = RACCOLTA.filter(c => S.coll[c.id]).sort((a, b) => b.rar - a.rar || a.casa - b.casa);
  apriFinestra(`<div class="guida mazzoI sceltaGuida"><h2>Crea un mazzo da una carta</h2><p>Scegli una carta che possiedi. Il mazzo userà quelle della tua collezione che si combinano meglio con lei.</p><div class="cerca"><label>Nome <input type="search" id="g-nome" autocomplete="off"></label><label>Casa <select id="g-casa"><option value="-1">Tutte</option>${CASE.map((c, i) => `<option value="${i}">${c.nome}</option>`).join('')}</select></label></div><p class="nessuna" hidden>Nessuna carta trovata.</p><div class="griglia">${mie.map(c => `<button data-guida="${c.id}" data-casa="${c.casa}" data-n="${senzaAccenti(c.nome)}" aria-label="Crea un mazzo con ${c.nome}">${cartina(c.id, true)}</button>`).join('')}</div></div>`);
}
finestra.addEventListener('input', e => {
  if (!['g-nome', 'g-casa'].includes(e.target.id)) return; const q = senzaAccenti($('#g-nome').value.trim()), h = $('#g-casa').value; let n = 0;
  for (const b of $$('.sceltaGuida [data-guida]')) n += !(b.hidden = !(b.dataset.n.includes(q) && (h < 0 || b.dataset.casa === h)));
  $('.sceltaGuida .nessuna').hidden = n > 0;
});
function proponiMazzo(id) {
  if (DB[id].stella && !materialiPer(DB[id], S.coll)) { finestra.close(); return avvisa(`Per formare ${breve(DB[id].nome)} ti mancano alcune creature: ${DB[id].materiali}.`) }
  const vuoto = S.mazzi.findIndex(m => !m.carte.length);
  proposta = { id, n: REGOLE.mazzoMax, base: [], posto: !S.mazzi[S.scelto].carte.length || vuoto < 0 ? S.scelto : vuoto }; suona('mescola'); mostraProposta();
}
// Creazione automatica: parte dalle carte già nel mazzo, oppure da zero
function proponiAutomatico() {
  const m = S.mazzi[S.scelto].carte; proposta = { id: '', n: REGOLE.mazzoMax, base: m.length < REGOLE.mazzoMax ? [...m] : [], posto: S.scelto }; suona('mescola'); mostraProposta();
}
function mostraProposta() {
  const { n, posto, base } = proposta, id = proposta.id || guidaMigliore(S.coll, base), stella = !!DB[id]?.stella, chi = stella ? materialiPer(DB[id], S.coll) : base; if (!id) return avvisa('Non possiedi ancora nessuna carta.');
  const guida = stella ? chi[0] : id, m = proposta.carte = mazzoDa(guida, S.coll, Math.max(n, base.length), chi), temi = temiDi(m, guida), cielo = cieloDi(m, FIRMAMENTO, S.coll), gia = S.mazzi[posto].carte.length, attuali = S.mazzi[S.scelto].carte.length, auto = !proposta.id, y = finestra.open && $('.proposta') ? finestra.scrollTop : 0;
  if (stella && !cielo.includes(id)) { cielo.unshift(id); while (!cieloValido(cielo)) cielo.pop() }
  proposta.sel = null; proposta.cielo = cielo;
  apriFinestra(`<div class="guida mazzoI proposta"><h2>${auto ? 'Creazione automatica' : `Mazzo con ${breve(DB[id].nome)}`}</h2><p>${base.length ? `${n1(m.length - base.length, 'carta aggiunta', 'carte aggiunte')} alle ${base.length} che avevi scelto: hanno un punto verde.` : `Usa solo le carte che possiedi${auto ? `, attorno a ${breve(DB[id].nome)}` : ''}.`}${m.length < n ? ` Con la tua collezione non si arriva a ${n}.` : ''}</p>
    ${tavolaMazzo(m, proposta.cielo, { base: base.length ? base : null, ferma: true })}
    <div class="scelteM"><div role="group" aria-label="Numero di carte"><span>Carte</span>${[REGOLE.mazzoMin, CONSIGLIATE, REGOLE.mazzoMax].map(k => `<button data-misura="${k}" aria-pressed="${k === n}" ${k < base.length ? 'disabled' : ''}>${k}</button>`).join('')}</div>${auto && attuali && attuali < REGOLE.mazzoMax ? `<div role="group" aria-label="Carte attuali"><span>Parti da</span><button data-base="1" aria-pressed="${!!base.length}">Carte attuali</button><button data-base="" aria-pressed="${!base.length}">Da zero</button></div>` : ''}<div role="group" aria-label="Dove salvarlo"><span>Salva in</span>${S.mazzi.map((x, i) => `<button data-posto="${i}" aria-pressed="${i === posto}">${nomeMazzo(i)}<small>${x.carte.length ? n1(x.carte.length, 'carta', 'carte') : 'vuoto'}</small></button>`).join('')}</div></div>
    <div class="tasti"><button class="tasto" data-salva-mazzo>${gia ? `${base.length && posto === S.scelto ? 'Aggiorna' : 'Sostituisci'} “${nomeMazzo(posto)}”` : `Salva in “${nomeMazzo(posto)}”`}</button>${auto ? '' : '<button class="tasto vuoto" data-altra>Scegli un’altra carta</button>'}</div>
    ${temi.length ? `<ul class="temi">${temi.map(t => `<li><b>${t.nome}</b><span>${t.frase}</span></li>`).join('')}</ul>` : ''}</div>`);
  finestra.scrollTop = y;
}
// Un mazzo che contiene già carte si sostituisce solo dopo una seconda conferma
function salvaProposta(b) {
  const { posto, carte, base } = proposta, gia = base.length && posto === S.scelto ? 0 : S.mazzi[posto].carte.length; // se le carte attuali restano, non serve conferma
  if (gia && !b.dataset.sicuro) { b.dataset.sicuro = 1; b.textContent = `Confermi? Le ${gia} carte attuali verranno tolte da “${nomeMazzo(posto)}”`; return }
  ricorda(posto); S.mazzi[posto].carte = [...carte]; S.mazzi[posto].cielo = DB[proposta.id]?.stella ? [...proposta.cielo] : null; S.scelto = posto; suona('bene'); salva(); finestra.close(); vai('mazzo'); if (document.body.dataset.vista === 'mazzo') VISTE.mazzo(); avvisa(`“${nomeMazzo(posto)}” è pronto: puoi modificarlo come vuoi.`);
}
finestra.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.guida) proponiMazzo(d.guida);
  else if ('altra' in d) scegliGuida();
  else if (d.misura) { proposta.n = +d.misura; mostraProposta() }
  else if (d.posto) { proposta.posto = +d.posto; mostraProposta() }
  else if ('base' in d) { proposta.base = d.base ? [...S.mazzi[S.scelto].carte] : []; if (proposta.n < proposta.base.length) proposta.n = REGOLE.mazzoMax; mostraProposta() }
  else if ('salvaMazzo' in d) salvaProposta(b);
});
const elencoFasi = () => `<ol>${FASI.map(f => `<li><b>${f.nome}.</b> ${f.cosa}</li>`).join('')}</ol>`;
const spiegaFasi = () => apriFinestra(`<div class="guida"><h2>Le fasi del turno</h2>${elencoFasi()}<p>Il pulsante al centro porta alla fase successiva e salta quelle in cui non puoi fare nulla. Non si torna mai a una fase precedente.</p></div>`);
const elencoLeggi = o => `<ul class="leggi">${LEGGI.map((l, h) => `<li class="k${h} ${h === o ? 'ora-ora' : ''}">${stemma(h)}<span><b>${CASE[h].nome}: ${l.nome}</b>${l.testo}</span></li>`).join('')}</ul>`;
function spiegaOra() {
  const o = V.ora, subito = V.attivo === V.primo, ferma = V.fissa !== undefined;
  apriFinestra(`<div class="guida"><h2>La meridiana</h2><ol class="giro">${CASE.map((c, h) => `<li class="k${h} ${h === o ? 'ora-ora' : ''}">${stemma(h)}${c.nome}${h === o ? '<small>adesso</small>' : h === (o + 1) % 4 && !ferma ? '<small>prossima</small>' : ''}</li>`).join('')}</ol><p>Durante l’ora <b>${CASE[o].nome}</b>, le creature di quella Casa hanno +${REGOLE.bonusOra} Forza e +${REGOLE.bonusOra} Vigore. Se sono in viaggio, perdono 2 rintocchi per turno invece di 1. Vale per entrambi.</p>${V.semplice ? '' : elencoLeggi(o)}<p>${ferma ? '<b>In questo duello l’ora resta ferma:</b> né le carte né la clessidra possono spostarla.' : `L’ora avanza ogni due turni: ${subito ? 'la prossima volta alla fine di questo turno' : 'la prossima volta tra due turni'}. Le carte e la clessidra possono spostarla prima.`}</p></div>`);
}
function rinominaMazzo() {
  apriFinestra(`<form class="guida rinomina"><h2>Rinomina il mazzo</h2><label>Nome <input type="text" id="n-mazzo" maxlength="24" autocomplete="off" enterkeyhint="done" placeholder="Mazzo ${S.scelto + 1}" value="${S.mazzi[S.scelto].nome}"></label><p>Al massimo 24 caratteri. Se lo lasci vuoto torna “Mazzo ${S.scelto + 1}”.</p><div class="tasti"><button class="tasto" type="submit">Salva</button></div></form>`);
  const c = $('#n-mazzo'); c.focus(); c.select();
}
finestra.addEventListener('submit', e => {
  if (!e.target.matches('.rinomina')) return; e.preventDefault(); S.mazzi[S.scelto].nome = pulisciNome($('#n-mazzo').value); suona('bene'); salva(); finestra.close();
  const y = scrollY; VISTE.mazzo(); scrollTo(0, y);
});
/* Firmamento: le Costellazioni che accompagnano un mazzo. Se non si sceglie nulla, le propone il gioco */
const cieloMazzo = (i = S.scelto) => S.mazzi[i].cielo || cieloDi(S.mazzi[i].carte, FIRMAMENTO, S.coll);
/* Portamazzo: una scatola per ogni posto, con l'immagine di una carta, colore, bordo, motivo e stemma scelti da chi gioca */
const COLORI_P = [['Porpora', '#a3264f', '#4a0c24'], ['Fuoco', '#c4511d', '#571a06'], ['Oro', '#c79228', '#5c3a08'], ['Smeraldo', '#23845a', '#07351f'], ['Mare', '#1f7f94', '#06323d'], ['Zaffiro', '#2e52b4', '#0d1c52'], ['Viola', '#7436a8', '#2c0d4c'], ['Rosa', '#c95a93', '#5e1a3f'], ['Avorio', '#d9c7a0', '#7d6640'], ['Notte', '#3c3546', '#120d18'],
  ['Corallo', '#ff7d66', '#9a2440'], ['Acquamarina', '#4fd8c4', '#0b5a6a'], ['Lavanda', '#b49af0', '#4c3a94'], ['Aurora', '#ff9a5c', '#7a2a9a'], ['Abisso', '#1fb0a0', '#1a1450'], ['Galassia', '#7a4af0', '#0c0a2e']];
const METALLI_P = ['Oro', 'Argento', 'Rame', 'Ossidiana', 'Oro rosa', 'Smeraldo', 'Iride'], MOTIVI_P = ['Liscio', 'Raggi', 'Rombi', 'Righe', 'Stelle', 'Onde', 'Squame', 'Lune', 'Ingranaggi', 'Costellazione'];
const SEGNI_P = [['casa-t0', 'Alba'], ['casa-t1', 'Zenit'], ['casa-t2', 'Vespro'], ['casa-t3', 'Notte'], ['el-luce', 'Luce'], ['el-ombra', 'Ombra'], ['el-acqua', 'Acqua'], ['el-fuoco', 'Fuoco'], ['el-aria', 'Aria'], ['el-terra', 'Terra'], ['emblema', 'Meridiana'], ['', 'Nessuno']];
function aspetto(i) {
  const m = S.mazzi[i].carte, p = S.mazzi[i].porta || {}, k = [0, 0, 0, 0]; for (const id of m) k[DB[id].casa]++; const h = k.indexOf(Math.max(...k));
  const img = p.img || [...m].sort((a, b) => DB[b].rar - DB[a].rar || (DB[b].tipo === 'creatura') - (DB[a].tipo === 'creatura') || (DB[b].f || 0) - (DB[a].f || 0))[0] || '';
  return { img, col: p.col ?? (m.length ? [0, 1, 6, 3][h] : 9), met: p.met ?? 0, mot: p.mot ?? 0, seg: p.seg ?? (m.length ? h : 10), pos: p.pos ?? 12 };
}
const scatola = (i, aperta) => { const a = aspetto(i), c = COLORI_P[a.col], s = SEGNI_P[a.seg][0];
  return `<span class="porta met${a.met} ${aperta ? 'aperta' : ''}" style="--c1:${c[1]};--c2:${c[2]};--pos:${a.pos}%">${aperta ? `<i class="lato retro mot${a.mot}"></i><i class="bocca"></i><i class="fogli">${'<u></u>'.repeat(3)}</i><i class="lato fianco mot${a.mot}"></i>` : `<i class="lato fianco"></i><i class="lato cima mot${a.mot}"></i><i class="lato fiancoC mot${a.mot}"></i><i class="lato lembo mot${a.mot}"></i>`}<span class="scat"><span class="fac">${a.img ? illustra(a.img) : `<i class="tinta mot${a.mot}"></i>`}<span class="targaP"><b>${nomeMazzo(i)}</b><small>${S.mazzi[i].carte.length ? n1(S.mazzi[i].carte.length, 'carta', 'carte') : 'vuoto'}</small></span></span></span>${s ? `<span class="fibbia">${segno(s, '')}</span>` : ''}</span>` };
const scaffale = () => S.mazzi.map((x, i) => `<button data-mazzo="${i}" aria-pressed="${i === S.scelto}" aria-label="${nomeMazzo(i)}, ${x.carte.length ? n1(x.carte.length, 'carta', 'carte') : 'vuoto'}">${scatola(i, i === S.scelto)}</button>`).join('') + (S.mazzi.length < MAZZI_MAX ? `<button class="compraP" data-compra-posto><b>+</b>Nuovo posto<small>${PREZZO_POSTO} granelli</small></button>` : '');
function chiediPosto() {
  const manca = PREZZO_POSTO - S.soldi; suona('carta');
  apriFinestra(`<div class="guida"><h2>Nuovo portamazzo</h2><p>${manca > 0 ? `Un posto in più costa ${PREZZO_POSTO} granelli. Ne hai ${S.soldi}: te ne mancano ${manca}.` : `Vuoi sbloccare il posto numero ${S.mazzi.length + 1}? Costa ${PREZZO_POSTO} granelli e resta tuo per sempre. Te ne resteranno ${S.soldi - PREZZO_POSTO}.`}</p><div class="tasti">${manca > 0 ? '' : `<button class="tasto" data-sblocca>Sblocca per ${PREZZO_POSTO}</button>`}<button class="tasto vuoto" data-chiudi>${manca > 0 ? 'Chiudi' : 'Non ora'}</button></div></div>`);
}
function sbloccaPosto() {
  if (S.soldi < PREZZO_POSTO || S.mazzi.length >= MAZZI_MAX) return; S.soldi -= PREZZO_POSTO; S.mazzi.push({ nome: '', carte: [], cielo: null, porta: {} }); S.scelto = S.mazzi.length - 1; postoScelto = null;
  suona('leggenda'); salva(); soldi(); finestra.close(); VISTE.mazzo(); avvisa('Nuovo portamazzo sbloccato: ora puoi riempirlo e personalizzarlo.');
}
// L'aspetto si cambia guardando il risultato: ogni tocco si salva subito
let schedaP = 'img';
const ALTRI_P = '<p class="nota"><a href="#negozio" data-altri-p>Altre finiture nel Negozio</a></p>';
const campioni = (k, l, a, f) => `<div class="campioni ${k}">${l.map((x, i) => !avuto(k, i) && a[k] !== i ? '' : `<button data-porta="${k}" data-v="${i}" aria-pressed="${a[k] === i}">${f(x, i)}</button>`).join('')}</div>`;
function corpoP() {
  const a = aspetto(S.scelto), auto = !S.mazzi[S.scelto].porta?.img; if (schedaP === 'col') return `<h3>Colore</h3>${campioni('col', COLORI_P, a, c => `<i style="background:linear-gradient(${c[1]},${c[2]})"></i>${c[0]}`)}${ALTRI_P}`;
  if (schedaP === 'bordo') return `<h3>Bordo</h3>${campioni('met', METALLI_P, a, (x, i) => `<i class="met${i}"></i>${x}`)}<h3>Motivo</h3>${campioni('mot', MOTIVI_P, a, (x, i) => `<i class="tinta mot${i}" style="--c1:${COLORI_P[a.col][1]};--c2:${COLORI_P[a.col][2]}"></i>${x}`)}<p class="nota">Il motivo si vede sul lembo della scatola chiusa.</p>${ALTRI_P}`;
  if (schedaP === 'seg') return `<h3>Stemma</h3>${campioni('seg', SEGNI_P, a, x => `${x[0] ? segno(x[0], '') : '<i class="nulla"></i>'}${x[1]}`)}`;
  const mie = RACCOLTA.filter(c => S.coll[c.id]).sort((x, y) => S.mazzi[S.scelto].carte.includes(y.id) - S.mazzi[S.scelto].carte.includes(x.id) || y.rar - x.rar);
  return `<label class="posP">Inquadratura <input type="range" id="pos-p" min="0" max="100" value="${a.pos}"></label><div class="riga"><input type="search" id="cerca-img" placeholder="Cerca una carta" aria-label="Cerca una carta" autocomplete="off"><button class="mini" data-porta-auto aria-pressed="${auto}">Automatica</button></div><div class="immaginiP">${mie.map(c => `<button data-porta-img="${c.id}" data-n="${senzaAccenti(c.nome)}" aria-pressed="${!auto && a.img === c.id}" aria-label="${c.nome}">${illustra(c.id, true)}</button>`).join('')}</div>`;
}
function personalizza() {
  apriFinestra(`<div class="guida aspettoP"><header><h2>Personalizza</h2><div class="provaP"><div id="prova-c">${scatola(S.scelto)}</div><div id="prova-a">${scatola(S.scelto, true)}</div></div><div class="chipP quattro" role="group" aria-label="Che cosa cambiare">${[['img', 'Immagine'], ['col', 'Colore'], ['bordo', 'Bordo'], ['seg', 'Stemma']].map(([k, n]) => `<button data-scheda-p="${k}" aria-pressed="${k === schedaP}">${n}</button>`).join('')}</div></header><div id="corpo-p">${corpoP()}</div><div class="tasti fineP"><button class="tasto" data-chiudi>Fatto</button><button class="tasto vuoto" data-caso>A caso</button><button class="tasto vuoto" data-azzera-p>Ripristina</button></div></div>`);
}
function cambiaPorta(x) { const m = S.mazzi[S.scelto]; m.porta = pulisciPorta({ ...m.porta, ...x }); salva(); aggiornaPorta() }
function aggiornaPorta() { $('#prova-c').innerHTML = scatola(S.scelto); $('#prova-a').innerHTML = scatola(S.scelto, true); const v = $('#m-schede'); if (v) { v.innerHTML = scaffale(); delete v.dataset.h } }
finestra.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if ('sblocca' in d) return sbloccaPosto(); if (!b.closest('.aspettoP')) return;
  const segna = l => { for (const x of l) x.setAttribute('aria-pressed', x === b) };
  if (d.schedaP) { schedaP = d.schedaP; segna($$('[data-scheda-p]')); $('#corpo-p').innerHTML = corpoP(); suona('carta') }
  else if (d.porta) { cambiaPorta({ [d.porta]: +d.v }); segna($$(`[data-porta="${d.porta}"]`)); suona('carta'); if (d.porta === 'col') return }
  else if (d.portaImg) { cambiaPorta({ img: d.portaImg, pos: 12 }); segna($$('[data-porta-img],[data-porta-auto]')); $('#pos-p').value = 12; suona('carta') }
  else if ('portaAuto' in d) { cambiaPorta({ img: undefined, pos: undefined }); segna($$('[data-porta-img],[data-porta-auto]')); $('#pos-p').value = 12; suona('carta') }
  else if ('caso' in d) { const u = k => { const l = [...Array(PORTE[k]).keys()].filter(i => avuto(k, i)); return l[Math.random() * l.length | 0] }, mie = RACCOLTA.filter(c => S.coll[c.id]); cambiaPorta({ col: u('col'), met: u('met'), mot: u('mot'), seg: Math.random() * 11 | 0, img: mie[Math.random() * mie.length | 0]?.id, pos: 12 }); $('#corpo-p').innerHTML = corpoP(); suona('ora') }
  else if ('azzeraP' in d) { S.mazzi[S.scelto].porta = {}; salva(); aggiornaPorta(); $('#corpo-p').innerHTML = corpoP(); suona('carta') }
});
finestra.addEventListener('input', e => {
  if (e.target.id === 'pos-p') { const v = +e.target.value; S.mazzi[S.scelto].porta = pulisciPorta({ ...S.mazzi[S.scelto].porta, pos: v }); for (const x of $$('.aspettoP .porta')) x.style.setProperty('--pos', v + '%') }
  else if (e.target.id === 'cerca-img') { const q = senzaAccenti(e.target.value.trim()); for (const x of $$('[data-porta-img]')) x.hidden = !x.dataset.n.includes(q) }
});
finestra.addEventListener('change', e => { if (e.target.id === 'pos-p') cambiaPorta({ pos: +e.target.value }) });
/* Il mazzo come griglia di 40 posti, più 3 per le Costellazioni. Sotto c'è la lista delle carte possedute: si aggiungono e si tolgono con + e − oppure trascinandole.
   Serve anche alle proposte automatiche (ferma: si guarda soltanto; base: le carte che c'erano già) */
const ORDINE_TIPI = ['creatura', 'strategia', 'insidia', 'arena', 'stella'];
const tipoDi = c => c.stella ? 'stella' : c.tipo, copieIn = (m, id) => DB[id].stella ? +cieloMazzo().includes(id) : m.filter(x => x === id).length;
const inOrdine = m => [...m].sort((a, b) => { const x = DB[a], y = DB[b]; return ORDINE_TIPI.indexOf(x.tipo) - ORDINE_TIPI.indexOf(y.tipo) || (x.r || 0) - (y.r || 0) || x.casa - y.casa || y.rar - x.rar || x.nome.localeCompare(y.nome, 'it') });
let postoScelto = null; // [id, numero del posto] della carta toccata
const infoPosto = (id, ferma, m) => { if (!id) return ferma ? '<div>Tocca una carta per leggerne il nome.</div>' : ''; const c = DB[id];
  return `<div><b>${breve(c.nome)}</b>${c.stella ? 'Costellazione' : TIPI[c.tipo]}, ${RARITA[c.rar]}${c.tipo === 'creatura' ? `, ${c.f}/${c.t}` : ''}</div>${ferma ? '' : `<button class="mini" data-carta="${id}">Vedi</button>${c.stella ? `<button class="mini" data-via-cielo="${id}">Togli</button>` : `<button class="mini" data-meno="${id}">Togli</button><button class="mini" data-metti="${id}" ${entra(m, id) ? '' : 'disabled'} aria-label="Aggiungi un’altra copia">+1</button>`}`}` };
function tavolaMazzo(m, cielo, { base = null, ferma = false } = {}) {
  const l = inOrdine(m), k = {}, prima = {}; if (base) for (const id of base) prima[id] = (prima[id] || 0) + 1;
  const sel = ferma ? null : postoScelto, posto = (id, i, extra = '') => `<button class="postoM r${DB[id].rar} k${DB[id].casa} ${extra} ${sel && sel[0] === id && sel[1] === i ? 'scelto' : ''}" data-slot="${id}" data-i="${i}" aria-label="${DB[id].nome}">${illustra(id, ferma)}${distintivo(DB[id])}</button>`;
  const barra = `<div class="barraG"><b>${m.length}</b><span>di ${REGOLE.mazzoMax}${m.length < REGOLE.mazzoMin ? `, min ${REGOLE.mazzoMin}` : ''}</span><i>${[4, 5, 6].map(q => `<span title="${RARITA[q]}" class="${quante(m, q) >= LIMITI[q] ? 'max' : ''}">${gemma(q)}${quante(m, q)}/${LIMITI[q]}</span>`).join('')}</i>${ferma ? '' : `<button class="mini" data-annulla ${passati[S.scelto]?.length ? '' : 'disabled'}><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4 3 10l6 6v-4h5a4 4 0 0 1 0 8h-3v2h3a6 6 0 0 0 0-12H9z"/></svg>Annulla</button>`}</div>`;
  const griglia = barra + `<div class="postiM" role="group" aria-label="Carte del mazzo: ${m.length} di ${REGOLE.mazzoMax}">${Array.from({ length: Math.max(REGOLE.mazzoMax, l.length) }, (_, i) => { const id = l[i]; if (id) { k[id] = (k[id] || 0) + 1; return posto(id, i, base && k[id] > (prima[id] || 0) ? 'nuovo' : '') } return ferma ? '<span class="postoM libero"></span>' : `<button class="postoM libero ${i === l.length ? 'primo' : ''}" data-libero aria-label="Posto vuoto: vai alle tue carte">+</button>` }).join('')}</div>`, info = `<div class="infoM" aria-live="polite">${infoPosto(sel?.[0], ferma, m)}</div>`;
  const stelle = `<div class="cieloM"><p><b>Costellazioni</b> ${cielo.length} di ${FIRMAMENTO}${ferma || S.mazzi[S.scelto].cielo ? '' : ', automatiche'}</p>${Array.from({ length: FIRMAMENTO }, (_, i) => cielo[i] ? posto(cielo[i], 'c' + i, 'stellaM ' + (mancanti(DB[cielo[i]], m).length ? 'senza' : '')) : ferma ? '<span class="postoM libero"></span>' : '<button class="postoM libero" data-cielo aria-label="Posto vuoto: scegli una Costellazione">+</button>').join('')}</div>`;
  // nella schermata del mazzo la griglia resta in vista mentre si scorre la lista, le Costellazioni no
  return ferma ? `<div class="tavolaM">${griglia}${stelle}${info}</div>` : { griglia: griglia + info, stelle };
}
function toccaPosto(b, ferma) { // illumina la carta e mostra che cos'è, senza ridisegnare la griglia
  const t = b.closest('.tavolaM,.officina'), gia = b.classList.contains('scelto'); t.querySelector('.scelto')?.classList.remove('scelto'); const i = b.dataset.i, id = gia ? null : b.dataset.slot;
  if (!ferma) postoScelto = id ? [id, isNaN(i) ? i : +i] : null; if (id) b.classList.add('scelto'); suona('carta'); if (!ferma) $('#m-griglia').dataset.h = '';
  t.querySelector('.infoM').innerHTML = infoPosto(id, ferma, S.mazzi[S.scelto].carte);
}
finestra.addEventListener('click', e => { const b = e.target.closest('.proposta [data-slot]'); if (b) toccaPosto(b, true) });
// Il riquadro della carta toccata si chiude appena si tocca altrove
document.addEventListener('click', e => {
  if (!postoScelto || !$('#m-griglia') || e.target.closest('[data-slot],.infoM') || finestra.contains(e.target)) return;
  postoScelto = null; for (const x of $$('.officina .postoM.scelto')) x.classList.remove('scelto');
  const i = $('#m-griglia .infoM'); if (i) i.innerHTML = ''; $('#m-griglia').dataset.h = '';
});
// Annulla: le ultime versioni di ogni mazzo, finché il gioco resta aperto
const passati = {};
const ricorda = (i = S.scelto) => { const l = passati[i] ??= [], x = S.mazzi[i]; l.push({ carte: [...x.carte], cielo: x.cielo && [...x.cielo] }); if (l.length > 60) l.shift() };
function annullaMazzo() { const x = passati[S.scelto]?.pop(); if (!x) return; Object.assign(S.mazzi[S.scelto], x); postoScelto = null; suona('carta'); salva(); aggiornaMazzo() }
// Copia il mazzo in un altro posto
function duplicaMazzo() {
  apriFinestra(`<div class="guida mazzoI"><h2>Duplica il mazzo</h2><p>Dove vuoi copiare “${nomeMazzo()}”?</p><div class="scelteM"><div>${S.mazzi.map((x, i) => i === S.scelto ? '' : `<button data-copia-in="${i}">${nomeMazzo(i)}<small>${x.carte.length ? n1(x.carte.length, 'carta', 'carte') : 'vuoto'}</small></button>`).join('')}</div></div></div>`);
}
finestra.addEventListener('click', e => {
  const b = e.target.closest('[data-copia-in]'); if (!b) return; const i = +b.dataset.copiaIn, x = S.mazzi[S.scelto], y = S.mazzi[i], nome = nomeMazzo();
  if (y.carte.length && !b.dataset.sicuro) { b.dataset.sicuro = 1; b.innerHTML = `Sostituisci?<small>${n1(y.carte.length, 'carta', 'carte')}</small>`; return }
  ricorda(i); y.carte = [...x.carte]; y.cielo = x.cielo && [...x.cielo]; y.porta = { ...x.porta }; if (!y.nome) y.nome = pulisciNome(nome + ' 2'); S.scelto = i; postoScelto = null; suona('bene'); salva(); finestra.close(); VISTE.mazzo(); avvisa(`Stai modificando la copia: “${nomeMazzo()}”.`);
});
// Suggerimenti sul mazzo, solo quando servono
function consigliMazzo(m) {
  const cr = m.filter(id => DB[id].tipo === 'creatura'), svelte = cr.filter(id => DB[id].r < 2).length, c = []; if (m.length < 10) return c;
  if (cr.length < m.length * .5) c.push('Poche creature: circa due terzi del mazzo sono una buona base.');
  if (cr.length && svelte < cr.length * .45) c.push('Poche creature con viaggio 0 o 1: rischi di restare senza difese nei primi turni.');
  if (!m.some(id => DB[id].tipo === 'arena')) c.push('Nessuna arena: una o due rafforzano le tue creature.');
  if (!m.some(id => DB[id].tipo === 'insidia')) c.push('Nessuna insidia: servono a fermare gli attacchi del rivale.');
  if (!cr.some(id => DB[id].kw === 'guardia')) c.push('Nessuna creatura con Guardia: le Elusive passeranno sempre.');
  if (cieloMazzo().length < FIRMAMENTO && COSTELLAZIONI.some(x => S.coll[x.id] && !cieloMazzo().includes(x.id) && !mancanti(x, m).length && cieloValido([...cieloMazzo(), x.id]))) c.push('C’è ancora posto per una Costellazione.');
  return c;
}
// La lista delle carte possedute, sotto la griglia
const cercaP = { tipo: '', casa: -1, rar: 0, el: '', arc: '', nome: '', solo: '', ordine: 'rar' };
const media = (m, id) => valore(DB[id]) + (m.length ? 4 * m.reduce((s, x) => s + sinergia(x, id), 0) / m.length : 0);
const ORDINI = { rar: ['Dalle più rare', (a, b) => b.c.rar - a.c.rar], tipo: ['Per tipo', () => 0], adatte: ['Più adatte', (a, b) => b.p - a.p], forza: ['Per Forza', (a, b) => (b.c.f || 0) - (a.c.f || 0)], vigore: ['Per Vigore', (a, b) => (b.c.t || 0) - (a.c.t || 0)], viaggio: ['Per viaggio', (a, b) => (a.c.r ?? 9) - (b.c.r ?? 9)], nome: ['Per nome', (a, b) => a.c.nome.localeCompare(b.c.nome, 'it')] };
const inOrdineP = (l, m) => { const v = l.map(c => ({ c, p: cercaP.ordine === 'adatte' ? media(m, c.id) : 0 })); return v.sort(ORDINI[cercaP.ordine][1]).map(x => x.c) };
const motivoP = (m, id) => { const c = DB[id], n = copieIn(m, id); if (c.stella) return n ? `${breve(c.nome)} è già nel Firmamento.` : cieloMazzo().length >= FIRMAMENTO ? `Il Firmamento ha già ${FIRMAMENTO} Costellazioni.` : 'Puoi portare una sola Costellazione mitica.'; return m.length >= REGOLE.mazzoMax ? `Il mazzo ha già ${REGOLE.mazzoMax} carte.` : n >= maxCopie(id) ? `Copie massime di ${breve(c.nome)}: ${maxCopie(id)}.` : n >= (S.coll[id] || 0) ? `Hai già usato tutte le tue copie di ${breve(c.nome)}.` : `Limite raggiunto: ${LIMITI[c.rar]} ${c.rar === 4 ? 'epiche' : c.rar === 5 ? 'leggendarie' : 'mitica'} per mazzo.` };
const contaP = (m, id) => { const n = copieIn(m, id); return `<button data-leva="${id}" ${n ? '' : 'disabled'} aria-label="Togli ${DB[id].nome}">−</button><span aria-label="${n} di ${Math.min(S.coll[id], maxCopie(id))}">${n}/${Math.min(S.coll[id], maxCopie(id))}</span><button data-metti="${id}" class="${entra(m, id) ? '' : 'no'}" aria-label="Aggiungi ${DB[id].nome}">+</button>` };
const classiP = (m, id) => `vaP ${copieIn(m, id) ? 'dentro' : ''} ${entra(m, id) ? '' : 'colma'}`;
const passaP = c => (!cercaP.tipo || tipoDi(c) === cercaP.tipo) && (cercaP.casa < 0 || c.casa === cercaP.casa) && (!cercaP.rar || c.rar === cercaP.rar) && (!cercaP.el || c.el === cercaP.el) && (!cercaP.arc || c.arc === cercaP.arc) && (!cercaP.solo || (cercaP.solo === 'dentro' ? copieIn(S.mazzi[S.scelto].carte, c.id) : entra(S.mazzi[S.scelto].carte, c.id))) && senzaAccenti(c.nome).includes(cercaP.nome);
function listaMie(m) {
  const mie = inOrdineP(RACCOLTA.filter(c => S.coll[c.id]).sort((a, b) => ORDINE_TIPI.indexOf(tipoDi(a)) - ORDINE_TIPI.indexOf(tipoDi(b)) || a.casa - b.casa || b.rar - a.rar || (a.r || 0) - (b.r || 0)), m), sc = (id, tutte, voci, v) => `<select id="${id}" aria-label="${tutte}"><option value="">${tutte}</option>${voci.map(([k, n]) => `<option value="${k}" ${v === k ? 'selected' : ''}>${n}</option>`).join('')}</select>`;
  const icone = { '': '<b class="tutteP">∗</b>', creatura: quadranteR(1), stella: STELLA };
  return `<div class="mieP" id="mieP"><header><h2>Le tue carte <span class="trovateP" aria-live="polite"></span></h2><p>Premi + e −, oppure tieni premuta una carta e trascinala nel mazzo. Per toglierla, trascinala fuori.</p></header>
    <div class="barraP"><div class="rigaP"><input type="search" id="p-nome" placeholder="Cerca" aria-label="Cerca per nome" autocomplete="off" value="${cercaP.nome}"><select id="p-ordine" aria-label="Ordine">${Object.entries(ORDINI).map(([k, v]) => `<option value="${k}" ${cercaP.ordine === k ? 'selected' : ''}>${v[0]}</option>`).join('')}</select><button data-filtri aria-expanded="${filtriAperti}" aria-controls="p-filtri"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18v2.200H3zM6.500 11h11v2.200h-11zM10 17h4v2.200h-4z"/></svg>Filtri<i hidden></i></button></div>
    <div class="chipP tipiP" role="group" aria-label="Tipo">${[['', 'Tutte'], ['creatura', 'Creature'], ['strategia', 'Strategie'], ['insidia', 'Insidie'], ['arena', 'Arene'], ['stella', 'Costellazioni']].map(([t, n]) => `<button data-tipo-p="${t}" aria-pressed="${t === cercaP.tipo}"><span>${icone[t] || segnoTipo(t)}</span>${n}</button>`).join('')}</div>
    <div id="p-filtri" ${filtriAperti ? '' : 'hidden'}><div class="altriP"><select id="p-casa" aria-label="Casa"><option value="-1">Ogni Casa</option>${CASE.map((c, i) => `<option value="${i}" ${cercaP.casa === i ? 'selected' : ''}>${c.nome}</option>`).join('')}</select><select id="p-rar" aria-label="Rarità"><option value="0">Ogni rarità</option>${RARITA.slice(1).map((v, i) => `<option value="${i + 1}" ${cercaP.rar === i + 1 ? 'selected' : ''}>${v}</option>`).join('')}</select>${sc('p-el', 'Ogni elemento', Object.entries(ELEMENTI).map(([k, v]) => [k, v.nome]), cercaP.el)}${sc('p-arc', 'Ogni archetipo', Object.entries(ARCHETIPI).map(([k, v]) => [k, v.nome]).sort((a, b) => a[1].localeCompare(b[1], 'it')), cercaP.arc)}</div>
    <div class="soloP"><button data-solo="aggiungibili" aria-pressed="${cercaP.solo === 'aggiungibili'}">Aggiungibili</button><button data-solo="dentro" aria-pressed="${cercaP.solo === 'dentro'}">Nel mazzo</button><button data-azzera hidden>Azzera filtri</button></div></div></div>
    <p class="nessuna" hidden>Nessuna carta trovata. <button data-azzera hidden>Azzera filtri</button></p><div class="griglia">${mie.map(c => `<div class="${classiP(m, c.id)}" data-p="${c.id}"><button data-carta="${c.id}" aria-label="Vedi ${c.nome}">${cartina(c.id, true)}</button><div class="numP">${contaP(m, c.id)}</div></div>`).join('')}</div></div>`;
}
// Cambiando tipo mentre si è a metà lista, si riparte dalla prima carta
function cimaLista() { const g = $('.mieP .griglia').getBoundingClientRect().top, f = $('.barraP').getBoundingClientRect().bottom; if (g < f) scrollBy(0, g - f - 12) }
function filtraP() { let n = 0; for (const x of $$('.mieP [data-p]')) n += !(x.hidden = !passaP(DB[x.dataset.p])); $('.mieP .nessuna').hidden = n > 0; $('.trovateP').textContent = n1(n, 'carta', 'carte'); const k = [cercaP.casa >= 0, cercaP.rar, cercaP.el, cercaP.arc, cercaP.solo].filter(Boolean).length, i = $('[data-filtri] i'); i.hidden = !k; i.textContent = k; for (const x of $$('[data-azzera]')) x.hidden = !(k || cercaP.tipo || cercaP.nome) }
let filtriAperti = false;
// Scorrendo verso le carte la griglia si stringe e lascia loro spazio. L'altezza della pagina non cambia: la differenza diventa margine
let misureG = null;
function misuraGriglia() {
  const g = $('#m-griglia'), o = $('.officina'); if (!g || !o) return; const larga = innerWidth >= 900 || innerHeight <= 620; g.classList.remove('stretta'); g.style.marginBottom = ''; misureG = null; if (larga) return;
  const a = g.offsetHeight; g.classList.add('stretta'); const b = g.offsetHeight; g.classList.remove('stretta'); misureG = a - b; o.style.setProperty('--gh', b + 'px');
}
function stringiGriglia() {
  const g = $('#m-griglia'); if (!g || !misureG) return; const oltre = $('#testa').offsetHeight + 5 - $('#m-segno').getBoundingClientRect().top, si = oltre > misureG;
  if (si !== g.classList.contains('stretta')) { g.classList.toggle('stretta', si); g.style.marginBottom = si ? misureG + 'px' : '' }
}
addEventListener('scroll', stringiGriglia, { passive: true }); addEventListener('resize', () => { misuraGriglia(); stringiGriglia() });
// Il portamazzo in uso è sempre in vista nella fila
function inquadraPorta() { const f = $('#m-schede'), b = f?.querySelector('[aria-pressed=true]'); if (b) f.scrollLeft = b.offsetLeft - (f.clientWidth - b.offsetWidth) / 2 }
vista.addEventListener('input', e => { if (!/^p-/.test(e.target.id)) return; cercaP.nome = senzaAccenti($('#p-nome').value.trim()); cercaP.casa = +$('#p-casa').value; cercaP.rar = +$('#p-rar').value; cercaP.el = $('#p-el').value; cercaP.arc = $('#p-arc').value;
  if (e.target.id === 'p-ordine') { cercaP.ordine = e.target.value; $('#mieP').outerHTML = listaMie(S.mazzi[S.scelto].carte); $('#p-ordine').focus({ preventScroll: true }) } filtraP() });
// Aggiunge o toglie una copia aggiornando solo ciò che cambia: la pagina non si sposta
function cambiaMazzo(id, su) {
  const m = S.mazzi[S.scelto].carte; if (su && !entra(m, id)) { avvisa(motivoP(m, id)); return false } if (!su && !copieIn(m, id)) return false;
  if (DB[id].stella && !su) { togliCielo(id); return true }
  ricorda(); if (DB[id].stella) S.mazzi[S.scelto].cielo = [...cieloMazzo(), id]; else if (su) m.push(id); else m.splice(m.indexOf(id), 1); if (!(su && postoScelto?.[0] === id)) postoScelto = null; suona('carta'); salva(); aggiornaMazzo(); if (su) { const x = $$(`.postiM [data-slot="${id}"]`).at(-1); x?.classList.add('arriva') } return true;
}
function togliCielo(id) { ricorda(); S.mazzi[S.scelto].cielo = cieloMazzo().filter(x => x !== id); postoScelto = null; suona('carta'); salva(); aggiornaMazzo() }
function aggiornaMazzo() {
  const m = S.mazzi[S.scelto].carte, p = partiMazzo(m); if (!$('#mieP')) return VISTE.mazzo();
  for (const k in p) { const x = $('#m-' + k); if (x.dataset.h !== p[k]) { x.innerHTML = p[k]; x.dataset.h = p[k] } } $('[data-svuota]').disabled = $('[data-duplica]').disabled = !m.length; const nc = consigliMazzo(m).length; $('.riassuntoM summary i').textContent = nc ? n1(nc, 'consiglio', 'consigli') : '';
  if (cercaP.solo) filtraP(); // i filtri Nel mazzo e Aggiungibili seguono le modifiche
 
  for (const x of $$('.mieP [data-p]')) { const id = x.dataset.p, h = contaP(m, id), cl = classiP(m, id); if (x.className !== cl) x.className = cl; if (x.dataset.h !== h) { x.lastElementChild.innerHTML = h; x.dataset.h = h } }
}
function partiMazzo(m) {
  const attese = [0, 1, 2, 3].map(r => m.filter(id => DB[id].tipo === 'creatura' && DB[id].r === r).length), mx = Math.max(1, ...attese), n = {}; for (const id of m) if (DB[id].arc) n[DB[id].arc] = (n[DB[id].arc] || 0) + 1;
  const arc = Object.entries(n).filter(x => x[1] > 1).sort((a, b) => b[1] - a[1]), t = tavolaMazzo(m, cieloMazzo());
  return { ...t,
    schede: scaffale(),
    stat: `${consigliMazzo(m).length ? `<ul class="consigliM">${consigliMazzo(m).map(x => `<li>${x}</li>`).join('')}</ul>` : ''}<ul class="tipiM" aria-label="Composizione del mazzo">${[['creatura', 'Creatura', 'Creature'], ['strategia', 'Strategia', 'Strategie'], ['insidia', 'Insidia', 'Insidie'], ['arena', 'Arena', 'Arene']].map(([t, u, p]) => { const k = m.filter(id => DB[id].tipo === t).length; return `<li><b>${k}</b>${k === 1 ? u : p}</li>` }).join('')}</ul>
      <div class="curva" aria-label="Creature per rintocchi di viaggio">${attese.map((n, r) => `<span><i style="height:${n / mx * 34}px"></i>${n}<small>viaggio ${r}</small></span>`).join('')}</div>
      ${arc.length ? `<p class="arcM">Archetipi: ${arc.map(([a, k]) => `<b>${ARCHETIPI[a].nome} ${k}</b>`).join(' ')}</p>` : ''}` };
}
/* Trascinare: dalla lista al mazzo per aggiungere, dal mazzo a fuori per togliere. Con il dito si tiene premuto un istante, così lo scorrimento resta libero */
let presaM = null, ingoiaM = 0;
const sopraM = e => { const t = $('#m-griglia').getBoundingClientRect(); return e.x > t.left - 8 && e.x < t.right + 8 && e.y > t.top - 8 && e.y < t.bottom + 8 };
const spostaM = z => { z.g.style.transform = `translate(${z.x - 44}px,${z.y - 92}px) rotate(${z.dalMazzo ? -4 : 4}deg)`; const su = sopraM(z); $('#m-griglia').classList.toggle('sopra', !z.dalMazzo && su); z.g.classList.toggle('via', z.dalMazzo && !su) };
function sollevaM() {
  const z = presaM; clearTimeout(z.timer); const m = S.mazzi[S.scelto].carte;
  if (!z.dalMazzo && !entra(m, z.id)) { presaM = null; ingoiaM = Date.now() + 400; return avvisa(motivoP(m, z.id)) }
  z.g = document.createElement('div'); z.g.className = 'volante'; z.g.innerHTML = cartina(z.id) + '<b>Togli</b>'; document.body.append(z.g); document.body.classList.add('trascinaM', z.dalMazzo ? 'togliM' : 'mettiM'); z.b.classList.add('presaM');
  navigator.vibrate?.(12); suona('carta'); spostaM(z); z.giro = requestAnimationFrame(scorriM);
}
// Vicino al bordo la pagina scorre, ma solo se la griglia non è in vista
function scorriM() { const z = presaM; if (!z?.g) return; const t = $('#m-griglia').getBoundingClientRect(), h = $('#testa').offsetHeight; if (z.y < h + 60 && t.top < h - 4) scrollBy(0, -9); else if (z.y > innerHeight - 50 && t.bottom > innerHeight) scrollBy(0, 9); z.giro = requestAnimationFrame(scorriM) }
function lasciaM(e, annulla) {
  const z = presaM; if (!z || e.pointerId !== z.p) return; clearTimeout(z.timer); presaM = null; if (!z.g) return;
  cancelAnimationFrame(z.giro); z.g.remove(); z.b.classList.remove('presaM'); document.body.classList.remove('trascinaM', 'togliM', 'mettiM'); $('#m-griglia')?.classList.remove('sopra'); ingoiaM = Date.now() + 120;
  if (annulla || !$('#m-griglia')) return; const su = sopraM(z);
  if (!z.dalMazzo && su) cambiaMazzo(z.id, true); else if (z.dalMazzo && !su) DB[z.id].stella ? togliCielo(z.id) : cambiaMazzo(z.id, false);
}
vista.addEventListener('pointerdown', e => {
  if (e.button || presaM || !$('#mieP')) return; const b = e.target.closest('.officina [data-slot],.mieP [data-carta]'); if (!b) return;
  presaM = { b, id: b.dataset.slot || b.dataset.carta, dalMazzo: !!b.dataset.slot, p: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, mouse: e.pointerType === 'mouse' };
  if (!presaM.mouse) presaM.timer = setTimeout(sollevaM, 190);
});
addEventListener('pointermove', e => {
  const z = presaM; if (!z || e.pointerId !== z.p) return; z.x = e.clientX; z.y = e.clientY;
  if (z.g) return spostaM(z); if (Math.hypot(z.x - z.x0, z.y - z.y0) < 8) return;
  if (z.mouse) sollevaM(); else { clearTimeout(z.timer); presaM = null } // il dito si è mosso subito: sta scorrendo la pagina
});
addEventListener('pointerup', e => lasciaM(e)); addEventListener('pointercancel', e => lasciaM(e, true));
vista.addEventListener('touchmove', e => { if (presaM?.g && e.cancelable) e.preventDefault() }, { passive: false });
for (const t of ['contextmenu', 'dragstart']) vista.addEventListener(t, e => { if (e.target.closest('.tavolaM,.mieP')) e.preventDefault() });
document.addEventListener('click', e => { if (Date.now() < ingoiaM) { e.stopPropagation(); e.preventDefault() } ingoiaM = 0 }, true);
const ridisegna = () => { if (document.body.dataset.vista !== 'mazzo') return; const y = scrollY; VISTE.mazzo(); scrollTo(0, y) };
const voceCielo = (c, m) => { const no = m ? mancanti(c, m) : []; return no.length ? `Nel mazzo manca ${no.map(nomeUnione).join(' e ')}.` : '' };
function scegliCielo() {
  const m = S.mazzi[S.scelto], c = cieloMazzo(), l = [...COSTELLAZIONI].sort((a, b) => !S.coll[a.id] - !S.coll[b.id] || mancanti(a, m.carte).length - mancanti(b, m.carte).length), y = finestra.open && $('.sceltaC') ? finestra.scrollTop : 0;
  apriFinestra(`<div class="guida sceltaC"><h2>Firmamento</h2><p><b>${nomeMazzo()}.</b> Porta in duello fino a ${FIRMAMENTO} Costellazioni. Quando hai in campo le creature giuste puoi unirle. Si trovano nelle bustine: ne hai ${COSTELLAZIONI.filter(x => S.coll[x.id]).length} su ${COSTELLAZIONI.length}. Una sola può essere mitica. Non contano nei limiti di rarità del mazzo.</p><p class="tasti"><button class="tasto ${m.cielo ? 'vuoto' : ''}" data-cielo-auto aria-pressed="${!m.cielo}">Scelta automatica</button></p><ul class="listaC">${l.map(x => { const si = c.includes(x.id), mia = S.coll[x.id]; return `<li class="${si ? 'si' : ''} ${mia ? '' : 'nonMia'}"><button data-vedi="${x.id}" aria-label="Vedi ${x.nome}">${cartina(x.id, true)}</button><div><b>${x.nome}</b><span>${x.materiali}</span>${!mia ? `<small>Bustine: ${espansione(x).nome}</small>` : voceCielo(x, m.carte) ? `<small>${voceCielo(x, m.carte)}</small>` : ''}</div>${mia ? `<button class="mini" data-cielo-id="${x.id}" ${!si && !cieloValido([...c, x.id]) ? 'disabled' : ''}>${si ? 'Togli' : 'Aggiungi'}</button>` : ''}</li>` }).join('')}</ul></div>`);
  finestra.scrollTop = y;
}
finestra.addEventListener('click', e => {
  const b = e.target.closest('[data-cielo-id],[data-cielo-auto]'); if (!b || b.disabled) return; const m = S.mazzi[S.scelto], id = b.dataset.cieloId; ricorda();
  if (id) { const c = [...cieloMazzo()]; m.cielo = c.includes(id) ? c.filter(x => x !== id) : [...c, id] } else m.cielo = null;
  suona('carta'); salva(); scegliCielo(); const y = scrollY; VISTE.mazzo(); scrollTo(0, y);
});
const elencoArchetipi = () => `<div class="archetipi">${Object.values(ARCHETIPI).map(a => `<article class="k${a.casa}"><h3>${a.nome}<small>${a.stile}, ${a.carte.length} carte</small></h3><p><b>Legame.</b> ${a.legame}</p><button class="mini" data-arcaico="${a.id}">Vedi le carte</button></article>`).join('')}</div>`;
/* Viste */
// Medaglie dei traguardi
const SEGNI_T = {
  vittorie: 'M7 3h10v2h4v3c0 3-2 5-4.500 5.300C15.600 15 14.500 16 13 16.300V19h4v2H7v-2h4v-2.700C9.500 16 8.400 15 7.500 13.300 5 13 3 11 3 8V5h4zM5 7v1c0 1.500.7 2.700 2 3.100V7zm14 0h-2v4.100c1.300-.4 2-1.600 2-3.100z', rivali: 'M5 2h2v2h12l-3 4.500L19 13H7v9H5z', difficile: 'M12 2l8 3v6c0 5-3.500 9-8 11-4.500-2-8-6-8-11V5zm0 3.200L7 7v4c0 3.500 2 6.200 5 7.900z',
  estremo: 'M13 1c1 4 6 6.500 6 13a7 7 0 0 1-14 0c0-3 1.500-5 3-6.500C8.300 9.500 9 11 10.500 11 12 8 10.500 4.500 13 1z', strappo: 'M14 1L4 14h6l-2 9L20 9h-7z', aperte: 'M12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zM11 1h2v4h-2zm0 18h2v4h-2zM1 11h4v2H1zm18 0h4v2h-4zM3.500 5L5 3.500 7.800 6.300 6.300 7.800zM16.200 17.700l1.500-1.500L20.500 19 19 20.500zM3.500 19l2.800-2.800 1.500 1.500L5 20.500zM16.200 6.300L19 3.500 20.500 5l-2.800 2.800z',
  insidie: 'M1 13C4 5 20 5 23 13l-3-1-2 4-3-4-3 4-3-4-3 4-2-4zM3 17c4 5 14 5 18 0l-2.500.8L16 16l-4 3-4-3-2.500 1.800z', ombre: 'M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20zm0 2.500a7.500 7.500 0 1 0 0 15 7.500 7.500 0 0 0 0-15zM11 7h2v4.500l3.200 2-1 1.700L11 12.600z', richiami: 'M12 2a2 2 0 0 1 2 2c3 1 4.500 3.500 4.500 7v4l2 3h-17l2-3v-4c0-3.500 1.500-6 4.500-7a2 2 0 0 1 2-2zM9.500 19.500h5a2.500 2.500 0 0 1-5 0z',
  carte: 'M4 4l9-2 3.500 15-9 2zM15 4h5v17h-9l7-1.700z', leggende: 'M2 19L1 6l6 4 5-8 5 8 6-4-1 13zM2 20.500h20V23H2z', mitiche: 'M7 3h10l5 6-10 13L2 9zm.8 2.500L5.500 8.500h3.200zm8.400 0l-.9 3h3.200zM9 10.500l3 8 3-8z', stelle: 'M12 1l2.600 8.400L23 12l-8.400 2.600L12 23l-2.600-8.400L1 12l8.400-2.600z',
  boss: 'M2 4l5 4 5-6 5 6 5-4-2 11H4zM4 17h16v4H4zM8 10.500a1.500 1.500 0 1 0 .1 0zM16 10.500a1.500 1.500 0 1 0 .1 0z', disgeli: 'M12 1C8 7 5 10.500 5 15a7 7 0 0 0 14 0c0-4.500-3-8-7-14zM8 14.500h2a2.500 2.500 0 0 0 2.500 3v2A4.700 4.700 0 0 1 8 14.500z', sogni: 'M14 2a10 10 0 1 0 8 13A8.500 8.500 0 0 1 14 2zM18 3l1 2.500 2.500 1-2.500 1-1 2.500-1-2.500-2.500-1 2.500-1z',
  tutorial: 'M2 4c4-1 7-.5 9 1.500V21c-2-2-5-2.500-9-1.500zM22 4c-4-1-7-.5-9 1.500V21c2-2 5-2.500 9-1.500z', storia: 'M6 2h13v15h2v2a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V4a2 2 0 0 1 2-2zm2 4v2h8V6zm0 4v2h8v-2zm0 4v2h5v-2z'
};
// Ogni famiglia mostra il gradino successivo; le tacche dicono quanti ne sono stati raggiunti
function famigliaT(k, nome) {
  const l = TRAGUARDI.map(t => [...t, chiaveT(t)]).filter(t => t[0] === k).sort((a, b) => a[1] - b[1]), presi = l.filter(t => S.presi.includes(t[4])).length, p = l.find(t => !S.presi.includes(t[4])), t = p || l.at(-1), v = Math.min(t[1], valoreStat(k));
  return `<li class="${p ? '' : 'fatto'}"><span class="medaglia m${Math.round(presi / l.length * 3)}" aria-hidden="true"><svg viewBox="0 0 24 24"><path fill-rule="evenodd" d="${SEGNI_T[k]}"/></svg></span><div><h3>${nome}</h3><p>${t[3]}</p>${p ? `<div class="corsaT"><i><u style="width:${v / t[1] * 100}%"></u></i><small>${v} di ${t[1]}</small></div>` : ''}</div><div class="premioT">${p ? `<b>+${t[2]}</b><small>granelli</small>` : '<b>Completato</b>'}${l.length > 1 ? `<span class="tacche" role="img" aria-label="${presi} obiettivi raggiunti su ${l.length}">${l.map((_, n) => `<u class="${n < presi ? 'si' : ''}"></u>`).join('')}</span>` : ''}</div></li>`;
}
const VISTE = {
  // La schermata del titolo: un tocco in qualunque punto porta al gioco
  inizio() {
    const entra = !entrata && !ridotto(); entrata = true;
    vista.innerHTML = `<section class="poster ${entra ? 'entra' : ''}" data-entra><div class="panorama" aria-hidden="true">${PAESAGGIO}</div>
      <div class="insegna"><h1><i class="raggiera" aria-hidden="true"></i><img src="grafica/logo.webp" alt="Meridiana" width="1000" height="655"><i class="lustro" aria-hidden="true"></i><i class="bagliore" aria-hidden="true"></i></h1><p>Quattro Case si contendono il corso del tempo.</p><div class="tasti"><button class="tasto grosso" data-entra>Tocca per giocare</button></div></div>
      <div class="ventaglio" aria-hidden="true">${['serafina', 'helion', 'vesperia', 'noctis'].map((id, h) => `<span class="cartaI" style="--i:${h}">${cartina(id)}</span>`).join('')}</div></section>`;
    lontano.disconnect(); lontano.observe($('.poster')); provaFluido();
  },
  gioca() {
    if (!S || ricomincia) {
      vista.innerHTML = `<section class="inizio"><h1>Scegli il tuo primo mazzo</h1><p>Quattro mazzi pronti da 30 carte, tutti con 5 carte non comuni e 2 rare. Toccane uno per vedere le carte, provarlo nel tutorial o ottenerlo subito.</p><div class="scelte">${INIZIALI.map((m, h) => `<button class="scelta k${h}" data-casa="${h}">${illustra(m.copertina)}<b>${m.nome}</b><i>${stemma(h)}Casa ${CASE[h].nome}</i><span>${m.stile}</span></button>`).join('')}</div>${S ? '<p class="tasti"><button class="tasto vuoto" data-torna>Annulla e torna alla partita attuale</button></p>' : '<p class="tasti"><button class="tasto vuoto" data-importa>Hai già una partita? Incolla i progressi</button></p>'}</section>`;
      return;
    }
    const sospeso = leggiLocale('meridiana-duello'), p = S.storia.passo, tot = TAPPE_STORIA.length, cap = STORIA[TAPPE_STORIA[Math.min(p, tot - 1)].cap], vinti = RIVALI.filter(r => S.gradi[r.id].some(Boolean)).length, fatte = LEZIONI.filter((_, i) => S.lezioni >> i & 1).length, amico = sfidaSospesa();
    const modo = (attr, arte, nome, testo, nota, cl = '') => `<${attr.startsWith('href') ? 'a' : 'button'} class="modo ${cl}" ${attr}>${arte}<span class="testoM"><b>${nome}</b><i>${testo}</i><small>${nota}</small></span></${attr.startsWith('href') ? 'a' : 'button'}>`;
    vista.innerHTML = `<section class="modi"><h1>Gioca</h1>${sospeso ? '<a class="tasto grosso" href="#duello">Riprendi il duello</a>' : ''}${amico ? `<button class="tasto grosso" data-amici="riprendi">Riprendi la sfida con ${amico}</button>` : ''}
      <div class="listaModi">${[
        modo('href="#storia"', illustra(cap.sfondo), 'Storia', p >= tot ? 'Due parti, dieci capitoli' : cap.nome, p >= tot ? 'Completata' : `${p} duelli vinti su ${tot}`),
        modo('href="#avversari"', illustra('helion'), 'Avversari', `${RIVALI.length} rivali, quattro difficoltà`, `${vinti} sconfitti su ${RIVALI.length}`),
        modo('data-amici="lontano"', illustra('gemelli' in DB ? 'gemelli' : 'vesperia'), 'Multigiocatore', 'Sfida altre persone a distanza', 'Entra nella lobby'),
        modo('href="#scambio"', illustra('mercante'), 'Scambio', 'Scambia le carte con altre persone', S.sospesi.length ? n1(S.sospesi.length, 'scambio in sospeso', 'scambi in sospeso') : scambioVivo() ? 'Scambio in corso' : 'Con un codice'),
        modo('href="#lezioni"', illustra('serafina'), 'Tutorial', 'Impara a giocare in nove lezioni', S.stat.tutorial ? 'Completato' : `${fatte} lezioni su ${LEZIONI.length}`, S.stat.tutorial ? '' : 'primo')].sort((a, b) => b.includes('modo primo') - a.includes('modo primo')).join('')}</div>${sezioneModi(modo)}</section>`;
  },
  avversari() {
    if (!S) return vai('gioca');
    const m = S.mazzi[S.scelto].carte, ok = pronto(m), fila = [...RIVALI].sort((a, b) => a.liv - b.liv), prossimo = fila.find(r => !S.gradi[r.id].some(Boolean)) || fila.find(r => !S.gradi[r.id][S.diff]);
    vista.innerHTML = `<section class="rivali"><h1>Avversari</h1>${ok ? '' : `<p>Il mazzo <a href="#mazzo">${nomeMazzo()}</a> contiene ${m.length} carte. Ne servono da ${REGOLE.mazzoMin} a ${REGOLE.mazzoMax} per duellare.</p>`}
      <p class="cosaLivello">Tocca un avversario e scegli tra quattro difficoltà: più è alta, più il suo mazzo è forte e più granelli vinci.</p>
      <div class="lista">${fila.map(r => `<button class="rivale k${r.casa} ${r === prossimo ? 'prossimo' : ''}" data-rivale="${r.id}" ${ok ? '' : 'disabled'}>${ritratto(r)}<b>${r.nome}${stemma(r.casa)}</b><span>${r.titolo}</span><q>${r.frase}</q><small>${gradiVinti(r)}Da ${premio(r, 0)} a ${premio(r, 3)} granelli${busteRivale(r, 0) ? ' e bustine' : ''}</small></button>`).join('')}</div></section>`;
  },
  traguardi() {
    if (!S) return vai('gioca');
    const presi = S.presi.length, tot = TRAGUARDI.length, vinti = TRAGUARDI.reduce((a, t) => a + (S.presi.includes(chiaveT(t)) ? t[2] : 0), 0);
    vista.innerHTML = `<section class="traguardi">${schedeObiettivi('traguardi')}<h1>Traguardi</h1><p>I granelli si ricevono da soli appena raggiungi un obiettivo.</p><div class="sommaT"><div class="cerchioT" style="--p:${presi / tot * 100}%"><b>${Math.floor(presi / tot * 100)}%</b></div><dl><div><dt>Raggiunti</dt><dd>${presi} di ${tot}</dd></div><div><dt>Granelli ottenuti</dt><dd>${vinti}</dd></div></dl></div>
      ${SEZIONI_TRAGUARDI.map(([nome, f]) => `<h2>${nome}</h2><ul>${Object.entries(f).map(([k, n]) => famigliaT(k, n)).join('')}</ul>`).join('')}</section>`;
  },
  impostazioni() {
    vista.innerHTML = `<article class="regole impostazioni"><h1>Impostazioni</h1>${S ? `<h2>Suono e animazioni</h2><div class="tasti">${comandi()}</div><h2>Trasferisci i progressi</h2><p>Copia i progressi da qui e incollali nell’altra versione del gioco, per esempio nell’app.</p><p class="tasti"><button class="tasto vuoto" data-esporta>Copia i progressi</button><button class="tasto vuoto" data-importa>Incolla i progressi</button></p><h2>Nuova partita</h2><p>Ricomincia scegliendo uno dei quattro mazzi iniziali.</p><p class="tasti"><button class="tasto rischio" data-nuova>Ricomincia da capo</button></p>` : '<p>Le impostazioni compaiono dopo la scelta del primo mazzo.</p>'}</article>`;
  },
  mazzo() {
    if (!S) return vai('gioca');
    const m = S.mazzi[S.scelto].carte, conta = id => copieIn(m, id);
    if (postoScelto && !m.includes(postoScelto[0]) && !cieloMazzo().includes(postoScelto[0])) postoScelto = null;
    const testa = `<div class="barraMazzo"><div class="linguette schedeM" role="group" aria-label="Sezione"><button data-scheda="mazzo" aria-pressed="${schedaM === 'mazzo'}">I miei mazzi</button><button data-scheda="collezione" aria-pressed="${schedaM !== 'mazzo'}">Collezione</button></div>`;
    if (schedaM === 'mazzo') {
      const p = partiMazzo(m);
      vista.innerHTML = `<section class="officina">${testa}</div><div class="scaffale" id="m-schede" role="group" aria-label="Portamazzo">${p.schede}</div>
      <div class="titoloM"><h1><button data-rinomina aria-label="Rinomina ${nomeMazzo()}">${nomeMazzo()}<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 16.600V20h3.400L18.300 9.100l-3.400-3.400zM16.200 4.400l3.400 3.400 1.200-1.200a1.500 1.500 0 0 0 0-2.100l-1.300-1.300a1.500 1.500 0 0 0-2.100 0z"/></svg></button></h1></div>
      <div class="attrezzi"><button class="oro" data-completa><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 19.600 14.600 8l1.400 1.400L4.400 21zM16 2l1.100 2.900L20 6l-2.900 1.100L16 10l-1.100-2.900L12 6l2.900-1.100zM20 11l.8 2.200L23 14l-2.200.8L20 17l-.8-2.200L17 14l2.200-.8zM7 3l.8 2.200L10 6l-2.200.8L7 9l-.8-2.200L4 6l2.200-.8z"/></svg>Auto</button><button data-automatico><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 2h12a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm0 2v16h12V4zm6 2.500 1.600 3.900 3.900 1.600-3.900 1.600L12 17.500l-1.600-3.900L6.500 12l3.900-1.600z"/></svg>Da carta</button><button data-personalizza><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.700 3.300a2 2 0 0 0-2.800 0L9.600 11.600l2.800 2.800 8.300-8.300a2 2 0 0 0 0-2.800zM8 13c-2 0-3.500 1.500-3.500 3.500 0 1.500-.8 2.500-2.500 3 1.200 1 2.800 1.500 4.500 1.500 2.700 0 5-1.800 5-4.500z"/></svg>Aspetto</button><button data-duplica ${m.length ? '' : 'disabled'}><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 2h11a2 2 0 0 1 2 2v12h-2V4H8zM5 6h10a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2zm0 2v12h10V8z"/></svg>Duplica</button><button class="rischio" data-svuota ${m.length ? '' : 'disabled'}><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 2h6l1 2h5v2H3V4h5zM5 8h14l-1.100 12.200A2 2 0 0 1 15.900 22H8.100a2 2 0 0 1-2-1.800zm4 3v8h2v-8zm4 0v8h2v-8z"/></svg>Svuota</button></div>
      <div class="banchetto"><div class="colM"><i id="m-segno"></i><div class="tavolaM" id="m-griglia">${p.griglia}</div><div id="m-stelle">${p.stelle}</div><details class="riassuntoM" ${statAperte ? 'open' : ''}><summary>Composizione <i>${consigliMazzo(m).length ? n1(consigliMazzo(m).length, 'consiglio', 'consigli') : ''}</i></summary><div id="m-stat">${p.stat}</div></details></div>${listaMie(m)}</div></section>`;
      inquadraPorta(); misuraGriglia();
      $('.officina').style.setProperty('--testa', $('#testa').offsetHeight + 'px'); $('.riassuntoM').addEventListener('toggle', e => { statAperte = e.target.open }); filtraP(); stringiGriglia(); return;
    }
    const lista = RACCOLTA.filter(c => (filtro.casa < 0 || c.casa === filtro.casa) && (!filtro.tipo || tipoDi(c) === filtro.tipo) && (!filtro.el || c.el === filtro.el) && (!filtro.mie || S.coll[c.id]) && (!filtro.ecc || eccesso(c.id)) && (!filtro.arc || c.arc === filtro.arc) && (!filtro.rar || c.rar === filtro.rar) && (!filtro.serie || (c.serie || 1) === filtro.serie)).sort((a, b) => !S.coll[a.id] - !S.coll[b.id] || b.rar - a.rar || a.serie - b.serie || a.numero - b.numero); // prima quelle possedute, dalla più rara
    const tot = RACCOLTA.filter(c => S.coll[c.id]).length;
    vista.innerHTML = `<section class="officina">${testa}<p class="cosaLivello">I pulsanti + e − cambiano il mazzo <b>${nomeMazzo()}</b>, che ha ${n1(m.length, 'carta', 'carte')}.</p></div>
      <div class="filtri"><label>Casa <select id="f-casa"><option value="-1">Tutte</option>${CASE.map((c, i) => `<option value="${i}" ${filtro.casa === i ? 'selected' : ''}>${c.nome}</option>`).join('')}</select></label><label>Tipo <select id="f-tipo"><option value="">Tutti</option>${Object.entries(TIPI).map(([k, v]) => `<option value="${k}" ${filtro.tipo === k ? 'selected' : ''}>${v}</option>`).join('')}<option value="stella" ${filtro.tipo === 'stella' ? 'selected' : ''}>Costellazione</option></select></label><label>Elemento <select id="f-el"><option value="">Tutti</option>${Object.entries(ELEMENTI).map(([k, v]) => `<option value="${k}" ${filtro.el === k ? 'selected' : ''}>${v.nome}</option>`).join('')}</select></label><label>Archetipo <select id="f-arc"><option value="">Tutti</option>${Object.entries(ARCHETIPI).map(([k, v]) => `<option value="${k}" ${filtro.arc === k ? 'selected' : ''}>${v.nome}</option>`).join('')}</select></label><label>Rarità <select id="f-rar"><option value="0">Tutte</option>${RARITA.slice(1).map((v, i) => `<option value="${i + 1}" ${filtro.rar === i + 1 ? 'selected' : ''}>${v}</option>`).join('')}</select></label><label>Espansione <select id="f-serie"><option value="0">Tutte</option>${ESPANSIONI.map(e => `<option value="${e.serie}" ${filtro.serie === e.serie ? 'selected' : ''}>${e.nome}</option>`).join('')}</select></label><label class="spunta"><input type="checkbox" id="f-mie" ${filtro.mie ? 'checked' : ''}> Solo carte possedute</label><label class="spunta"><input type="checkbox" id="f-ecc" ${filtro.ecc ? 'checked' : ''}> Solo copie in eccesso (${RACCOLTA.reduce((n, c) => n + eccesso(c.id), 0)})</label><span>Collezione: ${tot} su ${RACCOLTA.length}</span></div>
      <div class="griglia">${lista.map(c => { const n = conta(c.id), h = S.coll[c.id] || 0; return `<div class="voce ${h ? '' : 'manca'} ${n ? 'dentro' : ''}"><button data-carta="${c.id}" aria-label="Vedi ${c.nome}">${cartina(c.id, true)}${eccesso(c.id) ? `<span class="extra">+${eccesso(c.id)}</span>` : ''}</button><div class="conta">${h ? `<button data-meno="${c.id}" ${n ? '' : 'disabled'} aria-label="Togli ${c.nome}">−</button><span>${n} di ${Math.min(h, maxCopie(c.id))}</span><button data-piu="${c.id}" ${entra(m, c.id) ? '' : 'disabled'} aria-label="Aggiungi ${c.nome}">+</button>` : `<button class="creaV" data-carta="${c.id}">${c.rar === 6 ? 'Solo bustine' : `Crea: ${COSTO_CREA[c.rar]}`}</button>`}</div></div>` }).join('')}</div></section>`;
  },
  bustine() {
    if (!S) return vai('gioca');
    vista.innerHTML = `<section class="bustine"><h1>Negozio</h1>${schedeN(0)}<p>Ogni bustina contiene 5 carte della stessa espansione. L’ultima è sempre di rarità Rara o superiore. Tra epiche, leggendarie e mitiche ci sono anche le Costellazioni.</p>
      <div class="banco" id="banco">${ESPANSIONI.map(e => { const s = e.serie, tot = RACCOLTA.filter(c => c.serie === s).length, n = ottenute(s), premi = daRiscuotere(s), blocco = apribile(s) ? '' : 'disabled'; return `<div class="espansione"><button class="bustina s${s}" data-bustina="${s}" ${blocco} ${S.omaggi[s - 1] ? 'data-gratis' : ''} aria-label="Apri una bustina ${e.nome}">${segno('busta-' + s, 'busta')}</button><p>${e.motto}</p><p class="mec"><strong>${e.mec}.</strong> ${MECCANICHE[e.mec]}</p><p class="mec"><strong>Costellazioni.</strong> ${COSTELLAZIONI.filter(c => c.serie === s).length}: ${[...new Set(COSTELLAZIONI.filter(c => c.serie === s).map(c => ARCHETIPI[c.arc].nome))].join(', ')}.</p><i class="barretta"><u style="width:${n / tot * 100}%"></u></i><small>${n} di ${tot} carte ottenute</small><small class="garanzia">${gemma(6)} Mitica garantita entro ${n1(MITICA.garanzia - S.digiuno[s - 1], 'bustina', 'bustine')}</small>${acquisti(s)}<button class="tasto vuoto" data-elenco="${s}">${premi ? `Elenco: ${n1(premi, 'bustina premio', 'bustine premio')}` : 'Elenco e premi'}</button></div>` }).join('')}</div>
      <p id="sottobanco">${ESPANSIONI.some(e => apribile(e.serie)) ? '' : 'Granelli insufficienti. Ogni duello ne assegna, anche in caso di sconfitta.'}</p>
      <div class="odds"><h2>Rarità e probabilità</h2><p>Le carte più rare hanno valori di Forza e Vigore più alti ed effetti più potenti. Dalla rarità Rara in su la carta è olografica; epiche, leggendarie e mitiche sono anche animate.</p><ul>${[1, 2, 3, 4, 5].map(r => `<li>${gemma(r)}<b>${RARITA[r]}</b><span>Carte da 1 a 4: ${SORTE[0][r - 1]}%</span><span>Carta 5: ${SORTE[1][r - 1]}%</span></li>`).join('')}<li>${gemma(6)}<b>${RARITA[6]}</b><span>${percento(MITICA.sorte)} per bustina</span><span>Garantita alla bustina ${MITICA.garanzia}</span></li></ul><p>Le bustine aperte si contano separatamente per ogni espansione. Quando trovi una carta mitica, il conteggio di quell’espansione riparte da zero. Quella garantita è sempre una che ti manca, finché non le hai tutte.</p></div></section>`;
  },
  elenco() {
    if (!S) return vai('gioca');
    if (!elencoDi) {
      vista.innerHTML = `<section class="elenco"><h1>Elenco delle carte</h1><div class="linguette" role="group" aria-label="Espansioni">${linguetteE(0)}</div><p>Le Costellazioni si trovano nelle bustine, come le altre carte. Ne hai ${COSTELLAZIONI.filter(c => S.coll[c.id]).length} su ${COSTELLAZIONI.length}. Entrano in campo unendo le creature indicate, che vanno al cimitero.</p>
      <div class="griglia">${[...COSTELLAZIONI].sort((a, b) => a.serie - b.serie || a.numero - b.numero).map(c => `<div class="voce stellaV ${S.coll[c.id] ? '' : 'manca'}"><button data-carta="${c.id}" aria-label="${c.nome}${S.coll[c.id] ? '' : ', non ottenuta'}">${cartina(c.id, true)}</button><small>${c.materiali}</small><small class="dove">${espansione(c).nome}</small></div>`).join('')}</div><h2>Archetipi</h2><p>Due creature risvegliate dello stesso archetipo attivano il suo Legame.</p>${elencoArchetipi()}</section>`; return;
    }
    const s = elencoDi, e = ESPANSIONI[s - 1], carte = RACCOLTA.filter(c => c.serie === s).sort((a, b) => a.numero - b.numero), n = ottenute(s), presi = S.tappe[s - 1], premi = daRiscuotere(s), prossima = TAPPE.find(([k]) => k > n);
    vista.innerHTML = `<section class="elenco"><h1>Elenco delle carte</h1><div class="linguette" role="group" aria-label="Espansioni">${linguetteE(s)}</div>
      <div class="premi"><p class="quanto"><b>${n}</b> di ${carte.length} carte<small>${prossima ? `Con altre ${prossima[0] - n} ottieni ${n1(prossima[1], 'bustina gratuita', 'bustine gratuite')}` : n < carte.length ? 'Premi tutti raggiunti' : 'Espansione completa'}</small></p>
      <ol>${TAPPE.map(([k, b], i) => `<li class="${i < presi ? 'preso' : n >= k ? 'pronto' : ''}"><b>${k}</b><i><u style="width:${Math.max(0, Math.min(1, (n - (TAPPE[i - 1]?.[0] || 0)) / (k - (TAPPE[i - 1]?.[0] || 0)))) * 100}%"></u></i><span>${i < presi ? 'Riscosso' : n1(b, 'bustina', 'bustine')}</span></li>`).join('')}</ol>
      <div class="tasti"><button class="tasto" data-riscuoti="${s}" ${premi ? '' : 'disabled'}>${premi ? `Riscuoti ${n1(premi, 'bustina', 'bustine')}` : 'Nessun premio da riscuotere'}</button>${S.omaggi[s - 1] ? `<button class="tasto vuoto" data-bustina="${s}" data-n="10" data-gratis>Apri le gratuite: ${S.omaggi[s - 1]}</button>` : '<a class="tasto vuoto" href="#bustine">Vai alle bustine</a>'}</div></div>
      ${[carte.filter(c => !c.stella), carte.filter(c => c.stella)].map((gruppo, g) => `${g ? '<h2>Costellazioni</h2>' : ''}<div class="griglia">${gruppo.map(c => { const h = S.coll[c.id] || 0; return `<div class="voce ${h ? '' : 'manca'}"><button data-carta="${c.id}" aria-label="${c.numero}, ${c.nome}${h ? '' : ', non ottenuta'}">${cartina(c.id, true)}</button><small>${c.numero}/${carte.length}${h ? ` · ${n1(h, 'copia', 'copie')}` : ''}</small></div>` }).join('')}</div>`).join('')}</section>`;
  },
  storia() { vistaStoria() },
  missioni() { vistaMissioni() },
  scambio() { vistaScambio() },
  lezioni() {
    if (!S) return vai('gioca');
    LEZIONI = lezioniPer(S.base); const prossima = LEZIONI.findIndex((_, i) => !(S.lezioni >> i & 1));
    vista.innerHTML = `<section class="lezioni"><h1>Tutorial</h1><p>Nove lezioni guidate di circa un minuto. Ogni passo completato vale ${PREMIO_PASSO} granelli, ogni lezione altri ${PREMIO_LEZIONE}. Completando il tutorial ne ricevi ancora 200.</p>${prova ? `<div class="inProva"><p>Stai provando <b>${INIZIALI[prova.h].nome}</b>.</p><div class="tasti">${sceltaProva()}</div></div>` : ''}<div class="anatomia">${cartaGrande(RUOLI[S.base].lenta)}<ol><li><b>Viaggio</b> (numero nel cerchio): i turni necessari prima che la creatura si risvegli.</li><li><b>Elemento</b> (simbolo colorato): prevale su un altro elemento e dà un bonus nello scontro.</li><li><b>Forza</b> (spada): serve per attaccare.</li><li><b>Vigore</b> (scudo): serve per difendere.</li><li><b>Rarità</b> (simbolo accanto al suo nome): indica la potenza della carta.</li></ol></div>
      <ol class="corsi">${LEZIONI.map((l, i) => { const ok = S.lezioni >> i & 1; return `<li class="${ok ? 'fatta' : ''}"><button data-lezione="${i}"><b>${i + 1}. ${l.nome}</b><span>${l.riassunto}</span><small>${(g => g ? `Fino a +${g} granelli` : 'Granelli riscossi')(Math.max(0, l.passi.length - S.passi[i]) * PREMIO_PASSO + (ok ? 0 : PREMIO_LEZIONE))}</small><i>${ok ? 'Completata' : i === prossima ? 'Inizia' : 'Apri'}</i></button></li>` }).join('')}</ol></section>`;
  },
  regole() {
    vista.innerHTML = `<article class="regole"><h1>Regolamento</h1><p class="grosso">Ognuno comincia con ${REGOLE.vita} punti Vita. Vince chi porta a zero quelli dell’avversario.</p>
    <div class="ore">${CASE.map((c, h) => `<div class="k${h}">${illustra(dellaCasa(h, 5)[0])}${segno('casa-' + h, 'blasone')}<b>${c.nome}</b><span>${c.motto}</span></div>`).join('')}</div>
    <h2>Il campo</h2><div class="pianta" aria-label="Schema del campo"><span>Insidia</span><span class="cap">Combattente</span><span>Insidia</span><span>Creatura</span><span>Creatura</span><span>Creatura</span></div>
    <p><b>Prima linea.</b> Un solo posto per la combattente. Se è vuoto, una creatura evocata già risvegliata va subito lì, sempre visibile a entrambi.</p><p><b>Insidie.</b> Due posti ai lati della combattente.</p><p><b>Retrovia.</b> Tre posti. Qui entrano le creature in viaggio e quelle evocate quando la prima linea è occupata. Quelle risvegliate possono attaccare altre creature e, se la prima linea è vuota, difendono. I loro effetti sono comunque attivi.</p><p><b>Carte coperte.</b> Il rivale non vede le creature nella tua retrovia, e tu non vedi le sue. Una creatura si scopre quando viene attaccata, quando attacca o quando passa in prima linea, e poi resta scoperta. Sulle tue, un occhio indica quelle che il rivale già conosce.</p><p><b>Arena.</b> Un solo posto al centro, condiviso dai due giocatori.</p>
    <h2>Le fasi del turno</h2><p>Ogni turno ha cinque fasi, sempre in quest’ordine. Non si può tornare a una fase precedente.</p><ol><li><b>Adunanza.</b> Ogni tua creatura in viaggio perde 1 rintocco: a zero si risveglia. Poi peschi 1 carta. La mano può contenere al massimo ${REGOLE.manoMassima} carte: quelle pescate in più vanno al cimitero.</li><li><b>Schieramento.</b> In qualsiasi ordine, una volta ciascuna: evocare una creatura, schierarne una in prima linea, giocare un’arena, usare il bonus dell’arena che possiedi e usare una strategia. Puoi anche usare la clessidra.</li><li><b>Confronto.</b> Puoi attaccare con la combattente e con le creature risvegliate della retrovia, una volta ciascuna salvo effetti diversi.</li><li><b>Consiglio.</b> Puoi preparare quante insidie vuoi, finché hai posti liberi.</li><li><b>Riposo.</b> Il turno passa all’altro giocatore.</li></ol>
    <h2>Modalità storia</h2><p>Dieci capitoli, in due parti, con scene, scelte e duelli speciali: prima di ogni duello leggi le condizioni, per esempio un’ora che non cambia mai. Usi il tuo mazzo e ogni capitolo regala una carta e bustine. Dopo due sconfitte di fila puoi accettare un aiuto.</p>
    <h2>Giocare le carte</h2><p>Tocca una carta per leggerla e usare i suoi pulsanti, oppure <b>trascinala</b>: dalla mano al campo per giocarla, dalla retrovia alla prima linea per schierarla, su un bersaglio per attaccare. Per un’offerta, lascia la nuova creatura sopra quella da offrire e conferma.</p>
    <h2>Evocazione e viaggio</h2><p>Le carte non hanno un costo. Ogni creatura entra nella retrovia in viaggio, per il numero di rintocchi indicato sulla carta; con viaggio 0 entra già risvegliata. Puoi offrire una tua creatura risvegliata, che va al cimitero, per ridurre di ${REGOLE.offerta} il viaggio della nuova. Una creatura che entra già risvegliata, da sola o grazie a un’offerta, può attaccare nello stesso turno. Quelle richiamate dal cimitero aspettano il turno successivo.</p>
    <h2>Archetipi</h2><p>Molte creature appartengono a un archetipo, scritto accanto al tipo di carta. Con almeno due creature risvegliate dello stesso archetipo sul tuo campo si attiva il suo <b>Legame</b>.</p><dl>${Object.values(ARCHETIPI).map(a => `<dt>${a.nome}</dt><dd>${a.legame}</dd>`).join('')}</dl>
    <h2>Costellazioni</h2><p>Sono creature speciali che si trovano nelle bustine: ogni espansione contiene quelle dei suoi archetipi o dei precedenti. Non stanno nel mazzo ma nel <b>Firmamento</b>: ogni mazzo ne porta fino a ${FIRMAMENTO}. Nello Schieramento, se sul tuo campo ci sono le creature indicate alla voce <b>Unione</b>, puoi unirle, anche se sono ancora in viaggio. Vanno al cimitero e la Costellazione entra già risvegliata, in prima linea se è libera. Può attaccare subito.</p><p>Si può unire una volta per turno, oltre alla normale evocazione. Una strategia che ti fa rinunciare a evocare blocca anche l’unione. Una Costellazione distrutta va al cimitero e non può essere richiamata; se dovrebbe tornare in mano, torna nel Firmamento.</p>
    <h2>Combattimento</h2><p>La Forza della creatura che attacca si confronta con il Vigore di quella che difende. Se è pari o superiore, il difensore viene distrutto e la differenza diventa danno al rivale. Se è inferiore, il difensore resiste e <b>la differenza diventa danno a chi attacca</b>. La Forza del difensore non conta: la creatura che attacca non viene distrutta nello scontro, salvo effetti come Veleno.</p><p>Le creature nella retrovia attaccano quelle risvegliate nella retrovia avversaria. Se non ce ne sono, attaccano la prima linea. <b>Solo chi è in prima linea può colpire i punti Vita del rivale.</b></p><p><b>Guardia</b> va attaccata per prima. Una Guardia coperta si rivela da sola quando attacchi la retrovia o i punti Vita: riceve lei il colpo.</p><p>Se la prima linea nemica è vuota, dalla combattente difendono le creature risvegliate della retrovia: scegli quale attaccare. Se il rivale non ha creature risvegliate, perché sono tutte in viaggio o non ne ha, la tua combattente lo attacca direttamente. Schierare una nuova combattente riporta la precedente nella retrovia. Una combattente che torna in viaggio rientra nella retrovia o, se non c’è posto, in mano.</p>
    <h2>Arene</h2><p>Ogni arena ha due bonus. Il <b>bonus arena</b> vale per entrambi i giocatori. Il <b>bonus possessore</b> può essere usato una volta per turno, nello Schieramento, solo da chi la possiede. Giocare un’arena sostituisce quella attiva.</p>
    <h2>Elementi</h2><p>L’elemento conta solo per la creatura che attacca e solo in quello scontro: ottiene +${REGOLE.bonusElemento} Forza se prevale su quello del difensore, perde ${REGOLE.bonusElemento} Forza se è in svantaggio. Chi difende non subisce variazioni.</p><ul class="ciclo">${Object.entries(ELEMENTI).map(([k, e]) => `<li>${elemento(k)}<b>${e.nome}</b> prevale su ${elemento(e.batte)}<b>${ELEMENTI[e.batte].nome}</b></li>`).join('')}</ul>
    <h2>La meridiana</h2><p>Indica l’ora in corso, comune a entrambi: Alba, Zenit, Vespro, Notte. Avanza di un’ora ogni due turni; le carte e la clessidra possono spostarla. Le creature della Casa corrispondente ottengono +${REGOLE.bonusOra} Forza e +${REGOLE.bonusOra} Vigore, e all’inizio del turno perdono 2 rintocchi invece di 1.</p><p>Ogni ora ha anche una <b>legge</b>, che vale per entrambi finché dura.</p>${elencoLeggi()}
    <h2>La clessidra</h2><p>Ogni giocatore riceve ${REGOLE.sabbiaTurno} sabbia all’inizio di ogni suo turno, fino a ${REGOLE.sabbiaMax}. Chi gioca per secondo comincia con ${REGOLE.sabbiaInizio[1]} in più. Nello Schieramento la spendi nei poteri della clessidra, ciascuno una volta per turno.</p><dl>${Object.values(CLESSIDRA).map(x => `<dt>${x.nome}: ${x.costo} sabbia</dt><dd>${x.testo}</dd>`).join('')}</dl><p>Una volta per turno puoi <b>versare</b> una carta della mano: va al cimitero e ricevi 1 sabbia.</p>
    <h2>Il quadrante</h2><p>Ogni ora ha una prova. Se la compi mentre quell’ora è in corso, la accendi nel tuo quadrante: sono le quattro luci alla base della clessidra.</p><dl>${PROVE.map((t, h) => `<dt>${CASE[h].nome}</dt><dd>${t}.</dd>`).join('')}</dl><p>Con ${REGOLE.oreMeridiana} ore accese su 4 puoi usare, nello Schieramento, un <b>potere della meridiana</b> a scelta. Poi il quadrante si spegne e si ricomincia.</p><dl>${MERIDIANA.map(x => `<dt>${x.nome}</dt><dd>${x.testo}</dd>`).join('')}</dl>
    <h2>Strategie</h2><p>Si usano nello Schieramento, una sola per turno (due durante il Vespro), e hanno effetto immediato. Alcune offrono una scelta tra due vantaggi o chiedono una <b>rinuncia</b>: per quel turno non puoi compiere l’azione indicata. Se l’hai già compiuta, la carta non si può usare.</p><h2>Insidie</h2><p>Si preparano coperte nel Consiglio, fino a un massimo di ${REGOLE.postiInsidie}. Dal turno successivo, in qualsiasi fase tua o del rivale, il gioco ti chiede se attivarle quando la situazione è adatta.</p>
    <h2>Effetti</h2><p>Se più creature si risvegliano insieme, prima si risvegliano tutte, poi si attivano i loro effetti, uno alla volta.</p><p>Gli effetti agiscono sulle creature risvegliate, in prima linea e nella retrovia, salvo diversa indicazione. La creatura più forte è quella con la somma di Forza e Vigore più alta. Uno scudo annulla la prima distruzione subita. Le modifiche a Forza e Vigore restano finché la creatura è in campo, salvo quelle “fino alla fine del turno”.</p><p>Accanto al nome di ogni effetto, tra parentesi, la carta indica quando si attiva. Durante il duello tocca una creatura in campo per sapere quando toccherà al suo.</p><dl>${[['Inizio del tuo turno', 'Le creature in viaggio perdono i rintocchi (Risveglio), peschi, poi si attivano Dominio e Carica.'], ['Cambio d’ora', 'Prima Richiamo, per le creature della Casa appena arrivata, poi Marea.'], ['Schieramento', 'Risveglio, Congiunzione, Miraggio e Maschera, secondo le tue mosse.'], ['Confronto', 'Le carte coperte si scoprono (Maschera), poi “Quando attacca”, poi le insidie, infine lo scontro.'], ['Fine del tuo turno', 'Radici, per chi non ha attaccato.']].map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>
    <h2>Parole chiave</h2><dl>${[...Object.values(PAROLE), ...Object.entries(MECCANICHE)].map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>
    <h2>Inizio della partita</h2><p>Chi inizia è deciso a caso: riceve ${REGOLE.manoIniziale + REGOLE.extraPrimo} carte e non può attaccare nel primo turno. Chi gioca per secondo riceve ${REGOLE.manoIniziale} carte e nel suo primo turno può evocare una creatura aggiuntiva con viaggio 0 o 1.</p>
    <h2>Multigiocatore</h2><p>Ognuno gioca dal proprio dispositivo. Nella lobby puoi registrare la tua sfida oppure accettarne una aperta. Per una sfida privata, uno crea un codice e l’altro lo inserisce. Le carte in mano, nel mazzo e le insidie restano segrete. Se il collegamento cade, la sfida si riprende dalla scheda Gioca. Dal sesto turno in poi si ricevono 100 granelli per la vittoria e 50 per la sconfitta.</p>
    <h2>Scambio di carte</h2><p>Dalla scheda Gioca crei uno scambio e dai il codice all’altra persona. Ognuno offre fino a ${MAX_SCAMBIO} carte, che passano di mano solo quando confermate tutti e due. Se una proposta cambia, bisogna confermare di nuovo. Se il collegamento cade a metà, lo scambio resta in sospeso e si completa quando vi ritrovate.</p>
    <h2>Missioni</h2><p>Ogni giorno ricevi tre missioni da ${PAGA_MISSIONI.g.granelli} granelli, ogni lunedì altre tre da ${PAGA_MISSIONI.s.granelli}. Se le completi tutte ottieni anche ${n1(PAGA_MISSIONI.g.buste, 'bustina', 'bustine')} per quelle del giorno e ${n1(PAGA_MISSIONI.s.buste, 'bustina', 'bustine')} per quelle della settimana. Una volta al giorno puoi cambiare una missione.</p>
    <h2>Difficoltà</h2><p>Ogni avversario si può affrontare a quattro difficoltà, che scegli prima del duello. Cambiano il suo mazzo, la bravura nel giocare e i granelli in premio.</p><dl>${LIVELLI.map(l => `<dt>${l.nome}</dt><dd>${l.cosa}</dd>`).join('')}</dl>
    <h2>Composizione del mazzo</h2><p>Un mazzo contiene da ${REGOLE.mazzoMin} a ${REGOLE.mazzoMax} carte, con un massimo di ${REGOLE.copie} copie della stessa carta. Può includere fino a ${LIMITI[4]} epiche, al massimo 2 copie di ciascuna, e fino a ${LIMITI[5]} leggendarie, 1 sola copia di ciascuna. È ammessa <b>1 sola carta mitica</b> per mazzo. Le Costellazioni si contano a parte: fino a ${FIRMAMENTO}, di qualsiasi rarità, e non tolgono posto a epiche, leggendarie e mitica del mazzo. La Prima Ombra, l’avversaria finale, non rispetta questi limiti.</p><p>Quando il mazzo è esaurito, ogni pesca infligge danni crescenti: ${REGOLE.fatica}, poi ${REGOLE.fatica * 2} e così via.</p>
    <p class="tasti"><a class="tasto" href="#lezioni">Vai al tutorial</a></p></article>`;
  },
  duello() { avviaVistaDuello() }
};
// Quattro tacche: accese le difficoltà già superate
const gradiVinti = r => `<i class="gradi" role="img" aria-label="Difficoltà superate: ${S.gradi[r.id].filter(Boolean).length} di 4">${S.gradi[r.id].map((v, l) => `<u class="${v ? 'si' : ''} l${l}"></u>`).join('')}</i>`;
// La scelta della difficoltà, prima di ogni duello: rarità del mazzo e premio
function scegliLivello(id) {
  const r = RIVALI.find(r => r.id === id);
  apriFinestra(`<div class="guida sceltaL k${r.casa}"><header>${ritratto(r)}<div><h2>${r.nome}</h2><p>${r.titolo}</p></div></header><div class="gradiL">${LIVELLI.map((x, l) => { const m = mazzoRivale(r, l), v = S.gradi[id][l]; return `<button class="l${l} ${l === S.diff ? 'ultimo' : ''}" data-grado="${l}" data-contro="${id}"><span class="tacche" aria-hidden="true">${'<u></u>'.repeat(l + 1)}</span><b>${x.nome}</b><strong>+${premio(r, l)}</strong><span class="mazzoL"><span class="sr">Mazzo: </span>${[1, 2, 3, 4, 5, 6].map(q => [q, quante(m, q)]).filter(q => q[1]).slice(-4).map(([q, n]) => `<span>${gemma(q)}${n}</span>`).join('')}</span><small class="prima">${v ? n1(v, 'vittoria', 'vittorie') : `Prima vittoria: +${x.prima}${busteRivale(r, l) ? ` e ${n1(busteRivale(r, l), 'bustina', 'bustine')}` : ''}`}</small></button>` }).join('')}</div><p class="nota">I simboli mostrano le carte più rare del suo mazzo. I premi sono in granelli.${busteRivale(r, 0) ? ` Le bustine sono di ${ESPANSIONI[r.serie - 1].nome}.` : ''}</p></div>`);
}
finestra.addEventListener('click', e => { const b = e.target.closest('[data-grado]'); if (!b) return; S.diff = +b.dataset.grado; salva(); finestra.close(); iniziaDuello(b.dataset.contro) });
const premio = (r, l = S.diff) => Math.round((60 + 20 * r.liv) * LIVELLI[l].premio / 5) * 5;
const CONSIGLIATE = 30, pronto = m => m.length >= REGOLE.mazzoMin && m.length <= REGOLE.mazzoMax;
// Il paesaggio della schermata principale. Le misure sono quelle di sfondo.webp ridotto a 683 x 1024
let entrata = false;
const SCIE = ['M0 612C70 604 130 622 200 660S330 742 400 738', 'M683 408C610 420 560 452 520 480S330 560 304 628S400 716 470 694S640 640 683 622', 'M683 560C660 610 610 600 560 612S420 690 360 672'];
const PAESAGGIO = `<div class="cornice"><div class="paesaggio"><img src="sfondo.webp" alt=""><i class="ruotaP"></i><i class="lancia"></i>${[[52, 76, 1.9, 13], [65.5, 71.5, 10.5, 22], [85.4, 9.5, 2.2, 13], [74.5, 91, 11.5, 9]].map(([x, y, w, h], i) => `<i class="cascata" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%;--d:${1.3 + i * .25}s"></i>`).join('')}<i class="clessidraP"></i><svg viewBox="0 0 683 1024">${SCIE.map((d, i) => `${['scia alone', 'scia'].map(k => `<path class="${k}" pathLength="100" d="${d}" style="--d:${5 + i * 1.7}s"/>`).join('')}`).join('')}</svg>${[[30, 14], [22, 33], [54, 38], [60, 22], [43, 11], [36, 45]].map(([x, y], i) => `<b style="left:${x}%;top:${y}%;--d:${2.2 + i * .6}s"></b>`).join('')}</div></div>${[0, 1, 2, 3].map(h => `<i class="cielo c${h}" style="--i:${h}"></i>`).join('')}<i class="nubi"></i><i class="nubi due"></i>${[...Array(16)].map((_, i) => `<u style="left:${(i * 61 + 7) % 97}%;--d:${7 + i * 5 % 8}s;--r:${-(i * 2.3 % 13).toFixed(1)}s;--s:${2 + i % 4}px;--x:${(i % 2 ? 1 : -1) * (12 + i * 7 % 34)}px"></u>`).join('')}`;
// Profondità: lo sfondo, il logo e le carte seguono di poco l'inclinazione del telefono, il puntatore e lo scorrimento
let inclina = [0, 0], basePosa = null, aggiornando = 0;
const muoviPoster = () => { aggiornando = 0; const p = document.querySelector('.poster'); if (!p || ridotto()) return; p.style.setProperty('--px', inclina[0].toFixed(3)); p.style.setProperty('--py', inclina[1].toFixed(3)); p.style.setProperty('--sy', Math.min(700, scrollY) + 'px') };
const chiediPoster = () => { if (!aggiornando && document.body.dataset.vista === 'inizio') aggiornando = requestAnimationFrame(muoviPoster) };
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { inclina = [e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1]; chiediPoster() } });
addEventListener('deviceorientation', e => { if (e.gamma === null || e.beta === null) return; basePosa ??= [e.gamma, e.beta]; basePosa = [basePosa[0] * .985 + e.gamma * .015, basePosa[1] * .985 + e.beta * .015]; const q = v => Math.max(-1, Math.min(1, v / 14)); inclina = [q(e.gamma - basePosa[0]), q(e.beta - basePosa[1])]; chiediPoster(); chiediOlo() });
// Nella carta grande il riflesso segue il telefono. Il sensore trema sempre un po': si reagisce solo a movimenti veri, e la carta resta ferma
let attesaOlo = 0, ultimaOlo = [0, 0];
const chiediOlo = () => { if (attesaOlo || ridotto() || Math.hypot(inclina[0] - ultimaOlo[0], inclina[1] - ultimaOlo[1]) < .12) return; attesaOlo = requestAnimationFrame(() => { attesaOlo = 0; const g = finestra.open ? $('#finestra .grande') : $('#duello .grande'); if (!g) return; ultimaOlo = inclina; g.style.setProperty('--lx', (inclina[0] * 12).toFixed(0) + '%'); g.style.setProperty('--ly', (inclina[1] * 9).toFixed(0) + '%') }) };
addEventListener('scroll', chiediPoster, { passive: true });
// Sui telefoni lenti si tolgono gli effetti più pesanti: si misura una volta, a schermata aperta
let fluido = null;
function provaFluido() {
  if (fluido !== null || ridotto()) return; fluido = true; misuraFluido(3500, 2);
}
// L'avvio è pesante per qualunque telefono: gli effetti si tolgono solo se è lento due volte di seguito
function misuraFluido(tra, prove) {
  setTimeout(() => { if (document.body.dataset.vista !== 'inizio' || document.hidden || scrollY > 200) { fluido = null; return } let n = 0; const t = performance.now(), f = ora => { n++; if (ora - t < 1200) requestAnimationFrame(f); else if (n < 34 && !document.hidden) { if (prove > 1) return misuraFluido(4000, prove - 1); fluido = false; document.body.classList.add('leggero') } }; requestAnimationFrame(f) }, tra);
}
const lontano = new IntersectionObserver(l => l.forEach(e => e.target.classList.toggle('lontano', !e.isIntersecting)));
let statAperte = false, schedaM = 'mazzo'; // la schermata Mazzo ha due sezioni: i mazzi e la collezione
const filtro = { casa: -1, tipo: '', el: '', mie: true, ecc: false, rar: 0, serie: 0, arc: '' };
const quante = (m, r) => m.filter(id => DB[id].rar === r).length;
// Si può aggiungere? copie possedute, 40 carte, limiti di epiche, leggendarie e mitiche
const entra = (m, id) => DB[id].stella ? !!S.coll[id] && !cieloMazzo().includes(id) && cieloValido([...cieloMazzo(), id]) : m.length < REGOLE.mazzoMax && m.filter(x => x === id).length < Math.min(maxCopie(id), S.coll[id] || 0) && (!LIMITI[DB[id].rar] || quante(m, DB[id].rar) < LIMITI[DB[id].rar]);
const vai = n => { if (location.hash === '#' + n) mostra(); else location.hash = n };
function mostra() {
  let n = location.hash.slice(1); if (!VISTE[n]) n = 'inizio';
  document.body.dataset.vista = n; if (n !== 'duello') document.body.dataset.ora = 2;
  $$('#testa nav a').forEach(a => a.toggleAttribute('aria-current', a.hash === '#' + (['elenco', 'negozio'].includes(n) ? 'bustine' : n === 'traguardi' ? 'missioni' : ['scambio', 'storia', 'avversari', 'lezioni', 'spedizione', 'boss', 'draft', 'settimana', 'enigmi'].includes(n) ? 'gioca' : n)));
  if (finestra.open) finestra.close(); sacco = null; scena = null; document.body.classList.remove('apre', 'inScena');
  if (n !== 'duello') chiudiTutorial(); if (n !== 'duello' && n !== 'lezioni') esciProva(); if (n !== 'gioca') ricomincia = false;
  if (n !== 'duello') passaMissioni(); if (S && ['gioca', 'traguardi'].includes(n) && premia().length) salva(); disegnaPieno();
  VISTE[n](); soldi(); disegnaNota(); aggiornaMoto();
  if (n !== 'duello') { scegliTema('menu'); impostaClima(-1); strato.replaceChildren() } if (n !== 'duello') scrollTo(0, 0);
}
addEventListener('hashchange', mostra);

const SORTE = [[55, 28, 12, 4, 1], [0, 0, 74, 20, 6]];
const linguetteE = s => `${ESPANSIONI.map(x => `<button data-elenco="${x.serie}" aria-pressed="${x.serie === s}">${x.nome}${daRiscuotere(x.serie) ? '<i aria-label="Premio da riscuotere"></i>' : ''}</button>`).join('')}<button data-elenco="0" aria-pressed="${s === 0}">Firmamento</button>`;
let elencoDi = 1; // espansione aperta nell'elenco
const percento = n => String(n).replace('.', ',') + '%';
const apribile = serie => S.omaggi[serie - 1] > 0 || S.soldi >= 100;
const PREZZO = 100, massimo = () => Math.min(10, Math.floor(S.soldi / PREZZO)); // quante se ne possono comprare insieme
// Pulsanti di acquisto: una bustina, oppure dieci o quante ne permettono i granelli. Quelle gratuite hanno i propri
function acquisti(serie, altre = '') {
  const o = Math.min(10, S.omaggi[serie - 1]), m = massimo(), n = m > 1 ? m : 10, tasto = (k, gratis, testo, nota) => `<button class="tasto ${gratis ? 'dono' : ''}" data-bustina="${serie}" data-n="${k}" ${gratis ? 'data-gratis' : ''} ${!gratis && m < k ? 'disabled' : ''}>${testo}<small>${nota}</small></button>`;
  return `<div class="acquisti">${o ? tasto(1, true, `Apri ${altre}1`, `gratis, ne hai ${S.omaggi[serie - 1]}`) + (o > 1 ? tasto(o, true, `Apri ${altre}${o}`, 'gratis') : '') : ''}${tasto(1, false, `Acquista ${altre}1`, `${PREZZO} granelli`)}${tasto(n, false, `Acquista ${altre}${n}`, `${n * PREZZO} granelli`)}</div>`;
}
function pescaBustina(serie) {
  const una = p => { let x = Math.random() * 100, r = 1; while (r < 5 && (x -= p[r - 1]) >= 0) r++; const l = RACCOLTA.filter(c => c.rar === r && c.serie === serie); return l[Math.random() * l.length | 0].id };
  const carte = [...Array(4)].map(() => una(SORTE[0])).concat(una(SORTE[1])), n = S.digiuno[serie - 1] + 1, mitica = n >= MITICA.garanzia || Math.random() * 100 < MITICA.sorte;
  // La mitica prende il posto della quinta carta, scelta fra quelle che mancano. Trovarla azzera il conteggio
  S.digiuno[serie - 1] = mitica ? 0 : n;
  if (mitica) { const l = RACCOLTA.filter(c => c.rar === 6 && c.serie === serie), m = l.filter(c => !S.coll[c.id]), da = m.length ? m : l; carte[4] = da[Math.random() * da.length | 0].id }
  return carte;
}
let aprendo = false, sacco = null; // sacco: le bustine aperte insieme, da guardare una alla volta
async function apriBustine(serie, n = 1, gratis = false) {
  n = gratis ? Math.min(n, S.omaggi[serie - 1], 10) : Math.min(n, massimo()); if (n < 1 || aprendo) return;
  if (gratis) S.omaggi[serie - 1] -= n; else S.soldi -= n * PREZZO;
  sacco = { serie, k: -1, buste: [...Array(n)].map(() => pescaBustina(serie).map(id => {
    const h = S.coll[id] || 0; S.coll[id] = h + 1;
    return { id, nuova: !h, nota: !h ? '' : h < maxCopie(id) ? `Copia ${h + 1} di ${maxCopie(id)}` : `In eccesso: ${h + 1 - maxCopie(id)}` };
  })) };
  premia(); segna('bustine', n); passaMissioni(); salva(); soldi(); document.body.classList.add('apre');
  let a = $('#apertura'); if (!a) { a = document.createElement('div'); a.id = 'apertura'; a.setAttribute('role', 'region'); a.setAttribute('aria-label', 'Apertura delle bustine'); vista.append(a) }
  a.className = `s${serie}`; await avantiBustina();
}
async function copiaProgressi() {
  const t = await esportaProgressi(); let ok = false; try { await navigator.clipboard.writeText(t); ok = true } catch { }
  if (ok) return avvisa('Progressi copiati. Ora incollali nell’altra versione.');
  apriFinestra(`<div class="guida modulo"><h2>Copia i progressi</h2><p>Seleziona tutto il testo e copialo.</p><textarea id="testo-p" rows="6" readonly>${t}</textarea></div>`); $('#testo-p').select();
}
finestra.addEventListener('click', async e => {
  if (!e.target.closest('[data-usa]')) return; const n = await leggiProgressi($('#testo-p').value); if (!n) return avvisa('Il testo non è valido: copialo di nuovo per intero.');
  n.rev = Math.max(n.rev, S?.rev || 0); if (prova) esciProva(); S = n; scriviLocale('meridiana-duello', null); D = null; giro++; ricomincia = false; salva(); finestra.close(); if (location.hash === '#gioca') mostra(); else vai('gioca'); avvisa('Progressi trasferiti.');
});
// Si torna alla pagina da cui si è partiti: il negozio o l'elenco di un'espansione
const daElenco = () => document.body.dataset.vista === 'elenco', tornaB = () => `<button class="tasto vuoto" data-chiudi-b>${daElenco() ? 'Torna all’elenco' : 'Torna alle bustine'}</button>`;
function chiudiBustine() { const y = scrollY; sacco = null; document.body.classList.remove('apre'); VISTE[daElenco() ? 'elenco' : 'bustine'](); scrollTo(0, y) }
// Colore della luce secondo la rarità migliore: anticipa epiche, leggendarie e mitiche
const ALONI = ['', '#ffe0a0', '#ffe0a0', '#ffe0a0', '#d79aff', '#ffb545', '#8ff5ff'];
// La striscia in alto si strappa seguendo il dito; con un tocco, o dalla seconda bustina, si strappa da sola
function strappa(b, sola) {
  return new Promise(ok => {
    let p = 0, x0 = null, mosso = false, moto = 0; const metti = v => { p = Math.max(0, Math.min(1, v)); b.style.setProperty('--p', p) };
    const vaiA = (fine, ms) => { cancelAnimationFrame(moto); const da = p, t0 = performance.now(), f = t => { const k = Math.min(1, Math.max(0, (t - t0) / ritmo(ms))); metti(da + (fine - da) * k); luce(); if (k < 1) moto = requestAnimationFrame(f); else if (fine) ok() }; moto = requestAnimationFrame(f) };
    const luce = () => { const q = posto(b); if (p > 0 && p < 1) scoppio(q.l + q.w * p, q.t + q.h * .12, ['#fff', '#ffe9b0'], { n: 2, vel: 150, su: 60, vita: .45, s: 3 }) };
    metti(0); if (sola) return vaiA(1, 220); let fatto = false; const chiudi = () => { if (fatto) return; fatto = true; b.classList.add('presa'); vaiA(1, 340 * (1 - p) + 40) };
    b.addEventListener('pointerdown', e => { if (fatto) return; cancelAnimationFrame(moto); x0 = e.clientX; mosso = false; b.setPointerCapture?.(e.pointerId) });
    b.addEventListener('pointermove', e => { if (x0 === null || fatto) return; const v = (e.clientX - x0) / b.offsetWidth; if (Math.abs(v) > .05) { mosso = true; b.classList.add('presa') } metti(v); luce(); if (p > .72) chiudi() });
    const lascia = () => { if (x0 === null || fatto) return; x0 = null; if (mosso && p < .3) { b.classList.remove('presa'); vaiA(0, 160) } else if (mosso) chiudi() };
    b.addEventListener('pointerup', lascia); b.addEventListener('pointercancel', lascia); b.addEventListener('click', () => { if (!mosso) chiudi() });
  });
}
const quinta = (c, i) => `<div class="pescata ${c.nuova ? 'inedita' : ''} ${DB[c.id].rar > 3 ? 'aura' + DB[c.id].rar : ''}"><button data-gira="${c.id}" aria-label="Scopri la carta ${i + 1}">${mioDorso()}</button><small>${c.nota}</small></div>`;
const NUOVA = '<span class="nastro">Nuova</span>';
async function avantiBustina() {
  const a = $('#apertura'), z = sacco; if (!a || !z || aprendo) return; const tot = z.buste.length, k = ++z.k; if (k >= tot) return riepilogo();
  aprendo = true; const testa = `<p class="quale">${tot > 1 ? `Bustina ${k + 1} di ${tot}` : ESPANSIONI[z.serie - 1].nome}</p>`, carte = z.buste[k], alta = Math.max(...carte.map(c => DB[c.id].rar)), valida = () => sacco === z && z.k === k && a.isConnected;
  a.style.setProperty('--alone', ALONI[alta] || ALONI[1]); a.classList.remove('buio');
  let da = null;
  if (ridotto()) a.innerHTML = `${testa}<div class="carteB"></div><div class="sotto"></div>`;
  else {
    const img = segno('busta-' + z.serie, 'busta');
    a.innerHTML = `${testa}<div class="carteB"><button class="bustina s${z.serie} inApertura" aria-label="Strappa la bustina"><i class="fascioB"></i><span class="pezzo corpo">${img}</span><span class="pezzo resto">${img}</span><span class="pezzo lembo">${img}</span><i class="taglio"></i>${k ? '' : '<i class="invito"></i>'}</button></div><div class="sotto">${k ? '' : '<p class="scorri">Scorri per strappare, oppure tocca</p>'}</div>`;
    const busta = $('.bustina', a); aprendo = false; suona('slancio');
    await muta(busta, k ? [{ transform: 'translateX(70vw) rotate(14deg)' }, { transform: 'translateX(-10px) rotate(-2deg)', offset: .75 }, { transform: 'none' }] : [{ transform: 'translateY(-90vh) rotate(-16deg) scale(.8)' }, { transform: 'translateY(16px) rotate(2deg)', offset: .68 }, { transform: 'translateY(-6px) rotate(-1deg)', offset: .85 }, { transform: 'none' }], k ? 260 : 620);
    if (!valida()) return; if (!k) suona('tonfo');
    await strappa(busta, !!k); if (!valida()) return; aprendo = true; $('.sotto', a).innerHTML = ''; busta.classList.add('strappata');
    // La luce sale dall'apertura e cresce con la carta migliore della bustina
    const q = posto(busta), forte = alta > 3, lento = k ? .45 : 1, orlo = q.t + q.h * .12; suona(k ? 'strappo' : 'carica'); if (!k) setTimeout(() => { if (valida()) suona('strappo') }, ritmo(forte ? 900 : 640) - 280); // lo strappo culmina quando la bustina si apre
    muta($('.lembo', busta), [{ opacity: 1 }, { opacity: 0, transform: `translate(${q.w * .5}px,${-q.h * .4}px) rotate(48deg)` }], 480, { fill: 'forwards', easing: 'cubic-bezier(.2,.7,.4,1)' });
    muta($('.fascioB', busta), [{ opacity: 0, transform: 'scaleY(.1)' }, { opacity: 1, transform: 'none' }], 620 * lento, { fill: 'forwards' });
    const scintille = setInterval(() => scoppio(q.x + caso(-q.w * .4, q.w * .4), orlo, ['#fff', a.style.getPropertyValue('--alone')], { n: 3, vel: 120, su: 190, g: 60, vita: .8, s: 3 }), 45);
    await muta(busta, [0, 1, -1.4, 1.8, -2.4, 3, -3.4, 3.6].map((g, i) => ({ transform: `rotate(${g}deg) scale(${1 + i * .012})`, filter: `brightness(${1 + i * .02})` })), (forte ? 900 : 640) * lento); clearInterval(scintille);
    if (!valida()) { aprendo = false; return }
    lampo(forte ? a.style.getPropertyValue('--alone') : '#ffe9b0', forte ? .75 : .45); anello(q.x, orlo, '#fff', q.w * 1.5, .6); if (forte) anello(q.x, orlo, a.style.getPropertyValue('--alone'), q.w * 2.4, .9);
    scoppio(q.x, orlo, ['#ffd98a', '#fff', ...TINTE.flat()], { n: forte ? 90 : 55, vel: 560, su: 160, f: 't', s: 6 }); scoppio(q.x, orlo, ['#fff', '#ffe9b0'], { n: 26, vel: 640, f: 's', g: 0, vita: .5 });
    // Il corpo della bustina scende e le carte ne escono
    const vuota = copia(busta, q); muta(vuota, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(26%) scale(.96)', opacity: 1, offset: .45 }, { transform: 'translateY(120%) scale(.85) rotate(4deg)', opacity: 0 }], k ? 420 : 640, { fill: 'forwards', easing: 'ease-in' }).then(() => vuota.remove()); da = q;
  }
  aprendo = false; if (!valida()) return;
  $('.carteB', a).innerHTML = carte.map(quinta).join('');
  if (da) {
    suona('ventaglio');
    $$('.pescata', a).forEach((x, i) => { const p = posto(x), dx = da.x - p.x, dy = da.y - p.y, g = (i - 2) * 3; x.style.zIndex = 5 - i; muta(x, [{ transform: `translate(${dx}px,${dy}px) scale(.8)`, opacity: 0 }, { transform: `translate(${dx}px,${dy - da.h * .42}px) scale(1) rotate(${g}deg)`, opacity: 1, offset: .34 }, { transform: `translate(${dx * .12}px,${dy * .08 - 14}px) scale(1.07) rotate(${-g}deg)`, offset: .8 }, { transform: 'none', opacity: 1 }], 720, { delay: i * 75, fill: 'backwards', easing: 'cubic-bezier(.3,.7,.3,1)' }).then(() => { x.style.zIndex = '' }) });
  }
  comandiBustina();
}
// Finché restano carte coperte si rivelano; poi si passa alla bustina seguente, al riepilogo o a un nuovo acquisto
function comandiBustina() {
  const s = $('#apertura .sotto'), z = sacco; if (!s || !z) return; const coperte = $$('#apertura [data-gira]').length, tot = z.buste.length, ultima = z.k === tot - 1;
  s.innerHTML = tot > 1 ? `${coperte ? '<button class="tasto" data-tutte>Rivela tutte</button>' : `<button class="tasto" data-avanti-b>${ultima ? 'Riepilogo' : 'Prossima bustina'}</button>`}${ultima ? '' : '<button class="tasto vuoto" data-riepilogo>Salta al riepilogo</button>'}`
    : coperte ? '<button class="tasto" data-tutte>Rivela tutte</button>' : `${acquisti(z.serie, 'altre ').replaceAll('altre 1<', 'un’altra<')}${tornaB()}`;
}
function riepilogo() {
  const a = $('#apertura'), z = sacco; if (!a || !z || aprendo) return; z.k = z.buste.length;
  const tutte = z.buste.flat(), nuove = tutte.filter(c => c.nuova).length, viste = {}; for (const c of tutte) { const v = viste[c.id] ||= { id: c.id, n: 0 }; v.n++; v.nuova ||= c.nuova }
  const l = Object.values(viste).sort((x, y) => DB[y.id].rar - DB[x.id].rar || !!y.nuova - !!x.nuova || DB[x.id].numero - DB[y.id].numero);
  a.innerHTML = `<p class="quale">${n1(tutte.length, 'carta', 'carte')}, ${n1(nuove, 'nuova', 'nuove')}</p><div class="riepilogo">${l.map(c => `<div class="pescata scoperta r${DB[c.id].rar} ${c.nuova ? 'inedita' : ''}"><button data-carta="${c.id}" aria-label="${DB[c.id].nome}${c.nuova ? ', nuova' : ''}">${cartina(c.id)}${c.nuova ? NUOVA : ''}</button><small>${c.n > 1 ? `${c.n} copie` : ''}</small></div>`).join('')}</div><div class="sotto">${acquisti(z.serie, 'altre ').replaceAll('altre 1<', 'un’altra<')}${tornaB()}</div>`;
}
function gira(b) {
  if (!b.dataset.gira) return; const id = b.dataset.gira; delete b.dataset.gira;
  const f = () => { const nuova = b.parentNode.classList.contains('inedita'); b.innerHTML = cartina(id) + (nuova ? NUOVA : ''); b.dataset.carta = id; b.setAttribute('aria-label', DB[id].nome + (nuova ? ', nuova' : '')); b.parentNode.classList.add('scoperta', 'r' + DB[id].rar); if (!$('#apertura [data-gira]')) comandiBustina() };
  const r = DB[id].rar, h = DB[id].casa, x = b.parentNode, a = $('#apertura'); if (ridotto()) { suona(r > 5 ? 'mitica' : r > 4 ? 'leggenda' : r > 2 ? 'rara' : r > 1 ? 'bene' : 'carta'); return f() }
  return gira3(b, x, a, r, h, f);
}
// La carta si gira in rilievo. Dalle epiche in su la scena si scurisce e la carta trema; leggendarie e mitiche vengono al centro
async function gira3(b, x, a, r, h, f) {
  const centro = r > 4, q = posto(b), giro = (g, s, l = 1) => ({ transform: `perspective(900px) rotateY(${g}deg) scale(${s})`, filter: `brightness(${l})` }); let meta = 'none';
  if (r > 3) {
    a?.classList.add('buio'); x.classList.add('sola'); if (centro) { const s = Math.min(innerWidth * .66 / q.w, innerHeight * .56 / q.h, 2.6); meta = `translate(${innerWidth / 2 - q.x}px,${innerHeight * .46 - q.y}px) scale(${s})` }
    suona('carica'); if (centro) muta(x, [{ transform: 'none' }, { transform: meta }], 420, { fill: 'forwards', easing: 'cubic-bezier(.3,.8,.3,1)' });
    await muta(b, [0, 1, -1.5, 2, -2.5, 3, -3.5, 4, 0].map((g, i) => ({ transform: `rotate(${g}deg) scale(${1 + i * .008})`, filter: `brightness(${1 + i * .13})` })), centro ? 900 : 560);
  }
  suona(r > 5 ? 'mitica' : r > 4 ? 'leggenda' : r > 2 ? 'rara' : 'carta');
  await muta(b, [giro(0, 1), giro(90, 1.08, 1.5)], 130, { easing: 'ease-in' }); f();
  const p = posto(x); if (r > 2) { const l = document.createElement('i'); l.className = 'raggiC'; x.prepend(l); muta(l, [{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(1)', offset: .25 }, { opacity: .9, transform: 'scale(1.05) rotate(20deg)', offset: .7 }, { opacity: 0, transform: 'scale(1.1) rotate(34deg)' }], r > 4 ? 2300 : r > 3 ? 1500 : 800, { easing: 'linear' }).then(() => l.remove()) }
  scoppio(p.x, p.y, TINTE[h], { n: [0, 0, 10, 26, 48, 70, 100][r], vel: [0, 0, 200, 300, 420, 540, 660][r], f: 't', s: 5 }); if (r > 2) anello(p.x, p.y, '#ffd98a', p.w * [1, 1.2, 1.2, 1.2][r - 3], .6);
  if (r > 3) { lampo(ALONI[r], .5); scoppio(p.x, p.y, ['#ffd98a', '#fff'], { n: 40, vel: 620, f: 's', g: 0, vita: .7 }) }
  if (r > 5) { anello(p.x, p.y, '#8ff5ff', p.w * 1.8, 1); scoppio(p.x, p.y, ['#8ff5ff', '#ff9ae0', '#fff6b0'], { n: 80, vel: 760, f: 's', g: 0, vita: 1.2 }) }
  await muta(b, [giro(-90, 1.08, 1.8), giro(12, 1.07, 1.25), giro(0, 1)], r > 3 ? 420 : 260);
  if (centro) { await pausa(r > 5 ? 1300 : 900); if (x.isConnected) await muta(x, [{ transform: meta }, { transform: 'none' }], 380, { fill: 'forwards', easing: 'cubic-bezier(.4,0,.2,1)' }) }
  x.classList.remove('sola'); if (!$('.pescata.sola', a || document)) a?.classList.remove('buio');
}
// Prima le carte comuni, una dopo l'altra; poi, con calma, quelle importanti
async function rivelaTutte() {
  const l = $$('#apertura [data-gira]'), alte = l.filter(b => DB[b.dataset.gira].rar > 3).sort((m, n) => DB[m.dataset.gira].rar - DB[n.dataset.gira].rar), k = sacco?.k; $('#apertura .sotto').innerHTML = '';
  for (const b of l) if (!alte.includes(b)) { gira(b); if (!ridotto()) await pausa(130) }
  if (alte.length && !ridotto()) await pausa(260); for (const b of alte) if (b.isConnected && sacco?.k === k) await gira(b);
}
vista.addEventListener('click', e => { if (e.target.closest('[data-entra]')) { suona('bene'); vai('gioca') } });
vista.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled || document.body.dataset.vista === 'duello') return; const d = b.dataset;
  const m = S?.mazzi[S.scelto].carte;
  if (d.casa) mostraMazzo(+d.casa);
  else if (d.prendi) prendiMazzo(+d.prendi);
  else if ('torna' in d) { ricomincia = false; VISTE.gioca() }
  else if ('nuova' in d) apriFinestra('<div class="guida"><h2>Ricominciare da capo?</h2><p>Sceglierai un nuovo mazzo iniziale. Collezione, mazzi, granelli e vittorie attuali verranno cancellati nel momento in cui lo confermi.</p><div class="tasti"><button class="tasto" data-chiudi>Continua la partita</button><button class="tasto vuoto" data-ricomincia>Scegli un nuovo mazzo</button></div></div>');
  else if ('esporta' in d) copiaProgressi();
  else if ('importa' in d) apriFinestra(`<div class="guida modulo"><h2>Incolla i progressi</h2>${S ? '<p>I progressi incollati sostituiscono quelli attuali.</p>' : ''}<label for="testo-p">Testo copiato dall’altra versione</label><textarea id="testo-p" rows="5" spellcheck="false"></textarea><div class="tasti"><button class="tasto" data-usa>${S ? 'Sostituisci' : 'Continua'}</button></div></div>`);
  else if (d.lezione) iniziaLezione(+d.lezione);
  else if (d.carta) mostraCarta(d.carta);
  else if (d.rivale) { suona('carta'); scegliLivello(d.rivale) }
  else if (d.bustina) apriBustine(+d.bustina, +d.n || 1, 'gratis' in d);
  else if ('avantiB' in d) avantiBustina();
  else if ('riepilogo' in d) riepilogo();
  else if ('chiudiB' in d) chiudiBustine();
  else if ('automatico' in d) scegliGuida();
  else if ('rinomina' in d) rinominaMazzo();
  else if ('duplica' in d) duplicaMazzo();
  else if ('personalizza' in d || d.mazzo && +d.mazzo === S.scelto && schedaM === 'mazzo') personalizza();
  else if ('compraPosto' in d) chiediPosto();
  else if ('annulla' in d) annullaMazzo();
  else if (d.solo) { cercaP.solo = cercaP.solo === d.solo ? '' : d.solo; for (const x of $$('[data-solo]')) x.setAttribute('aria-pressed', x.dataset.solo === cercaP.solo); filtraP() }
  else if ('azzera' in d) { Object.assign(cercaP, { tipo: '', casa: -1, rar: 0, el: '', arc: '', nome: '', solo: '' }); $('#mieP').outerHTML = listaMie(m); filtraP() }
  else if ('filtri' in d) { filtriAperti = !filtriAperti; $('#p-filtri').hidden = !filtriAperti; b.setAttribute('aria-expanded', filtriAperti); suona('carta') }
  else if ('cielo' in d) scegliCielo();
  else if (d.scheda) { schedaM = d.scheda; suona('carta'); VISTE.mazzo() }
  else if (d.slot) toccaPosto(b);
  else if ('libero' in d) { const t = $('.barraP').getBoundingClientRect().top - (parseFloat($('.officina').style.getPropertyValue('--gh')) || 0) - $('#testa').offsetHeight - 14; if (innerWidth < 900) scrollBy({ top: t, behavior: ridotto() ? 'auto' : 'smooth' }) }
  else if (d.metti || d.leva) cambiaMazzo(d.metti || d.leva, !!d.metti);
  else if ('tipoP' in d) { cercaP.tipo = d.tipoP; for (const x of $$('.chipP button')) x.setAttribute('aria-pressed', x === b); filtraP(); cimaLista() }
  else if (d.meno && schedaM === 'mazzo') cambiaMazzo(d.meno, false);
  else if ('completa' in d) proponiAutomatico();
  else if (d.viaCielo) togliCielo(d.viaCielo);
  else if (d.arcaico) { Object.assign(filtro, { casa: -1, tipo: '', el: '', mie: false, ecc: false, rar: 0, serie: 0, arc: d.arcaico }); schedaM = 'collezione'; vai('mazzo') }
  else if (d.elenco) { elencoDi = +d.elenco; vai('elenco') }
  else if (d.riscuoti) { const n = riscuoti(+d.riscuoti), y = scrollY; if (n) { suona('granelli'); VISTE.elenco(); scrollTo(0, y); avvisa(`Hai ricevuto ${n1(n, 'bustina gratuita', 'bustine gratuite')} di ${ESPANSIONI[d.riscuoti - 1].nome}.`) } }
  else if (d.cambiaMissione) cambiaMissione(+d.cambiaMissione);
  else if (d.gira) gira(b);
  else if ('tutte' in d) rivelaTutte();
  else if (d.mazzo || d.piu || d.meno || 'svuota' in d) {
    const y = scrollY, chiave = Object.entries(d)[0];
    if (d.mazzo) S.scelto = +d.mazzo;
    if (!d.piu) postoScelto = null;
    if (!d.mazzo) ricorda();
    if (d.piu && entra(m, d.piu)) DB[d.piu].stella ? S.mazzi[S.scelto].cielo = [...cieloMazzo(), d.piu] : m.push(d.piu);
    if (d.meno) DB[d.meno].stella ? S.mazzi[S.scelto].cielo = cieloMazzo().filter(x => x !== d.meno) : m.splice(m.indexOf(d.meno), 1);
    if ('svuota' in d) { m.length = 0; S.mazzi[S.scelto].cielo = null; avvisa('Mazzo svuotato. Se cambi idea, premi Annulla.') }
    suona('carta'); salva(); VISTE.mazzo(); scrollTo(0, y);
    $(`[data-${chiave[0]}="${chiave[1]}"]`)?.focus({ preventScroll: true });
  }
});
vista.addEventListener('change', e => {
  if (e.target.id === 'f-casa') filtro.casa = +e.target.value; else if (e.target.id === 'f-tipo') filtro.tipo = e.target.value; else if (e.target.id === 'f-el') filtro.el = e.target.value; else if (e.target.id === 'f-mie') filtro.mie = e.target.checked; else if (e.target.id === 'f-ecc') filtro.ecc = e.target.checked; else if (e.target.id === 'f-arc') filtro.arc = e.target.value; else if (e.target.id === 'f-rar') filtro.rar = +e.target.value; else if (e.target.id === 'f-serie') filtro.serie = +e.target.value; else return;
  const id = e.target.id, y = scrollY; VISTE.mazzo(); scrollTo(0, y); $('#' + id).focus({ preventScroll: true });
});

// La carta grande si inclina seguendo il dito o il puntatore, e la pellicola cambia riflesso
finestra.addEventListener('pointermove', e => { const g = e.target.closest('.grande'); if (!g || ridotto()) return; const r = g.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; g.style.setProperty('--rx', (-y * 14).toFixed(1) + 'deg'); g.style.setProperty('--ry', (x * 16).toFixed(1) + 'deg'); g.style.setProperty('--lx', (x * 22).toFixed(0) + '%'); g.style.setProperty('--ly', (y * 16).toFixed(0) + '%') });
finestra.addEventListener('pointerout', e => { const g = e.target.closest('.grande'); if (g && !g.contains(e.relatedTarget)) for (const k of ['--rx', '--ry', '--lx', '--ly']) g.style.removeProperty(k) });
