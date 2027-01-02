// Missioni: tre al giorno e tre alla settimana. I premi arrivano da soli, così non se ne perde nessuno allo scadere.
const PAGA_MISSIONI = { g: { granelli: 60, buste: 1 }, s: { granelli: 200, buste: 3 } };
const possedute = f => RACCOLTA.reduce((n, c) => n + (f(c) ? S.coll[c.id] || 0 : 0), 0);
/* Ogni missione: segno, quante volte al giorno (g) e alla settimana (s), testo. x = varianti possibili (Case, elementi); se = quando si può proporre */
const MISSIONI = {
  vinci: { segno: 'vittorie', g: 2, s: 10, t: n => `Vinci ${n} duelli` },
  gioca: { segno: 'carte', g: 3, s: 15, t: n => `Completa ${n} duelli, anche perdendo` },
  danni: { segno: 'strappo', g: 1500, s: 8000, t: n => `Infliggi ${n} danni` },
  risvegli: { segno: 'aperte', g: 12, s: 60, t: n => `Risveglia ${n} creature` },
  distruggi: { segno: 'estremo', g: 8, s: 40, t: n => `Distruggi ${n} creature nemiche` },
  strategie: { segno: 'tutorial', g: 6, s: 30, t: n => `Gioca ${n} strategie`, se: () => possedute(c => c.tipo === 'strategia') >= 4 },
  insidie: { segno: 'insidie', g: 2, s: 12, t: n => `Attiva ${n} insidie`, se: () => possedute(c => c.tipo === 'insidia') >= 3 },
  casa: { segno: 'ombre', g: 10, s: 50, t: (n, x) => `Gioca ${n} carte della Casa ${CASE[x].nome}`, x: () => CASE.map((_, i) => i).filter(i => possedute(c => c.casa === i && !c.stella) >= 12) },
  elemento: { segno: 'leggende', g: 6, s: 30, t: (n, x) => `Evoca ${n} creature di elemento ${ELEMENTI[x].nome}`, x: () => Object.keys(ELEMENTI).filter(e => possedute(c => c.el === e && !c.stella) >= 8) },
  bustine: { segno: 'mitiche', g: 1, s: 8, t: n => n === 1 ? 'Apri una bustina' : `Apri ${n} bustine` },
  rivali: { segno: 'rivali', s: 4, t: n => `Sconfiggi ${n} rivali diversi` },
  difficile: { segno: 'difficile', s: 3, t: n => `Vinci ${n} duelli a Difficile o Estremo`, se: () => S.stat.vittorie >= 15 },
  unioni: { segno: 'stelle', s: 3, t: n => `Unisci ${n} Costellazioni`, se: () => COSTELLAZIONI.filter(c => S.coll[c.id]).length >= 2 },
  ore: { segno: 'ombre', g: 4, s: 20, t: n => `Accendi ${n} ore del quadrante` },
  disgeli: { segno: 'disgeli', g: 3, s: 15, t: n => `Attiva ${n} effetti Disgelo`, se: () => possedute(c => c.des) >= 4 },
  sogni: { segno: 'sogni', g: 3, s: 15, t: n => `Attiva ${n} effetti Sogno`, se: () => possedute(c => c.sog) >= 4 },
  reperti: { segno: 'reperti', g: 3, s: 15, t: n => `Attiva ${n} effetti Reperto`, se: () => possedute(c => c.rep) >= 4 },
  primi: { segno: 'primi', g: 3, s: 15, t: n => `Attiva ${n} effetti Primo Colpo`, se: () => possedute(c => c.pri) >= 4 },
  boss: { segno: 'boss', s: 2, t: n => `Sconfiggi ${n} boss`, se: () => S.stat.vittorie >= 15 },
  colpo: { segno: 'strappo', s: 1, t: () => 'Infliggi 200 danni in un colpo' }
};
const testoMissione = m => MISSIONI[m.t].t(m.n, m.x);
const giornoDi = (d = new Date()) => Math.floor((d.getTime() - d.getTimezoneOffset() * 6e4) / 864e5); // giorni nell'ora locale
const periodoDi = (tipo, g = giornoDi()) => tipo === 'g' ? g : Math.floor((g + 3) / 7); // le settimane cominciano di lunedì
const bustaDi = (tipo, k) => (tipo === 'g' ? k : k * 4 + 2) % ESPANSIONI.length; // espansione della bustina in premio
function pulisciMissioni(o) {
  const esito = {}, n = v => Math.max(0, Math.floor(Number(v) || 0));
  for (const tipo of ['g', 's']) {
    const p = o?.[tipo]; if (!p || !Number.isInteger(p.k) || !Array.isArray(p.l)) continue;
    const l = p.l.filter(m => m && Object.hasOwn(MISSIONI, m.t) && MISSIONI[m.t][tipo] && (m.t !== 'casa' || CASE[m.x]) && (m.t !== 'elemento' || Object.hasOwn(ELEMENTI, m.x))).slice(0, 3)
      .map(m => ({ t: m.t, n: MISSIONI[m.t][tipo], p: Math.min(n(m.p), MISSIONI[m.t][tipo]), ok: !!m.ok, ...(MISSIONI[m.t].x ? { x: m.x } : {}), ...(m.t === 'rivali' ? { v: (Array.isArray(m.v) ? m.v : []).filter(x => typeof x === 'string').slice(0, 9) } : {}) }));
    if (l.length === 3) esito[tipo] = { k: p.k, l, tutte: !!p.tutte, cambi: n(p.cambi) };
  }
  return esito;
}
function nuovaMissione(tipo, escluse) {
  const l = Object.keys(MISSIONI).filter(t => { const m = MISSIONI[t]; return m[tipo] && !escluse.includes(t) && (!m.se || m.se()) && (!m.x || m.x().length) }), t = l[Math.random() * l.length | 0], d = MISSIONI[t], m = { t, n: d[tipo], p: 0, ok: false };
  if (d.x) { const x = d.x(); m.x = x[Math.random() * x.length | 0] } if (t === 'rivali') m.v = []; return m;
}
// Paga le missioni finite e, se il giorno o la settimana sono cambiati, ne prepara di nuove. Restituisce quello che è stato pagato
function aggiornaMissioni() {
  const pagate = []; if (!S || prova) return pagate; S.missioni ||= {};
  for (const tipo of ['g', 's']) {
    const p = S.missioni[tipo], paga = PAGA_MISSIONI[tipo], k = periodoDi(tipo);
    if (p) {
      for (const m of p.l) if (!m.ok && m.p >= m.n) { m.ok = true; S.soldi += paga.granelli; pagate.push({ m, testo: testoMissione(m), granelli: paga.granelli }) }
      if (!p.tutte && p.l.every(m => m.ok)) { const e = bustaDi(tipo, p.k); p.tutte = true; S.omaggi[e] += paga.buste; pagate.push({ testo: tipo === 'g' ? 'Missioni del giorno completate' : 'Missioni della settimana completate', buste: paga.buste, e }) }
      if (k === p.k || k === p.k - 1) continue; // l'orologio può tornare indietro di poco, per esempio in viaggio
    }
    const vecchie = p ? p.l.map(m => m.t) : [], l = []; for (let i = 0; i < 3; i++) l.push(nuovaMissione(tipo, [...vecchie, ...l.map(m => m.t)]));
    S.missioni[tipo] = { k, l, tutte: false, cambi: 0 };
  }
  return pagate;
}
let avanzate = new Set(); // missioni andate avanti nel duello in corso
function segna(t, n = 1, x) {
  if (!S || prova) return;
  for (const tipo of ['g', 's']) for (const m of S.missioni?.[tipo]?.l || []) {
    if (m.t !== t || m.ok || m.p >= m.n || m.x !== undefined && m.x !== x) continue;
    if (t === 'rivali') { if (m.v.includes(x)) continue; m.v.push(x) }
    m.p = Math.min(m.n, m.p + n); avanzate.add(m);
  }
}
const premiMissione = p => p.granelli ? `+${p.granelli} granelli` : `${n1(p.buste, 'bustina gratuita', 'bustine gratuite')} di ${ESPANSIONI[p.e].nome}`;
function passaMissioni() { // fuori dai duelli: paga, avvisa e salva
  const prima = JSON.stringify(S?.missioni), l = aggiornaMissioni(); if (!S || prova) return; if (l.length) { suona('granelli'); avvisa(l.map(p => `${p.testo}: ${premiMissione(p)}`).join('. ')) }
  if (l.length || prima !== JSON.stringify(S.missioni)) salva();
}
// Dagli eventi del duello: conta solo quello che fa chi gioca
function missioneEvento(e, prima) {
  if (e.t === 'danno' && e.i) { segna('danni', e.n); if (prima.attivo === 0 && e.n >= 200) segna('colpo') }
  if (e.t === 'morte' && e.i) segna('distruggi');
  if (e.i) return;
  if (e.t === 'apre') segna('risvegli');
  if (e.t === 'strategia') segna('strategie');
  if (e.t === 'insidia') segna('insidie');
  if (e.t === 'richiamo' && e.nome === 'Disgelo') segna('disgeli');
  if (e.t === 'richiamo' && e.nome === 'Sogno') segna('sogni');
  if (e.t === 'richiamo' && e.nome === 'Reperto') segna('reperti');
  if (e.t === 'richiamo' && e.nome === 'Primo Colpo') segna('primi');
  if (e.t === 'prova') segna('ore');
  if (e.t === 'unione') segna('unioni');
  if (['evoca', 'strategia', 'insidia', 'arena'].includes(e.t) && !e.presa && DB[e.id]) segna('casa', 1, DB[e.id].casa);
  if (e.t === 'evoca' && DB[e.id]) segna('elemento', 1, DB[e.id].el);
}
// A fine duello, per ogni modalità. rivale.senzaMissioni: il duello non vale come partita né come vittoria
function missioniDuello(vinto) {
  if (!S || prova) return; const lungo = D.G.turno >= 6;
  if (!rivale.senzaMissioni) {
    if (vinto || lungo) segna('gioca');
    if (vinto && (lungo || !rivale.amico)) { segna('vinci'); if (rivale.modo?.t === 'boss') segna('boss'); if (!rivale.amico) segna('rivali', 1, rivale.id); if (livello > 1 && !rivale.amico && !(rivale.tappa >= 0) && !rivale.modo) segna('difficile') }
  }
  const toccate = [...avanzate], pagate = aggiornaMissioni(); avanzate = new Set(); if (!toccate.length) return;
  // Il riepilogo entra nella finestra dell'esito, qualunque modalità l'abbia aperta
  setTimeout(() => {
    const e = finestra.open && $('.esito', finestra); if (!e) return;
    const h = `<ul class="missioniE" aria-label="Missioni">${toccate.map(m => `<li class="${m.ok ? 'si' : ''}"><span>${testoMissione(m)}</span><b>${m.ok ? premiMissione(pagate.find(p => p.m === m) || { granelli: 0, buste: 0, e: 0 }) : `${m.p} di ${m.n}`}</b></li>`).join('')}${pagate.filter(p => p.buste).map(p => `<li class="si"><span>${p.testo}</span><b>${premiMissione(p)}</b></li>`).join('')}</ul>`;
    const t = $('.tasti', e); t ? t.insertAdjacentHTML('beforebegin', h) : e.insertAdjacentHTML('beforeend', h); soldi();
  });
}
function cambiaMissione(i) { // una al giorno
  const p = S.missioni?.g, m = p?.l[i]; if (!m || m.ok || p.cambi) return;
  p.l[i] = nuovaMissione('g', p.l.map(x => x.t)); p.cambi = 1; suona('carta'); salva(); const y = scrollY; VISTE.missioni(); scrollTo(0, y);
}
function mancaA(tipo) { // quanto resta prima delle prossime
  const d = new Date(), fine = new Date(d.getFullYear(), d.getMonth(), d.getDate() + (tipo === 'g' ? 1 : 7 - (d.getDay() + 6) % 7)), ore = Math.ceil((fine - d) / 36e5);
  return ore > 48 ? n1(Math.floor(ore / 24), 'giorno', 'giorni') : ore > 1 ? `${ore} ore` : 'meno di un’ora';
}
const schedeObiettivi = k => `<div class="linguette schedeO" role="group" aria-label="Sezione"><a href="#missioni" ${k === 'missioni' ? 'aria-current="page"' : ''}>Missioni</a><a href="#traguardi" ${k === 'traguardi' ? 'aria-current="page"' : ''}>Traguardi</a></div>`;
function vistaMissioni() {
  if (!S) return vai('gioca'); if (!S.missioni?.g || !S.missioni.s) passaMissioni();
  const blocco = (tipo, nome) => {
    const p = S.missioni[tipo], paga = PAGA_MISSIONI[tipo], fatte = p.l.filter(m => m.ok).length, e = ESPANSIONI[bustaDi(tipo, p.k)];
    return `<h2>${nome}<small>Si rinnovano tra ${mancaA(tipo)}</small></h2><ul>${p.l.map((m, i) => `<li class="${m.ok ? 'fatto' : ''}"><span class="medaglia m${m.ok ? 3 : 0}" aria-hidden="true"><svg viewBox="0 0 24 24"><path fill-rule="evenodd" d="${SEGNI_T[MISSIONI[m.t].segno]}"/></svg></span><div><h3>${testoMissione(m)}</h3><div class="corsaT"><i><u style="width:${m.p / m.n * 100}%"></u></i><small>${m.p} di ${m.n}</small></div></div><div class="premioT">${m.ok ? '<b>Completata</b>' : `<b>+${paga.granelli}</b><small>granelli</small>${tipo === 'g' && !p.cambi ? `<button class="mini" data-cambia-missione="${i}" aria-label="Cambia la missione: ${testoMissione(m)}">Cambia</button>` : ''}`}</div></li>`).join('')}</ul>
      <div class="tutteM ${p.tutte ? 'fatto' : ''}">${segno('busta-' + e.serie, '')}<p><b>${p.tutte ? `Hai ottenuto ${n1(paga.buste, 'bustina', 'bustine')} di ${e.nome}` : `Completale tutte: ${n1(paga.buste, 'bustina', 'bustine')} di ${e.nome}`}</b><small>${fatte} di 3 completate</small></p>${p.tutte && S.omaggi[e.serie - 1] ? '<a class="tasto" href="#bustine">Apri</a>' : ''}</div>`;
  };
  vista.innerHTML = `<section class="traguardi missioni">${schedeObiettivi('missioni')}<h1>Missioni</h1><p>Valgono in tutte le modalità, tranne il tutorial. I premi arrivano da soli.${S.missioni.g.cambi ? '' : ' Ogni giorno puoi cambiare una missione.'}</p>${blocco('g', 'Oggi')}${blocco('s', 'Questa settimana')}</section>`;
}
