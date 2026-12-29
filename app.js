// Solo nella versione fuori da Claude: app installabile, uso senza rete, link d'invito.
(() => {
  const app = matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches || navigator.standalone === true;
  if ('serviceWorker' in navigator && location.protocol !== 'file:') addEventListener('load', async () => {
    try {
      const r = await navigator.serviceWorker.register('sw.js'), avviso = () => avvisa('Aggiornamento pronto: chiudi e riapri il gioco.');
      if (r.waiting && navigator.serviceWorker.controller) avviso();
      r.addEventListener('updatefound', () => { const n = r.installing; n?.addEventListener('statechange', () => { if (n.state === 'installed' && navigator.serviceWorker.controller) avviso() }) });
      // Nell'app installata si scaricano in sottofondo anche tutte le illustrazioni, così si gioca senza rete
      if (app && !navigator.connection?.saveData) navigator.serviceWorker.ready.then(r => setTimeout(() => r.active?.postMessage('tutto'), 8000));
    } catch { }
  });
  if (app) navigator.storage?.persist?.().catch(() => { });
  let proposta = null; const b = document.getElementById('installa');
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); proposta = e; b.hidden = false });
  addEventListener('appinstalled', () => { b.hidden = true; avvisa('App installata: la trovi tra le tue app.') });
  b.addEventListener('click', async () => { if (!proposta) return; proposta.prompt(); await proposta.userChoice.catch(() => { }); proposta = null; b.hidden = true });
  // Link d'invito: ?sfida=CODICE apre la sfida appena c'è una partita
  const q = new URLSearchParams(location.search).get('sfida')?.toUpperCase();
  if (q && /^[A-HJKMNP-Z2-9]{5}$/.test(q)) {
    codiceRicevuto = q; history.replaceState(null, '', location.pathname + location.hash);
    const apri = () => { if (S && !prova && codiceRicevuto && !finestra.open && document.body.dataset.vista !== 'duello') { removeEventListener('hashchange', dopo); apriLontano() } }, dopo = () => setTimeout(apri, 400);
    addEventListener('hashchange', dopo); dopo(); if (!S) avvisa('Hai ricevuto una sfida! Prima scegli il tuo mazzo.');
  }
})();
