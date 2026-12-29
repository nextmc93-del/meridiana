// Musica ed effetti: file già pronti nella cartella audio/, qui solo la riproduzione.
// Nascono da strumenti/sintesi.js con strumenti/genera.js, che stampa anche la tabella SUONI (secondi).
// I temi del menu e del duello sono brani forniti a parte, preparati con strumenti/brano.py.
const DURATE = { menu: 116, duello: 116, 'duello-1': 93.75, 'duello-2': 116, 'duello-3': 116 }, MARGINE = .5;
const SUONI = { carta: [0, 0.1513], slancio: [0.2013, 0.2909], colpo: [0.5422, 1.3101], frantuma: [1.9022, 1.4361], tonfo: [3.3883, 1.3375], apre: [4.7758, 2.1253], leggenda: [6.9511, 2.3138], magia: [9.3149, 1.4263], insidia: [10.7912, 1.4301], dardo: [12.2713, 1.3336], bene: [13.6549, 1.4094], male: [15.1143, 1.2423], scudo: [16.4067, 1.3841], tic: [17.8407, 0.8742], ora: [18.7649, 1.8865], vince: [20.7014, 2.6968], perde: [23.4482, 2.2241] };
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
    regolaVolumi(); cambiaTema();
  } catch { }
}
function regolaVolumi() {
  if (!audio) return; const t = audio.c.currentTime;
  audio.musica.gain.setTargetAtTime(volume('musica') ** 1.5 * 1.2, t, .05); audio.effetti.gain.setTargetAtTime(volume('effetti') ** 1.5 * 2.6, t, .03); cambiaTema();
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
  if (!audio?.suoni || audio.c.state !== 'running' || !volume('effetti')) return;
  const t = audio.c.currentTime; if (t - (audio.ultimo[tipo] ?? -1) < .07) return; audio.ultimo[tipo] = t;
  const s = audio.c.createBufferSource(); s.buffer = audio.suoni; s.connect(audio.effetti); s.start(t, ...SUONI[tipo]);
  if (tipo === 'vince' || tipo === 'perde' || tipo === 'leggenda') { const g = audio.abbassa.gain; g.cancelScheduledValues(t); g.setTargetAtTime(.25, t, .1); g.setTargetAtTime(1, t + (tipo === 'leggenda' ? 1.4 : 2.6), .5) }
}
for (const e of ['pointerdown', 'pointerup', 'keydown']) addEventListener(e, accendiAudio, true);
document.addEventListener('visibilitychange', () => { if (audio) document.hidden ? audio.c.suspend() : audio.c.resume().catch(() => { }) });
