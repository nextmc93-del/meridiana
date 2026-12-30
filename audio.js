// Musica ed effetti: file già pronti nella cartella audio/, qui solo la riproduzione.
// Nascono da strumenti/sintesi.js con strumenti/genera.js, che stampa anche la tabella SUONI (secondi).
// I temi del menu e del duello sono brani forniti a parte, preparati con strumenti/brano.py.
const DURATE = { menu: 116, duello: 116, 'duello-1': 93.75, 'duello-2': 116, 'duello-3': 116 }, MARGINE = .5;
const SUONI = { carta: [0, 0.1109], slancio: [0.1609, 0.7247], colpo: [0.9356, 0.8208], frantuma: [1.8064, 1.1065], tonfo: [2.9629, 0.1691], apre: [3.182, 1.5429], leggenda: [4.7749, 2.5261], magia: [7.3509, 1.5016], insidia: [8.9025, 1.2614], dardo: [10.2139, 0.8903], bene: [11.1542, 1.4716], male: [12.6758, 1.118], scudo: [13.8438, 0.7488], tic: [14.6427, 0.4774], ora: [15.1701, 1.5597], vince: [16.7798, 2.3533], perde: [19.1831, 2.4649], tasto: [21.6979, 0.6295], carica: [22.3775, 1.7913], strappo: [24.2188, 1.2825], ventaglio: [25.5513, 0.3906], festa: [25.9919, 1.2822] };
// Effetti forniti a parte, in stereo: li prepara strumenti/effetti.py, che stampa questa tabella. Se il file non è ancora arrivato suona quello con lo stesso nome in SUONI o quello indicato in RIPIEGO
const EFFETTI = { pesca: [0.0, 0.5146], gioca: [0.5646, 0.1533], mescola: [0.7679, 0.786], distrugge: [1.6039, 0.4131], attacco: [2.067, 0.9537], parata: [3.0707, 0.412], solare: [3.5326, 2.0129], lunare: [5.5956, 2.0107], cura: [7.6562, 1.996], maledizione: [9.7022, 1.0456], rara: [10.7978, 2.0215], turno: [12.8692, 1.4701], evoca: [14.3894, 0.7617], risveglio: [15.201, 1.1765], danno: [16.4275, 0.6743], potenzia: [17.1518, 0.6818], indebolisce: [17.8836, 0.6822], scudoSu: [18.6159, 0.5848], scudoRotto: [19.2507, 0.6769], allarme: [19.9776, 0.9828], tic: [21.0104, 0.1979], dardo: [21.2583, 0.4751], arena: [21.7833, 1.7873], unione: [23.6206, 1.9859], alba: [25.6565, 1.4898], zenit: [27.1964, 1.4792], vespro: [28.7255, 1.4854], notte: [30.261, 1.4889], strappo: [31.7999, 0.7849], ventaglio: [32.6348, 0.4798], leggenda: [33.1647, 2.4775], mitica: [35.6922, 2.9669], vince: [38.7091, 2.4749], perde: [41.234, 2.4858], tasto: [43.7698, 0.0959], granelli: [43.9156, 0.6715] };
const RIPIEGO = { pesca: 'carta', gioca: 'tonfo', mescola: 'ventaglio', distrugge: 'frantuma', attacco: 'slancio', parata: 'scudo', solare: 'magia', lunare: 'magia', cura: 'bene', maledizione: 'insidia', rara: 'apre', evoca: 'tonfo', risveglio: 'apre', danno: 'colpo', potenzia: 'bene', indebolisce: 'male', scudoSu: 'scudo', scudoRotto: 'frantuma', allarme: 'insidia', arena: 'ora', unione: 'leggenda', alba: 'ora', zenit: 'ora', vespro: 'ora', notte: 'ora', mitica: 'leggenda', granelli: 'bene' };
const SUONO_ORA = ['alba', 'zenit', 'vespro', 'notte'];
// Brani dei duelli: ognuno comincia con quello della Casa del rivale (Alba, Zenit, Vespro, Notte), poi si alternano tutti
const LOTTE = ['duello', 'duello-1', 'duello-2', 'duello-3'];
let audio = null, scaletta = 0, temaVoluto = 'menu', teso = false;
const volume = k => S ? S[k] / 100 : .6;
const prendi = f => fetch('audio/' + f).then(r => { if (!r.ok) throw r.status; return r.arrayBuffer() });
function accendiAudio() { // i browser permettono l'audio solo dopo un tocco
  if (audio) { if (audio.c.state === 'suspended' && !document.hidden) audio.c.resume().catch(() => { }); return }
  try {
    const c = new AudioContext({ latencyHint: 'balanced' }), g = v => { const n = c.createGain(); n.gain.value = v; return n };
    const limite = c.createDynamicsCompressor(); limite.threshold.value = -5; limite.knee.value = 5; limite.ratio.value = 10; limite.attack.value = .004; limite.release.value = .2; limite.connect(c.destination);
    audio = { c, g, musica: g(0), abbassa: g(1), effetti: g(0), pronti: new Map(), ultimo: {}, tema: null, voce: null };
    audio.musica.connect(audio.abbassa).connect(limite); audio.effetti.connect(limite);
    prendi('suoni.wav').then(b => c.decodeAudioData(b)).then(b => { audio.suoni = b }).catch(() => { });
    prendi('effetti.flac').then(b => c.decodeAudioData(b)).then(b => { audio.nuovi = b }).catch(() => { });
    regolaVolumi(); cambiaTema();
  } catch { }
}
function regolaVolumi() {
  if (!audio) return; const t = audio.c.currentTime;
  audio.musica.gain.setTargetAtTime(volume('musica') ** 1.5 * 1.2, t, .05); audio.effetti.gain.setTargetAtTime(volume('effetti') ** 1.5 * 1.9, t, .03); cambiaTema();
}
// In memoria restano al massimo due temi: decodificati pesano decine di MB
function carica(k) {
  const p = audio.pronti; if (!p.has(k)) p.set(k, prendi(k + '.mp3').then(b => audio.c.decodeAudioData(b)).catch(() => { p.delete(k) }));
  const v = p.get(k); p.delete(k); p.set(k, v); while (p.size > 2) p.delete(p.keys().next().value); return v;
}
async function cambiaTema() {
  if (!audio || !volume('musica') || audio.tema === temaVoluto) return; const k = audio.tema = temaVoluto, b = await carica(k);
  if (!b) { if (audio.tema === k) audio.tema = null; return } if (audio.tema !== k) return;
  const t = audio.c.currentTime + .03, vecchia = audio.voce, s = audio.c.createBufferSource(), g = audio.g(0);
  s.buffer = b; s.loop = true; s.loopStart = MARGINE / 2; s.loopEnd = s.loopStart + DURATE[k]; s.playbackRate.value = teso ? 1.06 : 1; s.connect(g).connect(audio.musica);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + 1.2); s.start(t, s.loopStart); audio.voce = { s, g };
  if (vecchia) { vecchia.g.gain.cancelScheduledValues(t); vecchia.g.gain.setTargetAtTime(0, t, .35); vecchia.s.stop(t + 2.5) }
  if (LOTTE.includes(k)) { clearTimeout(scaletta); scaletta = setTimeout(() => seguente(k), DURATE[k] * 1000 - 1500) }
}
// Finito un brano di lotta passa al successivo; se il gioco è in pausa, aspetta
function seguente(k) { if (temaVoluto !== k) return; if (audio.c.state !== 'running') { scaletta = setTimeout(() => seguente(k), 5000); return } temaVoluto = LOTTE[(LOTTE.indexOf(k) + 1) % 4]; cambiaTema() }
// Quando un giocatore è vicino alla sconfitta la musica accelera appena
function scegliTema(k, tensione = 0) { if (k !== 'duello') temaVoluto = k; else if (!LOTTE.includes(temaVoluto)) temaVoluto = LOTTE[rivale?.casa ?? 0]; teso = !!tensione; if (!audio) return; audio.voce?.s.playbackRate.setTargetAtTime(teso ? 1.06 : 1, audio.c.currentTime, .6); cambiaTema() }
function suona(tipo) {
  if (EFFETTI[tipo] && !audio?.nuovi) { if (!SUONI[tipo] && !RIPIEGO[tipo]) return; if (!SUONI[tipo]) tipo = RIPIEGO[tipo] }
  const nuovo = audio?.nuovi && EFFETTI[tipo]; if (!audio || !nuovo && !audio.suoni || audio.c.state !== 'running' || !volume('effetti')) return;
  const t = audio.c.currentTime; if (t - (audio.ultimo[tipo] ?? -1) < .07) return; audio.ultimo[tipo] = t;
  const s = audio.c.createBufferSource(); s.buffer = nuovo ? audio.nuovi : audio.suoni; s.connect(audio.effetti); s.start(t, ...(nuovo || SUONI[tipo]));
  if (tipo === 'vince' || tipo === 'perde' || tipo === 'leggenda' || tipo === 'mitica' || tipo === 'unione') { const g = audio.abbassa.gain; g.cancelScheduledValues(t); g.setTargetAtTime(.25, t, .1); g.setTargetAtTime(1, t + ({ leggenda: 1.4, unione: 1.2, mitica: 2.2 }[tipo] || 2.6), .5) }
}
// Ogni pulsante ha un tocco leggero, se la sua azione non fa già un altro suono
addEventListener('click', e => { if (!e.target.closest?.('button,.tasto,nav a') || e.target.closest('.pedina,.inMano')) return; const t = audio?.c.currentTime; setTimeout(() => { if (audio && !(Math.max(-1, ...Object.values(audio.ultimo)) >= t - .05)) suona('tasto') }, 30) }, true);
for (const e of ['pointerdown', 'pointerup', 'keydown']) addEventListener(e, accendiAudio, true);
document.addEventListener('visibilitychange', () => { if (audio) document.hidden ? audio.c.suspend() : audio.c.resume().catch(() => { }) });
