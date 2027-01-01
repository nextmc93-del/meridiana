// Motore del duello. campo[0] è la prima linea, campo[1..3] la retrovia; G.arena è l'arena attiva con il suo possessore.
// Una creatura evocata già risvegliata va in prima linea se è vuota; se è in viaggio va sempre nella retrovia. Nei duelli salvati prima può esserci una creatura in viaggio in prima linea: non attacca e non difende. La retrovia è coperta per l'avversario: una creatura si scopre (vista) quando viene attaccata, attacca o passa in prima linea.
// Nessun accesso alla pagina. Ogni azione produce eventi con una copia dello stato, che l'interfaccia anima.
const clone = o => JSON.parse(JSON.stringify(o));
const mescola = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]] } return a };
// Interrompe una mossa quando il giocatore umano deve scegliere se attivare un'insidia
class Domanda { constructor(x) { this.x = x } }
class Duello {
  constructor(G) { this.G = G; G.fase ??= 1; this.ev = []; this.sim = false; this.umano = null; this.attesa = null; this.risposte = []; this.dadi = []; this.iR = this.iD = 0; this.segreti = null; this.nM = 0 }
  static nuovo(mazzoA, mazzoB, primo, vitaB = REGOLE.vita, prepara, cieli = [], rapide = []) { // rapide: nei duelli a distanza ognuno dichiara dove sta la sua creatura rapida, perché l'altro non vede il mazzo. prepara(G, crea): condizioni speciali prima del primo turno. cieli: le Costellazioni dei due giocatori
    let u = 1;
    const P = m => ({ vita: REGOLE.vita, mazzo: mescola([...m]).map(id => ({ u: u++, id })), mano: [], campo: Array(1 + REGOLE.retrovia).fill(null), insidie: [], cimitero: [], usato: {} });
    const d = new Duello({ p: [P(mazzoA), P(mazzoB)], turno: 0, attivo: primo, primo, ora: Math.random() * 4 | 0, arena: null, vince: null });
    for (const p of d.G.p) {
      // Mano iniziale con almeno una creatura rapida, per non restare fermi
      const k = rapide[d.G.p.indexOf(p)] ?? p.mazzo.findIndex(c => DB[c.id].tipo === 'creatura' && DB[c.id].r <= 1);
      if (k > -1) p.mazzo.push(...p.mazzo.splice(k, 1));
      const n = REGOLE.manoIniziale + (p === d.G.p[primo] ? REGOLE.extraPrimo : 0);
      for (let i = 0; i < n; i++) p.mano.push(p.mazzo.pop());
    }
    for (const [i, p] of d.G.p.entries()) { p.sabbia = REGOLE.sabbiaInizio[+(i !== primo)]; p.quadrante = [0, 0, 0, 0] }
    d.G.p[1].vita = vitaB; d.G.p.forEach((p, i) => { p.cielo = (cieli[i] || []).map(id => ({ u: u++, id })) });
    prepara?.(d.G, id => ({ u: u++, id }));
    d.inizioTurno(primo);
    return d;
  }
  // Mosse con scelte: la mossa si ferma alla domanda e, dopo la risposta, si ripete dall'inizio con le stesse risposte e lo stesso caso.
  // In ev restano solo gli eventi non ancora mostrati.
  muovi(m) { this.base = clone(this.G); this.mossa = m; this.risposte = []; this.dadi = []; this.nM++; this.visti = 0; this.ripeti() }
  rispondi(u) { this.risposte.push(u); this.ripeti() }
  annulla() { if (this.attesa) { this.G = this.base; this.attesa = null; this.ev = [] } }
  ripeti() {
    this.G = clone(this.base); this.ev = []; this.attesa = null; this.iR = this.iD = 0;
    try { this.esito = this.fai(this.mossa) } catch (e) { if (!(e instanceof Domanda)) throw e; this.attesa = e.x }
    let fino = this.ev.length;
    // Su un attacco si chiede prima di mostrare il colpo, perché l'insidia può fermarlo
    if (['attack', 'direct'].includes(this.attesa?.when)) fino = Math.max(this.visti, this.ev.map(e => e.t).lastIndexOf('attacco'));
    this.ev = this.ev.slice(this.visti, fino); this.visti = fino;
  }
  caso() { if (this.segreti) return this.segreti.sorte(this.nM, this.iD++); return this.iD < this.dadi.length ? this.dadi[this.iD++] : (this.iD++, this.dadi.push(Math.random()), this.dadi.at(-1)) }
  emit(t, x = {}) { if (!this.sim) this.ev.push({ t, ...x, s: clone(this.G) }) }
  // Duelli a distanza: le carte nascoste dell'altro hanno un id che comincia con "?". Quando servono davvero si mostrano: le mie si annotano
  // per inviarle, le sue si leggono tra quelle ricevute; se manca, la mossa si ferma finché arriva. "meta" chiede solo tipo, viaggio e Casa
  vedi(c, meta) {
    const z = this.segreti; if (!z || !c) return c;
    if (z.mia(c.u)) { z.mostra(c.u, meta ? parziale(c.id) : c.id); return c }
    if (meta ? c.id.length > 1 : c.id[0] !== '?') return c;
    const id = z.noti[c.u]; if (!id || !meta && id[0] === '?') throw new Domanda({ i: 1, when: 'carta', u: c.u });
    c.id = id; return c;
  }
  nome(o) { return DB[o.id].nome }
  aperte(i) { return this.G.p[i].campo.filter(c => c && !c.sig) }
  sigillate(i) { return this.G.p[i].campo.filter(c => c && c.sig) }
  forza(c, contro) { return forzaDi(this.G, c, contro) }
  vigore(c) { return vigoreDi(this.G, c) }
  postoLibero(i) { const k = this.G.p[i].campo.indexOf(null, 1); return k < 0 ? null : k }
  mia(i) { return this.G.arena?.i === i }
  dove(u) { for (const i of [0, 1]) { const k = this.G.p[i].campo.findIndex(c => c && c.u === u); if (k > -1) return [i, k] } return null }

  // Leggi, prove e Clessidra non valgono nelle lezioni del tutorial (G.semplice)
  legge(h) { return this.G.ora === h && !this.G.semplice }
  viaggio(i, id, off) { return viaggioDi(this.G, i, id, off) }
  compi(i, h) { // la prova dell'ora h, compiuta dal giocatore i
    const q = this.G.p[i].quadrante ||= [0, 0, 0, 0]; if (!this.legge(h) || q[h] || this.G.vince !== null) return;
    q[h] = 1; this.emit('prova', { i, ora: h });
  }
  piena(i) { return oreAccese(this.G, i) >= REGOLE.oreMeridiana }
  inizioTurno(i) {
    const G = this.G, p = G.p[i];
    G.turno++; G.attivo = i; G.fase = 0;
    if (G.turno > 1 && i !== G.primo) this.cambiaOra((G.ora + 1) % 4);
    p.usato = {}; if (!G.semplice) p.sabbia = Math.min(REGOLE.sabbiaMax, (p.sabbia || 0) + REGOLE.sabbiaTurno);
    if (G.turno === 2) p.doppia = true; else delete p.doppia; // chi gioca secondo evoca due creature al primo turno, la seconda con viaggio 0 o 1
    for (const c of p.campo) if (c) { c.stanca = c.nuova = c.colpito = c.ancora = false }
    this.emit('turno', { i });
    this.sogni(i);
    this.rintocca(i, this.sigillate(i), c => (DB[c.id].casa === G.ora ? 2 : 1) + (G.arena && DB[G.arena.id].tutti.rintocco || 0));
    this.reperto(i);
    this.pesca(i, 1);
    if (this.mia(i)) this.attiva(i, 'dom', 'Dominio');
    this.attiva(i, 'start', 'Carica');
    this.poteri(i, 'inizio');
    for (const a in ARCHETIPI) if (ARCHETIPI[a].inizio) this.legame(i, a, 'inizio');
    this.passa(1);
  }
  passa(f) { if (this.G.vince !== null) return; this.G.fase = f; this.emit('fase', { i: this.G.attivo, f }) }
  // La prossima fase in cui c'è qualcosa da fare; 4 è il Riposo
  prossimaFase() { const G = this.G, ora = G.fase; let f = ora + 1; for (; f < 4; f++) { G.fase = f; if (this.mosse().length) break } G.fase = ora; return Math.min(f, 4) }
  // Fa scattare un tipo di effetto su tutte le creature risvegliate di un giocatore
  attiva(i, k, nome) {
    const G = this.G;
    for (const c of this.aperte(i)) if (DB[c.id][k] && this.dove(c.u) && G.vince === null) { this.emit('richiamo', { u: c.u, i, id: c.id, nome }); this.fx(DB[c.id][k], i, { self: c }) }
  }
  // Il Legame di un archetipo: vale con almeno due sue creature risvegliate. Quelli costanti stanno in bonus()
  // Legami che scattano per qualunque creatura del giocatore; prima = archetipi già attivi quando è cominciato l'evento
  legami(i, quando, c, prima) { for (const a in ARCHETIPI) if (ARCHETIPI[a][quando] && this.G.vince === null) prima ? prima.includes(a) && (this.emit('legame', { i, arc: a }), this.fx(ARCHETIPI[a][quando], i, {})) : this.legame(i, a, quando, { self: c }) }
  // Poteri delle modalità speciali (modi.js): G.p[i].poteri è un elenco di id. Con "volte" un potere ha un limite per turno
  poteri(i, quando, x = {}) {
    const p = this.G.p[i]; if (!p.poteri) return;
    for (const id of [...p.poteri]) {
      const w = POTERI[id]; if (!w[quando] || this.G.vince !== null || !p.poteri.includes(id)) continue;
      if (w.volte) { const k = (p.usato.poteri ||= {}); if ((k[id] || 0) >= w.volte) continue; k[id] = (k[id] || 0) + 1 }
      this.emit('potere', { i, pot: id, u: x.self && this.dove(x.self.u) ? x.self.u : undefined }); this.fx(w[quando], i, x);
    }
  }
  // Un boss cambia fase quando la sua Vita scende a una soglia: poteri nuovi, un effetto immediato e a volte creature o un'ora che non cambia
  nuovaFase(i) {
    const G = this.G, p = G.p[i], f = BOSS[p.boss].fasi[++p.fase]; p.poteri = [...f.poteri]; delete G.fissa;
    this.emit('faseBoss', { i, fase: p.fase });
    if (f.fissa !== undefined) { this.cambiaOra(f.fissa); G.fissa = f.fissa }
    let u = Math.max(0, ...G.p.flatMap(q => [...q.mazzo, ...q.mano, ...q.cimitero, ...q.insidie, ...(q.cielo || []), ...q.campo.filter(Boolean)].map(c => c.u)), G.arena?.u || 0);
    for (const id of f.campo || []) { const k = p.campo[0] ? this.postoLibero(i) : 0; if (k === null || G.vince !== null) break; const c = unita({ u: ++u, id }); c.vista = true; p.campo[k] = c; this.apri(i, c) }
    if (f.fx) this.fx(f.fx, i, {});
  }
  attivi(i, quando) { return Object.keys(ARCHETIPI).filter(a => ARCHETIPI[a][quando] && legameAttivo(this.G, i, a)) }
  legame(i, a, quando, x = {}) { if (this.G.vince !== null || !a || !ARCHETIPI[a][quando] || !legameAttivo(this.G, i, a)) return; this.emit('legame', { i, arc: a, u: x.self?.u }); this.fx(ARCHETIPI[a][quando], i, x) }
  cambiaOra(ora, x = {}) {
    if (this.G.fissa !== undefined) return; // in alcuni duelli della storia l'ora non cambia mai
    const G = this.G, cambia = ora !== G.ora; G.ora = ora; this.emit('ora', { ora, ...x });
    if (!cambia) return;
    for (const i of [G.attivo, 1 - G.attivo]) for (const c of this.aperte(i)) if (DB[c.id].casa === ora && DB[c.id].hora && this.dove(c.u) && G.vince === null) { this.emit('richiamo', { u: c.u, i, id: c.id, nome: 'Richiamo' }); this.fx(DB[c.id].hora, i, { self: c }) }
    for (const i of [G.attivo, 1 - G.attivo]) this.attiva(i, 'ombra', 'Marea');
    for (const i of [G.attivo, 1 - G.attivo]) this.poteri(i, 'ora');
  }
  // Toglie rintocchi a più creature insieme: prima si risvegliano tutte, poi scattano i loro effetti, nello stesso ordine
  rintocca(i, l, n) {
    if (this.G.vince !== null) return;
    const sveglie = l.filter(c => c.sig && c.sig <= n(c)), insieme = sveglie.length > 1;
    for (const c of l) if (c.sig) { c.sig = Math.max(0, c.sig - n(c)); if (c.sig) this.emit('rintocco', { u: c.u }); else this.sveglia(i, c, insieme) }
    for (const c of sveglie) if (this.G.vince === null && this.dove(c.u) && !c.sig) this.risveglio(i, c, insieme); // l'effetto di un'altra può averla tolta dal campo o rimessa in viaggio
  }
  apri(i, c) { this.sveglia(i, c); this.risveglio(i, c) }
  sveglia(i, c, insieme) { this.vedi(c); c.sig = 0; this.emit('apre', { u: c.u, i, id: c.id, ...(insieme ? { insieme } : {}) }) }
  risveglio(i, c, insieme) {
    this.compi(i, 0);
    if (DB[c.id].open) { if (insieme) this.emit('richiamo', { u: c.u, i, id: c.id, nome: 'Risveglio' }); this.fx(DB[c.id].open, i, { self: c }) }
    if (this.dove(c.u)) this.legami(i, 'risveglio', c);
    if (this.dove(c.u)) this.poteri(i, 'risveglio', { self: c });
    if (this.dove(c.u)) this.insidia(1 - i, 'open', c);
  }
  pesca(i, n) {
    const p = this.G.p[i];
    while (n-- > 0 && this.G.vince === null) {
      if (!p.mazzo.length && this.G.rimescola) this.rimescola(i);
      if (!p.mazzo.length) { p.fatica = (p.fatica || 0) + REGOLE.fatica; this.danno(i, p.fatica); continue }
      const c = p.mazzo.pop();
      // Con la mano piena la carta va al cimitero: così il mazzo si esaurisce sempre e il duello finisce
      if (p.mano.length >= REGOLE.manoMassima) { this.vedi(c); p.cimitero.push(c); this.emit('scarta', { i, id: c.id }); continue }
      p.mano.push(c); this.emit('pesca', { i, u: c.u });
    }
  }
  // Spedizione e draft: i mazzi sono piccoli, quindi quando finiscono il cimitero torna nel mazzo e si paga la fatica
  rimescola(i) {
    const p = this.G.p[i], torna = p.cimitero.filter(c => !DB[c.id].stella); if (!torna.length) return;
    p.cimitero = p.cimitero.filter(c => DB[c.id].stella); for (let k = torna.length - 1; k > 0; k--) { const j = this.caso() * (k + 1) | 0;[torna[k], torna[j]] = [torna[j], torna[k]] }
    p.mazzo = torna.map(c => ({ u: c.u, id: c.id })); this.emit('rimescola', { i }); p.fatica = (p.fatica || 0) + REGOLE.fatica; this.danno(i, p.fatica);
  }
  danno(i, n) {
    if (this.G.vince !== null || n <= 0) return 0;
    // Il colpo che porta un boss a una nuova fase si ferma alla soglia: nessuna fase si può saltare
    const p = this.G.p[i], f = p.boss && BOSS[p.boss].fasi[p.fase + 1], soglia = f ? Math.round(f.soglia * p.vitaMax) : 0, scatta = f && p.vita - n <= soglia;
    if (scatta) n = Math.max(0, p.vita - soglia);
    p.vita = Math.max(0, p.vita - n);
    if (!p.vita) this.G.vince = 1 - i;
    this.emit('danno', { i, n }); if (scatta) this.nuovaFase(i); return n;
  }
  cura(i, n) { const p = this.G.p[i]; if (this.G.vince !== null) return; p.vita = Math.min(p.vitaMax || REGOLE.vita + 2000, p.vita + n); this.emit('cura', { i, n }) }
  distruggi(c) {
    const w = this.dove(c.u); if (!w) return;
    this.vedi(c); const [i, k] = w, chiusa = c.sig > 0;
    if (c.scudo && !chiusa) { c.scudo = false; this.emit('scudo', { u: c.u, id: c.id }); return }
    const legata = !chiusa && legameAttivo(this.G, i, DB[c.id].arc) && ARCHETIPI[DB[c.id].arc].morte;
    this.G.p[i].campo[k] = null;
    const o = { u: c.u, id: c.id }; this.G.p[i].cimitero.push(o);
    this.emit('morte', { u: c.u, i, k, id: c.id }); this.compi(1 - i, 1); this.compi(i, 3);
    if (this.legge(3) && this.G.p[i].lutto !== this.G.turno && this.G.p[i].mazzo.length) { this.G.p[i].lutto = this.G.turno; this.emit('legge', { i, ora: 3 }); this.pesca(i, 1) }
    if (chiusa) return;
    if (legata) { this.emit('legame', { i, arc: DB[c.id].arc }); this.fx(legata, i, {}) }
    if (DB[c.id].death) { this.emit('richiamo', { u: c.u, i, id: c.id, nome: 'Quando viene distrutta' }); this.fx(DB[c.id].death, i, { self: o }) }
    this.poteri(i, 'morte', { self: o });
    this.insidia(i, 'death', c);
  }
  rimanda(c) {
    const w = this.dove(c.u); if (!w) return;
    const p = this.G.p[w[0]], prima = c.sig ? [] : this.attivi(w[0], 'rientro'); p.campo[w[1]] = null;
    if (DB[c.id].stella) (p.cielo ||= []).push({ u: c.u, id: c.id }); // una Costellazione torna nel Firmamento, non in mano
    else (p.mano.length < REGOLE.manoMassima ? p.mano : p.cimitero).push({ u: c.u, id: c.id });
    this.emit('rimanda', { u: c.u, id: c.id, i: w[0] }); this.legami(w[0], 'rientro', c, prima); this.miraggio(c, w[0]);
  }
  // Miraggio: la creatura lascia il campo tornando in mano oppure come offerta
  miraggio(o, i) { if (DB[o.id].mir && this.G.vince === null) { this.emit('richiamo', { u: o.u, i, id: o.id, nome: 'Miraggio' }); this.fx(DB[o.id].mir, i, { self: { u: o.u, id: o.id } }) } }
  // Radici: alla fine del turno, per le creature risvegliate che non hanno attaccato
  radici(i, tutte) { for (const c of this.aperte(i)) if (DB[c.id].rad && (tutte || !c.colpito) && this.dove(c.u) && this.G.vince === null) { this.emit('richiamo', { u: c.u, i, id: c.id, nome: 'Radici' }); this.fx(DB[c.id].rad, i, { self: c }) } }
  // Sogno: agisce mentre la creatura è ancora in viaggio, e la scopre
  sogni(i) { for (const c of this.sigillate(i)) { if (this.G.vince !== null) return; if (this.sogna(c) && this.dove(c.u) && c.sig) { this.vedi(c); c.vista = true; this.emit('richiamo', { u: c.u, i, id: c.id, nome: 'Sogno' }); this.fx(DB[c.id].sog, i, { self: c }) } } }
  sogna(c) { return !!DB[c.id].sog }
  // Disgelo: il primo potere della clessidra usato nel turno, dopo il suo effetto
  disgelo(i) { this.attiva(i, 'des', 'Disgelo') }
  potereUsato(i) { const p = this.G.p[i]; if (p.usato.disgelo || this.G.vince !== null) return; p.usato.disgelo = true; this.disgelo(i); this.legami(i, 'potere') }
  // Reperto: agisce dal cimitero, solo l'ultima creatura che ci è finita
  reperto(i) { const o = this.G.p[i].cimitero[this.ultimaCaduta(i)]; if (!o || !DB[o.id].rep || this.G.vince !== null) return; this.emit('richiamo', { u: o.u, i, id: o.id, nome: 'Reperto' }); this.fx(DB[o.id].rep, i, { self: { u: o.u, id: o.id } }) }
  // Primo Colpo: il primo attacco dopo il risveglio. c.sferrato si azzera con rinfodera, tornando in viaggio o lasciando il campo
  primoColpo(c, i) { if (!DB[c.id].pri || c.sferrato || this.G.vince !== null) return; c.sferrato = true; this.emit('richiamo', { u: c.u, i, id: c.id, nome: 'Primo Colpo' }); this.fx(DB[c.id].pri, i, { self: c }) }
  // Congiunzione: vale per le creature unite e per quelle già risvegliate in campo, non per la Costellazione appena formata
  congiunzione(i, usate, nuova) {
    for (const c of [...usate, ...this.aperte(i).filter(c => c.u !== nuova)]) if (DB[c.id].cong && this.G.vince === null && (usate.includes(c) || this.dove(c.u))) { this.emit('richiamo', { u: c.u, i, id: c.id, nome: 'Congiunzione' }); this.fx(DB[c.id].cong, i, { self: c }) }
  }
  // Un'insidia è adatta alla situazione solo se avrebbe effetto
  serve(id, i, ctx) {
    return DB[id].fx.some(([op, a, b]) => op === 'self' ? false : op === 'hit' ? this.bersagli(a, i, { ctx }).some(s => this.vigore(s) <= b)
      : op === 'tick' ? this.sigillate(i).length > 0 : op === 'revive' ? (this.postoLibero(i) !== null || !this.G.p[i].campo[0]) && this.G.p[i].cimitero.some(o => DB[o.id].tipo === 'creatura' && !DB[o.id].stella && DB[o.id].r <= a)
      : ['buff', 'reseal', 'bounce'].includes(op) ? this.bersagli(a, i, { ctx }).length > 0 : true);
  }
  // Le insidie si usano in ogni fase di entrambi i turni, una per evento. Nel proprio turno valgono solo quelle preparate in un turno precedente
  insidia(i, when, ctx, tg) {
    const G = this.G, p = G.p[i]; if (G.vince !== null) return {};
    const pronte = p.insidie.filter(c => c.t !== G.turno), adatte = pronte.filter(c => DB[c.id].when === when && this.serve(c.id, i, ctx)); let c = adatte[0];
    if (this.segreti ? !pronte.length : !c) return {};
    // A distanza si chiede sempre a chi ha insidie coperte, anche se nessuna è adatta: così l'altro non ne ricava nulla
    if ((this.segreti || this.umano === i) && !this.sim) {
      if (this.iR >= this.risposte.length) throw new Domanda({ i, when, carte: adatte.map(c => ({ u: c.u, id: c.id })), u: ctx.u, id: ctx.id, tg, forza: ['attack', 'direct'].includes(when) ? this.forza(ctx, tg && tg !== 'rivale' ? this.G.p[i].campo.find(c => c?.u === tg) : undefined) : 0 });
      const r = this.risposte[this.iR++]; if (!r) return {};
      c = pronte.find(c => c.u === r); this.vedi(c); if (!c || DB[c.id].when !== when || !this.serve(c.id, i, ctx)) throw new Error('insidia');
    }
    p.insidie.splice(p.insidie.indexOf(c), 1); p.cimitero.push({ u: c.u, id: c.id });
    this.emit('insidia', { i, id: c.id }); this.compi(i, 2);
    const x = { ctx }; this.fx(DB[c.id].fx, i, x); this.poteri(i, 'insidia'); return x;
  }
  // Una combattente che torna in viaggio rientra nella retrovia; senza posto, torna in mano
  arretra(c) { const w = this.dove(c.u); if (!w || w[1]) return true; const k = this.postoLibero(w[0]); if (k === null) { this.rimanda(c); return false } const f = this.G.p[w[0]].campo; f[k] = c; f[0] = null; return true }
  togliArena() { const a = this.G.arena; if (!a) return; this.G.p[a.i0].cimitero.push({ u: a.u, id: a.id }); this.G.arena = null }
  bersagli(s, i, x) {
    const vivo = c => c && this.dove(c.u) ? [this.G.p[this.dove(c.u)[0]].campo[this.dove(c.u)[1]]] : [];
    const e = this.aperte(1 - i), val = c => this.forza(c) + this.vigore(c);
    if (s === 'T') return vivo({ u: x.tg });
    if (s === 'self') return vivo(x.self);
    if (s === 'ctx') return vivo(x.ctx);
    if (s === 'aAll') return this.aperte(i);
    if (s === 'eAll') return e;
    if (s === 'aWeak') return this.aperte(i).filter(c => c.u !== x.self?.u).sort((a, b) => this.vigore(a) - this.vigore(b)).slice(0, 1);
    if (s === 'eWeak') return e.sort((a, b) => this.vigore(a) - this.vigore(b)).slice(0, 1);
    if (s === 'eStrong') return e.sort((a, b) => val(b) - val(a)).slice(0, 1);
    return [];
  }
  fx(list, i, x) {
    const G = this.G;
    for (const [op, a, b, c] of list) {
      if (G.vince !== null) return;
      if (a === 'T' && (op === 'tick' || op === 'delay')) { const l = this.bersagli('T', i, x).filter(s => s.sig); if (op === 'tick') this.rintocca(i, l, () => b); else for (const s of l) { s.sig = Math.min(5, s.sig + b); this.emit('ritardo', { u: s.u }) } }
      else if (op === 'sfratta') { if (G.arena) { const a = G.arena; this.togliArena(); this.emit('arenaVia', { id: a.id, i: a.i }) } }
      else if (op === 'conquista') { if (G.arena && G.arena.i !== i) { G.arena.i = i; this.emit('arena', { i, id: G.arena.id, presa: true }) } }
      else if (op === 'ancora') { const c = G.p[i].campo[0]; if (c && !c.nuova && !c.sig) { c.ancora = true; this.emit('potenzia', { u: c.u, su: true, ancora: true }) } }
      else if (op === 'svela') { for (const s of this.aperte(i)) if (this.dove(s.u)) this.scopri(s, i) }
      else if (op === 'copri') { for (const s of a === 'self' ? this.bersagli('self', i, x) : this.aperte(i)) if (this.dove(s.u)[1] && s.vista) { s.vista = false; this.emit('copre', { u: s.u, i }) } }
      else if (op === 'radici') this.radici(i, true);
      else if (op === 'disgelo') this.disgelo(i);
      else if (op === 'sogni') this.sogni(i);
      else if (op === 'reperto') this.reperto(i);
      else if (op === 'rinfodera') { for (const c of this.aperte(i)) if (c.sferrato) { c.sferrato = false; this.emit('potenzia', { u: c.u, su: true }) } }
      else if (op === 'extra') G.p[i].usato.extra = true;
      else if (op === 'dmg') this.danno(1 - i, a);
      else if (op === 'self') this.danno(i, a);
      else if (op === 'heal') this.cura(i, a);
      else if (op === 'draw') this.pesca(i, a);
      else if (op === 'sabbia') { const p = G.p[i]; if (!G.semplice) { p.sabbia = Math.min(REGOLE.sabbiaMax, (p.sabbia || 0) + a); this.emit('sabbia', { i, dono: a }) } }
      else if (op === 'stop') x.stop = true;
      else if (op === 'hour' || op === 'push') this.cambiaOra(op === 'hour' ? a : (G.ora + a) % 4, { i, spinta: true });
      else if (op === 'tick') this.rintocca(i, this.sigillate(i), () => a);
      else if (op === 'delay') for (const s of this.sigillate(1 - i)) { s.sig = Math.min(5, s.sig + a); this.emit('ritardo', { u: s.u }) }
      else if (op === 'discard') { const m = G.p[1 - i].mano; if (m.length) { const [s] = m.splice(this.caso() * m.length | 0, 1); this.vedi(s); G.p[1 - i].cimitero.push(s); this.emit('scarta', { i: 1 - i, id: s.id }) } }
      else if (op === 'selfhand') { const p = G.p[i], k = p.cimitero.findIndex(o => o.u === x.self.u); if (k > -1 && p.mano.length < REGOLE.manoMassima) { p.mano.push(...p.cimitero.splice(k, 1)); this.emit('ritorna', { i, id: x.self.id }); this.miraggio(x.self, i) } }
      else if (op === 'revive') {
        const p = G.p[i], k = this.postoLibero(i) ?? (p.campo[0] ? null : 0);
        const o = p.cimitero.filter(o => DB[o.id].tipo === 'creatura' && !DB[o.id].stella && DB[o.id].r <= a && o.u !== x.self?.u).sort((m, n) => DB[n.id].f + DB[n.id].t - DB[m.id].f - DB[m.id].t)[0];
        if (o && k !== null) { p.cimitero.splice(p.cimitero.indexOf(o), 1); const n = unita(o); n.nuova = true; p.campo[k] = n; if (!k) n.vista = true; this.apri(i, n) }
      }
      else for (const s of this.bersagli(a, i, x)) {
        if (op === 'buff') { s.bf += b; s.bt += c; this.emit('potenzia', { u: s.u, su: b > 0 || !b && c > 0, f: b, vg: c }) }
        else if (op === 'temp') { s.tf += b; this.emit('potenzia', { u: s.u, su: b >= 0, f: b }) }
        else if (op === 'shield') { s.scudo = true; this.emit('scudato', { u: s.u }) }
        else if (op === 'kill') this.distruggi(s);
        else if (op === 'hit') { if (this.vigore(s) <= b) this.distruggi(s) }
        else if (op === 'bounce') this.rimanda(s);
        else if (op === 'reseal') { if (!this.arretra(s)) continue; s.sig = b; s.bf = s.bt = s.tf = 0; s.scudo = s.sferrato = false; this.emit('ritardo', { u: s.u }) }
      }
    }
  }
  // Bersagli validi per una creatura che attacca: elenco di u, più 'rivale'
  puoAttaccare(c) {
    const G = this.G, i = G.attivo, n = G.p[1 - i].campo, davanti = n[0]?.sig ? null : n[0], k = G.p[i].campo.indexOf(c);
    if (G.turno === 1 || !c || k < 0 || c.sig || c.stanca || c.nuova) return [];
    const u = l => l.map(e => e.u), elusiva = DB[c.id].kw === 'elusiva', guardia = e => DB[e.id].kw === 'guardia';
    const dietro = n.slice(1).filter(e => e && !e.sig), guardie = dietro.filter(e => e.vista && guardia(e)); // di una Guardia coperta non si sa nulla finché non si rivela
    // Dalla retrovia si colpiscono solo creature: prima la retrovia, poi la prima linea. Il rivale lo colpiscono solo la combattente e le Elusive
    if (k) return guardie.length ? u(guardie) : [...(dietro.length ? u(dietro) : davanti ? [davanti.u] : []), ...(elusiva && !(davanti && guardia(davanti)) ? ['rivale'] : [])];
    // Difende la prima linea; se è vuota, le risvegliate della retrovia, Guardie per prime. Senza difese si colpisce il rivale
    if (davanti && (!elusiva || guardia(davanti))) return [davanti.u];
    if (guardie.length) return [...(davanti ? [davanti.u] : []), ...u(guardie)];
    const difese = davanti ? [davanti] : dietro;
    return elusiva || !difese.length ? [...u(difese), 'rivale'] : u(difese);
  }
  scopri(c, i) { if (c.vista) return; this.vedi(c); c.vista = true; this.emit('scopri', { u: c.u, i, id: c.id }); this.maschera(c, i) }
  // Maschera: la creatura era coperta e viene scoperta
  maschera(c, i) { this.legami(i, 'scoperta', c); if (DB[c.id].masc && !c.sig && this.G.vince === null) { this.emit('richiamo', { u: c.u, i, id: c.id, nome: 'Maschera' }); this.fx(DB[c.id].masc, i, { self: c }) } }
  attacca(u, tg) {
    const i = this.G.attivo, c = this.G.p[i].campo.find(c => c && c.u === u);
    if (c !== this.G.p[i].campo[0]) this.scopri(c, i);
    // Una Guardia coperta si rivela e riceve il colpo al posto di chi era stato scelto
    const difesa = this.G.p[1 - i].campo, scelto = difesa.find(e => e?.u === tg);
    if (tg === 'rivale' || scelto !== difesa[0]) {
      const g = scelto && DB[scelto.id].kw === 'guardia' ? null : difesa.find((e, k) => k && e && !e.sig && !e.vista && DB[e.id].kw === 'guardia');
      if (g) { tg = g.u; this.scopri(g, 1 - i); this.emit('guardia', { u: g.u, i: 1 - i, id: g.id }) } else if (scelto) this.scopri(scelto, 1 - i);
    }
    // Una Maschera può aver fermato l'attacco: chi attacca o il bersaglio non sono più in campo
    if (this.G.vince !== null || !this.dove(u) || c.sig) return;
    if (tg !== 'rivale' && (!this.dove(tg) || difesa.find(e => e?.u === tg)?.sig)) { c.stanca = DB[c.id].kw !== 'furia' || !!c.colpito; c.colpito = true; return }
    c.stanca = DB[c.id].kw !== 'furia' || !!c.colpito; c.colpito = true;
    if (c.stanca && c.ancora) c.stanca = c.ancora = false; // attacco in più concesso da una carta
    this.emit('attacco', { u, tg, i });
    if (this.legge(1)) { this.emit('legge', { i, ora: 1, u }); this.danno(1 - i, REGOLE.zenit); if (this.G.vince !== null) return }
    this.primoColpo(c, i);
    if (DB[c.id].atk && this.dove(u) && this.G.vince === null) { this.emit('richiamo', { u, i, id: c.id, nome: 'Quando attacca' }); this.fx(DB[c.id].atk, i, { self: c }) }
    const arc = DB[c.id].arc; this.legame(i, arc, 'attacco', { self: c }); if (this.dove(u)) this.poteri(i, 'attacco', { self: c });
    const bers = tg !== 'rivale' && this.dove(tg) && difesa.find(e => e?.u === tg); if (bers) this.legame(1 - i, DB[bers.id].arc, 'difesa', { self: bers, ctx: c });
    if (this.G.vince !== null) return;
    const x = this.insidia(1 - i, tg === 'rivale' ? 'direct' : 'attack', c, tg);
    if (x.stop || !this.dove(u) || this.G.vince !== null) return;
    const colpisci = n => { const d = this.danno(1 - i, n); if (d && DB[c.id].kw === 'vampira') this.cura(i, d); const p = this.G.p[i]; if (d && arc && ARCHETIPI[arc].danni && !p.usato.bottino && legameAttivo(this.G, i, arc)) { p.usato.bottino = true; this.legame(i, arc, 'danni', { self: c }) } };
    if (tg === 'rivale') return colpisci(this.forza(c));
    const w = this.dove(tg); if (!w) return;
    const e = this.G.p[w[0]].campo[w[1]], F = this.forza(c, e), T = this.vigore(e);
    // Conta solo la Forza di chi attacca contro il Vigore di chi difende: la creatura che attacca resta in campo, salvo Veleno
    const muoreE = F >= T || DB[c.id].kw === 'veleno', muoreC = DB[e.id].kw === 'veleno';
    if (F > T) colpisci(F - T);
    else if (F < T) { this.emit('resiste', { u: e.u, i: 1 - i, id: e.id }); this.danno(i, T - F) } // la differenza ricade su chi attacca
    if (muoreE) { this.distruggi(e); if (!this.dove(e.u) && this.dove(c.u)) this.legame(i, arc, 'preda', { self: c }) }
    if (muoreC) this.distruggi(c);
  }
  // Le creature da unire per formare una Costellazione: un gruppo per ogni scelta diversa, le più deboli per prime
  unioni(i, id) {
    const c = DB[id]; if (!c.unione) return []; const ap = this.G.p[i].campo.filter(Boolean), val = x => (this.forza(x) || DB[x.id].f) + this.vigore(x) - x.sig * 40, visti = new Set(), esiti = [];
    const cerca = (k, presi) => {
      if (k === c.unione.length) { const m = presi.map(x => x.u).sort((a, b) => a - b).join(); if (!visti.has(m)) { visti.add(m); esiti.push({ m, v: presi.reduce((t, x) => t + val(x), 0) }) } return }
      for (const x of ap) if (!presi.includes(x) && vaBene(c.unione[k], x.id)) cerca(k + 1, [...presi, x]);
    };
    if (ap.length >= c.unione.length) cerca(0, []);
    return esiti.sort((a, b) => a.v - b.v).map(e => e.m);
  }
  // Tutte le mosse legali del giocatore attivo nella fase in corso
  mosse() {
    const G = this.G, i = G.attivo, p = G.p[i], m = [], schieramento = G.fase === 1;
    if (G.vince !== null) return m;
    const dietro = this.postoLibero(i) !== null, ap = this.aperte(i), no = k => p.usato.no?.includes(k);
    const bersagli = n => n ? { ally: ap, enemy: this.aperte(1 - i), sigillata: this.sigillate(i), nemsig: this.sigillate(1 - i) }[n].map(o => o.u) : [undefined];
    for (const h of p.mano) {
      const c = DB[h.id];
      if (schieramento && c.tipo === 'creatura' && !no('evoca') && (!p.usato.creatura || p.usato.extra) && !(p.usato.prima && c.r > 1)) {
        const v = this.viaggio(i, h.id);
        if (dietro || !v && !p.campo[0]) m.push({ a: 'evoca', h: h.u });
        if (v > 0) for (const o of ap) if (dietro || o !== p.campo[0] || !this.viaggio(i, h.id, true)) m.push({ a: 'evoca', h: h.u, off: o.u });
      }
      if (G.fase === 3 && c.tipo === 'insidia' && !no('insidie') && p.insidie.length < REGOLE.postiInsidie) m.push({ a: 'prepara', h: h.u });
      if (schieramento && c.tipo === 'arena' && !p.usato.arena && !(G.arena?.id === h.id && G.arena.i === i)) m.push({ a: 'arena', h: h.u });
      // Una rinuncia vale per tutto il turno: la carta non si può usare se quell'azione è già stata fatta
      if (schieramento && c.tipo === 'strategia' && (+p.usato.strategia || 0) < (this.legge(2) ? 2 : 1) + haPotere(p, 'strategie') && !c.no?.some(k => p.usato.fatto?.includes(k)) && (c.fx?.[0][0] !== 'conquista' || G.arena)) {
        (c.scelte || [c]).forEach((x, s) => { for (const tg of bersagli(x.need)) m.push({ a: 'strategia', h: h.u, ...(c.scelte ? { s } : {}), ...(tg ? { tg } : {}) }) });
      }
    }
    // Unione: una per turno, non consuma l'evocazione, ma chi rinuncia a evocare rinuncia anche a questa
    if (schieramento && !p.usato.unione && !no('evoca')) for (const h of p.cielo || []) for (const mat of this.unioni(i, h.id)) m.push({ a: 'unisci', c: h.u, mat });
    if (schieramento && !p.usato.schiera) for (const c of p.campo.slice(1)) if (c && !c.sig) m.push({ a: 'schiera', u: c.u });
    if (schieramento && this.mia(i) && !p.usato.bonus) { for (const tg of bersagli(DB[G.arena.id].need)) m.push({ a: 'bonus', ...(tg ? { tg } : {}) }) }
    if (schieramento && !G.semplice) {
      for (const s in CLESSIDRA) if (CLESSIDRA[s].costo <= (p.sabbia || 0) && !p.usato[s] && this.puoSabbia(i, s)) for (const tg of bersagli(CLESSIDRA[s].need)) m.push({ a: 'sabbia', s, ...(tg ? { tg } : {}) });
      if (!p.usato.versa && (p.sabbia || 0) < REGOLE.sabbiaMax) for (const h of p.mano) m.push({ a: 'versa', h: h.u });
      if (this.piena(i)) for (let s = 0; s < 4; s++) if (s !== 3 || this.richiamabile(i, 3) || p.mazzo.length) m.push({ a: 'meridiana', s });
    }
    if (G.fase === 2 && !no('attacco')) for (const c of p.campo) for (const tg of this.puoAttaccare(c)) m.push({ a: 'attacca', u: c.u, tg });
    return m;
  }
  richiamabile(i, r) { return (this.postoLibero(i) !== null || !this.G.p[i].campo[0]) && this.G.p[i].cimitero.some(o => DB[o.id].tipo === 'creatura' && !DB[o.id].stella && DB[o.id].r <= r) }
  ultimaCaduta(i) { return this.G.p[i].cimitero.findLastIndex(o => DB[o.id].tipo === 'creatura' && !DB[o.id].stella) }
  puoSabbia(i, s) {
    const G = this.G, p = G.p[i];
    return s === 'lancetta' ? G.fissa === undefined : s === 'riavvolgi' ? p.mano.length < REGOLE.manoMassima && this.ultimaCaduta(i) >= 0 : s === 'raddoppia' ? !p.usato.no?.includes('evoca') && !p.usato.extra : true;
  }
  fai(m) {
    const G = this.G, i = G.attivo, p = G.p[i];
    if (m.a === 'fine') {
      this.passa(4);
      this.radici(i); this.legami(i, 'fine'); this.poteri(i, 'fine');
      for (const q of G.p) for (const c of q.campo) if (c) c.tf = 0;
      if (G.vince !== null) return;
      return this.inizioTurno(1 - i);
    }
    if (m.a === 'fase') { if (!(m.f > G.fase && m.f < 4)) return false; return this.passa(m.f) }
    if (this.segreti) {
      if (m.h) this.vedi(p.mano.find(c => c.u === m.h), ['evoca', 'prepara'].includes(m.a));
      if (m.a === 'unisci') { this.vedi(p.cielo.find(c => c.u === m.c)); for (const u of String(m.mat).split(',')) this.vedi(p.campo.find(c => c?.u === +u)) }
    }
    if (!this.mosse().some(x => x.a === m.a && x.h === m.h && x.u === m.u && x.tg === m.tg && x.off === m.off && x.s === m.s && x.c === m.c && x.mat === m.mat)) return false;
    const azione = { attacca: 'attacco', prepara: 'insidie', evoca: 'evoca', unisci: 'evoca' }[m.a]; if (azione) (p.usato.fatto ||= []).push(azione);
    if (m.a === 'attacca') return this.attacca(m.u, m.tg);
    if (m.a === 'schiera') { p.usato.schiera = true; const k = p.campo.findIndex(c => c?.u === m.u);[p.campo[0], p.campo[k]] = [p.campo[k], p.campo[0]]; const c = p.campo[0], celata = !c.vista; c.vista = true; this.emit('schiera', { i, u: m.u, id: c.id }); if (celata) this.maschera(c, i); return }
    if (m.a === 'sabbia') {
      p.sabbia -= CLESSIDRA[m.s].costo; p.usato[m.s] = true; this.emit('sabbia', { i, potere: m.s, tg: m.tg });
      if (m.s === 'affretta') this.fx([['tick', 'T', 1]], i, { tg: m.tg });
      else if (m.s === 'lancetta') this.cambiaOra((G.ora + 1) % 4, { i, spinta: true });
      else if (m.s === 'raddoppia') p.usato.extra = true;
      else { const [o] = p.cimitero.splice(this.ultimaCaduta(i), 1); p.mano.push(o); this.emit('ritorna', { i, id: o.id }); this.miraggio(o, i) }
      return this.potereUsato(i);
    }
    if (m.a === 'meridiana') { p.quadrante = [0, 0, 0, 0]; this.emit('meridiana', { i, potere: m.s }); return this.fx(MERIDIANA[m.s].fx, i, {}) }
    if (m.a === 'bonus') { p.usato.bonus = true; this.emit('bonus', { i, id: G.arena.id, tg: m.tg }); return this.fx(DB[G.arena.id].fx, i, { tg: m.tg }) }
    if (m.a === 'unisci') {
      const [h] = p.cielo.splice(p.cielo.findIndex(c => c.u === m.c), 1), mat = m.mat.split(',').map(Number); p.usato.unione = true; const prima = this.attivi(i, 'unione');
      const usate = mat.map(u => { const k = p.campo.findIndex(c => c?.u === u), o = p.campo[k]; p.campo[k] = null; p.cimitero.push({ u: o.u, id: o.id }); return { u: o.u, id: o.id } });
      this.emit('unione', { i, id: h.id, mat: usate }); this.compi(i, 3);
      const n = unita(h), k = p.campo[0] ? this.postoLibero(i) : 0; p.campo[k] = n; n.vista = true; // si forma sotto gli occhi di tutti e può attaccare subito
      this.apri(i, n); this.legami(i, 'unione', n, prima); this.poteri(i, 'unione', { self: n }); return this.congiunzione(i, usate, n.u);
    }
    const [h] = p.mano.splice(p.mano.findIndex(c => c.u === m.h), 1), c = DB[h.id];
    if (m.a === 'versa') { p.usato.versa = true; p.sabbia = Math.min(REGOLE.sabbiaMax, (p.sabbia || 0) + 1); p.cimitero.push(h); this.emit('versa', { i, id: h.id }) }
    if (m.a === 'prepara') { p.insidie.push({ ...h, t: G.turno }); this.emit('prepara', { i }) }
    if (m.a === 'arena') { p.usato.arena = true; this.togliArena(); G.arena = { u: h.u, id: h.id, i, i0: i }; this.emit('arena', { i, id: h.id }) }
    if (m.a === 'strategia') { p.usato.strategia = (+p.usato.strategia || 0) + 1; if (c.no) p.usato.no = [...(p.usato.no || []), ...c.no]; p.cimitero.push(h); this.emit('strategia', { i, id: h.id, tg: m.tg }); this.compi(i, 2); this.fx(c.scelte ? c.scelte[m.s].fx : c.fx, i, { tg: m.tg }); this.poteri(i, 'strategia') }
    if (m.a === 'evoca') {
      const r = this.viaggio(i, h.id, !!m.off); p.usato.evocate = (p.usato.evocate || 0) + 1;
      if (p.doppia) { delete p.doppia; p.usato.prima = true } else if (p.usato.creatura) p.usato.extra = false; else p.usato.creatura = true;
      let offerta = null;
      if (m.off) { const [, k] = this.dove(m.off), o = p.campo[k]; p.campo[k] = null; p.cimitero.push({ u: o.u, id: o.id }); this.emit('offerta', { i, id: o.id }); this.compi(i, 3); offerta = o }
      const n = unita(h); n.sig = r; const k = r || p.campo[0] ? this.postoLibero(i) : 0; p.campo[k] = n; n.vista = !k;
      if (r) this.emit('evoca', { i, u: n.u, id: h.id }); else this.apri(i, n);
      if (offerta) this.miraggio(offerta, i);
    }
  }
}
const unita = h => ({ u: h.u, id: h.id, sig: 0, bf: 0, bt: 0, tf: 0, scudo: false, stanca: false, nuova: false, vista: false });
// Bonus di ora e di arena. "contro" è la creatura attaccata: l'elemento dà o toglie Forza solo a chi attacca
// Il viaggio di una creatura se fosse evocata adesso: contano l'offerta, la legge dell'Alba e un potere che accorcia i viaggi lunghi
const viaggioDi = (G, i, id, off) => Math.max(0, DB[id].r - (DB[id].r > 1 && haPotere(G.p[i], 'viaggio') ? 1 : 0) - (off ? REGOLE.offerta : 0) - (G.ora === 0 && !G.semplice && !G.p[i].usato.evocate ? 1 : 0));
const oreAccese = (G, i) => (G.p[i].quadrante || []).reduce((a, b) => a + b, 0);
const inPrimaLinea = (G, c) => G.p.some(p => p.campo[0]?.u === c.u);
function bonus(G, c, k) {
  const b = DB[c.id], a = G.arena && DB[G.arena.id].tutti; let v = b.casa === G.ora ? REGOLE.bonusOra : 0;
  if (a && (a.el?.includes(b.el) || a.fronte && inPrimaLinea(G, c))) v += a[k];
  const L = ARCHETIPI[b.arc]; if (L && (L.fisso?.[k] || L.altri && k === 'f') && !c.sig) { const i = G.p.findIndex(p => p.campo.some(x => x?.u === c.u)), n = i < 0 ? 0 : creatureLegate(G, i, b.arc); if (n > 1 && !G.semplice) v += L.altri ? L.altri * (n - 1) : L.fisso[k] }
  if (G.p[0].poteri || G.p[1].poteri) v += bonusPoteri(G, c, k);
  return v;
}
const haPotere = (p, k) => !!p.poteri?.some(id => POTERI[id][k]);
const vantaggio = (c, contro) => {
  if (!contro) return 0;
  const a = DB[c.id].el, b = DB[contro.id].el; if (!a || !b) return 0;
  return ELEMENTI[a].batte === b ? REGOLE.bonusElemento : ELEMENTI[b].batte === a ? -REGOLE.bonusElemento : 0;
};
const forzaDi = (G, c, contro) => c.sig ? 0 : Math.max(0, DB[c.id].f + c.bf + c.tf + bonus(G, c, 'f') + vantaggio(c, contro));
const vigoreDi = (G, c) => Math.max(10, DB[c.id].t + c.bt + bonus(G, c, 't'));

// Una creatura coperta agli occhi dell'avversario: valori medi, nessun effetto
DB.ignota = { id: 'ignota', nome: 'Creatura coperta', tipo: 'creatura', casa: -1, rar: 1, r: 1, f: 120, t: 120 };
// Segnaposto per le carte dell'altro giocatore nei duelli a distanza: del tutto ignota, insidia, Costellazione, oppure creatura con viaggio e Casa; la s in fondo segnala un Sogno, che la scoprirà
const parziale = id => { const c = DB[id]; return id[0] === '?' ? id : c.stella ? '?s' : c.tipo === 'creatura' ? `?${c.r}.${c.casa}${c.sog ? 's' : ''}` : c.tipo === 'insidia' ? '?i' : id };
for (const [id, x] of [['?', {}], ['?s', { stella: true }], ['?i', { tipo: 'insidia', fx: [] }], ...[...Array(28)].map((_, n) => [`?${n >> 2}.${n % 4}`, { tipo: 'creatura', r: n >> 2, casa: n % 4 }]), ...[...Array(28)].map((_, n) => [`?${n >> 2}.${n % 4}s`, { tipo: 'creatura', r: n >> 2, casa: n % 4, sog: [] }])]) DB[id] = { ...DB.ignota, tipo: 'ignota', ...x, id, nome: 'Carta coperta' };
const coperta = (G, i, k) => { const c = G.p[i].campo[k]; return !!c && k > 0 && !c.vista };
// Avversario: prova ogni mossa su una copia e tiene la migliore. Non guarda le tue insidie né le tue creature coperte.
function valuta(d, i) {
  const G = d.G; if (G.vince !== null) return G.vince === i ? 1e5 : -1e5;
  const lato = k => {
    const p = G.p[k]; let v = p.vita / 10 + p.mano.length * 6 + p.insidie.length * 8 + (G.arena?.i === k ? 7 : 0) + (p.sabbia || 0) * 2.5 + (DB[p.cimitero[d.ultimaCaduta(k)]?.id]?.rep ? 4 : 0) + Math.min(REGOLE.oreMeridiana, oreAccese(G, k)) * 5;
    p.campo.forEach((c, n) => {
      if (!c) return;
      const b = DB[c.id], base = (b.f + b.t + c.bf + c.bt + (bonus(G, c, 'f') + bonus(G, c, 't')) * .3) / 10 + (b.kw === 'furia' ? 7 : b.kw ? 4 : 0) + (c.scudo ? 5 : 0) + (b.start || b.hora || b.ombra || b.dom || b.des ? 5 : 0) + (b.sog && c.sig ? 4 + 4 * c.sig : 0) + (b.rad ? c.colpito ? 4 : 8 : 0) + (b.pri && !c.sferrato ? 5 : 0) + (b.cong || b.mir ? 2 : 0) + (b.masc && !c.vista && n ? 5 : 0);
      v += c.sig ? base * (1 - .11 * c.sig) : base + (n ? 0 : c.stanca || c.nuova ? 3 : 3 + c.tf / 20) + (c.ancora ? 10 : 0);
    });
    return v;
  };
  let v = lato(i) - lato(1 - i);
  // Minaccia: la migliore creatura nemica che può arrivare in prima linea nel prossimo turno
  const prima = G.p[i].campo[0], io = prima?.sig ? null : prima, nemiche = d.aperte(1 - i), mie = d.aperte(i);
  if (!io && mie.length) { const persa = e => nemiche.some(c => d.forza(c, e) >= d.vigore(e, c)) ? (DB[e.id].f + DB[e.id].t + e.bf + e.bt) / 10 * .3 : 0; v -= 2 + Math.max(...mie.map(persa)) }
  else if (!io) { const m = Math.max(0, ...nemiche.map(c => d.forza(c))); v -= m >= G.p[i].vita ? 60 : m / 8 }
  else { const colpi = nemiche.filter(c => d.forza(c, io) >= d.vigore(io, c)); if (colpi.length) v -= (DB[io.id].f + DB[io.id].t + io.bf + io.bt) / 10 * .3 }
  // Dalla retrovia si può colpire la retrovia: pesa anche il rischio di chi sta dietro
  const dietro = nemiche.filter(c => c !== G.p[1 - i].campo[0]);
  for (const e of mie) if (e !== io && dietro.some(c => d.forza(c, e) >= d.vigore(e))) v -= (DB[e.id].f + DB[e.id].t + e.bf + e.bt) / 10 * .12;
  return v;
}
function mossaIA(d, errore = 0) {
  const i = d.G.attivo, prova = (da, m) => { const s = new Duello(clone(da.G)); s.sim = true; s.fai(m); return s };
  // Una seconda evocazione vale solo se c'è un'altra creatura da evocare
  const seconda = s => s.postoLibero(i) !== null && s.G.p[i].mano.filter(h => DB[h.id].tipo === 'creatura').length > (s.G.p[i].usato.creatura ? 0 : 1) ? 16 : -20;
  // Nello Schieramento guarda anche il colpo che potrà seguire nel Confronto
  const colpo = (s, v) => { if (d.G.fase === 1 && s.G.vince === null) { const t = new Duello(clone(s.G)); t.G.fase = 2; for (const m of t.mosse()) v = Math.max(v, valuta(prova(t, m), i) - .2) } return v };
  const resto = { attacco: () => d.G.p[i].campo.some(c => d.puoAttaccare(c).length), insidie: () => d.G.p[i].insidie.length < REGOLE.postiInsidie && d.G.p[i].mano.some(h => DB[h.id].tipo === 'insidia'), evoca: () => d.mosse().some(x => x.a === 'evoca') }, peso = { attacco: 9, insidie: 5, evoca: 14 };
  const cieco = new Duello(clone(d.G)); cieco.sim = true; cieco.G.p[1 - i].insidie = cieco.G.p[1 - i].insidie.map(() => ({ u: -1, id: 'colpo' }));
  cieco.G.p[1 - i].campo.forEach((c, k) => { if (coperta(cieco.G, 1 - i, k)) Object.assign(c, { id: 'ignota', scudo: false }) });
  let best = d.G.fase < 3 ? { a: 'fase', f: d.G.fase + 1 } : { a: 'fine' }, top = colpo(cieco, valuta(cieco, i)) + .5;
  for (const m of d.mosse()) {
    const s = prova(cieco, m); let v = valuta(s, i);
    v = colpo(s, v);
    // Costo della rinuncia: quello che in questo turno avrebbe ancora potuto fare. Una creatura in più vale solo se è in mano
    if (m.a === 'strategia') {
      const c = DB[d.G.p[i].mano.find(h => h.u === m.h).id];
      for (const k of c.no || []) if (resto[k]()) v -= peso[k];
      if (c.scelte?.[m.s].fx[0][0] === 'extra') v += seconda(s);
    }
    if (m.s === 'raddoppia') v += seconda(s);
    if (m.a === 'versa' && d.G.p[i].mano.length >= REGOLE.manoMassima - 1) v += 5; // con la mano quasi piena la prossima carta andrebbe persa
    if (m.s === 'lancetta' && !d.G.p[i].quadrante?.[s.G.ora]) v += 3; // si apre una prova ancora da compiere
    if (errore) v += (Math.random() - .5) * errore * 2;
    if (v > top) { top = v; best = m }
  }
  return best;
}
if (typeof module !== 'undefined') Object.assign(globalThis, { haPotere, viaggioDi, oreAccese, unita, Duello, mossaIA, clone, mescola, forzaDi, vigoreDi, coperta });
