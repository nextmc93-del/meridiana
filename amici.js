// Duelli a distanza tra persone, con un codice.
// L'interfaccia mostra sempre il giocatore 0 in basso: per l'altro si usa la stessa partita vista allo specchio.
const specchio = G => ({ ...G, p: [G.p[1], G.p[0]], attivo: 1 - G.attivo, primo: 1 - G.primo, arena: G.arena && { ...G.arena, i: 1 - G.arena.i, i0: 1 - G.arena.i0 }, vince: G.vince === null ? null : 1 - G.vince });
const specchioEv = e => ({ ...e, ...(e.i === undefined ? {} : { i: 1 - e.i }), ...(e.s ? { s: specchio(e.s) } : {}) });
let io = null; // chi sta in basso
const conAmico = () => !!rivale?.amico;
let codiceRicevuto = ''; // arrivato con il link d'invito
const NOME = 'meridiana-nome', SFIDA = 'meridiana-sfida';
const mazziPronti = () => S.mazzi.map((m, i) => ({ k: 'm' + i, nome: nomeMazzo(i), carte: m.carte, cielo: cieloMazzo(i) })).filter(m => pronto(m.carte));

/* Riquadro nella schermata principale */
function riquadroAmici() {
  const x = leggiLocale(SFIDA), con = x?.via && pulisciNome(x.lui);
  return `<section class="amici"><h2>Multigiocatore</h2>${con ? `<p class="tasti"><button class="tasto" data-amici="riprendi">Riprendi la sfida con ${con}</button></p>` : ''}<div>
    <button data-amici="lontano"><b>Entra nella lobby</b><small>Scegli una sfida aperta o registra la tua</small></button></div></section>`;
}
const sceltaMazzo = (id, etichetta, l, k) => `<label for="${id}">${etichetta}</label><select id="${id}">${l.map(m => `<option value="${m.k}" ${m.k === k ? 'selected' : ''}>${m.nome}</option>`).join('')}</select>`;
const campoNome = (id, etichetta, v) => `<label for="${id}">${etichetta}</label><input id="${id}" maxlength="16" autocomplete="off" value="${v}">`;
/* A distanza. I due giochi tengono la stessa lista di mosse e la rifanno ciascuno per conto proprio, ma ognuno conosce solo le proprie carte.
   1. Ciascuno mescola il proprio mazzo e invia un'impronta per ogni carta (impronte), più quella del proprio numero segreto.
   2. Avute le impronte dell'altro, scopre il numero: insieme decidono l'ordine finale dei mazzi, l'ora e chi comincia. Nessuno può barare sul mescolamento.
   3. In gioco una carta si invia solo quando deve essere vista (svelate), con il codice che dimostra l'impronta data all'inizio.
   4. A fine duello ognuno apre tutto il mazzo e l'altro controlla che fosse regolare.
   Ogni giocatore espone il proprio stato completo: quante mosse e carte ha ricevuto, e quelle che l'altro non ha ancora. Così un messaggio perso non fa danni. */
let L = null, attesaAssente = 0;
const conto32 = t => { let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return (h >>> 0).toString(36) };
// SHA-256 (FIPS 180-4), in forma sincrona perché il motore non può aspettare
const radici = (() => { const p = []; for (let n = 2; p.length < 64; n++) if (p.every(q => n % q)) p.push(n); const f = (n, e) => { const r = n ** e; return (r - Math.floor(r)) * 4294967296 >>> 0 }; return { K: p.map(n => f(n, 1 / 3)), H: p.slice(0, 8).map(n => f(n, .5)) } })();
function impronta(t) {
  const m = [...new TextEncoder().encode(t)], n = m.length * 8, H = [...radici.H]; m.push(128); while (m.length % 64 !== 56) m.push(0); for (let i = 7; i >= 0; i--) m.push(i > 3 ? 0 : n >>> i * 8 & 255);
  const g = (x, k) => x >>> k | x << 32 - k;
  for (let o = 0; o < m.length; o += 64) {
    const w = Array.from({ length: 16 }, (_, i) => (m[o + i * 4] << 24 | m[o + i * 4 + 1] << 16 | m[o + i * 4 + 2] << 8 | m[o + i * 4 + 3]) >>> 0);
    for (let i = 16; i < 64; i++) { const x = w[i - 15], y = w[i - 2]; w[i] = w[i - 16] + (g(x, 7) ^ g(x, 18) ^ x >>> 3) + w[i - 7] + (g(y, 17) ^ g(y, 19) ^ y >>> 10) >>> 0 }
    let [a, b, c, d, e, f, q, h] = H;
    for (let i = 0; i < 64; i++) { const x = h + (g(e, 6) ^ g(e, 11) ^ g(e, 25)) + (e & f ^ ~e & q) + radici.K[i] + w[i] >>> 0, y = (g(a, 2) ^ g(a, 13) ^ g(a, 22)) + (a & b ^ a & c ^ b & c) >>> 0; h = q; q = f; f = e; e = d + x >>> 0; d = c; c = b; b = a; a = x + y >>> 0 }
    [a, b, c, d, e, f, q, h].forEach((x, i) => { H[i] = H[i] + x >>> 0 });
  }
  return H.map(x => x.toString(16).padStart(8, '0')).join('').slice(0, 32);
}
let versione = ''; // due versioni diverse del gioco non possono sfidarsi: le mosse darebbero esiti diversi
const VERSIONE = () => versione ||= conto32('3' + JSON.stringify([REGOLE, CARTE, COSTELLAZIONI, ARCHETIPI, ELEMENTI]) + Duello + bonus + vantaggio + forzaDi + vigoreDi + legameAttivo + vaBene + unita);
const codiceCaso = n => [...crypto.getRandomValues(new Uint32Array(n))].map(x => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[x % 31]).join('');
const mioCodice = () => { let x = leggiLocale(NOME)?.g; if (!x) { x = codiceCaso(12); scriviLocale(NOME, { ...leggiLocale(NOME), g: x }) } return x };
function conSeme(s, f) { // lo stesso seme dà lo stesso ordine sui due dispositivi
  const vero = Math.random; Math.random = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
  try { return f() } finally { Math.random = vero }
}
const firma = () => { const G = L.ruolo === 'A' ? D.G : specchio(D.G); return conto32(JSON.stringify([G.turno, G.attivo, G.fase, G.ora, G.vince, G.arena?.u, G.arena?.i, G.p.map(p => [p.vita, p.mazzo.map(c => c.u), p.mano.map(c => c.u), p.campo.map(c => c && [c.u, c.sig, c.bf, c.bt, c.tf, !!c.scudo]), p.insidie.map(c => c.u), p.cimitero.length])])) };
// Quello che arriva dall'altro dispositivo non è affidabile: si accetta solo se ha la forma giusta
const cartaVera = id => typeof id === 'string' && Object.hasOwn(DB, id) && id[0] !== '?' && id !== 'ignota';
const mazzoOnesto = m => m.length >= REGOLE.mazzoMin && m.length <= REGOLE.mazzoMax && m.every(id => cartaVera(id) && !DB[id].stella) && m.every(id => m.filter(x => x === id).length <= maxCopie(id)) && Object.keys(LIMITI).every(r => m.filter(id => DB[id].rar === +r).length <= LIMITI[r]);
const cieloOnesto = c => new Set(c).size === c.length && c.every(id => cartaVera(id) && DB[id].stella) && cieloValido(c);
const pulisciMossa = m => { const o = {}; if (!m || typeof m !== 'object') return o; for (const k of ['a', 'h', 'u', 'tg', 'off', 's', 'c', 'mat', 'f']) if (typeof m[k] === 'number' || typeof m[k] === 'string') o[k] = m[k]; return o };
const listaOk = (l, min, max) => Array.isArray(l) && l.length >= min && l.length <= max && l.every(x => typeof x === 'string' && /^[0-9a-f]{32}$/.test(x));
const nomeSuo = m => pulisciNome(m.nome).slice(0, 16).trim() || 'Ospite';
// Le mie carte coperte: prima il mazzo, poi le Costellazioni. L'impronta lega ruolo, posto, carta e un codice casuale
const improntaCarta = (ruolo, k, id, x) => impronta([ruolo, k, id, x].join('|'));

/* Lobby: l'elenco delle sfide registrate. Ognuno ci mette la propria, con nome e codice; chi sceglie una sfida entra con quel codice */
let lobby = null, aperte = [];
const secondi = () => Math.floor(Date.now() / 1000);
async function entraLobby() {
  if (lobby) return; const x = lobby = { mia: null, canale: null, stato: 'Cerco le sfide aperte…' };
  const novita = () => {
    if (lobby !== x || !x.canale) return; const visti = new Set();
    aperte = x.canale.leggi().filter(m => m && typeof m === 'object' && typeof m.cod === 'string' && /^[A-HJKMNP-Z2-9]{5}$/.test(m.cod) && !visti.has(m.cod) && visti.add(m.cod)).slice(0, 40).map(m => ({ cod: m.cod, nome: nomeSuo(m), v: m.v, mia: m.cod === x.mia?.cod })); x.stato = ''; disegnaLobby();
  };
  try { x.canale = await (window.claude?.use ? lobbyClaude(novita) : lobbyDiretta(novita)) } catch (t) { if (lobby === x) { x.stato = typeof t === 'string' ? t : 'Lobby non raggiungibile. Riprova tra poco.'; disegnaLobby(); lobby = null } return }
  if (lobby !== x) return x.canale.chiudi(); x.canale.manda(x.mia); novita();
}
const lasciaLobby = () => { const x = lobby; lobby = null; aperte = []; x?.canale?.chiudi() };
const registra = sfida => { if (!lobby) entraLobby(); if (!lobby) return; lobby.mia = sfida; lobby.canale?.manda(sfida) };
async function lobbyClaude(novita) {
  const s = await Promise.race([window.claude.use('room'), new Promise(ok => setTimeout(ok, 15000, null))]).catch(() => null);
  if (!s) throw 'Qui la lobby non è disponibile. Apri il gioco su claude.ai con il tuo account e riprova.';
  let via = null; setTimeout(() => { via = s.onPeers(novita, () => { }) });
  return { manda: m => { s.presence({ sfida: m }).catch(() => { }) }, leggi: () => s.peers().map(p => p.presence?.sfida), chiudi: () => { via?.(); s.presence({ sfida: null }).catch(() => { }) } };
}
function disegnaLobby() {
  const e = finestra.open && $('#sfide', finestra); if (!e) return; const l = aperte.filter(x => !x.mia), v = VERSIONE();
  const h = lobby?.stato || !lobby ? `<li class="nessuna">${lobby?.stato || 'Lobby non raggiungibile. Riprova tra poco.'}</li>` : l.length ? l.map(x => `<li>${ritratto(volto(x.nome))}<b>${x.nome}</b>${x.v === v ? `<button class="tasto" type="submit" value="sfida:${x.cod}" aria-label="Sfida ${x.nome}">Sfida</button>` : '<small>Versione diversa</small>'}</li>`).join('') : '<li class="nessuna">Nessuna sfida aperta. Registra la tua e aspetta chi la accetta.</li>';
  if (e.dataset.h !== h) { e.dataset.h = h; e.innerHTML = h }
}
function apriLontano() {
  const l = mazziPronti(), n = leggiLocale(NOME) || {}, claude = !!window.claude?.use;
  if (!l.length) return avvisa('Prima completa un mazzo.');
  apriFinestra(`<form class="guida modulo" data-modulo="lontano"><h2>Lobby</h2><fieldset>${campoNome('a-nome', 'Il tuo nome', pulisciNome(n.io))}${sceltaMazzo('a-mazzo', 'Il tuo mazzo', l, 'm' + S.scelto)}</fieldset><h3>Sfide aperte</h3><ul id="sfide" class="sfide" aria-live="polite"></ul><div class="tasti"><button class="tasto" type="submit" value="registra">Registra la tua sfida</button></div><details ${codiceRicevuto ? 'open' : ''}><summary>Sfida privata con un codice</summary><div class="tasti"><button class="tasto vuoto" type="submit" value="crea">Crea un codice</button></div><label for="a-codice">Hai ricevuto un codice?</label><div class="conCodice"><input id="a-codice" class="codice" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" value="${codiceRicevuto}"><button class="tasto vuoto" type="submit" value="entra">Entra</button></div></details><p class="nota">Il nome che scrivi è visibile a chi apre la lobby. ${claude ? 'Chi sfidi deve poter aprire questa pagina con il proprio account.' : 'Chi sfidi non deve registrarsi.'}</p></form>`);
  entraLobby(); disegnaLobby();
}
const attesaFinestra = (t, p) => apriFinestra(`<div class="guida attendi"><h2>${t}</h2>${p}<div class="tasti"><button class="tasto vuoto" data-chiudi>Annulla</button></div></div>`);
const scriviAttesa = t => { const p = finestra.open && $('.attendi p', finestra); if (p) p.textContent = t };
function lasciaSfida() { const s = L?.stanza; L = null; clearTimeout(attesaAssente); attesaAssente = 0; s?.chiudi() }
finestra.addEventListener('close', () => { if (finestra.open) return; if (L && !L.via) lasciaSfida(); lasciaLobby() });
/* Due modi di collegarsi, con gli stessi comandi: manda(stato), leggi() → stati degli altri, chiudi() */
async function canaleClaude(cod, novita, caduto) { // dentro Claude: la stanza della pagina
  const r = await Promise.race([window.claude.use('room'), new Promise(ok => setTimeout(ok, 15000, null))]).catch(() => null);
  if (!r) throw 'Qui la sfida a distanza non è disponibile. Apri il gioco su claude.ai con il tuo account e riprova.';
  let s; try { s = await r.join('duello-' + cod.toLowerCase()) } catch (e) { throw e?.code === 'not_permitted' || e?.code === 'not_granted' ? 'Il tuo account non può entrare nelle sfide di questa pagina.' : 'Collegamento non riuscito. Riprova tra poco.' }
  setTimeout(() => s.onPeers(novita, caduto));
  return { limite: 3700, manda: m => s.presence({ m }), leggi: () => s.peers().filter(p => !p.sameTab).map(p => p.presence?.m), chiudi: () => s.leave().catch(() => { }) };
}
async function collegaStanza() {
  const x = L; let s; const novita = () => { if (s && L?.stanza === s) ascolta() }, caduto = () => { if (s && L?.stanza === s) { L.stanza = null; L.altro = null; L.assente = true; avvisa('Collegamento perso. Esci e riprendi la sfida.'); rinfresca() } };
  s = await (window.claude?.use ? canaleClaude(x.cod, novita, caduto) : canaleDiretto(x.cod, x.ruolo, novita, caduto));
  if (L !== x) return s.chiudi(); x.stanza = s; x.inviato = ''; invia(); ascolta();
}
// La sfida si crea (A) o si raggiunge (B). La rivincita usa lo stesso collegamento
async function apriSfida(ruolo, cod, mazzo, nome, prima, pubblica) {
  const carte = conSeme(crypto.getRandomValues(new Uint32Array(1))[0], () => mescola([...mazzo.carte])).concat(mazzo.cielo).map(id => [id, codiceCaso(16)]);
  L = { v: VERSIONE(), cod, ruolo, sid: ruolo === 'A' ? codiceCaso(8) : '', g: mioCodice(), nome, mio: { carte: mazzo.carte, cielo: mazzo.cielo, k: mazzo.k }, carte, impronte: carte.map(([id, x], k) => improntaCarta(ruolo, k, id, x)), nM: mazzo.carte.length, numero: codiceCaso(20), log: [], svelate: [], noti: {}, prove: {}, stanza: prima?.stanza || null, vecchio: prima?.sid };
  const x = L, invito = !window.claude?.use && location.protocol === 'https:' ? `<p class="tasti"><button class="tasto" data-invita="${cod}">Invia l’invito</button></p>` : '';
  attesaFinestra(prima ? 'Rivincita' : ruolo === 'A' ? pubblica ? 'Sfida registrata' : 'Sfida creata' : 'Cerco la sfida', prima ? `<p>In attesa di ${prima.lui}…</p>` : pubblica ? '<p>La tua sfida è nella lobby. Il duello comincia appena qualcuno la accetta: tieni aperta questa schermata.</p>' : ruolo === 'A' ? `<p>Comunica questo codice a chi vuoi sfidare:</p><p class="codiceGrande">${cod}</p>${invito}<p>Il duello comincia appena entra.</p>` : `<p>Codice <b>${cod}</b>. Il duello comincia appena vi trovate.</p>`);
  if (pubblica) registra({ cod, nome, v: L.v }); else lasciaLobby();
  try { if (x.stanza) { x.inviato = ''; invia(); ascolta() } else await collegaStanza() } catch (t) { if (L === x) { L = null; attesaFinestra('Sfida a distanza', `<p>${typeof t === 'string' ? t : 'Collegamento non riuscito. Riprova tra poco.'}</p>`) } return }
  setTimeout(() => { if (L === x && !x.via && ruolo === 'B' && !x.sid) scriviAttesa(`Nessuna sfida in attesa con il codice ${cod}. Controlla il codice: resto in ascolto.`) }, 9000);
}
function invia() {
  if (!L?.stanza) return; const da = L.altro, m = { v: L.v, r: L.ruolo, sid: L.sid, g: L.g, nome: L.nome }; if (L.con) m.con = L.con;
  // Finché l'altro non ha cominciato servono i passi preparatori, poi solo mosse e carte svelate
  if (!L.via || !da || da.n === undefined) { if (L.con) { m.imp = L.impronte; m.nm = L.nM; m.hs = impronta(L.numero) } if (L.sue) m.num = L.numero; if (L.rapida !== undefined) m.rap = L.rapida }
  if (L.via) {
    const n0 = da ? da.n ?? 0 : Math.max(0, L.log.length - 2), v0 = da ? da.nv ?? 0 : Math.max(0, L.svelate.length - 2); m.n = L.log.length; m.nv = L.ricevute || 0; if (L.resa) m.resa = 1;
    m.sv = L.svelate.slice(v0, v0 + 25).map((x, k) => [v0 + k, ...x]); m.coda = L.log.slice(n0, n0 + 20).map((x, k) => [n0 + k, x]);
    const max = L.stanza.limite, lungo = () => max && JSON.stringify(m).length > max; while (m.coda.length > 1 && lungo()) m.coda.pop(); while (m.sv.length > 1 && lungo()) m.sv.pop();
    if (L.fine && !m.imp) { m.fine = L.carte; if (lungo()) delete m.fine }
  }
  const t = JSON.stringify(m); if (t === L.inviato) return; L.inviato = t; Promise.resolve(L.stanza.manda(m)).catch(() => { if (L) L.inviato = '' });
}
function ascolta() {
  const A = L.ruolo === 'A', l = L.stanza.leggi().filter(m => m && typeof m === 'object');
  const m = l.find(m => A ? m.r === 'B' && m.sid === L.sid && (!L.con || m.g === L.con) : m.r === 'A' && typeof m.sid === 'string' && m.sid.length < 20 && m.sid !== L.vecchio && (!L.sid || m.sid === L.sid));
  if (!m) { if (L.via && !L.assente && !attesaAssente) attesaAssente = setTimeout(() => { attesaAssente = 0; if (L) { L.assente = true; L.altro = null; rinfresca() } }, 4000); return }
  clearTimeout(attesaAssente); attesaAssente = 0; const tornato = L.assente, n = v => Number.isInteger(v) && v >= 0 ? v : undefined; L.assente = false; L.altro = { ...m, n: n(m.n), nv: n(m.nv) };
  if (m.v !== L.v) { if (!L.via) { lasciaSfida(); attesaFinestra('Versioni diverse', '<p>I due giochi non hanno la stessa versione. Chiudete e riaprite entrambi il gioco, poi riprovate.</p>') } return }
  if (!L.via) prepara2(m); if (!L?.via) return;
  riceviCarte(m); if (Array.isArray(m.fine) && finito && !L.controllato) { L.controllato = true; if (!mazzoRegolare(m.fine)) avvisa(`Il mazzo di ${L.lui} non rispetta le regole: il duello non è valido.`) }
  invia(); if (tornato) rinfresca(); prossimaMossa();
}
function prepara2(m) { // i passi prima del duello; ogni chiamata avanza finché ha quello che serve
  const A = L.ruolo === 'A';
  if (!A) { if (m.con && m.con !== L.g) return scriviAttesa('Questa sfida è già al completo.'); if (!L.sid) { L.sid = m.sid; invia() } if (!m.con) return }
  if (!L.con) { if (typeof m.g !== 'string' || m.g.length > 20) return; L.con = m.g; lasciaLobby(); invia() }
  if (!L.sue) {
    if (!listaOk(m.imp, REGOLE.mazzoMin, REGOLE.mazzoMax + FIRMAMENTO) || !n1Ok(m.nm) || m.imp.length - m.nm > FIRMAMENTO || m.imp.length < m.nm || !listaOk([m.hs], 1, 1)) return;
    Object.assign(L, { sue: [...m.imp], suoM: m.nm, suoHs: m.hs, lui: nomeSuo(m) }); invia();
  }
  if (!L.suoNumero) { if (typeof m.num !== 'string' || m.num.length > 40 || impronta(m.num) !== L.suoHs) return; L.suoNumero = m.num; calcolaOrdine(); invia() }
  if (L.suaRapida === undefined) { if (!Number.isInteger(m.rap) || m.rap < -1 || m.rap >= L.suoM) return; L.suaRapida = m.rap; L.via = true; invia(); avviaLontano() }
}
const n1Ok = v => Number.isInteger(v) && v >= REGOLE.mazzoMin && v <= REGOLE.mazzoMax;
// Dal numero comune nascono l'ordine dei due mazzi, chi comincia e i sorteggi successivi
function calcolaOrdine() {
  const A = L.ruolo === 'A', s = impronta((A ? [L.numero, L.suoNumero] : [L.suoNumero, L.numero]).join('|')), nA = A ? L.nM : L.suoM, nB = A ? L.suoM : L.nM, cA = (A ? L.impronte : L.sue).length - nA;
  Object.assign(L, { sorte: s, seme: parseInt(s.slice(0, 8), 16), primo: parseInt(s.slice(8, 10), 16) % 2 });
  const ordine = conSeme(L.seme, () => [mescola([...Array(nA).keys()]), mescola([...Array(nB).keys()])]), posti = { A: {}, B: {} }; // da u al posto della carta nella lista delle impronte
  ordine[0].forEach((k, i) => { posti.A[1 + i] = k }); ordine[1].forEach((k, i) => { posti.B[1 + nA + i] = k });
  for (let i = 0; i < (A ? L.impronte : L.sue).length - nA; i++) posti.A[1 + nA + nB + i] = nA + i; for (let i = 0; i < (A ? L.sue : L.impronte).length - nB; i++) posti.B[1 + nA + nB + cA + i] = nB + i;
  L.mie = posti[L.ruolo]; L.posti = posti[A ? 'B' : 'A']; L.ordine = ordine;
  L.rapida = ordine[A ? 0 : 1].findIndex(k => rapida(L.carte[k][0]));
}
const rapida = id => DB[id].tipo === 'creatura' && DB[id].r <= 1;
const metaOk = id => typeof id === 'string' && /^\?(i|s|[0-6]\.[0-3])$/.test(id);
function riceviCarte(m) { // carte svelate dall'altro: [numero, u, id, codice]. Senza codice sono solo tipo, viaggio e Casa
  if (!Array.isArray(m.sv)) return; L.ricevute ||= 0; const primaN = L.ricevute;
  for (const x of m.sv) {
    if (!Array.isArray(x) || x[0] !== L.ricevute) continue; const [, u, id, cod] = x, k = L.posti[u], c = L.noti[u];
    if (k === undefined || !(metaOk(id) && !c || cartaVera(id) && improntaCarta(L.ruolo === 'A' ? 'B' : 'A', k, id, cod) === L.sue[k] && (!c || c[0] !== '?' || parziale(id) === c || c === '?'))) return rompi();
    L.noti[u] = id; L.ricevute++;
  }
  if (L.ricevute > primaN) salvaSfida();
}
function mazzoRegolare(l) { // a duello finito: tutte le impronte tornano e il mazzo è ammesso
  if (l.length !== L.sue.length || !l.every((x, k) => Array.isArray(x) && cartaVera(x[0]) && improntaCarta(L.ruolo === 'A' ? 'B' : 'A', k, x[0], x[1]) === L.sue[k])) return false;
  const ids = l.map(x => x[0]); return mazzoOnesto(ids.slice(0, L.suoM)) && cieloOnesto(ids.slice(L.suoM)) && L.ordine[L.ruolo === 'A' ? 1 : 0].findIndex(k => rapida(ids[k])) === L.suaRapida && Object.keys(L.noti).every(u => { const id = ids[L.posti[u]]; return L.noti[u] === id || L.noti[u] === parziale(id) });
}
const segreti = x => ({
  mia: u => x.mie[u] !== undefined, noti: x.noti,
  mostra(u, id) { if (x.mostrate[u] === id || x.mostrate[u]?.[0] !== '?' && x.mostrate[u]) return; x.mostrate[u] = id; x.svelate.push(id[0] === '?' ? [u, id] : [u, id, x.carte[x.mie[u]][1]]) },
  sorte: (n, k) => parseInt(impronta([x.sorte, n, k].join('|')).slice(0, 12), 16) / 2 ** 48
});
const rinfresca = () => { if ($('#duello') && conAmico() && !occupato) disegnaTavolo() };
const prossimaMossa = () => { if ($('#duello') && conAmico() && !finito && !occupato && (L?.altro?.resa || tocca(D) && qualcosaArrivato(D))) prosegui() };
// Il duello si ricostruisce sempre dal numero comune e dalla lista delle mosse: vale all'inizio e dopo aver ricaricato la pagina
function montaLontano() {
  const A = L.ruolo === 'A', mieC = L.carte.map(x => x[0]), mio = [mieC.slice(0, L.nM), mieC.slice(L.nM)], suo = [Array(L.suoM).fill('?'), Array(L.sue.length - L.suoM).fill('?s')], [a, b] = A ? [mio, suo] : [suo, mio];
  const rap = [L.rapida, L.suaRapida], z = segreti(L); L.mostrate = {}; for (const [u, id] of L.svelate) L.mostrate[u] = id;
  D = conSeme(L.seme, () => Duello.nuovo(a[0], b[0], L.primo, REGOLE.vita, undefined, [a[1], b[1]], A ? rap : rap.reverse())); D.segreti = z; D.umano = 0;
  if (!A) { D.G = specchio(D.G); D.ev = D.ev.map(specchioEv) }
  for (const x of L.log) x.m ? D.muovi(x.m) : D.rispondi(x.r);
  if (L.log.length) D.ev = [];
  tut = null; livello = 1; conto = contoVuoto(); io = { nome: L.nome, ...volto(L.nome) }; rivale = { id: 'amico', amico: 'lontano', nome: L.lui, vita: REGOLE.vita, ...volto(L.lui) };
  V = D.ev[0]?.s || clone(D.G); scelta = null; diario = [L.log.length ? 'Duello ripreso.' : `${V.primo ? rivale.nome + ' gioca per primo' : 'Giochi per primo'}.`]; finito = false; occupato = false; giro++;
}
// Il ritratto dipende solo dal nome: non dice nulla del mazzo
const volto = nome => { const r = RIVALI[parseInt(impronta(nome).slice(0, 6), 16) % RIVALI.length]; return { volto: 'r-' + r.id, casa: r.casa } };
function avviaLontano() { montaLontano(); salvaSfida(); suona('ora'); if (finestra.open) finestra.close(); vai('duello') }
const salvaSfida = () => { if (!L || !L.via || finito) return scriviLocale(SFIDA, null); const { stanza, altro, inviato, assente, mostrate, ...x } = L; scriviLocale(SFIDA, x) };
async function riprendiSfida() {
  if (L?.via && L.stanza && conAmico() && D && !finito) return vai('duello');
  if (!L?.via || !L.stanza) { const x = leggiLocale(SFIDA); if (!x) return; if (x.v !== VERSIONE()) { scriviLocale(SFIDA, null); mostra(); return avvisa('Il gioco è stato aggiornato: la sfida in corso non può continuare.') } L = { ...x, stanza: null, assente: true } }
  try { montaLontano() } catch { L = null; scriviLocale(SFIDA, null); mostra(); return avvisa('La sfida non può essere ripresa.') }
  vai('duello'); if (!L.stanza) { const x = L; try { await collegaStanza() } catch (t) { if (L === x) avvisa(typeof t === 'string' ? t : 'Collegamento non riuscito.') } }
}
// Tocca all'altro: è il suo turno, deve decidere se usare un'insidia, oppure deve arrivare una sua carta
const tocca = d => !!d && d.G.vince === null && (d.attesa ? d.attesa.i === 1 : d.G.attivo === 1);
const mossaArrivata = () => { const c = L?.altro?.coda; return Array.isArray(c) ? c.find(x => Array.isArray(x) && x[0] === L.log.length)?.[1] : undefined };
const qualcosaArrivato = d => d.attesa?.when === 'carta' ? cartaVera(L?.noti[d.attesa.u]) : mossaArrivata();
function annota(x, f) { if (!conAmico() || !L) return; L.log.push({ ...x, f }); salvaSfida(); invia() }
function applicaAltro(d) { // true se qualcosa è andato avanti
  if (!qualcosaArrivato(d)) return false;
  try {
    if (d.attesa?.when === 'carta') d.ripeti();
    else {
      const x = mossaArrivata(), f = firma(); let y; if (!x || x.f !== f) return rompi();
      if (d.attesa) { if (!Number.isInteger(x.r) || x.r < 0) return rompi(); y = { r: x.r }; d.rispondi(x.r) }
      else { const m = pulisciMossa(x.m); if (m.a === 'fase' && !Number.isInteger(m.f)) return rompi(); y = { m }; d.muovi(m) }
      L.log.push({ ...y, f });
    }
  } catch { return rompi() }
  if (!d.attesa && d.esito === false) return rompi();
  salvaSfida(); invia(); return true;
}
function rompi() { finito = true; salvaSfida(); lasciaSfida(); apriFinestra('<div class="guida"><h2>Sfida interrotta</h2><p>I due giochi non coincidono più. Il duello non conta: potete iniziarne un altro.</p><div class="tasti"><a class="tasto" href="#gioca">Esci</a></div></div>'); return false }
function arrenditiAmico() { if (conAmico() && L) { L.resa = true; invia() } }

function concludiAmico(vinto) {
  const chi = vinto ? io : rivale; finito = true; if (L) { L.fine = true; invia(); if (L.stanza) ascolta() } disegnaTavolo(); let g = 0;
  salvaSfida(); if (D.G.turno >= 6) { g = vinto ? 100 : 50; S.soldi += g } S.partite++; if (vinto) S.stat.vittorie++; g += controllaTraguardi().reduce((t, x) => t + x[2], 0); salva(); soldi();
  suona(vinto ? 'vince' : 'perde');
  apriFinestra(`<div class="esito ${vinto ? 'si' : 'no'}">${ritratto(chi)}<h2>${vinto ? 'Vittoria' : 'Sconfitta'}</h2><p>${vinto ? `Ben fatto! Hai sconfitto ${rivale.nome}` : `${rivale.nome} ha vinto il duello`} al turno ${D.G.turno}.</p>${g ? `<p class="guadagnati"><b>+${g}</b> granelli</p>` : ''}<div class="tasti">${L?.stanza ? '<button class="tasto" data-rivincita>Rivincita</button>' : ''}<a class="tasto vuoto" href="#gioca">Esci</a></div></div>`); if (vinto) festeggia();
}
vista.addEventListener('click', e => {
  const b = e.target.closest('[data-amici]'); if (!b) return; suona('carta');
  ({ lontano: apriLontano, riprendi: riprendiSfida })[b.dataset.amici]();
});
finestra.addEventListener('click', e => {
  const inv = e.target.closest('[data-invita]'); if (inv) { const url = `${location.origin}${location.pathname}?sfida=${inv.dataset.invita}`, d = { title: 'Meridiana', text: `Ti sfido a Meridiana! Codice: ${inv.dataset.invita}`, url }; return navigator.share ? void navigator.share(d).catch(() => { }) : void navigator.clipboard?.writeText(`${d.text} ${url}`).then(() => avvisa('Invito copiato.'), () => { }) }
  if (!e.target.closest('[data-rivincita]')) return;
  if (L) apriSfida(L.ruolo, L.cod, L.mio, L.nome, L);
});
// Invio dalla tastiera: solo il campo del codice fa partire qualcosa
finestra.addEventListener('keydown', e => { if (e.key !== 'Enter' || !e.target.matches('.modulo[data-modulo] input')) return; e.preventDefault(); if (e.target.id === 'a-codice') $('[value=entra]', finestra).click(); else e.target.blur() });
finestra.addEventListener('submit', e => {
  const f = e.target.closest('[data-modulo]'); if (!f) return; e.preventDefault();
  const v = id => $('#' + id, f)?.value || '', nome = (id, altro) => pulisciNome(v(id)).slice(0, 16).trim() || altro, vecchi = leggiLocale(NOME) || {};
  const io1 = nome('a-nome', 'Ospite'), l = mazziPronti(), m = l.find(m => m.k === v('a-mazzo')) || l[0], scelta = e.submitter?.value || 'registra', cod = (scelta.startsWith('sfida:') ? scelta.slice(6) : v('a-codice')).toUpperCase().replace(/[^A-Z2-9]/g, ''), entra = scelta === 'entra' || scelta.startsWith('sfida:') || document.activeElement?.id === 'a-codice' && !!cod;
  if (entra && cod.length !== 5) return avvisa('Il codice ha 5 caratteri.');
  scriviLocale(NOME, { ...vecchi, io: io1 === 'Ospite' ? '' : io1 }); if (L) lasciaSfida(); codiceRicevuto = '';
  apriSfida(entra ? 'B' : 'A', entra ? cod : codiceCaso(5), m, io1, null, !entra && scelta === 'registra');
});
