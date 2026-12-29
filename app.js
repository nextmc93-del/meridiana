// Solo nella versione fuori da Claude: app installabile, uso senza rete, link d'invito.
(() => {
  const app = matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches || navigator.standalone === true;
  if ('serviceWorker' in navigator && location.protocol !== 'file:') addEventListener('load', async () => {
    try {
      // Un aggiornamento si applica da solo: subito se non si sta facendo nulla, altrimenti alla fine del duello o dell'apertura delle bustine
      const w = navigator.serviceWorker, aveva = !!w.controller; let pronto = false;
      const applica = () => { if (!pronto || document.body.dataset.vista === 'duello' || finestra.open || document.querySelector('#apertura:not([hidden])') || document.activeElement?.matches('input,textarea')) return; pronto = false; location.reload() };
      w.addEventListener('controllerchange', () => { if (!aveva) return; pronto = true; applica(); if (pronto) setInterval(applica, 2000) });
      const r = await w.register('sw.js'), cerca = () => r.update().catch(() => { });
      document.addEventListener('visibilitychange', () => { if (!document.hidden) cerca() }); setInterval(cerca, 9e5);
      // Nell'app installata si scaricano in sottofondo anche tutte le illustrazioni, così si gioca senza rete
      if (app && !navigator.connection?.saveData) navigator.serviceWorker.ready.then(r => setTimeout(() => r.active?.postMessage('tutto'), 8000));
    } catch { }
  });
  if (app) navigator.storage?.persist?.().catch(() => { });
  let proposta = null; const b = document.getElementById('installa');
  // Nel browser la schermata principale spiega come avere la vera app
  if (!app) {
    const gioca = VISTE.gioca, striscia = () => { const p = document.querySelector('.poster'); if (!p || document.querySelector('.striscia')) return; p.insertAdjacentHTML('afterend', '<button class="striscia"><img src="icone/192.png" alt="" width="44" height="44"><span><b>Installa l’app</b><small>Si apre a schermo intero, senza browser, e funziona anche senza rete</small></span></button>'); document.querySelector('.striscia').addEventListener('click', installa) };
    VISTE.gioca = function () { gioca.call(this); striscia() }; if (document.body.dataset.vista === 'gioca') striscia();
  }
  async function installa() {
    if (proposta) { proposta.prompt(); await proposta.userChoice.catch(() => { }); proposta = null; b.hidden = true; return }
    const apple = /iPhone|iPad/.test(navigator.userAgent);
    apriFinestra(`<div class="guida"><h2>Installa Meridiana</h2><ol>${(apple ? ['Apri questa pagina con Safari.', 'Tocca Condividi.', 'Scegli “Aggiungi alla schermata Home”.'] : ['Apri questa pagina con Chrome.', 'Tocca il menu ⋮ in alto a destra.', 'Scegli “Aggiungi a schermata Home”, poi “Installa”.']).map(t => `<li>${t}</li>`).join('')}</ol><p>Poi apri il gioco dalla sua icona, non dal link. Se l’hai già installato, l’icona è tra le tue app.</p></div>`);
  }
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); proposta = e; b.hidden = false });
  addEventListener('appinstalled', () => { b.hidden = true; avvisa('App installata: la trovi tra le tue app.') });
  b.addEventListener('click', installa);
  // Link d'invito: ?sfida=CODICE apre la sfida appena c'è una partita
  const q = new URLSearchParams(location.search).get('sfida')?.toUpperCase();
  if (q && /^[A-HJKMNP-Z2-9]{5}$/.test(q)) {
    codiceRicevuto = q; history.replaceState(null, '', location.pathname + location.hash);
    const apri = () => { if (S && !prova && codiceRicevuto && !finestra.open && document.body.dataset.vista !== 'duello') { removeEventListener('hashchange', dopo); apriLontano() } }, dopo = () => setTimeout(apri, 400);
    addEventListener('hashchange', dopo); dopo(); if (!S) avvisa('Hai ricevuto una sfida! Prima scegli il tuo mazzo.');
  }
})();
