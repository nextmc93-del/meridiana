// Collegamento diretto tra i due giocatori (WebRTC, con la libreria PeerJS). Il servizio gratuito di PeerJS li fa solo incontrare: non serve un account.
// Un server proprio si può indicare in RETE (host, port, path, secure, config).
const RETE = window.RETE_PROVA || {};
let libreria = null;
const caricaPeer = () => libreria ||= new Promise((ok, no) => { if (window.Peer) return ok(); const s = document.createElement('script'); s.src = 'peerjs.min.js'; s.onload = () => ok(); s.onerror = () => { libreria = null; no(new Error('peerjs')) }; document.head.append(s) });
async function canaleDiretto(cod, ruolo, novita) {
  if (!navigator.onLine) throw 'Sei offline: per sfidare qualcuno serve internet.';
  try { await caricaPeer() } catch { throw 'Collegamento non riuscito. Controlla internet e riprova.' }
  const ID = 'meridiana-carte-' + cod.toLowerCase(), A = ruolo === 'A', fili = new Set(); let peer = null, mio = null, chiuso = false, riprova = 0;
  const dopo = ms => { if (chiuso) return; clearTimeout(riprova); riprova = setTimeout(avvia, ms) };
  const spedisci = f => { if (f.c.open && mio !== null) try { f.c.send(mio) } catch { } };
  const togli = f => { if (!fili.delete(f)) return; try { f.c.close() } catch { } if (!chiuso) { novita(); if (!A) dopo(1500) } };
  function filo(c) {
    const f = { c, stato: null, visto: Date.now() }; fili.add(f);
    c.on('open', () => { f.visto = Date.now(); spedisci(f) });
    c.on('data', t => { f.visto = Date.now(); if (t === '.' || typeof t !== 'string' || t.length > 60000) return; try { f.stato = JSON.parse(t) } catch { return } if (!chiuso) novita() });
    c.on('close', () => togli(f)); c.on('error', () => togli(f));
  }
  const chiama = () => { if (!chiuso && peer?.open && !fili.size) filo(peer.connect(ID, { reliable: true, serialization: 'raw' })) };
  function avvia() {
    if (chiuso) return;
    if (peer && !peer.destroyed) { if (peer.disconnected) try { peer.reconnect() } catch { } if (!A) chiama(); return }
    peer = A ? new Peer(ID, { debug: 0, ...RETE }) : new Peer({ debug: 0, ...RETE }); const p = peer;
    p.on('open', () => { if (p === peer && !A) chiama() });
    p.on('connection', c => { if (A && fili.size < 6) filo(c); else c.close() });
    p.on('disconnected', () => { if (p === peer) dopo(2000) });
    // Codice ancora occupato (pagina ricaricata) o avversario non ancora presente: si riprova
    p.on('error', e => { if (p !== peer || chiuso) return; if (e.type === 'peer-unavailable') { for (const f of [...fili]) if (!f.c.open) { fili.delete(f) } return dopo(2500) } if (p.destroyed || e.type === 'unavailable-id') { peer = null; try { p.destroy() } catch { } } dopo(3000) });
  }
  // Un segnale ogni pochi secondi: se l'altro tace a lungo il collegamento è caduto
  const battito = setInterval(() => { for (const f of [...fili]) { if (f.c.open) try { f.c.send('.') } catch { } if (Date.now() - f.visto > 15000) togli(f) } if (!A && !fili.size && peer?.open) chiama() }, 4000);
  const risveglio = () => { if (!document.hidden) dopo(300) }; document.addEventListener('visibilitychange', risveglio); addEventListener('online', risveglio);
  avvia();
  return {
    manda(m) { mio = JSON.stringify(m); fili.forEach(spedisci) }, leggi: () => [...fili].filter(f => f.c.open).map(f => f.stato),
    chiudi() { chiuso = true; clearTimeout(riprova); clearInterval(battito); document.removeEventListener('visibilitychange', risveglio); removeEventListener('online', risveglio); setTimeout(() => { try { peer?.destroy() } catch { } }, 300) }
  };
}
// La lobby non ha un server: il primo che arriva prende un nome fisso e tiene l'elenco per tutti; se se ne va, subentra un altro
async function lobbyDiretta(novita) {
  if (!navigator.onLine) throw 'Sei offline: per la lobby serve internet.';
  try { await caricaPeer() } catch { throw 'Lobby non raggiungibile. Controlla internet e riprova.' }
  const ID = 'meridiana-carte-lobby-1', fili = new Map(); let peer = null, capo = false, filo = null, mia = null, elenco = [], chiuso = false, timer = 0, visto = 0;
  const tutti = () => [mia, ...[...fili.values()].map(f => f.sfida)].filter(Boolean).slice(0, 60);
  const manda = (c, o) => { if (c?.open) try { c.send(JSON.stringify(o)) } catch { } };
  const aggiorna = () => { if (chiuso) return; if (capo) { elenco = tutti(); for (const c of fili.keys()) manda(c, { l: elenco }) } else manda(filo, { s: mia }); novita() };
  const leggi = t => { try { return typeof t === 'string' && t.length < 20000 ? JSON.parse(t) : null } catch { return null } };
  const corta = s => s && typeof s === 'object' && typeof s.cod === 'string' && s.cod.length === 5 && typeof s.nome === 'string' ? { cod: s.cod, nome: s.nome.slice(0, 40), v: String(s.v).slice(0, 12) } : null;
  const riparti = ms => { if (chiuso) return; clearTimeout(timer); timer = setTimeout(prova, ms) };
  const butta = () => { const p = peer; peer = filo = null; capo = false; fili.clear(); try { p?.destroy() } catch { } };
  function prova() { // prima si cerca di tenere l'elenco; se il nome è già preso ci si collega a chi lo tiene
    if (chiuso) return; butta(); const p = peer = new Peer(ID, { debug: 0, ...RETE });
    p.on('open', () => { if (p !== peer) return; capo = true; elenco = tutti(); novita() });
    p.on('connection', c => {
      if (fili.size >= 60) return c.close();
      c.on('open', () => { fili.set(c, { sfida: null, visto: Date.now() }); manda(c, { l: elenco }) });
      c.on('data', t => { const f = fili.get(c), o = leggi(t); if (!f || !o) return; f.visto = Date.now(); if ('s' in o) { f.sfida = corta(o.s); aggiorna() } });
      const via = () => { if (fili.delete(c)) aggiorna() }; c.on('close', via); c.on('error', via);
    });
    p.on('disconnected', () => { if (p === peer && !chiuso) riparti(2000) });
    p.on('error', e => { if (p !== peer) return; if (e.type === 'unavailable-id') ospite(); else riparti(3000) });
  }
  function ospite() {
    butta(); const p = peer = new Peer({ debug: 0, ...RETE });
    p.on('open', () => {
      if (p !== peer) return; const c = filo = p.connect(ID, { reliable: true, serialization: 'raw' }); visto = Date.now();
      c.on('open', () => { visto = Date.now(); manda(c, { s: mia }) });
      c.on('data', t => { visto = Date.now(); const o = leggi(t); if (Array.isArray(o?.l)) { elenco = o.l.map(corta).filter(Boolean); novita() } });
      const via = () => { if (c === filo) riparti(300 + Math.random() * 1200) }; c.on('close', via); c.on('error', via);
    });
    p.on('error', () => { if (p === peer) riparti(1500 + Math.random() * 2000) });
  }
  const battito = setInterval(() => {
    if (capo) { for (const [c, f] of fili) if (Date.now() - f.visto > 15000) { fili.delete(c); try { c.close() } catch { } } aggiorna() }
    else if (filo) { manda(filo, { s: mia }); if (Date.now() - visto > 12000) riparti(0) }
  }, 4000);
  prova();
  await new Promise(ok => { const t = setInterval(() => { if (capo || filo?.open || chiuso) { clearInterval(t); ok() } }, 100); setTimeout(() => { clearInterval(t); ok() }, 12000) });
  if (!capo && !filo?.open) { chiuso = true; clearInterval(battito); clearTimeout(timer); butta(); throw 'Lobby non raggiungibile. Riprova tra poco.' }
  return {
    manda(m) { mia = m; aggiorna() }, leggi: () => capo ? tutti() : mia ? [mia, ...elenco.filter(x => x.cod !== mia.cod)] : elenco,
    chiudi() { mia = null; aggiorna(); chiuso = true; clearInterval(battito); clearTimeout(timer); setTimeout(butta, 300) }
  };
}
