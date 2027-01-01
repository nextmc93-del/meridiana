// Progressi: nel browser subito, e nello spazio privato del giocatore quando è disponibile (così seguono tra dispositivi).
const CHIAVE = 'meridiana-1';
const MAZZI = 5, MAZZI_MAX = 30, PREZZO_POSTO = 1000; // posti di partenza, massimo e costo in granelli di ogni posto in più
// Il nome di un mazzo entra nelle pagine: niente caratteri che possano diventare codice. Vuoto = "Mazzo 1", "Mazzo 2"…
const pulisciNome = t => typeof t === 'string' ? [...t.replace(/[<>&"`\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g, '').replace(/\s+/g, ' ').trim()].slice(0, 24).join('').trim() : '';
// L'aspetto di un portamazzo. Ciò che manca lo sceglie il gioco in base alle carte del mazzo
const PORTE = { col: 16, met: 7, mot: 10, seg: 12 }; // dopo i primi 10, 4 e 6 sono quelli del Negozio
const pulisciPorta = p => { const q = {}; if (!p || typeof p !== 'object') return q; if (DB[p.img]) q.img = p.img; for (const k in PORTE) if (Number.isInteger(p[k]) && p[k] >= 0 && p[k] < PORTE[k]) q[k] = p[k]; if (Number.isFinite(p.pos)) q.pos = Math.max(0, Math.min(100, Math.round(p.pos))); return q };
const nomeMazzo = (i = S.scelto) => S.mazzi[i].nome || `Mazzo ${i + 1}`;
let S = null, docRemoto = null, scrivi = null, coda = Promise.resolve();
const leggiLocale = k => { try { return JSON.parse(localStorage.getItem(k)) } catch { return null } };
const scriviLocale = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)) } catch { } };
// Prova di un mazzo iniziale: S diventa una partita provvisoria che non si salva; quella vera, se c'è, aspetta in prova.vera
// guadagno conserva i progressi del tutorial da una prova all'altra: passano alla partita che inizia davvero
let prova = null, preferenze = null, guadagno = null;
function normalizza(o) {
  if (!o || typeof o !== 'object' || !o.coll) return null;
  const n = v => Math.max(0, Math.floor(Number(v) || 0)), coll = {};
  for (const c of RACCOLTA) if (n(o.coll[c.id])) coll[c.id] = n(o.coll[c.id]); // le copie oltre il limite del mazzo si accumulano
  // Dalla versione 4: arene di base in regalo, valori divisi per dieci
  if (!(o.v >= 4)) for (const c of CARTE) if (c.tipo === 'arena' && c.serie === 1) coll[c.id] = Math.max(2, coll[c.id] || 0);
  // Dalla versione 5: una copia in regalo delle nuove strategie, tranne l'epica
  if (!(o.v >= 5)) for (const id of ['marcia', 'tregua', 'azzardo', 'saccheggio', 'doppiogioco', 'esodo', 'proibito']) coll[id] = Math.max(1, coll[id] || 0);
  const mazzi = Array.from({ length: Math.max(MAZZI, Math.min(MAZZI_MAX, Array.isArray(o.mazzi) ? o.mazzi.length : 0)) }, (_, i) => ({ porta: pulisciPorta(o.mazzi?.[i]?.porta), nome: pulisciNome(o.mazzi?.[i]?.nome), carte: (Array.isArray(o.mazzi?.[i]?.carte) ? o.mazzi[i].carte : []).filter(id => DB[id] && !DB[id].stella), cielo: o.v >= 6 && Array.isArray(o.mazzi?.[i]?.cielo) ? [...new Set(o.mazzi[i].cielo)].filter(id => DB[id]?.stella && coll[id]).filter((id, k, l) => DB[id].rar < 6 || l.slice(0, k).filter(x => DB[x].rar === 6).length < STELLE_MITICHE).slice(0, FIRMAMENTO) : null })); // cielo null = Firmamento automatico. Dalla versione 6 le Costellazioni si trovano nelle bustine
  // I mazzi della vecchia versione ricevono due arene della Casa più presente
  if (!(o.v >= 4)) for (const m of mazzi) if (m.carte.length >= 28 && m.carte.length < REGOLE.mazzoMax - 1) {
    const peso = h => m.carte.filter(id => DB[id].casa === h).length, a = CARTE.filter(c => c.tipo === 'arena' && c.serie === 1).sort((x, y) => peso(y.casa) - peso(x.casa))[0]; m.carte.push(a.id, a.id);
  }
  // Un mazzo non supera mai il limite di copie
  for (const m of mazzi) { const k = {}; m.carte = m.carte.filter(id => (k[id] = (k[id] || 0) + 1) <= maxCopie(id)) }
  const vinte = {}; for (const r of RIVALI) vinte[r.id] = n(o.vinte?.[r.id]);
  // Vittorie per difficoltà: quelle fatte prima dei livelli valgono come Normale
  const gradi = {}; for (const x of RIVALI) gradi[x.id] = o.gradi ? LIVELLI.map((_, l) => n(o.gradi[x.id]?.[l])) : [0, vinte[x.id], 0, 0];
  const esito = { v: 6, gradi, diff: o.diff === undefined ? 1 : Math.min(3, n(o.diff)), finestra: !!o.finestra, rev: n(o.rev), coll, mazzi, scelto: Math.min(mazzi.length - 1, n(o.scelto)), base: o.base === undefined ? 1 : Math.min(3, n(o.base)), soldi: n(o.soldi), vinte, partite: n(o.partite), anim: Math.min(2, n(o.anim)), musica: Math.min(100, o.musica === undefined ? 60 : n(o.musica)), effetti: Math.min(100, o.effetti === undefined ? o.muto ? 0 : 80 : n(o.effetti)), rapido: !!o.rapido, paga: 1, passi: [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => o.paga ? Math.min(20, n(o.passi?.[i])) : 0), // senza "paga" i passi con una mossa non erano stati pagati: le lezioni si possono rifare
    lezioni: o.v >= 4 ? Math.min(511, n(o.lezioni)) : 0, storia: { passo: Math.min(TAPPE_STORIA.length, n(o.storia?.passo)), viste: Math.min(n(o.storia?.passo), n(o.storia?.viste)), perse: n(o.storia?.perse), alleato: ALLEATI[o.storia?.alleato] ? o.storia.alleato : '', compagno: COMPAGNI[o.storia?.compagno] ? o.storia.compagno : '', finale: ['notte', 'tutti'].includes(o.storia?.finale) ? o.storia.finale : '', strada: ['aperta', 'chiusa'].includes(o.storia?.strada) ? o.storia.strada : '' },
    stat: Object.fromEntries(['tutorial', 'vittorie', 'aperte', 'insidie', 'ombre', 'strappo', 'richiami', 'disgeli', 'sogni', 'reperti', 'primi'].map(k => [k, n(o.stat?.[k])])), presi: [], doti: Object.fromEntries(RIVALI.filter(r => busteRivale(r, 0)).map(r => [r.id, LIVELLI.map((_, l) => !!o.doti?.[r.id]?.[l])])),
    modi: normModi(o.modi),
    // Per espansione: bustine aperte dall'ultima mitica, bustine gratuite da aprire, premi dell'elenco già riscossi
    digiuno: ESPANSIONI.map((_, i) => n(o.digiuno?.[i])), omaggi: ESPANSIONI.map((_, i) => n(o.omaggi?.[i])), tappe: ESPANSIONI.map((_, i) => Math.min(TAPPE.length, n(o.tappe?.[i]))) };
  esito.missioni = pulisciMissioni(o.missioni); esito.sospesi = pulisciSospesi(o.sospesi); esito.estetica = pulisciEstetica(o.estetica);
  if (!(o.v >= 4)) esito.stat.strappo = Math.floor(esito.stat.strappo / 10);
  // Chi ha salvato con la prima versione tiene le vittorie già fatte
  if (!o.stat) esito.stat.vittorie = Object.values(vinte).reduce((a, b) => a + b, 0);
  // Prima i traguardi si ricordavano per posizione, e l'elenco è cambiato: valgono come pagati quelli già raggiunti fra i vecchi, gli altri si ricontrollano
  const presi = Array.isArray(o.presi) ? o.presi : [];
  esito.presi = TRAGUARDI.filter(t => presi.some(x => typeof x === 'number') ? !TRAGUARDI_NUOVI.has(chiaveT(t)) && valoreStat(t[0], esito) >= t[1] : presi.includes(chiaveT(t))).map(chiaveT);
  return esito;
}
function salva() {
  if (prova) return;
  S.rev++; scriviLocale(CHIAVE, S);
  if (!docRemoto) return;
  clearTimeout(scrivi);
  scrivi = setTimeout(() => { const copia = clone(prova ? prova.vera : S); coda = coda.then(() => docRemoto.set(copia)).catch(() => { }) }, 700);
}
async function collegaRemoto() { // restituisce true se ha trovato progressi più avanti di quelli locali
  const [db, user] = await Promise.all([window.claude?.use?.('db'), window.claude?.use?.('user')]);
  const id = db && user && await user.id(); if (!id) return false;
  const doc = db.doc('data/users/' + id + '/profilo'), snap = await doc.get();
  if (snap.metadata?.fromCache) return false;
  const r = snap.exists ? normalizza(snap.data()) : null;
  docRemoto = doc;
  const mia = prova ? prova.vera : S;
  if (r && (!mia || r.rev > mia.rev)) { if (prova) prova.vera = r; else S = r; scriviLocale(CHIAVE, r); return true }
  if (S && !prova && (!r || S.rev > r.rev)) salva();
  return false;
}
const chiaveT = t => t[0] + '-' + t[1], TRAGUARDI_NUOVI = new Set('rivali-13 difficile-13 estremo-13 stelle-48 carte-600 carte-800 leggende-40 mitiche-15 boss-1 boss-4 boss-8 disgeli-10 disgeli-60 sogni-10 sogni-60 rivali-15 difficile-15 estremo-15 stelle-52 boss-9 reperti-10 reperti-60 rivali-17 difficile-17 estremo-17 stelle-56 boss-10 primi-10 primi-60'.split(' '));
const valoreStat = (k, s = S) => k === 'boss' ? Object.values(s.modi.boss).filter(Boolean).length : k === 'storia' ? s.storia.passo : k === 'rivali' ? RIVALI.filter(r => s.vinte[r.id]).length : k === 'difficile' || k === 'estremo' ? RIVALI.filter(r => s.gradi[r.id][k === 'estremo' ? 3 : 2]).length : k === 'stelle' ? COSTELLAZIONI.filter(c => s.coll[c.id]).length : k === 'leggende' || k === 'mitiche' ? RACCOLTA.filter(c => c.rar === (k === 'mitiche' ? 6 : 5) && s.coll[c.id]).length : k === 'carte' ? RACCOLTA.filter(c => s.coll[c.id]).length : s.stat[k];
function controllaTraguardi() { // assegna i premi raggiunti e restituisce quelli nuovi
  const nuovi = TRAGUARDI.filter(t => !S.presi.includes(chiaveT(t)) && valoreStat(t[0]) >= t[1]);
  for (const t of nuovi) { S.presi.push(chiaveT(t)); S.soldi += t[2] }
  return nuovi;
}
// Bustine dei rivali più recenti: una volta per difficoltà, anche per le vittorie ottenute prima che ci fosse il premio
function controllaDoti() {
  const l = []; for (const r of RIVALI) if (S.doti[r.id]) S.gradi[r.id].forEach((v, g) => { if (v && !S.doti[r.id][g]) { S.doti[r.id][g] = true; const n = busteRivale(r, g); S.omaggi[r.serie - 1] += n; l.push([r, n]) } });
  return Object.values(l.reduce((o, [r, n]) => { (o[r.serie] ||= [r.serie, 0])[1] += n; return o }, {})).map(([s, n]) => `${n1(n, 'bustina gratuita', 'bustine gratuite')} di ${ESPANSIONI[s - 1].nome}`);
}
// Il numero di revisione prosegue, così la nuova partita vale anche sugli altri dispositivi
function provaMazzo(h, ric) {
  if (prova) esciProva();
  const { anim, musica, effetti, rapido } = S || preferenze || {}, m = mazzoIniziale(h);
  prova = { h, vera: S, ric };
  S = normalizza({ v: 5, anim, musica, effetti, rapido, coll: Object.fromEntries(m.map(id => [id, 3])), mazzi: [{ nome: INIZIALI[h].nome, carte: m }], base: h, paga: 1, ...guadagno });
}
// Torna alla partita vera, o a nessuna, tenendo solo le preferenze di suono e animazione
function esciProva() {
  if (!prova) return;
  const { vera, ric } = prova, { anim, musica, effetti, rapido } = S;
  preferenze = { anim, musica, effetti, rapido }; guadagno = clone({ soldi: S.soldi, passi: S.passi, lezioni: S.lezioni, stat: S.stat, presi: S.presi }); prova = null; S = vera; ricomincia = ric && !!vera;
  D = null; giro++; scelta = null; occupato = finito = false;
  if (S) { Object.assign(S, preferenze); salva() }
}
function nuovaPartita(casa) {
  const m = mazzoIniziale(casa), coll = {};
  for (const id of m) coll[id] = (coll[id] || 0) + 1;
  const { rev = 0, anim, musica, effetti, rapido } = S || preferenze || {}; scriviLocale('meridiana-duello', null);
  S = normalizza({ v: 5, rev, anim, musica, effetti, rapido, coll, mazzi: [{ nome: INIZIALI[casa].nome, carte: m }], scelto: 0, base: casa, paga: 1, ...guadagno, soldi: 300 + (guadagno?.soldi || 0) }); guadagno = null; salva();
}

// Premi dell'elenco: quante carte diverse di un'espansione, quante bustine si possono riscuotere
const ottenute = serie => RACCOLTA.filter(c => c.serie === serie && S.coll[c.id]).length;
const daRiscuotere = serie => TAPPE.slice(S.tappe[serie - 1]).filter(([n]) => ottenute(serie) >= n).reduce((t, [, b]) => t + b, 0);
function riscuoti(serie) { const b = daRiscuotere(serie); if (!b) return 0; S.tappe[serie - 1] = TAPPE.filter(([n]) => ottenute(serie) >= n).length; S.omaggi[serie - 1] += b; salva(); return b }
// Copie che non entrano in nessun mazzo: si possono tenere o convertire
const eccesso = id => Math.max(0, (S.coll[id] || 0) - maxCopie(id));
function converti(id, n) { n = Math.min(n, eccesso(id)); if (n < 1) return 0; const v = n * RIMBORSO[DB[id].rar]; S.coll[id] -= n; S.soldi += v; salva(); return v }

/* Trasferimento dei progressi tra la versione dentro Claude e l'app: un testo da copiare e incollare */
const SIGLA = 'MERIDIANA1:';
const comprimi = async (dati, flusso) => new Uint8Array(await new Response(new Blob([dati]).stream().pipeThrough(flusso)).arrayBuffer());
async function esportaProgressi() { const b = await comprimi(new TextEncoder().encode(JSON.stringify(S)), new CompressionStream('deflate-raw')); let t = ''; for (const x of b) t += String.fromCharCode(x); return SIGLA + btoa(t) }
async function leggiProgressi(t) { // null se il testo non è valido
  try { t = t.replace(/\s+/g, ''); const i = t.indexOf(SIGLA); if (i < 0 || t.length > 2e5) return null; const b = Uint8Array.from(atob(t.slice(i + SIGLA.length)), c => c.charCodeAt(0)); return normalizza(JSON.parse(new TextDecoder().decode(await comprimi(b, new DecompressionStream('deflate-raw'))))) } catch { return null }
}
