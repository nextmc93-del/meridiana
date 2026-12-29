// Solo nella versione fuori da Claude: app Android, uso senza rete, link d'invito.
(() => {
  const N = window.MeridianaApp, android = /Android/.test(navigator.userAgent), APK = 'https://nextmc93-del.github.io/meridiana/Meridiana.apk';
  const app = !!N || matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches || navigator.standalone === true;
  if (N) nativa(); else if ('serviceWorker' in navigator && location.protocol !== 'file:') addEventListener('load', async () => {
    try {
      // Un aggiornamento si applica da solo: subito se non si sta facendo nulla, altrimenti alla fine del duello o dell'apertura delle bustine
      const w = navigator.serviceWorker, aveva = !!w.controller; let pronto = false;
      const applica = () => { if (!pronto || impegnato()) return; pronto = false; location.reload() };
      w.addEventListener('controllerchange', () => { if (!aveva) return; pronto = true; applica(); if (pronto) setInterval(applica, 2000) });
      const r = await w.register('sw.js'), cerca = () => r.update().catch(() => { });
      document.addEventListener('visibilitychange', () => { if (!document.hidden) cerca() }); setInterval(cerca, 9e5);
      // Nell'app installata si scaricano in sottofondo anche tutte le illustrazioni, così si gioca senza rete
      if (app && !navigator.connection?.saveData) navigator.serviceWorker.ready.then(r => setTimeout(() => r.active?.postMessage('tutto'), 8000));
    } catch { }
  });
  if (app) navigator.storage?.persist?.().catch(() => { });
  // In un duello, in un dialogo, tra le bustine o mentre si scrive il gioco non si ricarica
  function impegnato() { return document.body.dataset.vista === 'duello' || finestra.open || !!document.querySelector('#apertura:not([hidden])') || !!document.activeElement?.matches('input,textarea') }
  // Dentro l'app Android: caricamento, tasto Indietro, aggiornamenti, inviti e progressi in arrivo, condivisione
  function nativa() {
    const pieno = document.createElement('style'); pieno.textContent = '[data-pieno]{display:none!important}#testa{padding-top:8px}'; document.head.append(pieno);
    navigator.share = async d => N.condividi([d.text, d.url].filter(Boolean).join(' '));
    try { Object.defineProperty(navigator, 'clipboard', { value: { writeText: async t => N.copia(t) } }) } catch { }
    const sveglio = () => N.sveglio(document.body.dataset.vista === 'duello'); new MutationObserver(sveglio).observe(document.body, { attributes: true, attributeFilter: ['data-vista'] }); sveglio();
    window.meridianaIndietro = () => {
      if (finestra.open) { finestra.querySelector('.chiudi')?.click(); return true }
      const v = document.body.dataset.vista, a = document.querySelector('#apertura');
      if (v === 'duello') { document.getElementById('arrendi')?.click(); return true }
      if (a) { a.querySelector('[data-chiudi-b]')?.click(); return true }
      if (v && v !== 'gioca') { vai('gioca'); return true } return false;
    };
    let aspetta = 0;
    window.meridianaNuova = () => {
      clearTimeout(aspetta); if (!N.nuova()) return nuovaApp();
      if (impegnato()) aspetta = setTimeout(meridianaNuova, 2000); else N.applica();
    };
    let detto = false;
    const nuovaApp = () => { if (detto || N.apkNuova() <= N.versione()) return; if (impegnato()) return void (aspetta = setTimeout(nuovaApp, 2000)); detto = true; apriFinestra('<div class="guida"><h2>Nuova versione dell’app</h2><p>Scaricala e aprila: si installa sopra questa e i progressi restano.</p><div class="tasti"><button class="tasto" id="scaricaApk">Scarica</button><button class="tasto vuoto" data-chiudi>Più tardi</button></div></div>'); document.getElementById('scaricaApk').addEventListener('click', () => N.apri(APK)) };
    window.meridianaArrivo = async () => {
      const [, cosa, dati] = N.arrivo().match(/^meridiana:\/\/(sfida|progressi)\/(.+)$/s) || []; if (!cosa) return;
      if (cosa === 'sfida') return invito(dati);
      const t = decodeURIComponent(dati); if (!await leggiProgressi(t)) return avvisa('Il trasferimento non è riuscito: riprova dal sito.');
      apriFinestra(`<div class="guida modulo"><h2>Progressi in arrivo</h2><p>${S ? 'Sostituiscono quelli presenti nell’app.' : 'Collezione, mazzi e granelli passano nell’app.'}</p><textarea id="testo-p" hidden></textarea><div class="tasti"><button class="tasto" data-usa>${S ? 'Sostituisci' : 'Continua'}</button></div></div>`); document.getElementById('testo-p').value = t;
    };
    addEventListener('load', () => { N.pronta(); setTimeout(() => { meridianaArrivo(); meridianaNuova() }, 600) });
  }
  let proposta = null; const b = document.getElementById('installa');
  // Fuori dall'app Android la schermata principale propone di installarla
  if (!N && (android || !app)) {
    const gioca = VISTE.gioca, striscia = () => { const p = document.querySelector('.poster') || document.querySelector('.inizio>p'); if (!p || document.querySelector('.striscia')) return; p.insertAdjacentHTML('afterend', `<button class="striscia"><img src="icone/192.png" alt="" width="44" height="44"><span><b>${android ? 'Scarica l’app Android' : 'Installa l’app'}</b><small>Si apre a schermo intero, senza browser, e funziona anche senza rete</small></span></button>`); document.querySelector('.striscia').addEventListener('click', installa) };
    VISTE.gioca = function () { gioca.call(this); striscia() }; if (document.body.dataset.vista === 'gioca') striscia();
  }
  async function installa() {
    if (android) {
      apriFinestra(`<div class="guida"><h2>Meridiana per Android</h2><ol><li>Scarica l’app e apri il file.</li><li>Se il telefono lo chiede, consenti l’installazione da questa fonte.</li>${S ? '<li>Installata l’app, torna qui e porta i tuoi progressi.</li>' : ''}</ol><div class="tasti colonna"><a class="tasto" href="${APK}">Scarica l’app</a>${S ? '<button class="tasto vuoto" id="porta">Porta i progressi nell’app</button>' : ''}</div></div>`);
      document.getElementById('porta')?.addEventListener('click', async () => { salva(); location.href = nellApp('progressi/' + encodeURIComponent(await esportaProgressi())) }); return;
    }
    if (proposta) { proposta.prompt(); await proposta.userChoice.catch(() => { }); proposta = null; b.hidden = true; return }
    const apple = /iPhone|iPad/.test(navigator.userAgent);
    apriFinestra(`<div class="guida"><h2>Installa Meridiana</h2><ol>${(apple ? ['Apri questa pagina con Safari.', 'Tocca Condividi.', 'Scegli “Aggiungi alla schermata Home”.'] : ['Apri questa pagina con Chrome.', 'Tocca il menu ⋮ in alto a destra.', 'Scegli “Aggiungi a schermata Home”, poi “Installa”.']).map(t => `<li>${t}</li>`).join('')}</ol><p>Poi apri il gioco dalla sua icona, non dal link. Se l’hai già installato, l’icona è tra le tue app.</p></div>`);
  }
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); if (android) return; proposta = e; b.hidden = false });
  addEventListener('appinstalled', () => { b.hidden = true; avvisa('App installata: la trovi tra le tue app.') });
  b.addEventListener('click', installa);
  // Link d'invito: ?sfida=CODICE apre la sfida appena c'è una partita
  const nellApp = dati => `intent://${dati}#Intent;scheme=meridiana;package=com.meridiana.gioco;S.browser_fallback_url=${encodeURIComponent(APK)};end`;
  function invito(q) {
    q = (q || '').toUpperCase(); if (!/^[A-HJKMNP-Z2-9]{5}$/.test(q)) return; codiceRicevuto = q;
    const apri = () => { if (S && !prova && codiceRicevuto && !finestra.open && document.body.dataset.vista !== 'duello') { removeEventListener('hashchange', dopo); finestra.removeEventListener('close', dopo); apriLontano() } }, dopo = () => setTimeout(apri, 400);
    addEventListener('hashchange', dopo); if (!S) avvisa('Hai ricevuto una sfida! Prima scegli il tuo mazzo.');
    if (N || !android) return dopo();
    apriFinestra(`<div class="guida"><h2>Hai ricevuto una sfida</h2><p>Codice: <b>${q}</b></p><div class="tasti colonna"><a class="tasto" href="${nellApp('sfida/' + q)}">Apri nell’app</a><button class="tasto vuoto" data-chiudi>Gioca qui</button></div></div>`); finestra.addEventListener('close', dopo);
  }
  const q = new URLSearchParams(location.search).get('sfida'); if (q) { history.replaceState(null, '', location.pathname + location.hash); invito(q) }
})();
