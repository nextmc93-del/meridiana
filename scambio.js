/* Scambio di carte tra due persone, con un codice. Usa lo stesso collegamento delle sfide a distanza.
   Ognuno espone il proprio stato: la sua offerta e, quando conferma, l'impronta delle due offerte insieme. Se una cambia, la conferma non vale più.
   Le carte non possono finire a metà strada, anche se cade la rete:
   1. Quando tutti e due hanno confermato, chi è entrato (B) firma: le sue carte escono dalla collezione e restano in sospeso.
   2. Chi ha creato lo scambio (A) vede la firma, fa lo scambio e lo dichiara fatto. Se nel frattempo ha cambiato idea la rifiuta, e B riprende le carte.
   3. B vede che è fatto e riceve le sue. Se il collegamento cade prima, lo scambio resta tra quelli in sospeso di entrambi e si completa ritrovandosi. */
let SC = null, assenteSC = 0, codiceScambio = '';
const MAX_SCAMBIO = 10, ATTESA_SCAMBIO = 864e5; // copie per parte; dopo un giorno B può riprendere le carte in sospeso
const cartaScambiabile = id => cartaVera(id) && RACCOLTA.includes(DB[id]);
const totaleSC = l => l.reduce((t, [, n]) => t + n, 0);
// Un'offerta che arriva da fuori: solo carte esistenti, senza ripetizioni, entro il massimo
const pulisciOfferta = l => Array.isArray(l) && l.length <= MAX_SCAMBIO && l.every(x => Array.isArray(x) && cartaScambiabile(x[0]) && Number.isInteger(x[1]) && x[1] > 0) && new Set(l.map(x => x[0])).size === l.length && totaleSC(l) <= MAX_SCAMBIO ? l.map(([id, n]) => [id, n]) : null;
const ordinata = l => [...l].sort((a, b) => a[0] < b[0] ? -1 : 1);
const testoBreve = (x, max = 40) => typeof x === 'string' && x.length <= max ? x : '';
function pulisciSospesi(l) {
  return (Array.isArray(l) ? l : []).map(x => {
    const mie = pulisciOfferta(x?.mie), sue = pulisciOfferta(x?.sue); if (!mie || !sue || !['A', 'B'].includes(x.ruolo) || !/^[A-HJKMNP-Z2-9]{5}$/.test(x.cod) || !testoBreve(x.h) || !testoBreve(x.sid) || !testoBreve(x.g) || !testoBreve(x.con)) return null;
    return { ruolo: x.ruolo, cod: x.cod, sid: x.sid, g: x.g, con: x.con, h: x.h, t: Math.max(0, Math.floor(+x.t || 0)), lui: pulisciNome(x.lui) || 'Ospite', mie, sue, quando: Math.max(0, +x.quando || 0) };
  }).filter(x => x && (x.ruolo === 'B' || Date.now() - x.quando < 30 * ATTESA_SCAMBIO)).slice(-12);
}
let versioneSC = ''; // conta solo che le carte siano le stesse
const VERSIONE_SC = () => versioneSC ||= conto32('s1' + RACCOLTA.map(c => c.id).join());
const possiedeSC = l => l.every(([id, n]) => (S.coll[id] || 0) >= n);
const usateNeiMazzi = id => Math.max(...S.mazzi.map(m => DB[id].stella ? +(m.cielo || []).includes(id) : m.carte.filter(x => x === id).length));
const togliereDaiMazzi = l => l.filter(([id, n]) => S.coll[id] - n < usateNeiMazzi(id)).map(([id]) => id);
function dai(l) { // le carte escono dalla collezione e, se servivano, anche dai mazzi
  for (const [id, n] of l) {
    S.coll[id] -= n; if (S.coll[id] < 1) delete S.coll[id]; const k = S.coll[id] || 0;
    for (const m of S.mazzi) { if (m.cielo && !k) m.cielo = m.cielo.filter(x => x !== id); let v = 0; m.carte = m.carte.filter(x => x !== id || ++v <= k) }
  }
  for (const k in passati) delete passati[k]; postoScelto = null; // annullare una modifica non deve rimettere carte che non ci sono più
}
const prendiCarte = l => { for (const [id, n] of l) S.coll[id] = (S.coll[id] || 0) + n };
// Quali carte ha già l'altro: un bit per carta, così si vede che cosa gli manca
const mieiBit = () => { let t = ''; for (let i = 0; i < RACCOLTA.length; i += 6) { let v = 0; for (let k = 0; k < 6; k++) if (S.coll[RACCOLTA[i + k]?.id]) v |= 1 << k; t += String.fromCharCode(48 + v) } return t };
const haLui = id => { const i = RACCOLTA.indexOf(DB[id]), t = SC?.altro?.ha; return !t || !!((t.charCodeAt(i / 6 | 0) - 48) >> i % 6 & 1) };
const vivoSC = () => !!SC?.stanza && !!SC.altro && !SC.assente;
const suaOfferta = () => SC?.altro && SC.altro.t === SC.t ? SC.altro.off : [];
function improntaSC() { // tutti e due devono vedere le stesse offerte
  const A = SC.ruolo === 'A', a = A ? SC.mia : suaOfferta(), b = A ? suaOfferta() : SC.mia;
  return impronta(JSON.stringify([SC.sid, SC.t, A ? SC.q : SC.altro?.q ?? 0, ordinata(a), ordinata(b)]));
}
const scambioVivo = () => !!SC?.con; // la pagina non si deve ricaricare da sola

async function apriScambio(ruolo, cod, nome, ripresa) {
  lasciaScambio();
  const x = SC = { ruolo, cod, nome, sid: ripresa?.sid || (ruolo === 'A' ? codiceCaso(8) : ''), g: ripresa?.g || mioCodice(), con: ripresa?.con || '', lui: ripresa?.lui || '', t: ripresa ? ripresa.t + (ruolo === 'A' ? 1 : 0) : 0, q: 0, mia: ripresa?.ruolo === 'B' ? ripresa.mie : [], ok: '', firma: '', fatto: '', fine: '', no: '', stanza: null, altro: null, assente: false, inviato: '', nota: '' };
  if (ripresa) { if (ruolo === 'A') x.fatto = ripresa.h; else x.firma = ripresa.h }
  disegnaScambio();
  try {
    let s; const novita = () => { if (s && SC?.stanza === s) ascoltaSC() }, caduto = () => { if (s && SC?.stanza === s) { SC.stanza = null; SC.altro = null; SC.assente = true; SC.nota = 'Collegamento perso. Esci e ricomincia: le carte non ancora scambiate restano tue.'; disegnaScambio() } };
    s = await (window.claude?.use ? canaleClaude('scambio-' + cod, novita, caduto) : canaleDiretto('scambio-' + cod, ruolo, novita, caduto));
    if (SC !== x) return s.chiudi(); x.stanza = s; inviaSC(); ascoltaSC(); disegnaScambio();
  } catch (t) { if (SC === x) { SC = null; disegnaScambio(); avvisa(typeof t === 'string' ? t.replace('la sfida a distanza', 'lo scambio').replace('nelle sfide', 'negli scambi').replace('per sfidare qualcuno', 'per scambiare carte') : 'Collegamento non riuscito. Riprova tra poco.') } }
}
function lasciaScambio() { const s = SC?.stanza; SC = null; clearTimeout(assenteSC); assenteSC = 0; if (s) setTimeout(() => s.chiudi(), 700) } // l'ultimo messaggio deve poter partire
function inviaSC() {
  if (!SC?.stanza) return;
  const m = { v: VERSIONE_SC(), r: SC.ruolo, sid: SC.sid, g: SC.g, nome: SC.nome, t: SC.t, off: SC.mia, ha: mieiBit() };
  for (const k of ['con', 'ok', 'firma', 'fatto', 'fine', 'no']) if (SC[k]) m[k] = SC[k]; if (SC.ruolo === 'A') m.q = SC.q;
  const t = JSON.stringify(m); if (t === SC.inviato) return; SC.inviato = t; Promise.resolve(SC.stanza.manda(m)).catch(() => { if (SC) SC.inviato = '' });
}
function ascoltaSC() {
  if (!SC?.stanza || !S || prova) return; const A = SC.ruolo === 'A', l = SC.stanza.leggi().filter(m => m && typeof m === 'object');
  const m = l.find(m => A ? m.r === 'B' && m.sid === SC.sid && (!SC.con || m.g === SC.con) : m.r === 'A' && testoBreve(m.sid, 20) && (!SC.sid || m.sid === SC.sid));
  if (!m) {
    if (SC.con && !SC.assente && !assenteSC) assenteSC = setTimeout(() => { assenteSC = 0; if (SC) { SC.assente = true; SC.altro = null; if (!SC.firma) SC.ok = ''; inviaSC(); disegnaScambio() } }, 4000);
    return;
  }
  clearTimeout(assenteSC); assenteSC = 0;
  if (m.v !== VERSIONE_SC()) { lasciaScambio(); disegnaScambio(); return avvisa('I due giochi non hanno la stessa versione. Chiudete e riaprite entrambi il gioco, poi riprovate.') }
  if (!A) { if (m.con && m.con !== SC.g) { lasciaScambio(); disegnaScambio(); return avvisa('Questo scambio è già tra altre due persone.') } if (!SC.sid) SC.sid = m.sid; if (!m.con) { inviaSC(); return } }
  if (!SC.con) { if (!testoBreve(m.g, 20)) return; SC.con = m.g; suona('bene') }
  SC.lui = nomeSuo(m); SC.assente = false; const n = v => Number.isInteger(v) && v >= 0 ? v : 0;
  const prima = JSON.stringify(suaOfferta());
  SC.altro = { t: n(m.t), q: n(m.q), off: pulisciOfferta(m.off) || [], ok: testoBreve(m.ok), firma: testoBreve(m.firma), fatto: testoBreve(m.fatto), fine: testoBreve(m.fine), no: testoBreve(m.no), ha: typeof m.ha === 'string' && m.ha.length === Math.ceil(RACCOLTA.length / 6) && /^[0-o]+$/.test(m.ha) ? m.ha : '' };
  A ? passoA() : passoB();
  if (SC && SC.ok && !SC.firma && SC.ok !== improntaSC()) { SC.ok = ''; SC.nota = `${SC.lui} ha cambiato l’offerta: controlla e conferma di nuovo.` } else if (SC && prima !== JSON.stringify(suaOfferta())) SC.nota = '';
  inviaSC(); disegnaScambio();
}
const sospeso = h => S.sospesi.findIndex(x => x.h === h);
const registroSC = (h, mie, sue) => ({ ruolo: SC.ruolo, cod: SC.cod, sid: SC.sid, g: SC.g, con: SC.con, h, t: SC.t, lui: SC.lui, mie, sue, quando: Date.now() });
function passoA() {
  const o = SC.altro;
  if (o.fine && sospeso(o.fine) >= 0) { S.sospesi.splice(sospeso(o.fine), 1); salva() } // ha ricevuto le sue carte
  if (!o.firma || o.firma === SC.fatto || o.firma === SC.no) return;
  if (SC.ok !== o.firma || improntaSC() !== o.firma || !possiedeSC(SC.mia)) { SC.no = o.firma; SC.q++; SC.ok = ''; return }
  const mie = SC.mia, sue = o.off; dai(mie); prendiCarte(sue); S.sospesi.push(registroSC(o.firma, mie, sue)); SC.fatto = o.firma; conclusoSC(mie, sue);
}
function passoB() {
  const o = SC.altro;
  if (SC.firma) {
    const i = sospeso(SC.firma), x = S.sospesi[i];
    if (!x) { SC.fine = SC.firma; SC.firma = SC.ok = ''; return } // già chiuso
    if (o.fatto === SC.firma) { S.sospesi.splice(i, 1); prendiCarte(x.sue); SC.fine = SC.firma; SC.firma = ''; SC.t = x.t; conclusoSC(x.mie, x.sue) }
    else if (o.no === SC.firma) { S.sospesi.splice(i, 1); prendiCarte(x.mie); SC.firma = SC.ok = ''; SC.nota = `${SC.lui} ha cambiato idea: le tue carte sono tornate nella collezione.`; salva() }
    return;
  }
  if (!SC.ok || o.ok !== SC.ok || improntaSC() !== SC.ok) return;
  if (!possiedeSC(SC.mia)) { SC.ok = ''; return }
  const mie = SC.mia, sue = o.off; S.sospesi.push(registroSC(SC.ok, mie, sue)); dai(mie); SC.firma = SC.ok; salva();
}
function conclusoSC(mie, sue) {
  SC.t++; SC.mia = []; SC.ok = ''; SC.nota = ''; const tr = controllaTraguardi(); salva(); soldi(); suona(sue.some(([id]) => DB[id].rar > 4) ? 'leggenda' : 'bene');
  if (document.body.dataset.vista !== 'scambio') return avvisa(`Scambio con ${SC.lui} concluso.`);
  const righe = l => `<div class="fileSC">${ordinataR(l).map(([id, n]) => miniSC(id, n)).join('')}</div>`;
  apriFinestra(`<div class="guida esitoSC"><h2>Scambio concluso</h2>${sue.length ? `<p>Da ${SC.lui} hai ricevuto:</p>${righe(sue)}` : `<p>Hai regalato le tue carte a ${SC.lui}.</p>`}${mie.length && sue.length ? `<p>Hai dato:</p>${righe(mie)}` : ''}${tr.map(t => `<p><b>${t[3]}: +${t[2]} granelli</b></p>`).join('')}<div class="tasti"><button class="tasto" data-chiudi>Continua</button></div></div>`);
}
const ordinataR = l => [...l].sort((a, b) => DB[b[0]].rar - DB[a[0]].rar);
const miniSC = (id, n, extra = '') => `<div class="miniSC"><button data-vedi-sc="${id}" aria-label="Vedi ${DB[id].nome}${n > 1 ? `, ${n} copie` : ''}">${cartina(id)}${n > 1 ? `<b class="copieSC">×${n}</b>` : ''}</button>${extra}</div>`;

/* Schermata */
function disegnaScambio() { if (document.body.dataset.vista !== 'scambio') return; const y = scrollY; vistaScambio(); scrollTo(0, y) }
function vistaScambio() {
  if (!S) return vai('gioca');
  if (!SC) return void (vista.innerHTML = porteSC());
  if (!SC.con || !SC.altro && !SC.lui) {
    const invito = SC.ruolo === 'A' && !window.claude?.use && location.protocol === 'https:' ? '<button class="tasto" data-sc="invita">Invia l’invito</button>' : '';
    vista.innerHTML = `<section class="scambio"><h1>Scambio</h1><div class="attesaSC">${SC.ruolo === 'A' ? `<p>Dai questo codice all’altra persona:</p><p class="codiceGrande">${SC.cod}</p><p>${SC.stanza ? 'Lo scambio si apre appena entra. Tieni aperto il gioco.' : 'Preparo il collegamento…'}</p>` : `<p>Codice <b>${SC.cod}</b></p><p>Cerco l’altra persona. Deve avere il gioco aperto sullo scambio.</p>`}<div class="tasti">${invito}<button class="tasto vuoto" data-sc="esci">Annulla</button></div></div></section>`; return;
  }
  const sue = suaOfferta(), vivo = vivoSC(), h = vivo ? improntaSC() : '', firmato = !!SC.firma, vuoto = !SC.mia.length && !sue.length, pronto = vivo && SC.altro.ok === h, x = firmato && S.sospesi[sospeso(SC.firma)];
  const mie = firmato && x ? x.mie : SC.mia, loro = firmato && x ? x.sue : sue, uscite = firmato ? [] : togliereDaiMazzi(mie);
  const stato = firmato ? vivo ? 'Completo lo scambio…' : `${SC.lui} non è in linea. Lo scambio si completa appena torna: puoi anche uscire e riprenderlo dopo.` : !vivo ? `${SC.lui} non è in linea. Aspetto che torni…` : SC.nota || (SC.ok ? `Hai confermato. Aspetto ${SC.lui}…` : pronto ? `${SC.lui} ha confermato: manchi solo tu.` : vuoto ? 'Scegliete le carte da offrire.' : 'Quando la proposta va bene a tutti e due, confermate.');
  const lato = (titolo, l, mio) => `<div class="latoSC ${mio ? SC.ok ? 'si' : '' : pronto ? 'si' : ''}"><h2>${titolo}<small>${n1(totaleSC(l), 'carta', 'carte')}</small></h2><div class="fileSC">${ordinataR(l).map(([id, n]) => miniSC(id, n, mio ? uscite.includes(id) ? '<small>È in un mazzo</small>' : '' : S.coll[id] ? `<small>Ne hai ${S.coll[id]}</small>` : '<small class="nuovaSC">Ti manca</small>')).join('') || `<p class="nessuna">${mio ? 'Non offri ancora nulla.' : 'Non offre ancora nulla.'}</p>`}</div>${mio && !firmato ? `<button class="tasto vuoto" data-sc="scegli" ${vivo ? '' : 'disabled'}>${l.length ? 'Cambia le carte' : 'Scegli le carte'}</button>` : ''}</div>`;
  vista.innerHTML = `<section class="scambio"><h1>Scambio con ${SC.lui}</h1><div class="tavoloSC">${lato('Dai', mie, true)}${lato('Ricevi', loro, false)}</div><p class="statoSC" aria-live="polite">${stato}</p><div class="tasti">${firmato ? '' : SC.ok ? '<button class="tasto" data-sc="ripensa">Annulla la conferma</button>' : `<button class="tasto" data-sc="conferma" data-h="${h}" ${vivo && !vuoto ? '' : 'disabled'}>Conferma lo scambio</button>`}<button class="tasto vuoto" data-sc="esci">Esci</button></div><p class="notaSC">Le carte passano di mano solo quando confermate tutti e due. Poi non si può tornare indietro.</p></section>`;
}
function porteSC() {
  const n = leggiLocale(NOME) || {}, l = S.sospesi;
  return `<section class="scambio"><h1>Scambio di carte</h1><p>Scambia le tue carte con un’altra persona, fino a ${MAX_SCAMBIO} copie per parte.</p>
    ${l.length ? `<h2>In sospeso</h2><ul class="sospesiSC">${l.map((x, i) => `<li><p>Con <b>${x.lui}</b>: ${x.ruolo === 'B' ? `hai già dato ${n1(totaleSC(x.mie), 'carta', 'carte')}${x.sue.length ? ` e ne devi ricevere ${totaleSC(x.sue)}` : ''}.` : 'tu hai finito, ma non so se le carte sono arrivate anche dall’altra parte.'} Aprite entrambi questa schermata e premete Completa.</p><div class="tasti"><button class="tasto" data-sc="riprendi" data-i="${i}">Completa</button>${x.ruolo === 'B' && Date.now() - x.quando > ATTESA_SCAMBIO ? `<button class="tasto vuoto" data-sc="rinuncia" data-i="${i}">Riprendi le tue carte</button>` : ''}</div></li>`).join('')}</ul>` : ''}
    <form class="modulo portaSC" data-modulo-sc>${campoNome('sc-nome', 'Il tuo nome', pulisciNome(n.io))}<div class="dueSC"><div><h2>Crea</h2><p>Ricevi un codice da dare all’altra persona.</p><button class="tasto" type="submit" value="crea">Crea uno scambio</button></div><div><h2>Entra</h2><label for="sc-codice">Codice ricevuto</label><div class="conCodice"><input id="sc-codice" class="codice" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" value="${codiceScambio}"><button class="tasto" type="submit" value="entra">Entra</button></div></div></div></form></section>`;
}
/* Scelta delle carte da offrire */
const cercaSC = { nome: '', cosa: '', rar: 0 };
const passaSC = c => (!cercaSC.rar || c.rar === cercaSC.rar) && (!cercaSC.nome || c.nome.toLowerCase().includes(cercaSC.nome)) && (!cercaSC.cosa || (cercaSC.cosa === 'manca' ? !haLui(c.id) : S.coll[c.id] > usateNeiMazzi(c.id)));
const offerte = id => SC.mia.find(x => x[0] === id)?.[1] || 0;
const contaSC = id => { const n = offerte(id), h = S.coll[id]; return `<button data-sc-meno="${id}" ${n ? '' : 'disabled'} aria-label="Togli ${DB[id].nome}">−</button><span>${n} di ${h}</span><button data-sc-piu="${id}" ${n < h && totaleSC(SC.mia) < MAX_SCAMBIO ? '' : 'disabled'} aria-label="Offri ${DB[id].nome}">+</button>` };
const testaSC = () => `${totaleSC(SC.mia)} di ${MAX_SCAMBIO} carte offerte`;
function scegliSC() {
  if (!vivoSC() || SC.firma) return; Object.assign(cercaSC, { nome: '', cosa: '', rar: 0 });
  const mie = RACCOLTA.filter(c => S.coll[c.id]).map(c => ({ c, m: !haLui(c.id) })).sort((a, b) => !!offerte(b.c.id) - !!offerte(a.c.id) || b.m - a.m || b.c.rar - a.c.rar || a.c.numero - b.c.numero);
  apriFinestra(`<div class="guida modulo sceltaSC"><h2>Che cosa offri?</h2><div class="barraSC"><input type="search" id="sc-cerca" placeholder="Cerca" aria-label="Cerca per nome" autocomplete="off"><select id="sc-cosa" aria-label="Quali carte"><option value="">Tutte</option><option value="libere">Fuori dai mazzi</option><option value="manca">Mancano a ${SC.lui}</option></select><select id="sc-rar" aria-label="Rarità"><option value="0">Ogni rarità</option>${RARITA.slice(1).map((v, i) => `<option value="${i + 1}">${v}</option>`).join('')}</select></div><div class="griglia">${mie.map(({ c, m }) => `<div class="voce" data-sc-voce="${c.id}"><button data-vedi-sc="${c.id}" aria-label="Vedi ${c.nome}">${cartina(c.id, true)}${m ? '<span class="mancaSC">Manca all’altro</span>' : ''}</button><div class="conta">${contaSC(c.id)}</div></div>`).join('')}</div><p class="nessuna" hidden>Nessuna carta trovata.</p><div class="piedeSC"><span id="sc-totale" aria-live="polite">${testaSC()}</span><button class="tasto" data-chiudi>Fatto</button></div></div>`, 'larga');
}
function filtraSC() { let n = 0; for (const x of $$('[data-sc-voce]', finestra)) n += !(x.hidden = !passaSC(DB[x.dataset.scVoce])); $('.sceltaSC .nessuna', finestra).hidden = n > 0 }
function offri(id, d) {
  if (!SC || SC.firma || !S.coll[id]) return; const n = Math.max(0, Math.min(S.coll[id], offerte(id) + d)); if (d > 0 && totaleSC(SC.mia) >= MAX_SCAMBIO) return;
  SC.mia = SC.mia.filter(x => x[0] !== id); if (n) SC.mia.push([id, n]); SC.ok = ''; SC.nota = ''; suona('carta'); inviaSC(); disegnaScambio();
  for (const x of $$('[data-sc-voce]', finestra)) { const c = $('.conta', x), h = contaSC(x.dataset.scVoce); if (c.innerHTML !== h && (x.dataset.scVoce === id || totaleSC(SC.mia) >= MAX_SCAMBIO - 1)) c.innerHTML = h } $('#sc-totale', finestra).textContent = testaSC();
}
function confermaSC(h, sicuro) {
  if (!vivoSC() || SC.firma) return; if (h !== improntaSC()) return disegnaScambio(), avvisa('L’offerta è appena cambiata: controllala di nuovo.');
  if (!possiedeSC(SC.mia)) { SC.mia = SC.mia.map(([id, n]) => [id, Math.min(n, S.coll[id] || 0)]).filter(x => x[1]); inviaSC(); disegnaScambio(); return avvisa('Alcune carte non sono più nella tua collezione: ho corretto la tua offerta.') }
  const uscite = togliereDaiMazzi(SC.mia), regalo = !suaOfferta().length;
  if (!sicuro && (uscite.length || regalo)) return apriFinestra(`<div class="guida"><h2>${regalo ? 'Non ricevi nulla in cambio' : 'Carte usate nei mazzi'}</h2>${regalo ? `<p>Se confermi, regali le tue carte a ${SC.lui}.</p>` : ''}${uscite.length ? `<p>Usciranno dai tuoi mazzi: ${uscite.map(id => DB[id].nome).join(', ')}.</p>` : ''}<div class="tasti"><button class="tasto" data-sc="sicuro" data-h="${h}">Conferma</button><button class="tasto vuoto" data-chiudi>Torna allo scambio</button></div></div>`);
  if (finestra.open) finestra.close(); SC.ok = h; SC.nota = ''; suona('bene'); inviaSC(); ascoltaSC(); disegnaScambio();
}
function esciScambio() { lasciaScambio(); disegnaScambio() }
function comandoSC(b) {
  const d = b.dataset, x = S.sospesi[d.i];
  if (d.sc === 'scegli') scegliSC();
  else if (d.sc === 'conferma' || d.sc === 'sicuro') confermaSC(d.h, d.sc === 'sicuro');
  else if (d.sc === 'ripensa') { if (SC && !SC.firma) { SC.ok = ''; inviaSC(); disegnaScambio() } }
  else if (d.sc === 'esci') esciScambio();
  else if (d.sc === 'riprendi' && x) apriScambio(x.ruolo, x.cod, pulisciNome(leggiLocale(NOME)?.io) || 'Ospite', x);
  else if (d.sc === 'rinuncia' && x) { S.sospesi.splice(+d.i, 1); prendiCarte(x.mie); salva(); disegnaScambio(); avvisa('Le tue carte sono tornate nella collezione.') }
  else if (d.sc === 'invita') { const url = `${location.origin}${location.pathname}?scambio=${SC.cod}`, o = { title: 'Meridiana', text: `Scambiamo le carte di Meridiana! Codice: ${SC.cod}`, url }; navigator.share ? navigator.share(o).catch(() => { }) : navigator.clipboard?.writeText(`${o.text} ${url}`).then(() => avvisa('Invito copiato.'), () => { }) }
}
for (const q of [vista, finestra]) q.addEventListener('click', e => {
  const b = e.target.closest('[data-sc],[data-sc-piu],[data-sc-meno],[data-vedi-sc]'); if (!b || b.disabled) return; const d = b.dataset;
  if (d.sc) comandoSC(b); else if (d.scPiu) offri(d.scPiu, 1); else if (d.scMeno) offri(d.scMeno, -1); else vediSC(d.vediSc);
});
// La carta in grande si apre sopra: dalla scelta si torna alla scelta
function vediSC(id) { const da = $('.sceltaSC', finestra) && { ...cercaSC }, y = finestra.scrollTop; mostraCarta(id); if (da) finestra.addEventListener('close', () => { if (!vivoSC() || !$('.grande', finestra) || document.body.dataset.vista !== 'scambio') return; scegliSC(); if (!finestra.open) return; Object.assign(cercaSC, da); $('#sc-cerca').value = da.nome; $('#sc-cosa').value = da.cosa; $('#sc-rar').value = da.rar; filtraSC(); finestra.scrollTop = y }, { once: true }) }
finestra.addEventListener('input', e => { const k = { 'sc-cerca': 'nome', 'sc-cosa': 'cosa', 'sc-rar': 'rar' }[e.target.id]; if (!k) return; cercaSC[k] = k === 'rar' ? +e.target.value : e.target.value.trim().toLowerCase(); filtraSC() });
vista.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('[data-modulo-sc] input')) { e.preventDefault(); if (e.target.id === 'sc-codice') $('[data-modulo-sc] [value=entra]').click(); else e.target.blur() } });
vista.addEventListener('submit', e => {
  const f = e.target.closest('[data-modulo-sc]'); if (!f) return; e.preventDefault(); const nome = pulisciNome($('#sc-nome').value).slice(0, 16).trim() || 'Ospite', entra = e.submitter?.value === 'entra', cod = $('#sc-codice').value.toUpperCase().replace(/[^A-Z2-9]/g, '');
  if (entra && cod.length !== 5) return avvisa('Il codice ha 5 caratteri.');
  scriviLocale(NOME, { ...leggiLocale(NOME), io: nome === 'Ospite' ? '' : nome }); codiceScambio = ''; apriScambio(entra ? 'B' : 'A', entra ? cod : codiceCaso(5), nome);
});
