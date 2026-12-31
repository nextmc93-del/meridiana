/* Oggetti estetici: si comprano con i granelli nel Negozio e non cambiano le regole. «base» è sempre di tutti */
// met: dal metallo più scuro al più chiaro; fondo: dentro il vetro; forma: colonne e cimasa
const CLESSIDRE_E = {
  base: { nome: 'Clessidra di ottone', met: ['#5a3208', '#b67a22', '#ffd97a', '#fff3c4'], vetro: '#ffe9c8b0', fondo: ['#3a1a30', '#1b0a14'], gemma: '#d8345f', forma: 'liscia' },
  argento: { nome: 'Clessidra lunare', costo: 500, met: ['#38414f', '#8593a3', '#dfe8f2', '#ffffff'], vetro: '#dcecffc0', fondo: ['#1a2650', '#0a1030'], gemma: '#7fa8ff', forma: 'liscia' },
  bosco: { nome: 'Clessidra del bosco', costo: 700, met: ['#2f1a0a', '#6d4420', '#a87843', '#d9b27a'], vetro: '#d6ffd6b0', fondo: ['#173a20', '#08170c'], gemma: '#5fcf6a', forma: 'rami' },
  corallo: { nome: 'Clessidra di corallo', costo: 700, met: ['#6b1428', '#d4485a', '#ff9d92', '#ffe0d6'], vetro: '#bff5ffc0', fondo: ['#0d4658', '#04202c'], gemma: '#5fe6e0', forma: 'rami' },
  bazar: { nome: 'Clessidra del bazar', costo: 900, met: ['#4a1f08', '#b5541a', '#f5a24a', '#ffe3ae'], vetro: '#ffd9a0b0', fondo: ['#4a1450', '#1d0822'], gemma: '#22c7b8', forma: 'torti' },
  ossa: { nome: 'Clessidra della necropoli', costo: 1100, met: ['#4a4032', '#a89a7c', '#e9dfc4', '#fffdf0'], vetro: '#b8ffd8a0', fondo: ['#0f3a34', '#041412'], gemma: '#4fe39a', forma: 'ossa' },
  cristallo: { nome: 'Clessidra di cristallo', costo: 1400, met: ['#6a58d0', '#9a8cf5', '#bcd0ff', '#ffffff'], vetro: '#e6e0ffd0', fondo: ['#2a1a66', '#0d0730'], gemma: '#ff9df0', forma: 'cristallo' },
  ossidiana: { nome: 'Clessidra dell’Ora Zero', costo: 2000, met: ['#050308', '#2a2036', '#6a5688', '#cdb8f5'], vetro: '#ff8a9ab0', fondo: ['#3a0512', '#0c0106'], gemma: '#ff3048', forma: 'corona' }
};
const SABBIE_E = {
  base: { nome: 'Sabbia dorata', col: ['#a86a18', '#e8b04a', '#ffe9a8'] },
  luna: { nome: 'Sabbia di luna', costo: 200, col: ['#7f8ba0', '#cdd8e8', '#ffffff'] },
  rosa: { nome: 'Sabbia rosa', costo: 200, col: ['#b0406a', '#f08ab0', '#ffdce8'] },
  mare: { nome: 'Sabbia marina', costo: 250, col: ['#0d6a80', '#35b8c8', '#c0fbf5'] },
  menta: { nome: 'Polvere di giada', costo: 250, col: ['#146b40', '#45c882', '#c8ffdc'] },
  cenere: { nome: 'Cenere vulcanica', costo: 300, col: ['#1c1216', '#5c4a50', '#ff9a50'] },
  lava: { nome: 'Sabbia di lava', costo: 500, col: ['#8a1204', '#f2541b', '#ffd25a'], luce: 1 },
  stelle: { nome: 'Polvere di stelle', costo: 800, col: ['#2a2a9a', '#6a7aff', '#e6eaff'], luce: 1 },
  iride: { nome: 'Sabbia dell’arcobaleno', costo: 1200, col: ['#8a4ad0', '#ff9ac8', '#ffffff'], arco: ['#ff6f91', '#ffb65c', '#ffe66d', '#7be495', '#5cc8ff', '#b28dff'], luce: 1 }
};
const DORSI_E = {
  base: { nome: 'Meridiana classica' }, smeraldo: { nome: 'Meridiana di smeraldo', costo: 400 }, zaffiro: { nome: 'Meridiana di zaffiro', costo: 400 }, rosa: { nome: 'Meridiana rosa', costo: 400 }, avorio: { nome: 'Meridiana d’avorio', costo: 500 }, ossidiana: { nome: 'Meridiana di ossidiana', costo: 600 },
  clessidra: { nome: 'La Clessidra Eterna', costo: 900 }, fenice: { nome: 'La Fenice', costo: 1000 }, drago: { nome: 'Il Drago del Sole', costo: 1000 }, leviatano: { nome: 'Il Leviatano', costo: 1000 }, notturno: { nome: 'Il Drago Notturno', costo: 1200 }, nova: { nome: 'La Nova', costo: 1500 }
};
// I campi usano le illustrazioni delle arene. y: quale fascia si vede meglio
const CAMPI_E = {
  base: { nome: 'Tappeto delle Case' }, radura: { nome: 'Radura del Primo Sole', costo: 600 }, oasi: { nome: 'Oasi delle Palme', costo: 600 }, chiostro: { nome: 'Chiostro dell’Aurora', costo: 600 }, piazza: { nome: 'Piazza delle Feste', costo: 700 }, bazar: { nome: 'Bazar del Crepuscolo', costo: 700 }, boscostregato: { nome: 'Bosco dei Sussurri', costo: 800 }, scogliera: { nome: 'Scogliera delle Maree', costo: 800 }, cripta: { nome: 'Cripta delle Candele', costo: 800 }, caldera: { nome: 'Caldera Ardente', costo: 1000 }, abisso: { nome: 'Trono degli Abissi', costo: 1000 }, osservatorio: { nome: 'Osservatorio dell’Alba', costo: 1200 }, ponteastri: { nome: 'Ponte degli Astri', costo: 1200 }, cimiterostelle: { nome: 'Mare delle Stelle Spente', costo: 1500 }
};
const REPARTI = { campo: ['Campi', CAMPI_E, 'Il tavolo su cui giochi i duelli.'], dorso: ['Copricarte', DORSI_E, 'Il retro delle tue carte, nel mazzo e nelle bustine.'], cless: ['Clessidre', CLESSIDRE_E, 'Il telaio e il vetro della tua clessidra.'], sabbia: ['Sabbie', SABBIE_E, 'Il colore della sabbia, da abbinare a ogni clessidra.'] };
// Colori, bordi e motivi dei portamazzo oltre a quelli gratuiti: l'indice è quello di COLORI_P, METALLI_P e MOTIVI_P
const EXTRA_P = { col: { 10: 300, 11: 300, 12: 300, 13: 400, 14: 400, 15: 500 }, met: { 4: 600, 5: 600, 6: 900 }, mot: { 6: 350, 7: 350, 8: 350, 9: 450 } };
const TITOLI_P = { col: 'Colori', met: 'Bordi', mot: 'Motivi' };
const costoE = (r, k) => r in EXTRA_P ? EXTRA_P[r][k] : REPARTI[r]?.[1][k]?.costo;
const nomeE = (r, k) => r in EXTRA_P ? { col: () => `Colore ${COLORI_P[k][0]}`, met: () => `Bordo ${METALLI_P[k]}`, mot: () => `Motivo ${MOTIVI_P[k]}` }[r]() : REPARTI[r][1][k].nome;
const avuto = (r, k) => costoE(r, k) === undefined || !!S?.estetica?.avuti.includes(r + '-' + k);
// Ciò che arriva da un salvataggio: solo oggetti che esistono, e in uso solo se posseduti
function pulisciEstetica(o) {
  const avuti = [...new Set(Array.isArray(o?.avuti) ? o.avuti : [])].filter(x => { if (typeof x !== 'string') return false; const i = x.indexOf('-'), r = x.slice(0, i), k = x.slice(i + 1), da = Object.hasOwn(EXTRA_P, r) ? EXTRA_P[r] : Object.hasOwn(REPARTI, r) ? REPARTI[r][1] : {}; return Object.hasOwn(da, k) && k !== 'base' }), e = { avuti };
  for (const r in REPARTI) e[r] = avuti.includes(r + '-' + o?.[r]) ? o[r] : 'base'; return e;
}
// L'aspetto che si mostra a chi gioca a distanza: arriva da fuori, quindi si accettano solo nomi conosciuti
const vestito = () => ({ dorso: S?.estetica?.dorso || 'base', cless: S?.estetica?.cless || 'base', sabbia: S?.estetica?.sabbia || 'base' });
const pulisciVestito = o => Object.fromEntries(['dorso', 'cless', 'sabbia'].map(r => [r, typeof o?.[r] === 'string' && Object.hasOwn(REPARTI[r][1], o[r]) ? o[r] : 'base']));
const dorsoDi = k => `<span class="dorso">${segno(k && k !== 'base' ? 'dorso-' + k : 'dorso', '')}</span>`, mioDorso = () => dorsoDi(S?.estetica?.dorso);
const campoDi = k => k && k !== 'base' ? `<span class="teloC">${illustra(k)}</span>` : '';

let reparto = 'campo';
const provaPorta = x => { const i = S.scelto, m = S.mazzi[i], p = m.porta; m.porta = { ...p, ...x }; const h = scatola(i); m.porta = p; return h };
function vetrinaE(r, k, grande) {
  if (r === 'campo') return `<span class="campoN ${grande ? 'grandeN' : ''}"><span class="tappeto">${campoDi(k)}<i class="k3"></i><i class="k${S.base}"></i></span>${grande ? `<span class="postiN">${Array(4).fill(`<span>${'<u></u>'.repeat(4)}</span>`).join('')}</span>` : ''}</span>`;
  if (r === 'dorso') return dorsoDi(k);
  if (r === 'cless') return clessidra(`n-${r}-${k}${grande ? 'g' : ''}`, 3, { stile: k, sabbia: S.estetica.sabbia, ore: '1111', w: grande ? 190 : 84 });
  if (r === 'sabbia') return clessidra(`n-${r}-${k}${grande ? 'g' : ''}`, 3, { stile: S.estetica.cless, sabbia: k, ore: '1111', w: grande ? 190 : 84 });
  return provaPorta({ [r]: +k });
}
const statoE = (r, k) => r in EXTRA_P ? avuto(r, k) ? 'Tuo' : '' : S.estetica[r] === k ? 'In uso' : avuto(r, k) ? 'Tuo' : '';
const vociE = (r, l) => `<ul class="scaffaleN r-${r}">${l.map(k => { const s = statoE(r, k), c = costoE(r, k); return `<li><button data-oggetto="${r}-${k}" class="${s === 'In uso' ? 'usoN' : ''}"><span class="vetrinaN">${vetrinaE(r, k)}</span><b>${nomeE(r, k)}</b><small>${s || `${c} granelli`}</small></button></li>` }).join('')}</ul>`;
const schedeN = q => `<nav class="schedeO" aria-label="Negozio"><a href="#bustine" ${q ? '' : 'aria-current="page"'}>Bustine</a><a href="#negozio" ${q ? 'aria-current="page"' : ''}>Oggetti estetici</a></nav>`;
VISTE.negozio = function () {
  if (!S) return vai('gioca');
  const porta = reparto === 'porta';
  vista.innerHTML = `<section class="negozio"><h1>Negozio</h1>${schedeN(1)}<div class="chipP repartiN" role="group" aria-label="Reparto">${[...Object.entries(REPARTI).map(([r, x]) => [r, x[0]]), ['porta', 'Portamazzo']].map(([r, n]) => `<button data-reparto="${r}" aria-pressed="${r === reparto}">${n}</button>`).join('')}</div>
    <p>${porta ? `Finiture nuove per le tue scatole. Le provi su ${nomeMazzo()}, poi le usi su tutti i mazzi da Personalizza.` : REPARTI[reparto][2]} Cambia solo l’aspetto, non le regole.</p>
    ${porta ? Object.keys(EXTRA_P).map(r => `<h2>${TITOLI_P[r]}</h2>${vociE(r, Object.keys(EXTRA_P[r]))}`).join('') : vociE(reparto, Object.keys(REPARTI[reparto][1]))}</section>`;
  muoviClessidre();
};
function apriOggetto(r, k) {
  const c = costoE(r, k), mio = avuto(r, k), manca = c - S.soldi, porta = r in EXTRA_P, uso = !porta && S.estetica[r] === k;
  const nota = uso ? 'Lo stai usando.' : mio ? porta ? 'È tuo: lo trovi in Personalizza, nella schermata Mazzo.' : 'È tuo.' : manca > 0 ? `Costa ${c} granelli. Ne hai ${S.soldi}: te ne mancano ${manca}.` : `Costa ${c} granelli. Te ne resteranno ${S.soldi - c}.`;
  apriFinestra(`<div class="guida oggettoN r-${r}"><h2>${nomeE(r, k)}</h2><div class="mostraN">${vetrinaE(r, k, true)}</div><p>${nota}</p><div class="tasti">${uso ? '' : mio ? `<button class="tasto" data-indossa="${r}-${k}">${porta ? `Usa su ${nomeMazzo()}` : 'Usa'}</button>` : manca > 0 ? '' : `<button class="tasto" data-compra="${r}-${k}">Compra per ${c}</button>`}<button class="tasto vuoto" data-chiudi>${mio || manca > 0 ? 'Chiudi' : 'Non ora'}</button></div></div>`);
  muoviClessidre();
}
const spezzaE = x => { const i = x.indexOf('-'); return [x.slice(0, i), x.slice(i + 1)] };
function usaOggetto(r, k) {
  if (!avuto(r, k)) return; if (r in EXTRA_P) { const m = S.mazzi[S.scelto]; m.porta = pulisciPorta({ ...m.porta, [r]: +k }) } else S.estetica[r] = k; salva();
}
function aggiornaN() { const y = scrollY; if (document.body.dataset.vista === 'negozio') VISTE.negozio(); scrollTo(0, y) }
vista.addEventListener('click', e => {
  const b = e.target.closest('[data-reparto],[data-oggetto]'); if (!b) return; suona('carta');
  if (b.dataset.reparto) { reparto = b.dataset.reparto; VISTE.negozio(); $(`[data-reparto="${reparto}"]`).focus({ preventScroll: true }) } else apriOggetto(...spezzaE(b.dataset.oggetto));
});
finestra.addEventListener('click', e => {
  const b = e.target.closest('[data-compra],[data-indossa]'); if (!b) return; const [r, k] = spezzaE(b.dataset.compra || b.dataset.indossa);
  if (b.dataset.compra) { const c = costoE(r, k); if (c === undefined || avuto(r, k) || S.soldi < c) return; S.soldi -= c; S.estetica.avuti.push(r + '-' + k); suona('leggenda') } else suona('bene');
  usaOggetto(r, k); soldi(); finestra.close(); aggiornaN(); avvisa(b.dataset.compra ? `${nomeE(r, k)}: ora è tuo${r in EXTRA_P ? ` e lo usa ${nomeMazzo()}` : ' ed è già in uso'}.` : `${nomeE(r, k)}: in uso.`);
});
