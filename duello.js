// Interfaccia del duello: disegna una copia dello stato, anima gli eventi del motore, raccoglie i tocchi.
const contoVuoto = () => ({ dati: 0, subiti: 0, distrutte: 0, perse: 0 });
let D = null, V = null, rivale = null, livello = 1, conto = null, scelta = null, occupato = false, diario = [], giro = 0, angolo = 0, finito = false;
const pausa = ms => new Promise(r => setTimeout(r, ms * (ridotto() ? .6 : 1) * (S?.rapido ? .45 : 1)));
const nm = id => DB[id].nome;
const diNome = t => /^Il /.test(t) ? 'del ' + t.slice(3) : /^La /.test(t) ? 'della ' + t.slice(3) : /^L’/.test(t) ? 'dell’' + t.slice(2) : 'di ' + t; // "del Campanaro", "di Brina"

function iniziaDuello(id) {
  rivale = RIVALI.find(r => r.id === id); livello = S.diff;
  D = Duello.nuovo(S.mazzi[S.scelto].carte, mazzoRivale(rivale, livello), Math.random() * 2 | 0, REGOLE.vita, undefined, [cieloMazzo(), cieloRivale(mazzoRivale(rivale, livello), livello)]); D.umano = 0; tut = null;
  V = D.ev[0]?.s || clone(D.G); scelta = null; diario = [`Difficoltà: ${LIVELLI[livello].nome}.`, `${V.primo ? rivale.nome + ' gioca per primo' : 'Giochi per primo'}.`]; finito = false; occupato = false; conto = contoVuoto();
  salvaDuello(); vai('duello');
}
const salvaDuello = () => tut || rivale?.modo?.t === 'enigma' || rivale?.amico === 'lontano' || scriviLocale('meridiana-duello', D && !finito ? { G: D.attesa ? D.base : D.G, r: rivale.id, s: rivale.tappa, l: livello, c: conto, m: rivale.modo } : null);
function avviaVistaDuello() {
  if (!S) return vai('gioca');
  if (!D || finito) {
    const s = leggiLocale('meridiana-duello'), r = s && (s.m ? rivaleModo(s.m) : s.s >= 0 ? rivaleStoria(s.s) : RIVALI.find(r => r.id === s.r));
    try { if (!r || s.G.vince !== null || !('arena' in s.G) || !s.G.p.every(p => p.campo.length === 1 + REGOLE.retrovia && [...p.mazzo, ...p.mano, ...p.cimitero, ...p.insidie, ...(p.cielo || []), ...p.campo.filter(Boolean)].every(c => DB[c.id]))) throw 0 } catch { return vai('gioca') }
    rivale = r; livello = LIVELLI[s.l] ? s.l : 1; conto = { ...contoVuoto(), ...s.c }; D = new Duello(s.G); D.umano = 0; V = clone(D.G); diario = ['Duello ripreso.']; finito = false; occupato = false; scelta = null;
  }
  prepara([...V.p.flatMap(p => [...p.mazzo, ...p.mano, ...p.cimitero, ...p.insidie, ...(p.cielo || []), ...p.campo.filter(Boolean)].map(c => c.id)), ...(V.arena ? [V.arena.id] : [])]);
  vista.innerHTML = `<section id="duello"><div class="tavolo"><div class="disco" id="disco">${segno('quadrante', '')}</div><div class="suolo" id="suolo"></div>
    <div class="fascia" id="lui"></div><div class="campo"><div class="tappeto" id="tappeto">${campoDi(S.estetica.campo)}<i class="k${rivale.casa ?? 3}"></i><i class="k${casaPrevalente()}"></i></div><div class="fila dietro" id="dietroLui"></div><div class="fila davanti" id="davantiLui"></div><div class="mezzo" id="mezzo"></div><div class="fila davanti" id="davantiMio"></div><div class="fila dietro" id="dietroMio"></div></div><div class="stato"><button class="fasi" id="fasi" aria-label="Fasi del turno: come funzionano"></button></div><div class="miaRiga"><div class="fascia" id="io"></div><p class="consiglio" id="consiglio"></p>${tastoAuto()}</div><div class="mano" id="mano"></div><div class="foglio" id="foglio"></div><div class="annuncio" id="annuncio"></div><div class="domanda" id="domanda" role="dialog" aria-label="Attivare un’insidia?" hidden></div></div><div id="faro" hidden></div><div class="passo" id="passo" hidden></div><aside><div id="lato"></div><ol id="diario"></ol></aside></section>`;
  giraDisco(true); disegnaTavolo();
  if (ridotto() && !S.anim) avvisa('Le animazioni sono ridotte dalle impostazioni del dispositivo. Puoi attivarle dal Menu.');
  if (V.turno < 2 && !tut && diario[0] !== 'Duello ripreso.') suona('mescola');
  prosegui();
}
function giraDisco(subito) {
  const t = ((V.ora * -90 + 45 - angolo) % 360 - 360) % 360; angolo += subito ? t : t === 0 ? 0 : t;
  const d = $('#disco'); if (d) d.style.transform = `rotate(${angolo}deg)`;
  document.body.dataset.ora = V.ora; impostaClima(V.ora); scegliTema('duello', Math.min(V.p[0].vita, V.p[1].vita) <= REGOLE.vita * .35 ? 1 : 0);
}
const mosseMie = () => !occupato && !D.attesa && V.attivo === 0 && V.vince === null ? tut ? D.mosse().filter(m => passoOra()?.mossa?.(m)) : D.mosse() : [];

// Un bersaglio è valido se la mossa preparata (attacco, strategia o bonus dell'arena) lo prevede
// Sul telefono il tocco apre la carta in primo piano (scelta.g); da lì si gioca o si passa alla scelta del bersaglio. Su schermi larghi la carta grande è nella colonna a lato
const primoPiano = () => innerWidth < 1000;
const mira = (M, u) => !scelta || scelta.g ? null : M.find(m => m.tg === u && (scelta.k === 'unita' ? m.a === 'attacca' && m.u === scelta.u : scelta.k === 'mano' ? m.a === 'strategia' && m.h === scelta.u && m.s === scelta.s : scelta.k === 'sabbia' ? m.a === 'sabbia' && m.s === scelta.s : scelta.k === 'arena' && m.a === 'bonus'));
const OCCHIO = '<span class="occhio" title="Scoperta: il rivale la vede"><svg viewBox="0 0 24 24" aria-label="Scoperta"><path d="M1.500 12Q12 1 22.500 12Q12 23 1.500 12Z" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="12" cy="12" r="3.6" fill="currentColor"/></svg></span>';
const fronteDesto = () => V.p[0].campo[0] && !V.p[0].campo[0].sig; // c'è una combattente che può difendere
function casella(c, lato, k, M) {
  const schiera = scelta?.k === 'guarda' && !lato && !k && M.find(m => m.a === 'schiera' && m.u === scelta.u);
  if (!c) return `<div class="posto"><button class="vuoto ${schiera ? 'bers' : ''}" ${schiera ? 'data-schiera' : 'disabled'} aria-label="${k ? 'Retrovia' : 'Prima linea'}, posto libero">${schiera ? 'Schiera qui' : k ? INCISE.retrovia : INCISE.prima + '<small>Prima linea</small>'}</button></div>`;
  const b = DB[c.id], F = forzaDi(V, c), T = vigoreDi(V, c), cls = [];
  const sel = scelta && scelta.u === c.u, bers = !!mira(M, c.u);
  const pronta = !lato && !scelta && (M.some(m => m.a === 'attacca' && m.u === c.u) || !fronteDesto() && M.some(m => m.a === 'schiera' && m.u === c.u));
  if (sel) cls.push('sel'); if (bers) cls.push('bers'); if (pronta) cls.push('pronta'); if (c.stanca) cls.push('stanca'); if (!c.sig && b.casa === V.ora && !(lato && coperta(V, 1, k))) cls.push('inOra');
  const ignota = !!lato && coperta(V, 1, k), nota = !lato && k && !c.sig && c.vista;
  const pre = bers && scelta.k === 'unita' ? previsione(V.p[0].campo.find(x => x?.u === scelta.u), c) : '';
  const col = (v, base) => v > base ? 'su' : v < base ? 'giu' : '';
  // La retrovia del rivale resta coperta: si vedono solo i rintocchi di chi è in viaggio
  const dentro = ignota && !c.sig ? `${dorsoLui()}<span class="nome velo">Coperta</span>` : c.sig ? `${ignota ? dorsoLui() : illustra(c.id)}<span class="attesaN sigillo">${quadranteR(c.sig, ignota ? 0 : b.r)}</span><span class="nome velo">In viaggio</span>` : `${illustra(c.id)}${olografia(b.rar)}<span class="nome">${breve(b.nome)}</span>${b.kw ? `<span class="kw">${PAROLE[b.kw][0]}</span>` : ''}${c.scudo ? '<span class="scudo" title="Scudo"></span>' : ''}${statistiche(F, T, col(F, b.f), col(T, b.t))}<span class="attesaN sigillo desta">${b.stella ? STELLA : quadranteR(0, b.r)}</span>${elemento(b.el)}${nota ? OCCHIO : ''}`;
  const et = ignota && !c.sig ? 'Creatura coperta' : c.sig ? `${ignota ? 'Creatura coperta in viaggio' : b.nome + ' in viaggio'}, ${c.sig} rintocchi` : `${b.nome}, ${ELEMENTI[b.el].nome}, Forza ${F}, Vigore ${T}`;
  return `<div class="posto"><button class="pedina ${b.stella ? 'stella' : ''} ${ignota ? '' : 'k' + b.casa} ${ignota ? '' : 'rar' + b.rar} ${c.sig ? 'chiusa' : ''} ${ignota ? 'coperta' : ''} ${cls.join(' ')}" data-u="${c.u}" data-lato="${lato}" aria-label="${et}${bers ? ', bersaglio valido' : ''}${pre ? '. ' + pre.join(', ') : ''}">${dentro}</button>${pre ? `<span class="previsione">${pre.join('<br>')}</span>` : ''}</div>`;
}
const trappola = (i, k) => { const c = V.p[i].insidie[k]; return `<div class="posto">${c ? i ? `<span class="ins piena">${dorsoLui()}</span>` : `<button class="ins piena mia t-insidia" data-ins="${c.id}" aria-label="Insidia: ${nm(c.id)}">${illustra(c.id)}${segnoTipo('insidia')}<small>${nm(c.id)}</small></button>` : `<span class="ins" role="img" aria-label="Posto per un’insidia">${INCISE.insidia}<small>Insidia</small></span>`}</div>` };
// Cosa succede se attacchi: conta le statistiche visibili, non le insidie coperte
function previsione(a, b) {
  if (V.p[1].campo.indexOf(b) > 0 && !b.vista) return ['Attacca'];
  const F = forzaDi(V, a, b), T = vigoreDi(V, b), ka = DB[a.id].kw, kb = DB[b.id].kw;
  const r = [F >= T || ka === 'veleno' ? b.scudo ? 'Perde lo scudo' : 'Distrutta' : 'Resiste'];
  if (kb === 'veleno') r.push(a.scudo ? 'Perdi lo scudo' : 'Perdi la creatura');
  if (F > T) r.push(`−${F - T} Vita`);
  else if (F < T) r.push(`Tu: −${T - F} Vita`);
  const v = vantaggio(a, b); if (v) r.push(`${ELEMENTI[DB[a.id].el].nome}: ${v > 0 ? '+' : '−'}${REGOLE.bonusElemento} Forza`);
  return r;
}
function fascia(i, M) {
  const p = V.p[i], n = i ? rivale.nome : 'Tu', dir = i && scelta?.k === 'unita' && !!mira(M, 'rivale');
  return `<button class="persona ${dir ? 'bers' : ''}" id="p${i}" ${dir ? '' : 'tabindex="-1"'} data-rivale-vita="${i}">${i ? ritratto(rivale) : ''}<span>${dir ? `Attacca: −${forzaDi(V, V.p[0].campo.find(c => c?.u === scelta.u))}` : n}</span><b class="vita">${p.vita}</b><i style="width:${Math.min(100, p.vita / (p.vitaMax || REGOLE.vita) * 100)}%"></i>${tacche(p)}</button>
    ${segnoPoteri(i)}${orologio(i)}${i ? `<span class="conti manoLui" role="img" aria-label="Carte in mano: ${p.mano.length}">${ventaglio(p.mano.length)}<b>${p.mano.length}</b></span>` : ''}${i ? tastoAuto() + `<button class="mini" id="arrendi">${finito ? 'Esci' : 'Menu'}</button>` : ''}`;
}
/* La clessidra di ogni giocatore: sotto si raccoglie la sabbia e nella base si accendono le quattro ore del quadrante, quando la loro prova è compiuta */
const vestitoDi = i => i ? conAmico() && L?.look || {} : S.estetica, dorsoLui = () => dorsoDi(vestitoDi(1).dorso);
const clessidraDi = (i, w) => { const p = V.p[i], e = vestitoDi(i); return clessidra('duello' + i, p.sabbia || 0, { stile: e.cless, sabbia: e.sabbia, ore: [0, 1, 2, 3].map(h => p.quadrante?.[h] ? 1 : 0).join(''), w }) };
function orologio(i) {
  if (V.semplice) return ''; const p = V.p[i], n = oreAccese(V, i), piena = n >= REGOLE.oreMeridiana;
  return `<button class="orologio ${piena ? 'piena' : ''}" id="tempo${i}" data-tempo="${i}" aria-label="${i ? `Clessidra ${diNome(rivale.nome)}` : 'La tua clessidra'}: ${p.sabbia || 0} di sabbia, ${n1(n, 'ora accesa', 'ore accese')} su 4${piena && !i ? '. Puoi usare un potere della meridiana' : ''}">${clessidraDi(i, 42)}<b>${p.sabbia || 0}</b></button>`;
}
function apriTempo(i) {
  const p = V.p[i], M = i ? [] : mosseMie(), n = oreAccese(V, i), voce = (a, s, nome, testo, costo, k = '') => { const ok = M.some(m => m.a === a && m.s === s); return `<li><button class="potere ${k}" data-potere="${a}" data-s="${s}" ${ok ? '' : 'disabled'}>${costo ? `<i>${costo}</i>` : stemma(s)}<span><b>${nome}</b>${testo}</span></button></li>` };
  const perche = i ? '' : V.attivo ? 'Potrai usarla nel tuo turno.' : V.fase !== 1 ? 'Si usa nello Schieramento.' : '';
  const potenti = `<ul class="poteri">${MERIDIANA.map((x, s) => voce('meridiana', s, x.nome, x.testo, 0, 'k' + s)).join('')}</ul>`, piena = n >= REGOLE.oreMeridiana;
  const quadro = `<h3>${i ? 'Il suo quadrante' : 'Il tuo quadrante'}</h3><p>${piena && !i ? '<b>La meridiana è pronta:</b> scegli un potere. Poi il quadrante si spegne.' : `Compi la prova di un’ora mentre è in corso per accenderla. Con ${REGOLE.oreMeridiana} ore accese su 4 si usa un potere della meridiana.`}</p>${piena && !i ? potenti : ''}<ul class="prove">${PROVE.map((t, h) => `<li class="k${h} ${p.quadrante?.[h] ? 'fatta' : ''} ${h === V.ora ? 'inCorso' : ''}">${stemma(h)}<span><b>${CASE[h].nome}${p.quadrante?.[h] ? ' · accesa' : h === V.ora ? ' · adesso' : ''}</b>${t}.</span></li>`).join('')}</ul>${i || piena ? '' : `<details><summary>I poteri della meridiana</summary>${potenti}</details>`}`;
  const sabbia = `<h3>${i ? 'La sua sabbia' : 'La tua sabbia'}: ${p.sabbia || 0} di ${REGOLE.sabbiaMax}</h3>${i ? '' : `<p>Ne ricevi ${REGOLE.sabbiaTurno} a ogni tuo turno. ${perche || 'Ogni potere si usa una volta per turno.'}</p><ul class="poteri">${Object.entries(CLESSIDRA).map(([s, x]) => voce('sabbia', s, x.nome, x.testo, x.costo)).join('')}</ul><p class="nota">Una volta per turno puoi anche <b>versare</b> una carta della mano: va al cimitero e ricevi 1 sabbia. Aprila e premi Versa, oppure trascinala sulla clessidra.</p>`}`;
  apriFinestra(`<div class="guida tempo"><h2>${i ? `Clessidra ${diNome(rivale.nome)}` : 'La tua clessidra'}</h2><div class="grandeCl">${clessidraDi(i, 120)}</div>${piena && !i ? quadro + sabbia : sabbia + quadro}</div>`); muoviClessidre();
}
// La Casa più presente nel mazzo dà il colore alla propria metà del tappeto
function casaPrevalente() {
  const p = V.p[0], n = [0, 0, 0, 0]; for (const c of [...p.mazzo, ...p.mano]) n[DB[c.id].casa]++;
  return n.indexOf(Math.max(...n));
}
const ventaglio = n => `<span class="ventaglioR" aria-hidden="true">${Array(Math.min(n, 5)).fill(dorsoLui()).join('')}</span>`;
// Le pile ai lati della retrovia: il mazzo, che si assottiglia, e il cimitero con l'ultima carta caduta
function pila(i, tipo) {
  const l = V.p[i][tipo], n = l.length;
  if (tipo === 'mazzo') return `<div class="posto lato"><span class="pila mazzoP ${n > 20 ? 'alta' : n > 8 ? 'media' : ''} ${n ? '' : 'finita'}" id="mazzo${i}" role="img" aria-label="${i ? 'Mazzo del rivale' : 'Il tuo mazzo'}: ${n1(n, 'carta', 'carte')}">${n ? i ? dorsoLui() : mioDorso() : ''}<b>${n}</b></span></div>`;
  return `<div class="posto lato"><button class="pila cimP ${n ? '' : 'finita'}" ${i ? '' : 'id="cimitero"'} data-cimitero="${i}" aria-label="${i ? 'Cimitero del rivale' : 'Il tuo cimitero'}: ${n1(n, 'carta', 'carte')}">${n ? illustra(l.at(-1).id) : LAPIDE}<b>${n}</b></button></div>`;
}
// Sopra il mazzo, verso il centro, stanno le Costellazioni: la pila si accende quando un'unione è possibile
function pilaCielo(i, M) {
  const n = V.p[i].cielo?.length || 0, dentro = `${n ? '<span class="dorsoC"></span>' : ''}${STELLA}<b>${n}</b>`;
  return `<div class="posto lato lassu">${i || !n ? `<span class="pila cieloP ${n ? '' : 'finita'}" ${i ? '' : 'id="cielo"'} role="img" aria-label="${i ? 'Costellazioni del rivale' : 'Le tue Costellazioni'}: ${n}">${dentro}</span>` : `<button class="pila cieloP ${M.some(m => m.a === 'unisci') ? 'pronta' : ''}" id="cielo" aria-label="Firmamento: ${n1(n, 'Costellazione', 'Costellazioni')}">${dentro}</button>`}</div>`;
}
const LAPIDE = '<svg class="incisa" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 21V10a7 7 0 0 1 14 0v11M3 21h18M12 7v7M9.500 10h5"/></svg>', INCISE = { prima: '<svg class="incisa" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4l12 12M20 4L8 16M13 19l6-6M11 19l-6-6M17 17l3 3M7 17l-3 3"/></svg>', insidia: '<svg class="incisa" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.500L21 12L12 21.500L3 12ZM12 7.500v5M12 15.800v.4"/></svg>', retrovia: '<svg class="incisa" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12M6 21h12M7.500 3c0 5 9 7 9 9s-9 4-9 9M16.500 3c0 5-9 7-9 9s9 4 9 9"/></svg>' };
// Il pulsante porta alla prossima fase in cui puoi fare qualcosa; nel tutorial, a quella indicata dal passo
const prossima = () => tut ? passoOra()?.fase || 4 : new Duello(clone(V)).prossimaFase();
// Le Case del giorno, Alba e Zenit, hanno la magia solare; Vespro e Notte quella lunare
const incanto = casa => casa < 2 ? 'solare' : 'lunare';
const barraFasi = () => FASI.map((f, n) => `<span class="${n === V.fase ? 'ora-fase' : n < V.fase ? 'passata' : ''}">${f.nome}</span>`).join('');
// Sul tavolo gli avvisi si leggono nella riga dei consigli, così non coprono il campo
let avvisoT = '', timerT;
function avvisaTavolo(t) {
  const c = $('#consiglio'); if (!c) return; avvisoT = t; c.textContent = t; c.classList.add('avviso'); $('#voce').textContent = t;
  clearTimeout(timerT); timerT = setTimeout(() => { avvisoT = ''; const x = $('#consiglio'); if (x && V) { x.classList.remove('avviso'); x.textContent = consiglio(mosseMie()) } }, 4200);
}
function consiglio(M) {
  if (V.vince !== null) return 'Duello concluso.';
  if (tut && !V.attivo) return occupato ? '' : 'Segui le indicazioni.';
  if (conAmico() && L?.assente && !occupato) return `${rivale.nome} non è in linea.`;
  if (V.attivo) return `Turno ${diNome(rivale.nome)}.`;
  if (autoOra()) return 'Il gioco combatte per te. Tocca Auto per riprendere.';
  if (!occupato && D.attesa) return `In attesa di ${rivale.nome}.`;
  if (occupato) return '';
  if (scelta?.k === 'unita' && !scelta.g) return 'Scegli il bersaglio dell’attacco.';
  if (scelta?.k === 'sabbia') return 'Scegli la creatura in viaggio da affrettare.';
  if (scelta?.k === 'arena' && M.some(m => m.a === 'bonus' && m.tg)) return 'Scegli il bersaglio del bonus.';
  if (scelta?.k === 'mano' && M.some(m => m.a === 'strategia' && m.h === scelta.u && m.s === scelta.s && m.tg)) return 'Scegli il bersaglio della strategia.';
  const v = [M.some(m => m.a === 'schiera') && !fronteDesto() && 'schierare una combattente', M.some(m => m.a === 'evoca') && 'evocare', M.some(m => m.a === 'strategia') && 'usare una strategia', M.some(m => m.a === 'prepara') && 'preparare un’insidia', M.some(m => m.a === 'arena') && 'giocare un’arena', M.some(m => m.a === 'bonus') && 'usare l’arena', M.some(m => m.a === 'attacca') && 'attaccare', M.some(m => m.a === 'sabbia') && 'usare la clessidra'].filter(Boolean);
  if (M.some(m => m.a === 'meridiana')) return 'La meridiana è pronta: tocca la clessidra e scegli un potere.';
  if (M.some(m => m.a === 'unisci')) return 'Puoi unire le tue creature: tocca le Costellazioni sopra il mazzo.';
  if (v.length > 3) v.length = 3;
  return v.length ? 'Puoi ' + (v.length > 1 ? v.slice(0, -1).join(', ') + ' o ' + v.at(-1) : v[0]) + '.' : 'Passa alla fase successiva.';
}
const idMano = u => V.p[0].mano.find(c => c.u === u)?.id;
// In primo piano un pulsante porta alla scelta del bersaglio; poi la carta si fa da parte
const invito = t => scelta.g ? `<button class="tasto" data-mira>${t}</button>` : '<p>Seleziona un bersaglio evidenziato.</p>';
// Valori attuali di una creatura in campo, con i bonus del momento
function statoCampo(u) {
  const c = V.p.flatMap(p => p.campo).find(c => c?.u === u); if (!c) return '';
  return `<p class="adesso">${c.sig ? `In viaggio: ${n1(c.sig, 'rintocco', 'rintocchi')} al risveglio` : `In campo: <b class="nf">${ICONA.spada}${forzaDi(V, c)}</b><b class="nt">${ICONA.scudo}${vigoreDi(V, c)}</b>${c.scudo ? ' con Scudo' : ''}`}</p>${V.p.some((p, i) => p.campo.includes(c) && !c.sig && legameAttivo(V, i, DB[c.id].arc)) ? `<p class="adesso legame">Legame ${DEGLI[DB[c.id].arc]} attivo</p>` : ''}${prossimiEffetti(c)}`;
}
// Per una creatura in campo: quando toccherà ai suoi effetti, vista la situazione
function prossimiEffetti(c) {
  const i = V.p[0].campo.includes(c) ? 0 : 1, k = V.p[i].campo.indexOf(c), b = DB[c.id]; if (i && coperta(V, 1, k) || !b.effetti?.length || V.vince !== null) return '';
  const mio = V.attivo === i, suo = i ? 'suo' : 'tuo', manca = (b.casa - V.ora + 4) % 4, fermo = V.fissa !== undefined;
  const stato = {
    open: () => c.sig ? 'al risveglio' : 'già attivato',
    hora: () => fermo ? 'non si attiva, in questo duello l’ora non cambia' : manca ? `fra ${n1(manca, 'ora', 'ore')}` : `è già ${CASE[b.casa].nome}, si attiva al prossimo giro`,
    ombra: () => fermo ? 'non si attiva, in questo duello l’ora non cambia' : 'al prossimo cambio d’ora',
    start: () => `all’inizio del prossimo turno ${suo}`,
    dom: () => V.arena?.i === i ? `all’inizio del prossimo turno ${suo}` : `ora non si attiva, l’arena non è ${i ? 'sua' : 'tua'}`,
    masc: () => c.vista ? 'non si attiva, è già scoperta' : 'pronta, è ancora coperta',
    des: () => mio && V.p[i].usato.disgelo ? 'già attivato in questo turno' : 'al primo potere della clessidra che ' + (i ? 'usa' : 'usi') + (i ? ' nel suo turno' : ' nel tuo turno'),
    sog: () => c.sig ? `all’inizio del prossimo turno ${suo}, prima dei rintocchi` : 'non si attiva più, è risvegliata',
    pri: () => c.sferrato ? 'già usato' : 'pronto, al prossimo attacco',
    rep: () => 'solo quando sarà l’ultima creatura finita nel cimitero',
    rad: () => mio ? c.colpito ? 'questo turno no, ha attaccato' : 'alla fine di questo turno, se non attacca' : `alla fine del prossimo turno ${suo}, se non attacca`
  };
  const l = b.effetti.filter(e => stato[e.k]).map(e => e.nome === 'Risveglio e Marea' ? ['Marea', stato.ombra()] : [e.nome, stato[e.k]()]);
  return l.length ? `<ul class="prossimi">${l.map(([a, t]) => `<li><b>${a}</b>: ${c.sig && a !== 'Risveglio' && a !== 'Sogno' ? 'solo dopo il risveglio' : t}</li>`).join('')}</ul>` : '';
}
// Perché una tua creatura risvegliata non può attaccare adesso
function perche(u) {
  const c = V.p[0].campo.find(c => c?.u === u); if (!c || V.attivo || V.vince !== null || c.sig) return '';
  if (V.fase > 2) return 'Il Confronto è già passato.';
  if (V.turno === 1) return 'Chi inizia non può attaccare nel primo turno.';
  if (c.nuova) return 'È tornata dal cimitero in questo turno: potrà attaccare dal prossimo.';
  if (V.p[0].usato.no?.includes('attacco')) return 'Hai rinunciato agli attacchi per questo turno.';
  if (c.stanca) return 'Ha già attaccato in questo turno.';
  if (V.fase === 1) return 'Potrà attaccare nel Confronto.';
  return V.p[0].campo.indexOf(c) ? 'Dalla retrovia si attaccano solo creature: i punti Vita li colpisce chi è in prima linea.' : '';
}
function dettaglio(M) {
  if (!scelta) return '';
  const chiudi = '<button class="chiudi" data-annulla aria-label="Annulla">×</button>';
  if (scelta.k === 'arena') {
    const A = V.arena; if (!A) return ''; const m = M.filter(m => m.a === 'bonus');
    return { id: A.id, h: `${chiudi}<div class="tasti">${m.length ? m[0].tg ? invito('Usa il bonus') : '<button class="tasto" data-bonus>Usa il bonus</button>' : `<p>${A.i ? `Arena ${diNome(rivale.nome)}.` : V.p[0].usato.bonus ? 'Bonus già usato in questo turno.' : V.attivo ? 'La tua arena.' : (V.fase === 1 ? 'Nessun bersaglio valido per il bonus.' : 'Il bonus si usa nello Schieramento.')}</p>`}</div>` };
  }
  if (scelta.k === 'guarda' && M.some(m => m.a === 'schiera' && m.u === scelta.u)) { const o = V.p[0].campo[0]; return { id: scelta.id, h: `${chiudi}${statoCampo(scelta.u)}<div class="tasti"><button class="tasto" data-schiera>${o ? `Schiera al posto di ${nm(o.id)}` : 'Schiera in prima linea'}</button></div>` } }
  if (scelta.k !== 'mano') return scelta.id ? { id: scelta.id, h: `${chiudi}${statoCampo(scelta.u)}<div class="tasti">${scelta.k === 'unita' ? invito('Attacca') : `<p>${perche(scelta.u)}</p>`}</div>` } : '';
  const id = idMano(scelta.u); if (!id) return '';
  const c = DB[id], m = M.filter(m => m.h === scelta.u), t = [];
  if (c.tipo === 'creatura') {
    const v = viaggioDi(V, 0, id);
    if (m.some(x => x.a === 'evoca' && !x.off)) t.push(`<button class="tasto" data-fai="evoca">Evoca${v || V.p[0].campo[0] ? '' : ' in prima linea'}${v ? `, viaggio ${v}` : ''}</button>`);
    for (const x of m.filter(x => x.off)) { const o = V.p[0].campo.find(q => q?.u === x.off); t.push(`<button class="tasto vuoto" data-fai="evoca" data-off="${x.off}">Offri ${nm(o.id)}, viaggio ${viaggioDi(V, 0, id, true)}</button>`) }
  }
  if (c.tipo === 'arena' && m.some(x => x.a === 'arena')) t.push(`<button class="tasto" data-fai="arena">${V.arena ? 'Sostituisci l’arena attiva' : 'Gioca l’arena'}</button>`);
  if (c.tipo === 'insidia' && m.some(x => x.a === 'prepara')) t.push('<button class="tasto" data-fai="prepara">Prepara coperta</button>');
  const usa = m.filter(x => x.a === 'strategia'), no = V.p[0].usato.no || [], fatto = c.no?.find(k => V.p[0].usato.fatto?.includes(k));
  if (c.scelte && scelta.s === undefined) c.scelte.forEach((x, s) => { if (usa.some(q => q.s === s)) t.push(`<button class="tasto" data-opzione="${s}">${x.testo[0].toUpperCase() + x.testo.slice(1)}</button>`) });
  else if (usa.length) t.push(usa.some(q => q.s === scelta.s && q.tg) ? invito('Usa la strategia') : '<button class="tasto" data-fai="strategia">Usa la strategia</button>');
  const fuori = c.tipo === 'insidia' ? V.fase !== 3 : V.fase !== 1;
  if (!t.length && !occupato && V.attivo === 0) t.push(`<p>${fuori ? c.tipo === 'insidia' ? 'Si prepara nel Consiglio.' : `Si ${c.tipo === 'strategia' ? 'usa' : 'gioca'} nello Schieramento.` : c.tipo === 'strategia' && V.p[0].usato.strategia ? 'Hai già usato una strategia in questo turno.' : fatto ? { insidie: 'Hai già preparato un’insidia in questo turno.', attacco: 'Hai già attaccato in questo turno.', evoca: 'Hai già evocato una creatura in questo turno.' }[fatto] : no.includes({ creatura: 'evoca', insidia: 'insidie' }[c.tipo]) ? 'Hai rinunciato a questa azione per il turno.' : c.tipo === 'strategia' && (c.need || c.scelte) ? 'Nessun bersaglio valido.' : tut ? 'Segui le indicazioni del tutorial.' : 'Non giocabile in questo turno.'}</p>`);
  if (m.some(x => x.a === 'versa')) t.push('<button class="tasto vuoto" data-fai="versa">Versa: +1 sabbia</button>');
  return { id, h: `${chiudi}<div class="tasti">${t.join('')}</div>` };
}
function disegnaTavolo() {
  if (!$('#duello')) return;
  const M = mosseMie(), fuoco = document.activeElement?.dataset?.u;
  $('#lui').innerHTML = fascia(1, M); $('#io').innerHTML = fascia(0, M); muoviClessidre();
  for (const i of [0, 1]) {
    const L = i ? 'Lui' : 'Mio', K = V.p[i].campo;
    $('#davanti' + L).innerHTML = trappola(i, 0) + casella(K[0], i, 0, M) + trappola(i, 1) + pilaCielo(i, M); $('#dietro' + L).innerHTML = pila(i, i ? 'mazzo' : 'cimitero') + [1, 2, 3].map(k => casella(K[k], i, k, M)).join('') + pila(i, i ? 'cimitero' : 'mazzo');
  }
  $('#tappeto').dataset.turno = V.attivo;
  const A = V.arena, att = M.some(m => m.a === 'bonus');
  $('#mezzo').innerHTML = `<button class="ora" data-spiega-ora aria-label="Ora in corso: ${CASE[V.ora].nome}. Come funziona la meridiana">${stemma(V.ora)}<b>${CASE[V.ora].nome}</b>${V.semplice ? '' : `<span>${LEGGI[V.ora].nome}</span>`}</button>${A ? `<button class="arenaA t-arena rar${DB[A.id].rar} ${A.i ? 'sua' : 'mia'} ${att && !scelta ? 'pronta' : ''} ${scelta?.k === 'arena' ? 'sel' : ''}" data-arena aria-label="${nm(A.id)}, ${A.i ? `arena ${diNome(rivale.nome)}` : 'la tua arena'}${att ? '. Puoi usare il bonus' : ''}"><span class="telaA">${illustra(A.id)}${olografia(DB[A.id].rar)}${segnoTipo('arena')}<b>${nm(A.id)}</b>${att ? '<small>Bonus</small>' : ''}</span></button>` : '<span class="arenaA niente">Arena</span>'}<button class="tasto" id="fine" ${V.attivo || occupato || D.attesa || V.vince !== null || (tut && !passoOra()?.fine && !passoOra()?.fase) ? 'disabled' : ''}><small>Passa a</small>${FASI[V.attivo ? 4 : prossima()].nome}</button>`;
  $('#fasi').innerHTML = barraFasi(); $('#fasi').classList.toggle('sue', !!V.attivo);
  $('#consiglio').textContent = avvisoT || consiglio(M); $('#consiglio').classList.toggle('avviso', !!avvisoT);
  const su = $('#suolo'), id = A ? A.id : ''; if (su.dataset.id !== id) { su.dataset.id = id; su.innerHTML = A ? illustra(A.id) : '' }
  const gioc = new Set(M.filter(m => m.h && m.a !== 'versa').map(m => m.h));
  $('#mano').style.setProperty('--n', V.p[0].mano.length);
  $('#mano').innerHTML = V.p[0].mano.map(c => `<button class="inMano ${scelta?.u === c.u ? 'sel' : ''} ${gioc.has(c.u) ? '' : 'spenta'}" data-mano="${c.u}" data-u="${c.u}" aria-label="${nm(c.id)}">${cartina(c.id)}</button>`).join('');
  const d = dettaglio(M);
  const g = !!d && !!scelta.g;
  $('#foglio').innerHTML = g ? `<div class="primo">${cartaGrande(d.id)}${d.h}${glossario(d.id)}</div>` : d ? `<div class="mostra">${cartina(d.id)}</div><div class="spiega"><b>${nm(d.id)}</b><p>${testoCarta(DB[d.id])}${DB[d.id].kw ? ' ' + PAROLE[DB[d.id].kw][1] : ''}</p>${d.h}</div>` : '';
  $('#foglio').classList.toggle('su', !!d); $('#foglio').classList.toggle('stretto', !g); $('#foglio').classList.toggle('grandeVista', g); // mentre si sceglie il bersaglio il foglio si abbassa e non copre il campo
  $('#lato').innerHTML = d ? cartaGrande(d.id) + d.h + glossario(d.id) : `<div class="vuotoLato"><p>Seleziona una carta per visualizzarne i dettagli.</p></div>`;
  $('#diario').innerHTML = diario.slice(-40).reverse().map(t => `<li>${t}</li>`).join('');
  mostraPasso();
  if (fuoco) $(`[data-u="${fuoco}"]`)?.focus({ preventScroll: true });
}
const chi = i => i ? rivale.nome : 'Tu';
// Il nome di una creatura del rivale si dice solo se la carta è scoperta
const velata = u => [V, D?.G].some(G => G && G.p[1].campo.some((c, k) => c?.u === u && coperta(G, 1, k)));
const nv = e => (e.s && e.s.p[1].campo.some((c, k) => c?.u === e.u && coperta(e.s, 1, k))) || (e.t === 'rimanda' && velata(e.u)) ? 'una creatura coperta' : nm(e.id);
const maiuscola = t => t[0].toUpperCase() + t.slice(1);
// Nel diario, dopo il nome dell'effetto, che cosa fa. Di una creatura coperta del rivale non si dice nulla
const minuscolaE = t => t.startsWith('Quando') ? t[0].toLowerCase() + t.slice(1) : t;
const diceEffetto = (e, nome) => { const f = nv(e) !== 'una creatura coperta' && DB[e.id].effetti?.find(x => x.nome.split(' e ').includes(nome)); return f ? `: ${cita(e, f.testo)}` : '.' };
const cita = (e, t) => e.i ? `«${t}»` : t; // il testo della carta parla a chi la possiede: se è del rivale va tra virgolette
const TESTI = {
  sabbia: e => e.dono ? `${e.i ? rivale.nome + ' riceve' : 'Ricevi'} ${e.dono} sabbia.` : `${e.i ? rivale.nome + ' usa' : 'Usi'} la clessidra: ${CLESSIDRA[e.potere].nome}.`, versa: e => `${e.i ? rivale.nome + ' versa' : 'Versi'} ${nm(e.id)} nella clessidra.`,
  prova: e => `${e.i ? rivale.nome + ' accende' : 'Accendi'} l’ora ${CASE[e.ora].nome}.`, legge: e => `${LEGGI[e.ora].nome}.`, meridiana: e => `${e.i ? rivale.nome + ' usa' : 'Usi'} il potere della meridiana: ${MERIDIANA[e.potere].nome}.`,
  ora: e => e.spinta ? `${e.i ? rivale.nome + ' sposta' : 'Sposti'} l’ora: ${CASE[e.ora].nome}.` : `La meridiana segna ${CASE[e.ora].nome}.`,
  turno: e => e.i ? `Turno ${diNome(rivale.nome)}.` : 'Il tuo turno.',
  schiera: e => `${e.i ? rivale.nome + ' schiera' : 'Schieri'} ${nm(e.id)} in prima linea.`, arena: e => e.presa ? `${e.i ? rivale.nome + ' prende' : 'Prendi'} il controllo di ${nm(e.id)}.` : `${e.i ? rivale.nome + ' gioca' : 'Giochi'} l’arena ${nm(e.id)}.`, arenaVia: e => `L’arena ${nm(e.id)} viene distrutta.`, bonus: e => `${e.i ? rivale.nome + ' usa' : 'Usi'} il bonus di ${nm(e.id)}.`,
  richiamo: e => `${maiuscola(nv(e))}, ${minuscolaE(e.nome)}${diceEffetto(e, e.nome)}`, apre: e => `${maiuscola(nv(e))} si risveglia${DB[e.id].open && !e.insieme ? diceEffetto(e, 'Risveglio') : '.'}`, scopri: e => `${nm(e.id)} viene scoperta.`, copre: e => e.i ? 'Una creatura del rivale torna coperta.' : 'Una tua creatura torna coperta.', guardia: e => `${nm(e.id)} interviene con Guardia.`, resiste: e => `${nm(e.id)} resiste all’attacco.`, morte: e => `${e.i ? 'Il rivale perde' : 'Perdi'} ${nm(e.id)}.`, danno: e => `${e.i ? rivale.nome + ' subisce' : 'Subisci'} ${e.n} danni.`,
  cura: e => `${e.i ? rivale.nome + ' recupera' : 'Recuperi'} ${e.n} punti Vita.`, strategia: e => `${e.i ? rivale.nome + ' usa' : 'Usi'} ${nm(e.id)}${DB[e.id].scelte ? '.' : `: ${cita(e, DB[e.id].testo)}`}`, insidia: e => `${e.i ? 'Insidia ' + diNome(rivale.nome) : 'La tua insidia'}: ${nm(e.id)}. ${cita(e, DB[e.id].testo)}`,
  prepara: e => `${e.i ? rivale.nome + ' prepara' : 'Prepari'} un’insidia.`, evoca: e => e.i ? `${rivale.nome} evoca ${nv(e)}, ora in viaggio.` : `Evochi ${nm(e.id)}, ora in viaggio.`,
  offerta: e => `${e.i ? rivale.nome + ' offre' : 'Offri'} ${nm(e.id)}.`, rimanda: e => `${maiuscola(nv(e))} torna ${DB[e.id].stella ? 'nel Firmamento' : 'in mano'}.`,
  legame: e => `Legame ${DEGLI[e.arc]}${e.i ? ` ${diNome(rivale.nome)}` : ''}.`, unione: e => `${e.i ? rivale.nome + ' unisce' : 'Unisci'} ${e.mat.map(c => nm(c.id)).join(', ').replace(/, ([^,]*)$/, ' e $1')}: ${nm(e.id)}.`, ritorna: e => `${nm(e.id)} torna in mano.`, scarta: e => `${e.i ? rivale.nome + ' scarta' : 'Scarti'} ${nm(e.id)}.`, scudo: e => `Lo scudo protegge ${nv(e)}.`,
  potere: e => `${POTERI[e.pot].nome}${e.i ? `, potere ${diNome(rivale.nome)}` : ''}.`, faseBoss: e => `${rivale.nome}: ${BOSS[rivale.boss].fasi[e.fase].nome}.`, rimescola: e => `${e.i ? rivale.nome + ' rimescola' : 'Rimescoli'} il cimitero nel mazzo.`
};
const el = u => $(`.pedina[data-u="${u}"]`);
// L'effetto si legge in numeri: quanta Forza e quanto Vigore cambiano
const segnato = n => (n > 0 ? '+' : '−') + Math.abs(n);
const cambio = e => e.ancora ? 'Attacca ancora' : [e.f && segnato(e.f) + ' Forza', e.vg && segnato(e.vg) + ' Vigore'].filter(Boolean).join('\n') || (e.su ? 'Più forte' : 'Più debole');
function fluttua(dove, testo, cls) {
  const t = $('.tavolo'); if (!dove || !t) return; const a = dove.getBoundingClientRect(), b = t.getBoundingClientRect(), s = document.createElement('span');
  s.className = 'fluttua ' + cls; s.textContent = testo; t.append(s);
  // Danni e cure ai duellanti: il numero prende per un attimo il posto di “mano e mazzo”, accanto alla Vita
  const conti = /^p[01]$/.test(dove.id) && (dove.id === 'p0' ? $('#consiglio') : $('.conti', dove.parentNode));
  if (conti) { const r = conti.getBoundingClientRect(), f = conti.parentNode; s.classList.add('inFascia'); s.style.left = r.left - b.left + r.width / 2 + 'px'; s.style.top = a.top - b.top + a.height / 2 + 'px'; f.classList.add('colpita'); clearTimeout(f.colpo); f.colpo = setTimeout(() => f.classList.remove('colpita'), 1100); setTimeout(() => s.remove(), 1100); return }
  const m = s.offsetWidth / 2 + 6; s.style.left = Math.max(m, Math.min(b.width - m, a.left - b.left + a.width / 2)) + 'px'; s.style.top = a.top - b.top + a.height / 2 + 'px';
  setTimeout(() => s.remove(), 1100);
}
async function annuncia(id, i, frase, tipo) {
  const a = $('#annuncio'); if (!a) return; const h = DB[id].casa;
  a.innerHTML = `<div class="${tipo}">${raggi(h)}${cartaGrande(id)}<p>${frase}</p></div>`;
  const g = $('.grande', a), q = posto(g); if (tipo === 'leggenda') { lampo(TINTE[h][0], .35); scoppio(q.x, q.y, ['#ffd98a', ...TINTE[h]], { n: 60, vel: 620, f: 's', g: 0, vita: .8 }) }
  muta(g, tipo === 'insidia' ? [{ transform: 'perspective(700px) rotateY(180deg) scale(.5)', filter: 'brightness(.2)' }, { transform: 'perspective(700px) rotateY(0) scale(1.06)', filter: 'brightness(1.5)', offset: .7 }, { transform: 'none', filter: 'none' }] : [{ transform: 'translateY(70px) scale(.4)', opacity: 0 }, { transform: 'scale(1.07)', opacity: 1, offset: .7 }, { transform: 'none' }], 340);
  await pausa(tipo === 'leggenda' ? 1500 : i ? 1400 : 950);
  if (!$('.grande', a)) return; scoppio(q.x, q.y, TINTE[h], { n: 46, vel: 200, g: -260, vita: .9, s: 6, largo: q.w * .42 });
  await muta(a.firstChild, [{ opacity: 1, filter: 'brightness(1)' }, { opacity: 0, filter: 'brightness(2.6)', transform: 'translateY(-26px) scale(1.04)' }], 240); a.innerHTML = '';
}
let fonte = null; // da dove partono i globi di danno e di cura
const barra = i => $('#p' + i), centroTavolo = () => posto($('.tavolo'));
async function anima1(e) {
  const prima = V; if (!tut && S) contaEvento(e, prima);
  if (TESTI[e.t]) { const t = TESTI[e.t](e); diario.push(t); $('#voce').textContent = t }
  const casa = e.id ? nv(e) === 'una creatura coperta' ? 2 : DB[e.id].casa : 0; // il colore non tradisce la carta coperta
  if (e.t === 'attacco') {
    V = e.s; disegnaTavolo(); fonte = null;
    const c = V.p[e.i].campo.find(c => c?.u === e.u), dopo = D.ev.slice(0, 8), k = dopo.findIndex(x => x.t === 'insidia'), fx = k > -1 ? DB[dopo[k].id].fx.map(f => f[0]) : [];
    const muore = dopo[k + 1]?.t === 'morte' && dopo[k + 1].u === e.u;
    return assalto(el(e.u), e.tg === 'rivale' ? barra(1 - e.i) : el(e.tg), DB[c.id].casa, { ferma: fx.includes('stop') || (fx.includes('hit') && muore), forza: forzaDi(V, c), diretto: e.tg === 'rivale' });
  }
  if (e.t === 'morte') { const x = el(e.u); fonte = posto(x); suona('distrugge'); scuoti(7); frantuma(x, casa); V = e.s; disegnaTavolo(); return pausa(520) }
  if (e.t === 'scopri') {
    const x = el(e.u); V = e.s; if (!e.i || !x || ridotto()) { disegnaTavolo(); return pausa(e.i ? 500 : 60) }
    suona('carta'); await muta(x, [{ transform: 'none' }, { transform: 'scaleX(0)' }], 170); disegnaTavolo(); const y = el(e.u), q = posto(y); if (!y) return;
    y.style.zIndex = 5; anello(q.x, q.y, '#ffd98a', q.w); scoppio(q.x, q.y, ['#ffd98a', ...TINTE[casa]], { n: 20, vel: 220, f: 's', g: 0, vita: .6 }); await muta(y, [{ transform: 'scaleX(0)', filter: 'brightness(2.4)' }, { transform: 'scale(1.25)', filter: 'brightness(1.3)', offset: .55 }, { transform: 'none', filter: 'none' }], 420); return pausa(420);
  }
  if (e.t === 'guardia' || e.t === 'resiste') {
    V = e.s; disegnaTavolo(); const x = el(e.u), q = posto(x); if (!q) return; if (e.t === 'resiste') fonte = q; suona('parata'); fluttua(x, e.t === 'guardia' ? 'Guardia' : 'Resiste', 'lieve bene'); anello(q.x, q.y, '#bfe9ff', q.w, .6); return pausa(e.t === 'guardia' ? 560 : 260);
  }
  if (e.t === 'rimanda') {
    const x = el(e.u), q = posto(x), g = x && !ridotto() && copia(x); V = e.s; disegnaTavolo(); suona('slancio');
    if (g) { const a = posto($(`[data-mano="${e.u}"]`) || barra(e.i)); anello(q.x, q.y, '#ff9fc0', q.w); await muta(g, [{ transform: 'none' }, { transform: 'scale(1.1) rotate(120deg)', offset: .3 }, { transform: `translate(${a.x - q.x}px,${a.y - q.y}px) scale(.3) rotate(720deg)`, opacity: .3 }], 560, { easing: 'ease-in' }); g.remove() }
    return;
  }
  if (e.t === 'unione') { // le creature si sciolgono in luce, convergono al centro e compare la Costellazione
    const q = centroTavolo(), da = e.mat.map(c => el(c.u)).filter(Boolean); suona('lunare'); const luce = ['#cfe0ff', '#fff', ...TINTE[casa]];
    await Promise.all(da.map(x => { const a = posto(x), g = ridotto() ? null : copia(x); scoppio(a.x, a.y, luce, { n: 26, vel: 160, f: 's', g: 0, vita: .8 }); x.style.visibility = 'hidden'; return g ? muta(g, [{ transform: 'none', filter: 'none' }, { transform: 'scale(1.1)', filter: 'brightness(2.6)', offset: .35 }, { transform: `translate(${q.x - a.x}px,${q.y - a.y}px) scale(.12) rotate(200deg)`, filter: 'brightness(5)' }], 640, { easing: 'ease-in' }).then(() => g.remove()) : 0 }));
    V = e.s; disegnaTavolo(); lampo('#cfe0ff', .45); anello(q.x, q.y, '#cfe0ff', q.w * .7, .9); suona('unione'); return annuncia(e.id, e.i, e.i ? `${rivale.nome} unisce le sue creature` : 'Unione riuscita', 'leggenda');
  }
  if (e.t === 'legame') { V = e.s; disegnaTavolo(); const x = e.u && el(e.u) || barra(e.i); suona('potenzia'); fluttua(x, ARCHETIPI[e.arc].nome, 'lieve bene'); const q = posto(x); fonte = q; if (q) anello(q.x, q.y, '#cfe0ff', q.w * .8, .5); return pausa(320) }
  if (e.t === 'apre' || e.t === 'evoca') {
    const x0 = el(e.u), mano = e.i ? barra(1) : manoVuota, da = x0 ? null : e.i ? { ...posto(mano), w: 60 } : mano || posto(barra(0)), vecchia = x0 && x0.cloneNode(true);
    V = e.s; disegnaTavolo(); const x = el(e.u); if (!x) return;
    if (!x0) { suona(ridotto() ? 'gioca' : 'carta'); await atterra(x, da, casa) }
    if (e.t === 'evoca') return pausa(160);
    if (DB[e.id].rar > 4 && !DB[e.id].stella && !x.classList.contains('coperta')) { x.style.visibility = 'hidden'; suona(DB[e.id].rar > 5 ? 'mitica' : 'leggenda'); await annuncia(e.id, e.i, nm(e.id), 'leggenda') }
    const y = el(e.u); await apertura(vecchia, y, casa); fonte = posto(y); if (DB[e.id].open && !e.insieme && nv(e) !== 'una creatura coperta') fluttua(y, 'Risveglio', 'lieve bene'); return pausa(140);
  }
  if (e.t === 'prepara') {
    const da = e.i ? { ...posto(barra(1)), w: 40 } : manoVuota; V = e.s; disegnaTavolo(); suona('carta');
    await atterra($$('.ins.piena', $(e.i ? '#davantiLui' : '#davantiMio')).at(-1), da, 0, true); return pausa(e.i ? 300 : 100);
  }
  if (e.t === 'schiera') {
    const prime = [e.u, prima.p[e.i].campo[0]?.u].filter(Boolean).map(u => [u, posto(el(u))]); V = e.s; disegnaTavolo(); suona('slancio');
    await Promise.all(prime.map(([u, a]) => { const x = el(u), b = posto(x); return x && a ? muta(x, [{ transform: `translate(${a.x - b.x}px,${a.y - b.y}px) scale(${a.w / b.w})` }, { transform: 'none' }], 380) : 0 }));
    const b = posto(el(e.u)); if (b) { suona('tonfo'); scoppio(b.x, b.y + b.h * .4, TINTE[casa], { n: 16, vel: 180, g: 60, vita: .5, largo: b.w * .3 }) } return pausa(e.i ? 320 : 60);
  }
  if (e.t === 'arena' || e.t === 'arenaVia') {
    const via = e.t === 'arenaVia'; suona(via ? 'distrugge' : 'arena'); if (!via) await annuncia(e.id, e.i, TESTI.arena(e), 'arena'); V = e.s; scelta = null; disegnaTavolo(); const q = posto($('.arenaA')); lampo(TINTE[casa][1], .3);
    if (q) { anello(q.x, q.y, TINTE[casa][0], 300, .8); scoppio(q.x, q.y, TINTE[casa], { n: 36, vel: 420, g: 60, f: via ? 't' : 'o', s: 5 }) } muta($('#suolo'), [{ opacity: 0 }, { opacity: 1 }], 600); return pausa(380);
  }
  if (e.t === 'bonus') { V = e.s; disegnaTavolo(); const q = posto($('.arenaA')), t = e.tg && posto(el(e.tg)); suona(incanto(casa)); fonte = q; muta($('.arenaA'), [{ filter: 'brightness(2.2)' }, { filter: 'none' }], 420); if (q) anello(q.x, q.y, TINTE[casa][0], 120, .5); if (t) { await dardo(q, t, TINTE[casa]); anello(t.x, t.y, TINTE[casa][0], t.w) } return pausa(e.i ? 420 : 200) }
  if (e.t === 'offerta') { const k = prima.p[e.i].campo.find(c => c && !e.s.p[e.i].campo.some(q => q?.u === c.u)), x = k && el(k.u), q = posto(x); if (x) { suona('magia'); scoppio(q.x, q.y, ['#ffd98a', '#fff3c9', ...TINTE[casa]], { n: 40, vel: 90, g: -340, vita: 1, s: 6, largo: q.w * .4 }); await muta(x, [{ transform: 'none', filter: 'none', opacity: 1 }, { transform: 'translateY(-40px) scale(.9)', filter: 'brightness(4)', opacity: 0 }], 420) } V = e.s; return disegnaTavolo() }
  if (e.t === 'ora') {
    V = e.s; fonte = null; disegnaTavolo(); giraDisco(); suona(SUONO_ORA[e.ora]); const a = $('#annuncio'), q = centroTavolo(); if (!a) return;
    a.innerHTML = `<div class="nuovaOra k${e.ora}">${raggi(e.ora)}${segno('casa-' + e.ora, 'blasone')}<b>${CASE[e.ora].nome}</b>${V.semplice ? '' : `<p>${LEGGI[e.ora].testo}</p>`}</div>`; lampo(TINTE[e.ora][1], .3); anello(q.x, q.y, TINTE[e.ora][0], q.w * .6, .9);
    scoppio(q.x, q.y, TINTE[e.ora], { n: 44, vel: 520, g: 40, f: ['p', 's', 't', 'o'][e.ora], s: 6, vita: 1.1 }); await pausa(V.semplice ? 1050 : 1500); await muta(a.firstChild, [{ opacity: 1 }, { opacity: 0 }], 160); a.innerHTML = ''; return;
  }
  if (e.t === 'meridiana') {
    V = e.s; fonte = null; disegnaTavolo(); suona('unione'); const a = $('#annuncio'), q = centroTavolo(), h = e.potere; if (!a) return;
    a.innerHTML = `<div class="nuovaOra k${h}">${raggi(h)}${segno('casa-' + h, 'blasone')}<b>${MERIDIANA[h].nome}</b><p>${e.i ? `Potere della meridiana ${diNome(rivale.nome)}` : MERIDIANA[h].testo}</p></div>`; lampo(TINTE[h][0], .5); anello(q.x, q.y, '#ffd98a', q.w, 1);
    scoppio(q.x, q.y, ['#ffd98a', ...TINTE[h]], { n: 70, vel: 640, f: 's', g: 0, s: 6, vita: 1.2 }); await pausa(1700); await muta(a.firstChild, [{ opacity: 1 }, { opacity: 0 }], 200); a.innerHTML = ''; fonte = q; return;
  }
  if (e.t === 'sabbia' || e.t === 'versa' || e.t === 'prova') {
    const g = posto($('#tempo' + e.i)), da = e.t === 'versa' && !e.i ? manoVuota : null; if (da && g) await dardo(da, g, ['#ffe08c', '#d9a548']);
    V = e.s; disegnaTavolo(); const o = $('#tempo' + e.i), q = posto(o); if (!q) return; const luce = e.t === 'prova' ? TINTE[e.ora] : ['#ffe08c', '#d9a548'];
    suona(e.t === 'prova' ? 'scudoSu' : e.t === 'versa' ? 'granelli' : 'tic'); anello(q.x, q.y, luce[0], q.w * 1.4, .7); scoppio(q.x, q.y, luce, { n: 18, vel: 150, s: 4, vita: .7 });
    muta(o, [{ transform: 'none' }, { transform: 'scale(1.3)', filter: 'brightness(1.7)', offset: .4 }, { transform: 'none' }], 420);
    const t = e.tg && posto(el(e.tg)); if (t) await dardo(q, t, luce); if (e.t === 'sabbia' && e.i) avvisaTavolo(TESTI.sabbia(e)); return pausa(e.t === 'prova' ? 420 : e.i ? 420 : 200);
  }
  if (e.t === 'legge') { V = e.s; const x = $('.ora .casata'), q = posto(x); disegnaTavolo(); if (q) { fonte = q; anello(q.x, q.y, TINTE[e.ora][0], q.w * 1.5, .5) } muta($('.ora .casata'), [{ transform: 'none' }, { transform: 'scale(1.5) rotate(25deg)', offset: .4 }, { transform: 'none' }], 360); return pausa(160) }
  if (e.t === 'pesca') {
    V = e.s; disegnaTavolo(); suona('pesca'); const x = e.i ? null : $(`[data-mano="${e.u}"]`);
    if (x && !ridotto()) { const r = posto(x), d = posto($('#mazzo0')), g = document.createElement('div'); g.innerHTML = mioDorso(); g.style.cssText = `position:fixed;left:${r.l}px;top:${r.t}px;width:${r.w}px`; strato.append(g); x.style.visibility = 'hidden'; await muta(g, [{ transform: `translate(${d.x - r.x}px,${d.y - r.y}px) scale(.3) rotate(25deg)` }, { transform: 'scaleX(1)', offset: .7 }, { transform: 'scaleX(0)' }], 330); g.remove(); x.style.visibility = ''; await muta(x, [{ transform: 'scaleX(0)' }, { transform: 'none' }], 110) } else await pausa(160);
    return;
  }
  const sua = e.u && el(e.u);
  if (e.t === 'danno' || e.t === 'cura') {
    const male = e.t === 'danno', b = posto(barra(e.i)), col = male ? ['#ff6f61', '#ffc53d', '#fff'] : ['#c9ff9a', '#fff3c9', '#8fe6d8'];
    if (fonte) await dardo(fonte, b, col); V = e.s; disegnaTavolo(); giraDisco(true); const p = barra(e.i); if (!p) return;
    fluttua(p, (male ? '−' : '+') + e.n, male ? 'male' : 'bene');
    if (male) { suona('danno'); scuoti(Math.min(18, 4 + e.n / 13)); scoppio(b.x, b.y, col, { n: Math.min(60, 14 + e.n / 4), vel: 380, f: 't', s: 5 }); if (!e.i) lampo('#ff2d2d', .28); muta(p, [{ filter: 'brightness(3)', transform: 'scale(1.06)' }, { filter: 'none', transform: 'none' }], 320); return pausa(520) }
    suona('cura'); scoppio(b.x, b.y, col, { n: 22, vel: 90, g: -160, vita: 1, s: 5, largo: 40 }); return pausa(420);
  }
  V = e.s; disegnaTavolo(); const x = e.u && el(e.u), q = posto(x || sua);
  if (e.t === 'turno') { fonte = null; if (V.turno > 1) suona('turno'); const a = $('#annuncio'); if (a) { a.innerHTML = `<div class="turno">${e.i ? rivale.nome : 'Il tuo turno'}</div>`; await muta(a.firstChild, [{ transform: 'translateX(-100%) skewX(-12deg)' }, { transform: 'none', offset: .3 }, { transform: 'none', offset: .72 }, { transform: 'translateX(100%) skewX(-12deg)' }], ridotto() ? 1 : 1000); if (ridotto()) await pausa(700); a.innerHTML = '' } return }
  if (e.t === 'strategia' || e.t === 'insidia') { suona(e.t === 'strategia' ? incanto(casa) : 'maledizione'); await annuncia(e.id, e.i, TESTI[e.t](e), e.t); fonte = centroTavolo(); const t = e.tg && posto(el(e.tg)); if (t) { await dardo(fonte, t, TINTE[casa]); anello(t.x, t.y, TINTE[casa][0], t.w); scoppio(t.x, t.y, TINTE[casa], { n: 24 }) } return }
  if (e.t === 'richiamo') { suona(SUONO_ORA[V.ora]); if (q) fonte = q; else fluttua(barra(e.i), e.nome, 'lieve bene'); if (q) { fluttua(x, e.nome, 'lieve bene'); anello(q.x, q.y, '#ffd98a', q.w * 1.1, .7); anello(q.x, q.y, TINTE[casa][0], q.w * .7, .5) } await muta(x, [{ transform: 'none', filter: 'none' }, { transform: 'scale(1.14)', filter: 'brightness(1.8)', offset: .4 }, { transform: 'none', filter: 'none' }], 480); return pausa(160) }
  if (e.t === 'potenzia' && q) { fluttua(x, cambio(e), 'lieve ' + (e.su ? 'bene' : 'male')); suona(e.su ? 'potenzia' : 'indebolisce'); scoppio(q.x, q.y + (e.su ? q.h * .3 : -q.h * .3), e.su ? ['#ffd98a', '#c9ff9a'] : ['#b06bd6', '#5a2a7a'], { n: 22, vel: 60, g: e.su ? -420 : 420, vita: .8, s: 5, largo: q.w * .35 }); muta(x, [{ transform: 'none' }, { transform: `scale(${e.su ? 1.12 : .88})`, filter: `brightness(${e.su ? 1.6 : .5})`, offset: .4 }, { transform: 'none' }], 380); return pausa(380) }
  if ((e.t === 'scudato' || e.t === 'scudo') && q) { const via = e.t === 'scudo'; suona(via ? 'scudoRotto' : 'scudoSu'); fluttua(x, via ? 'Scudo infranto' : 'Scudo', 'lieve bene'); anello(q.x, q.y, '#bfe9ff', q.w * (via ? 1.2 : .8), .6); scoppio(q.x, q.y, ['#bfe9ff', '#fff'], { n: via ? 40 : 14, vel: via ? 380 : 120, f: 't', s: 6, largo: q.w * .3 }); return pausa(420) }
  if ((e.t === 'rintocco' || e.t === 'ritardo') && q) { suona('tic'); anello(q.x, q.y, e.t === 'rintocco' ? '#ffd98a' : '#b06bd6', q.w * .6, .4); const s = $('.sigillo svg', x); muta(s, [{ transform: 'scale(2.2) rotate(-30deg)', filter: 'brightness(2)' }, { transform: 'none', filter: 'none' }], 320); return pausa(260) }
  if (e.t === 'potere') { suona('potenzia'); const y = q ? x : barra(e.i), z = posto(y); fonte = z; if (z) { fluttua(y, POTERI[e.pot].nome, 'lieve ' + (e.i ? 'male' : 'bene')); anello(z.x, z.y, e.i ? '#ff8f7a' : '#ffd98a', z.w * .8, .5) } return pausa(340) }
  if (e.t === 'rimescola') { suona('mescola'); fluttua($('#mazzo' + e.i), 'Rimescola', 'lieve'); return pausa(620) }
  if (e.t === 'faseBoss') return annunciaFase(e);
  if (e.t === 'fase') { suona('tic'); muta($('#fasi .ora-fase'), [{ transform: 'scale(1.25)' }, { transform: 'none' }], 260); return pausa(e.f === 4 ? 260 : e.i ? 340 : 120) }
  if (e.t === 'scarta') { suona('indebolisce'); const b = posto(barra(e.i)); scoppio(b.x, b.y, TINTE[casa], { n: 20, f: 't' }); return pausa(420) }
  await pausa(e.i ? 420 : 160);
}
/* Autocombattimento: le mosse di chi gioca le sceglie il computer, con lo stesso giudizio dei rivali e senza guardare le carte coperte.
   Resta acceso da un duello all'altro finché non lo si spegne. Non c'è nelle lezioni, negli enigmi e contro altre persone */
let auto = false;
const puoAuto = () => !tut && !conAmico() && rivale?.modo?.t !== 'enigma', autoOra = () => auto && puoAuto();
// Sul telefono sta accanto alla clessidra, su schermi larghi in alto accanto al Menu
const tastoAuto = () => puoAuto() ? `<button class="mini auto" data-auto aria-pressed="${auto}" aria-label="Autocombattimento">Auto</button>` : '';
function cambiaAuto() {
  auto = !auto; for (const x of $$('[data-auto]')) x.setAttribute('aria-pressed', auto); suona(auto ? 'bene' : 'carta'); if (finito) return;
  avvisaTavolo(auto ? 'Autocombattimento attivo.' : 'Autocombattimento spento: tocca a te.'); if (auto) prosegui();
}
let manoVuota = null; // dove stava la carta appena giocata
// Svuota la coda degli eventi, poi lascia giocare il rivale finché tocca a lui
async function prosegui() {
  if (occupato || !D) return; occupato = true; const mio = ++giro, d = D;
  const attivo = () => mio === giro && d === D && $('#duello');
  while (attivo()) {
    if (conAmico() && L?.altro?.resa && d.G.vince === null) { d.annulla(); d.ev = []; d.G.vince = 0 }
    while (d.ev.length && attivo()) await anima1(d.ev.shift());
    if (!attivo()) break;
    if (conAmico() && tocca(d)) { if (applicaAltro(d)) continue; break }
    if (d.attesa) { const r = d.attesa.carte.length ? autoOra() ? await pausa(350).then(() => d.attesa.carte[0].u) : await chiediInsidia(d.attesa, attivo) : await pausa(500 + Math.random() * 900).then(() => 0); if (!attivo()) break; if (r !== undefined) { const f = conAmico() && firma(); d.rispondi(r); annota({ r: r || 0 }, f); if (!d.attesa) salvaDuello() } continue }
    V = clone(d.G);
    if (d.G.vince !== null) break;
    if (d.G.attivo === 0) {
      if (!autoOra()) break; scelta = null; disegnaTavolo(); await pausa(420); while (finestra.open && autoOra() && attivo()) await pausa(200); // con una finestra aperta aspetta
      if (!attivo()) break; if (!autoOra()) continue;
      const m = mossaIA(d); manoVuota = m.h ? posto($(`[data-mano="${m.h}"]`)) : null; d.muovi(m); if (d.G.vince === null) salvaDuello(); continue;
    }
    disegnaTavolo(); await pausa(450); if (!attivo()) break;
    d.muovi(tut ? mossaTutorial(d) : mossaIA(d, erroreRivale(rivale, livello))); salvaDuello();
  }
  if (mio !== giro || d !== D) return;
  if (!$('#duello')) { d.annulla(); d.ev = []; V = clone(d.G); occupato = false; return }
  occupato = false; disegnaTavolo();
  if (tut && passoOra() === undefined && !finito) { finito = true; return fineLezione() }
  if (conAmico() && (L?.altro?.resa && d.G.vince === null || tocca(d) && qualcosaArrivato(d) && !finito)) return prosegui();
  if (d.G.vince !== null && !finito) { occupato = true; await gran_finale(d.G.vince); occupato = false; if (d === D && mio === giro && $('#duello')) concludi(d.G.vince === 0) }
}
// Chiede se attivare un'insidia adatta alla situazione. Restituisce la carta scelta, null per rinunciare, undefined se il campo è stato ridisegnato
function chiediInsidia(q, attivo) {
  const f = $('#domanda'), n = q.when !== 'death' && velata(q.u) ? 'Una creatura coperta' : nm(q.id), tg = q.tg && V.p[0].campo.find(c => c?.u === q.tg);
  const cosa = { attack: () => `${n} attacca ${nm(tg.id)} con ${q.forza} Forza.`, direct: () => `${n} ti attacca direttamente con ${q.forza} Forza.`, open: () => `${n} si risveglia.`, death: () => `${n} viene distrutta.` }[q.when]();
  scelta = null; disegnaTavolo(); suona('allarme'); [q.u, q.tg].forEach(u => el(u)?.classList.add('bers'));
  f.innerHTML = `<p><b>${cosa}</b> Vuoi attivare un’insidia?</p><div class="opzioni">${q.carte.map(c => `<button data-attiva="${c.u}" aria-label="Attiva ${nm(c.id)}. ${testoCarta(DB[c.id])}">${cartina(c.id)}<span>${testoCarta(DB[c.id])}</span><i class="tasto">Attiva</i></button>`).join('')}</div>${tut ? '' : '<button class="tasto vuoto" data-attiva="0">Non attivare</button>'}`;
  f.hidden = false; $('#voce').textContent = cosa + ' Vuoi attivare un’insidia?';
  return new Promise(ok => {
    const fine = r => { clearInterval(t); f.hidden = true; f.onclick = null; ok(r) }, t = setInterval(() => { if (!f.isConnected || !attivo()) fine(undefined); else if (autoOra()) fine(q.carte[0].u) }, 150);
    f.onclick = e => { const b = e.target.closest('[data-attiva]'); if (b) { e.stopPropagation(); fine(+b.dataset.attiva || null) } };
  });
}
function gioca(m, da) { if (occupato || V.attivo || D.attesa) return; manoVuota = da ? da : m.h ? posto($(`[data-mano="${m.h}"]`)) : null; scelta = null; if (rivale.modo?.t === 'enigma' && (m.a === 'fine' || m.f > 2)) return concludi(false); const f = conAmico() && firma(); D.muovi(m); annota({ m }, f); if (tut) { tut.passo++; premiaPasso() } if (D.G.vince === null) salvaDuello(); prosegui() }
// Il perdente esplode, poi arriva il verdetto
async function gran_finale(v) {
  const p = barra(1 - v), q = posto(p); if (!q || ridotto()) return; const x = v === 0 && rivale ? TINTE[rivale.casa] : TINTE[3];
  for (let i = 0; i < 3; i++) { suona(i < 2 ? 'danno' : 'frantuma'); scuoti(8 + i * 5); scoppio(q.x + caso(-60, 60), q.y, ['#fff', ...x], { n: 30 + i * 25, vel: 420 + i * 120, f: i < 2 ? 's' : 't', s: 6 }); anello(q.x, q.y, x[0], 120 + i * 90, .6); await pausa(260) }
  lampo(v ? '#2a0612' : '#ffe9b0', .6); if (!v) { const m = innerWidth / 2, h = innerHeight * .45; anello(m, h, '#ffd98a', innerWidth * .8, .9); scoppio(m, h, ['#fff6d8', '#ffd98a', '#ffb347'], { n: 60, vel: 620, f: 's', g: 0, vita: .9, s: 5 }) }
  await pausa(800);
}
function concludi(vinto) {
  if (tut) return fineLezione();
  missioniDuello(vinto);
  if (rivale.amico) return concludiAmico(vinto);
  if (rivale.modo) return concludiModo(vinto);
  if (rivale.tappa >= 0) return concludiStoria(vinto);
  finito = true; disegnaTavolo(); let g = vinto ? premio(rivale, livello) : 30, prima = vinto && !S.gradi[rivale.id][livello]; if (prima) g += LIVELLI[livello].prima;
  S.soldi += g; S.partite++; if (vinto) { S.vinte[rivale.id]++; S.gradi[rivale.id][livello]++; S.stat.vittorie++ } const tr = controllaTraguardi(), doti = controllaDoti(); salva(); salvaDuello(); soldi(); suona(vinto ? 'vince' : 'perde');
  apriFinestra(`<div class="esito ${vinto ? 'si' : 'no'}">${ritratto(rivale)}<h2>${vinto ? 'Vittoria' : 'Sconfitta'}</h2><p>${vinto ? `Ben fatto! Hai sconfitto ${rivale.nome}` : `${rivale.nome} ha vinto il duello`} al turno ${D.G.turno}, difficoltà ${LIVELLI[livello].nome}.</p><p class="guadagnati"><b>+${g + tr.reduce((t, x) => t + x[2], 0)}</b> granelli</p><ul class="voci"><li>${vinto ? 'Vittoria' : 'Partita giocata'}<b>+${prima ? g - LIVELLI[livello].prima : g}</b></li>${prima ? `<li>Prima vittoria a questa difficoltà<b>+${LIVELLI[livello].prima}</b></li>` : ''}${doti.map(x => `<li>In regalo<b>${x}</b></li>`).join('')}${tr.map(t => `<li>${t[3]}<b>+${t[2]}</b></li>`).join('')}</ul>${conto ? `<dl class="numeri"><div><dt>Danni inflitti</dt><dd>${conto.dati}</dd></div><div><dt>Danni subiti</dt><dd>${conto.subiti}</dd></div><div><dt>Creature distrutte</dt><dd>${conto.distrutte}</dd></div><div><dt>Creature perse</dt><dd>${conto.perse}</dd></div></dl>` : ''}<div class="tasti"><button class="tasto" data-ancora>Rivincita</button><a class="tasto vuoto" href="#bustine">Bustine</a><a class="tasto vuoto" href="#avversari">Altri rivali</a></div></div>`); if (vinto) festeggia();
}
const mostraCimitero = i => { const l = V.p[i].cimitero; apriFinestra(`<div class="guida"><h2>${i ? `Cimitero ${diNome(rivale.nome)}` : 'Il tuo cimitero'}</h2>${l.length ? `<div class="griglia">${l.map(c => `<button data-vedi="${c.id}" aria-label="${nm(c.id)}">${cartina(c.id)}</button>`).join('')}</div>` : '<p>Il cimitero è vuoto.</p>'}</div>`) };
// Il Firmamento in duello: per ogni Costellazione, un pulsante per ciascun gruppo di creature che la può formare
function mostraCielo() {
  const M = mosseMie().filter(m => m.a === 'unisci'), p = V.p[0], campo = p.campo.filter(Boolean), l = [...p.cielo].sort((a, b) => M.some(m => m.c === b.u) - M.some(m => m.c === a.u));
  const nota = V.attivo || V.vince !== null ? '' : V.fase !== 1 ? 'Le Costellazioni si formano nello Schieramento.' : p.usato.unione ? 'Hai già unito creature in questo turno.' : p.usato.no?.includes('evoca') ? 'Hai rinunciato a evocare per questo turno.' : '';
  apriFinestra(`<div class="guida sceltaC"><h2>Firmamento</h2><p>${nota || 'Unisci le creature indicate, anche in viaggio: vanno al cimitero e la Costellazione entra subito in campo.'}</p><ul class="listaC">${l.map(c => { const x = DB[c.id], g = M.filter(m => m.c === c.u), no = mancanti(x, campo.map(q => q.id)); return `<li class="${g.length ? 'si' : ''}"><button data-vedi="${x.id}" aria-label="Vedi ${x.nome}">${cartina(x.id)}</button><div><b>${x.nome}</b><span>${x.materiali}</span>${no.length ? `<small>In campo manca ${no.map(nomeUnione).join(' e ')}.</small>` : ''}${g.map(m => `<button class="tasto" data-unisci="${m.c}" data-mat="${m.mat}">Unisci ${m.mat.split(',').map(u => { const q = campo.find(q => q.u === +u); return breve(nm(q.id)) + (q.sig ? ' (in viaggio)' : '') }).join(' + ')}</button>`).join('')}</div></li>` }).join('')}</ul></div>`);
}
const mostraStoria = () => apriFinestra(`<div class="guida"><h2>Diario del duello</h2><ol class="storia">${diario.filter(Boolean).slice(-80).reverse().map(t => `<li>${t}</li>`).join('')}</ol></div>`);
const apriMenu = () => apriFinestra(`<div class="guida"><h2>Menu</h2><div class="tasti colonna"><button class="tasto" data-chiudi>Torna al duello</button><button class="tasto vuoto" data-storia>Diario del duello</button><button class="tasto vuoto" data-lapidi="1">Cimitero ${diNome(rivale.nome)}: ${V.p[1].cimitero.length}</button>${comandi()}${tut ? '<a class="tasto vuoto" href="#lezioni">Esci dalla lezione</a>' + (prova ? sceltaProva() : '') : `<a class="tasto vuoto" href="${rivale.modo ? '#' + VISTA_MODO[rivale.modo.t] : rivale.tappa >= 0 ? '#storia' : '#gioca'}">Salva ed esci</a>` + '<button class="tasto rischio" data-resa>Arrenditi</button>'}</div></div>`);
function contaEvento(e, prima) {
  const st = S.stat; missioneEvento(e, prima);
  if (conto && e.t === 'danno') conto[e.i ? 'dati' : 'subiti'] += e.n;
  if (conto && e.t === 'morte') conto[e.i ? 'distrutte' : 'perse']++;
  if (e.t === 'apre' && !e.i) st.aperte++;
  if (e.t === 'insidia' && !e.i) st.insidie++;
  if (e.t === 'richiamo' && !e.i && e.nome === 'Richiamo') st.richiami++;
  if (e.t === 'richiamo' && !e.i && e.nome === 'Disgelo') st.disgeli++;
  if (e.t === 'richiamo' && !e.i && e.nome === 'Sogno') st.sogni++;
  if (e.t === 'richiamo' && !e.i && e.nome === 'Reperto') st.reperti++;
  if (e.t === 'richiamo' && !e.i && e.nome === 'Primo Colpo') st.primi++;
  if (e.t === 'ora' && e.spinta && !e.i) st.ombre++;
  if (e.t === 'danno' && e.i && prima.attivo === 0) st.strappo = Math.max(st.strappo, e.n);
}
finestra.addEventListener('click', e => {
  if (e.target.closest('[data-storia]')) return mostraStoria();
  const po = e.target.closest('[data-potere]'); if (po) {
    const a = po.dataset.potere, s = a === 'sabbia' ? po.dataset.s : +po.dataset.s, M = mosseMie().filter(m => m.a === a && m.s === s); finestra.close(); if (!M.length) return;
    if (M.length === 1) return gioca(M[0]); scelta = { k: 'sabbia', s }; suona('carta'); return disegnaTavolo();
  }
  const un = e.target.closest('[data-unisci]'); if (un) { finestra.close(); return gioca({ a: 'unisci', c: +un.dataset.unisci, mat: un.dataset.mat }) }
  const lapidi = e.target.closest('[data-lapidi]'); if (lapidi) return mostraCimitero(+lapidi.dataset.lapidi);
  const vedi = e.target.closest('[data-vedi]'); if (vedi) return mostraCarta(vedi.dataset.vedi);
  if (e.target.closest('[data-ancora]')) { finestra.close(); S.diff = livello; iniziaDuello(rivale.id) }
  if (e.target.closest('[data-resa]')) { finestra.close(); giro++; arrenditiAmico(); D.annulla(); D.ev = []; D.G.vince = 1; V = clone(D.G); occupato = false; disegnaTavolo(); concludi(false) }
});
vista.addEventListener('click', e => {
  if (document.body.dataset.vista !== 'duello') return;
  if (e.target.closest('[data-auto]')) return cambiaAuto();
  const b = e.target.closest('button'); if (scelta?.g && !e.target.closest('.grande,.tasti,.adesso,.glossario,.passo')) { scelta = null; return disegnaTavolo() } if (!b || b.disabled) return; const d = b.dataset, M = mosseMie();
  if (b.id === 'fine') { const f = prossima(); return gioca(f === 4 ? { a: 'fine' } : { a: 'fase', f }) }
  if (b.id === 'fasi') return tut ? undefined : spiegaFasi();
  if (b.id === 'arrendi') return tut && !finito ? pausaLezione() : finito ? vai(rivale.modo ? VISTA_MODO[rivale.modo.t] : 'gioca') : apriMenu();
  if ('avanti' in d) return avantiPasso();
  if ('indietro' in d) return indietroPasso();
  if ('salta' in d) return pausaLezione();
  if (d.tempo) return apriTempo(+d.tempo);
  if (d.cimitero) return tut && +d.cimitero ? undefined : mostraCimitero(+d.cimitero);
  if (b.id === 'cielo') return mostraCielo();
  if (d.poteri) return tut ? undefined : mostraPoteri(+d.poteri);
  if (d.ins) { scelta = null; return mostraCarta(d.ins) }
  if ('mira' in d) { scelta.g = false; suona('carta'); return disegnaTavolo() }
  if ('annulla' in d) { scelta = null; return disegnaTavolo() }
  if ('spiegaOra' in d) return tut ? undefined : spiegaOra();
  if ('arena' in d) { scelta = scelta?.k === 'arena' ? null : { k: 'arena', g: primoPiano() }; suona('carta'); return disegnaTavolo() }
  if ('bonus' in d) return gioca({ a: 'bonus' });
  if ('schiera' in d) return gioca({ a: 'schiera', u: scelta.u });
  if (d.opzione) { const s = +d.opzione, M = D.mosse().filter(m => m.a === 'strategia' && m.h === scelta.u && m.s === s); if (!M[0]?.tg) return gioca(M[0]); scelta.s = s; scelta.g = false; suona('carta'); return disegnaTavolo() }
  if (d.fai) { const m = { a: d.fai, h: scelta.u }; if (d.off) m.off = +d.off; return gioca(m) }
  if (d.mano) { const u = +d.mano; scelta = scelta?.u === u ? null : { k: 'mano', u, g: primoPiano() }; suona('carta'); return disegnaTavolo() }
  if (d.rivaleVita === '1' && scelta?.k === 'unita' && M.some(m => m.u === scelta.u && m.tg === 'rivale')) return gioca({ a: 'attacca', u: scelta.u, tg: 'rivale' });
  if (d.u) {
    const u = +d.u, lato = +d.lato, c = V.p[lato].campo.find(c => c?.u === u); if (!c) return;
    const m = mira(M, u); if (m) return gioca(m);
    if (scelta?.u === u) scelta = null;
    else if (lato && coperta(V, 1, V.p[1].campo.indexOf(c))) scelta = null;
    else scelta = { k: !lato && M.some(m => m.a === 'attacca' && m.u === u) ? 'unita' : 'guarda', u, id: c.id, g: primoPiano() };
    suona('carta'); disegnaTavolo();
  }
});
/* Trascinamento: dalla mano al campo si gioca la carta, dalla retrovia alla prima linea si schiera, su un bersaglio si attacca.
   Il tocco semplice resta quello di sempre: il trascinamento parte solo dopo un piccolo spostamento */
let presa = null, ingoia = 0;
const dentroA = (x, p, m = 0) => { const r = x?.getBoundingClientRect(); return !!r && p.x >= r.left - m && p.x <= r.right + m && p.y >= r.top - m && p.y <= r.bottom + m };
vista.addEventListener('pointerdown', e => {
  if (document.body.dataset.vista !== 'duello' || occupato || V?.attivo || V?.vince !== null || presa || e.button || scelta?.g) return;
  const b = e.target.closest('.inMano,.pedina[data-lato="0"]'); if (!b) return;
  presa = { b, id: e.pointerId, x0: e.clientX, y0: e.clientY, mano: +b.dataset.mano || 0, u: +b.dataset.u };
});
function solleva(e) {
  const z = presa, c = z.mano ? V.p[0].mano.find(c => c.u === z.u) : V.p[0].campo.find(c => c?.u === z.u); if (!c || !z.mano && c.sig) { presa = null; return }
  z.carta = c.id; z.via = true; const r = z.b.getBoundingClientRect(), g = z.g = z.b.cloneNode(true); g.removeAttribute('data-u'); g.removeAttribute('data-mano'); g.classList.add('sollevata'); g.classList.remove('sel', 'spenta', 'pronta');
  g.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`; document.body.append(g); document.body.classList.add('trascina');
  try { $('.tavolo').setPointerCapture(z.id) } catch { } // il ridisegno toglie la carta toccata: gli eventi li riceve il tavolo
  const mie = mosseMie(), M = z.M = mie.filter(m => m.a !== 'versa' && (z.mano ? m.h === z.u : m.u === z.u)); z.versa = z.mano && mie.find(m => m.a === 'versa' && m.h === z.u);
  scelta = z.mano ? { k: 'mano', u: z.u } : { k: M.some(m => m.a === 'attacca') ? 'unita' : 'guarda', u: z.u, id: c.id }; disegnaTavolo(); suona('carta');
  const segna = (l, t) => l.forEach(x => { x.classList.add('accoglie'); if (t) x.dataset.invito = t }), a = k => M.some(m => m.a === k), D0 = DB[c.id];
  if (M.some(m => m.a === 'evoca' && !m.off)) segna($$(viaggioDi(V, 0, c.id) || V.p[0].campo[0] ? '#dietroMio .vuoto' : '#davantiMio .vuoto'), 'Evoca');
  for (const m of M) if (m.off) segna([el(m.off)?.parentNode].filter(Boolean), 'Offri');
  if (a('prepara')) segna($$('#davantiMio .ins:not(.piena)'), 'Prepara');
  if (a('arena')) segna([$('#mezzo')]);
  if (a('schiera')) segna([$('#davantiMio .pedina')?.parentNode].filter(Boolean), 'Schiera');
  if (a('strategia') && (D0.scelte || M.some(m => !m.tg))) segna([$('.campo')]);
  if (z.versa) segna([$('#tempo0')]);
  $(`[data-u="${z.u}"]`)?.classList.add('assente');
}
const sposta1 = e => { const z = presa; z.g.style.transform = `translate(${e.clientX - z.x0}px,${e.clientY - z.y0 - (e.pointerType === 'touch' ? 26 : 0)}px) scale(1.08)` };
// Cosa fa la carta nel punto in cui la lasci: una mossa, "apri" per scegliere con calma, oppure niente
function esitoPosa(p) {
  const { M, mano, carta } = presa, bers = $$('.pedina.bers').find(x => dentroA(x, p, 6)), sopra = u => M.find(m => m.tg === u);
  if (!mano) {
    if (bers) return sopra(+bers.dataset.u); if (dentroA($('#p1'), p, 14)) return sopra('rivale');
    return dentroA($('#davantiMio .posto:nth-child(2)'), p, 6) ? M.find(m => m.a === 'schiera') : null;
  }
  if (presa.versa && dentroA($('#tempo0'), p, 10)) return presa.versa;
  if (!dentroA($('.campo'), p)) return null;
  const c = DB[carta];
  if (c.tipo === 'creatura') { const o = $$('#dietroMio .pedina,#davantiMio .pedina').find(x => dentroA(x, p)); return o && M.some(m => m.off === +o.dataset.u) ? 'apri' : M.find(m => m.a === 'evoca' && !m.off) || (M.length ? 'apri' : null) }
  if (c.tipo === 'strategia' && M.length) return c.scelte ? 'apri' : bers ? sopra(+bers.dataset.u) : M.find(m => !m.tg) || null;
  return M[0] || null;
}
function posa(e, annulla) {
  const z = presa; presa = null; if (!z?.via) return; ingoia = Date.now(); const p = { x: e.clientX, y: e.clientY };
  $$('.accoglie').forEach(x => x.classList.remove('accoglie', 'sotto'));
  presa = z; const m = annulla ? null : esitoPosa(p); presa = null; const da = posto(z.g), via = () => { z.g.remove(); document.body.classList.remove('trascina') };
  if (m && m !== 'apri') { via(); return gioca(m, da) }
  if (m === 'apri') { via(); scelta = { k: 'mano', u: z.u, g: primoPiano() }; return disegnaTavolo() }
  // Mossa non valida: la carta torna al suo posto e, se era fuori dalla mano, si dice perché
  if (!annulla && !z.M.length && dentroA($('.campo'), p)) { const t = document.createElement('div'); t.innerHTML = z.mano ? dettaglio(mosseMie()).h || '' : `<p>${perche(z.u)}</p>`; const motivo = $('.tasti p', t)?.textContent || $('p', t)?.textContent; if (motivo) avvisa(motivo) }
  scelta = null; disegnaTavolo(); const casa = $(`[data-u="${z.u}"]`), q = casa?.getBoundingClientRect(); casa?.classList.add('assente');
  const fine = () => { via(); casa?.classList.remove('assente') }; if (!q || ridotto()) return fine();
  const r = z.g.getBoundingClientRect(); z.g.style.transform = ''; muta(z.g, [{ transform: `translate(${r.left - q.left}px,${r.top - q.top}px) scale(1.08)` }, { transform: 'none' }], 180, { easing: 'ease-out' }).then(fine);
}
addEventListener('pointermove', e => {
  if (!presa || e.pointerId !== presa.id) return;
  if (!presa.via) { if (Math.hypot(e.clientX - presa.x0, e.clientY - presa.y0) < 10) return; if (occupato) { presa = null; return } solleva(e); if (!presa) return }
  e.preventDefault(); sposta1(e); const p = { x: e.clientX, y: e.clientY }; for (const x of $$('.accoglie,.pedina.bers,#p1.bers')) x.classList.toggle('sotto', dentroA(x, p, 4));
  // Il dito copre il bersaglio: la carta diventa trasparente e l'esito previsto si legge sotto il campo
  const x = $('.bers.sotto'), t = x && ($('.previsione', x.parentNode)?.innerHTML.replaceAll('<br>', ', ') || $('span', x)?.textContent);
  presa.g.classList.toggle('sopraBersaglio', !!x); $('#consiglio').textContent = t || consiglio(mosseMie());
}, { passive: false });
addEventListener('pointerup', e => { if (presa && e.pointerId === presa.id) posa(e) });
addEventListener('pointercancel', e => { if (presa && e.pointerId === presa.id) posa(e, true) });
document.addEventListener('click', e => { if (ingoia && Date.now() - ingoia < 120) { e.stopPropagation(); e.preventDefault() } ingoia = 0 }, true); // il clic che segue il rilascio non conta
for (const t of ['contextmenu', 'dragstart']) vista.addEventListener(t, e => { if (document.body.dataset.vista === 'duello') e.preventDefault() });
addEventListener('keydown', e => { if (e.key === 'Escape' && scelta && !finestra.open) { scelta = null; disegnaTavolo() } });

/* Avvio */
if (leggiLocale('meridiana-duello')?.r === 'amico') scriviLocale('meridiana-duello', null); // il duello in due sullo stesso telefono non c'è più
S = normalizza(leggiLocale(CHIAVE));
mostra();
collegaRemoto().then(nuovo => { if (nuovo && document.body.dataset.vista !== 'duello') mostra() }).catch(() => { });
