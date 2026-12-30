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
  function impegnato() { return document.body.dataset.vista === 'duello' || finestra.open || scambioVivo() || document.body.dataset.vista === 'scambio' && !!SC || !!document.querySelector('#apertura:not([hidden])') || !!document.activeElement?.matches('input,textarea') }
  // Dentro l'app Android: caricamento, tasto Indietro, aggiornamenti, inviti e progressi in arrivo, condivisione
  function nativa() {
    const pieno = document.createElement('style'); pieno.textContent = '[data-pieno]{display:none!important}#testa{padding-top:8px}:is(.scorci,.portaStoria,.rivale,.modo){animation:none!important}.coperto .entra,.coperto .entra *,.coperto .entra *::before,.coperto .entra *::after{animation-play-state:paused!important}#aggiorna{position:fixed;inset:0;z-index:9000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:24px;text-align:center;color:#fff3dc;background:linear-gradient(#1b0a14a0,#1b0a14e8 60%),url(sfondo.webp) 50% 12%/cover #1b0a14}#aggiorna img{width:min(74vw,340px);height:auto}#aggiorna h2{margin:6px 0 0;font:700 min(23px,5.6vw)/1.2 var(--tit);color:#ffe7b3}#aggiorna .cento{font:700 52px/1 var(--tit);color:#ffd98a;font-variant-numeric:tabular-nums}#aggiorna p{margin:0;min-height:1.4em;font-variant-numeric:tabular-nums}.barraA{width:min(82vw,380px);height:16px;padding:3px;border-radius:12px;background:#0008;box-shadow:0 0 0 1.5px #d9a94f,0 4px 18px #0008;overflow:hidden}.barraA i{display:block;height:100%;width:0;min-width:10px;border-radius:9px;background:linear-gradient(#ffeaa8,#f0b94e 55%,#c98427);box-shadow:0 0 12px #ffc23d;transition:width .3s linear}#segnalino{position:fixed;left:50%;bottom:14px;translate:-50% 0;z-index:900;padding:9px 16px;border:1.5px solid #d9a94f;border-radius:20px;background:#2a1020f2;color:#ffe7b3;font:700 15px/1 inherit;font-family:inherit}#versione{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px 14px;margin:26px 0 8px}#versione .tasto{white-space:nowrap;padding:9px 16px;min-height:44px;font-size:15px}'; document.head.append(pieno);
    navigator.share = async d => N.condividi([d.text, d.url].filter(Boolean).join(' '));
    try { Object.defineProperty(navigator, 'clipboard', { value: { writeText: async t => N.copia(t) } }) } catch { }
    const sveglio = () => N.sveglio(document.body.dataset.vista === 'duello'); new MutationObserver(sveglio).observe(document.body, { attributes: true, attributeFilter: ['data-vista'] }); sveglio();
    window.meridianaIndietro = () => {
      if (finestra.open) { finestra.querySelector('.chiudi')?.click(); return true }
      const v = document.body.dataset.vista, a = document.querySelector('#apertura');
      if (v === 'duello') { document.getElementById('arrendi')?.click(); return true }
      if (a) { a.querySelector('[data-chiudi-b]')?.click(); return true }
      if (v && v !== 'gioca' && v !== 'inizio') { vai(v === 'elenco' ? 'bustine' : 'gioca'); return true } return false;
    };
    let aspetta = 0, applico = false;
    window.meridianaNuova = () => {
      clearTimeout(aspetta); if (!N.nuova()) return nuovaApp();
      if (impegnato()) aspetta = setTimeout(meridianaNuova, 2000); else if (N.stato) { inFondo = false; segui(); if (!applico) { applico = true; setTimeout(() => N.applica(), 1100) } } else N.applica();
    };
    let detto = false;
    const nuovaApp = () => { if (detto || N.apkNuova() <= N.versione()) return; if (impegnato()) return void (aspetta = setTimeout(nuovaApp, 2000)); detto = true; apriFinestra(`<div class="guida"><h2>Nuova versione dell’app</h2><p>${N.installa ? 'L’app la scarica e la installa da sola' : 'Scaricala e aprila: si installa sopra questa'}. I progressi restano.</p><div class="tasti"><button class="tasto" id="scaricaApk">${N.installa ? 'Aggiorna' : 'Scarica'}</button><button class="tasto vuoto" data-chiudi>Più tardi</button></div></div>`); document.getElementById('scaricaApk').addEventListener('click', () => N.installa ? (N.installa(), seguiApp()) : N.apri(APK)) };
    // Dalla versione 3 l'app scarica e installa da sola la propria nuova versione
    function seguiApp() {
      const s = JSON.parse(N.statoApp()), k = s.totale > 0 ? Math.min(100, Math.floor(s.fatti / s.totale * 100)) : 0, testo = { permesso: 'Consenti a Meridiana di installare app, poi torna qui.', scarica: `Scarico la nuova versione: ${k}%`, installa: 'Installazione in corso. L’app si chiude per aggiornarsi: poi riaprila.', conferma: 'Conferma l’aggiornamento.', errore: 'Aggiornamento non riuscito. Controlla la connessione e riprova.' }[s.s] || 'Aggiornamento annullato.';
      if (!document.getElementById('appNuova')) apriFinestra('<div class="guida" id="appNuova"><h2>Aggiornamento dell’app</h2><div class="barraA" style="width:100%"><i></i></div><p style="margin-top:12px"></p><div class="tasti"></div></div>');
      const d = document.getElementById('appNuova'); d.querySelector('i').style.width = (s.s === 'installa' || s.s === 'conferma' ? 100 : k) + '%'; d.querySelector('p').textContent = testo;
      const fermo = !s.s || s.s === 'errore', t = d.querySelector('.tasti'); if (fermo !== !!t.firstChild) { t.innerHTML = fermo ? '<button class="tasto">Riprova</button><button class="tasto vuoto" data-chiudi>Più tardi</button>' : ''; t.firstChild?.addEventListener('click', () => { N.installa(); setTimeout(seguiApp, 300) }) }
      setTimeout(() => { if (finestra.open && document.getElementById('appNuova')) seguiApp() }, 300);
    }
    window.meridianaArrivo = async () => {
      const [, cosa, dati] = N.arrivo().match(/^meridiana:\/\/(sfida|scambio|progressi)\/(.+)$/s) || []; if (!cosa) return;
      if (cosa === 'sfida') return invito(dati); if (cosa === 'scambio') return invitoScambio(dati);
      const t = decodeURIComponent(dati); if (!await leggiProgressi(t)) return avvisa('Il trasferimento non è riuscito: riprova dal sito.');
      apriFinestra(`<div class="guida modulo"><h2>Progressi in arrivo</h2><p>${S ? 'Sostituiscono quelli presenti nell’app.' : 'Collezione, mazzi e granelli passano nell’app.'}</p><textarea id="testo-p" hidden></textarea><div class="tasti"><button class="tasto" data-usa>${S ? 'Sostituisci' : 'Continua'}</button></div></div>`); document.getElementById('testo-p').value = t;
    };
    // L'animazione iniziale aspetta che la schermata di caricamento se ne vada, altrimenti finisce lì sotto
    const radice = document.documentElement, mostrato = () => { if (!document.getElementById('aggiorna')) radice.classList.remove('coperto') }; radice.classList.add('coperto'); let via = false;
    window.meridianaScoperta = () => { via = true; mostrato() };
    addEventListener('load', async () => {
      // Se c'è un aggiornamento si vede subito, prima del gioco
      if (N.stato) for (let i = 0; i < 12 && stato().s === 'cerca'; i++) await new Promise(r => setTimeout(r, 200));
      if (N.stato) segui();
      N.pronta(); setTimeout(meridianaScoperta, Math.max(0, 1500 - performance.now()) + (N.stato ? 1500 : 200)); setTimeout(() => { meridianaArrivo(); meridianaNuova(); versione() }, 600);
    });
    // Schermata di aggiornamento: barra, percentuale e megabyte; si può continuare a giocare e resta un segnalino
    const stato = () => JSON.parse(N.stato()), mb = b => (b / 1048576).toLocaleString('it', { maximumFractionDigits: 1, minimumFractionDigits: 1 }); let orologio = 0, inFondo = false;
    const schermata = () => document.getElementById('aggiorna') || (() => {
      const d = document.createElement('div'); d.id = 'aggiorna'; d.innerHTML = '<img src="grafica/logo.webp" alt="Meridiana" width="1000" height="655"><h2></h2><b class="cento"></b><div class="barraA" role="progressbar" aria-label="Aggiornamento" aria-valuemin="0" aria-valuemax="100"><i></i></div><p></p><button class="tasto vuoto">Gioca intanto</button>';
      d.querySelector('button').addEventListener('click', () => { inFondo = true; d.remove(); if (via) mostrato(); segui() }); document.body.append(d); return d;
    })();
    const togli = () => { document.getElementById('aggiorna')?.remove(); document.getElementById('segnalino')?.remove(); if (via) mostrato() };
    window.meridianaStato = () => segui();
    function segui() {
      clearTimeout(orologio); const s = stato(), attivo = s.s === 'scarica' || s.s === 'riprova', k = s.s === 'pronta' ? 100 : s.totale ? Math.min(99, Math.floor(s.fatti / s.totale * 100)) : 0;
      if (!attivo && s.s !== 'pronta') { togli(); if (s.s === 'cerca') orologio = setTimeout(segui, 400); return versione() }
      if (inFondo || impegnato()) {
        document.getElementById('aggiorna')?.remove(); let g = document.getElementById('segnalino');
        if (!g) { g = document.createElement('button'); g.id = 'segnalino'; g.addEventListener('click', () => { inFondo = false; segui() }); document.body.append(g) }
        g.textContent = s.s === 'pronta' ? 'Aggiornamento pronto' : `Aggiornamento ${k}%`; g.hidden = document.body.dataset.vista === 'duello';
      } else {
        document.getElementById('segnalino')?.remove(); const d = schermata(); d.querySelector('h2').textContent = s.s === 'pronta' ? 'Aggiornamento completato' : s.s === 'riprova' ? 'Connessione instabile' : 'Aggiornamento in corso';
        d.querySelector('.cento').textContent = k + '%'; d.querySelector('i').style.width = k + '%'; d.querySelector('.barraA').setAttribute('aria-valuenow', k);
        d.querySelector('p').textContent = s.s === 'pronta' ? 'Il gioco si riapre da solo.' : s.s === 'riprova' ? 'Riprovo tra poco. Quello già scaricato resta.' : `${mb(s.fatti)} di ${mb(s.totale)} MB`; d.querySelector('button').hidden = s.s === 'pronta';
      }
      if (attivo) orologio = setTimeout(segui, 250);
    }
    // In fondo alle impostazioni: versione in uso e controllo a richiesta
    let esito = '';
    function versione() {
      if (!N.numero) return; const n = N.numero(), prima = +localStorage.getItem('meridiana-versione'); if (prima !== n) { localStorage.setItem('meridiana-versione', n); if (prima) setTimeout(() => avvisa(`Gioco aggiornato alla versione ${n}.`), 1800) }
      if (document.body.dataset.vista !== 'impostazioni') return; let p = document.getElementById('versione'); if (!p) { p = document.createElement('p'); p.id = 'versione'; document.getElementById('vista').append(p) }
      const s = stato().s; p.innerHTML = `<span>Versione ${n}${esito ? `. ${esito}` : ''}</span><button class="tasto vuoto"${s === 'cerca' ? ' disabled' : ''}>${s === 'cerca' ? 'Controllo…' : 'Controlla aggiornamenti'}</button>`;
      p.querySelector('button').addEventListener('click', async () => { inFondo = false; N.cerca(); do { versione(); await new Promise(r => setTimeout(r, 300)) } while (stato().s === 'cerca'); const s = stato().s; esito = s === 'fermo' ? 'Tutto aggiornato' : s === 'errore' ? 'Rete assente, riprova più tardi' : ''; if (s === 'pronta') meridianaNuova(); else segui() });
    }
    if (N.numero) { const prima = VISTE.impostazioni; VISTE.impostazioni = function () { prima.call(this); setTimeout(versione) } }
  }
  let proposta = null; const b = document.getElementById('installa');
  // Fuori dall'app Android la schermata principale propone di installarla
  if (!N && (android || !app)) {
    const gioca = VISTE.gioca, striscia = () => { const p = document.querySelector('.modi') || document.querySelector('.inizio>p'); if (!p || document.querySelector('.striscia')) return; p.insertAdjacentHTML('afterend', `<button class="striscia"><img src="icone/192.png" alt="" width="44" height="44"><span><b>${android ? 'Scarica l’app Android' : 'Installa l’app'}</b><small>Si apre a schermo intero, senza browser, e funziona anche senza rete</small></span></button>`); document.querySelector('.striscia').addEventListener('click', installa) };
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
  // ?scambio=CODICE apre lo scambio con il codice già scritto
  function invitoScambio(q) {
    q = (q || '').toUpperCase(); if (!/^[A-HJKMNP-Z2-9]{5}$/.test(q)) return; codiceScambio = q;
    if (!S) return avvisa('Hai ricevuto un invito a scambiare carte. Prima scegli il tuo mazzo, poi apri Scambio.');
    if (document.body.dataset.vista !== 'duello') vai('scambio'); if (N || !android) return;
    apriFinestra(`<div class="guida"><h2>Invito a scambiare carte</h2><p>Codice: <b>${q}</b></p><div class="tasti colonna"><a class="tasto" href="${nellApp('scambio/' + q)}">Apri nell’app</a><button class="tasto vuoto" data-chiudi>Continua qui</button></div></div>`);
  }
  const pq = new URLSearchParams(location.search), q = pq.get('sfida'), qs = pq.get('scambio'); if (q || qs) { history.replaceState(null, '', location.pathname + location.hash); q ? invito(q) : invitoScambio(qs) }
})();
