// Creazione automatica di un mazzo attorno a una carta. Ogni tema lega le carte che lo sfruttano (usa) a quelle che lo attivano (da)
const effetti = c => ['fx', 'open', 'hora', 'ombra', 'start', 'dom', 'masc', 'cong', 'rad', 'mir', 'des', 'sog', 'rep', 'pri', 'atk', 'death'].flatMap(k => c[k] || []).concat((c.scelte || []).flatMap(s => s.fx || []));
const ha = (c, ...tipi) => effetti(c).some(e => tipi.includes(e[0]));
const potenzia = (c, chi) => effetti(c).some(e => (e[0] === 'buff' || e[0] === 'temp') && e[1] === chi && (e[2] > 0 || e[3] > 0));
const indebolisce = c => effetti(c).some(e => e[0] === 'buff' && (e[2] < 0 || e[3] < 0));
const creatura = c => c.tipo === 'creatura';
const sposta = (c, h) => effetti(c).some(e => e[0] === 'push' || e[0] === 'hour' && (h === undefined || e[1] === h));
// peso = forza del legame. gruppo = le carte del tema si aiutano anche tra loro
const TEMI = [
  { nome: 'Dominio', peso: 1.6, gruppo: .3, usa: c => c.dom ? 1 : 0, da: c => c.tipo === 'arena' ? 1 : ha(c, 'conquista') ? .9 : ha(c, 'sfratta') ? -1 : 0, frase: 'Le arene e le carte che ne prendono il controllo attivano gli effetti Dominio.' },
  { nome: 'Marea', peso: 1.5, gruppo: .35, usa: c => c.ombra ? 1 : 0, da: c => sposta(c) ? 1 : 0, frase: 'Le carte che spostano l’ora attivano le Maree una volta in più.' },
  { nome: 'Richiamo', peso: 1.3, gruppo: .35, usa: c => c.hora ? 1 : 0, da: (c, u) => sposta(c, u.casa) ? 1 : 0, frase: 'Le carte che spostano la meridiana fanno arrivare prima l’ora dei Richiami.' },
  { nome: 'Carica', peso: .9, gruppo: .3, usa: c => c.start ? 1 : 0, da: c => ha(c, 'shield', 'stop') ? 1 : c.kw === 'guardia' ? .7 : 0, frase: 'Scudi, Guardia e insidie proteggono le creature che crescono a ogni turno.' },
  { nome: 'Maschera', peso: 1.2, gruppo: .35, usa: c => c.masc ? 1 : 0, da: c => ha(c, 'svela', 'copri') ? 1 : ha(c, 'extra') ? .5 : 0, frase: 'Scoprire e ricoprire le creature fa scattare più volte le Maschere.' },
  { nome: 'Congiunzione', peso: 1.3, gruppo: .3, usa: c => c.cong ? 1 : 0, da: (c, u) => c.kw === 'errante' ? 1 : c.arc && c.arc === u.arc ? .7 : ha(c, 'extra') ? .5 : 0, frase: 'Le creature Erranti e quelle dello stesso archetipo formano prima le Costellazioni.' },
  { nome: 'Radici', peso: 1.1, gruppo: .35, usa: c => c.rad ? 1 : 0, da: c => ha(c, 'radici') ? 1 : ha(c, 'shield', 'stop') ? .8 : c.kw === 'guardia' ? .7 : 0, frase: 'Guardia, scudi e insidie danno alle creature il tempo di mettere Radici.' },
  { nome: 'Miraggio', peso: 1.2, gruppo: .3, usa: c => c.mir ? 1 : 0, da: c => effetti(c).some(e => e[0] === 'bounce' && (e[1] === 'aWeak' || e[1] === 'T' && c.need !== 'enemy')) ? 1 : creatura(c) && c.r === 2 ? .5 : 0, frase: 'Riprendi in mano o offri le creature con Miraggio per ripetere i loro effetti.' },
  { nome: 'Disgelo', peso: 1.2, gruppo: .35, usa: c => c.des ? 1 : 0, da: c => ha(c, 'disgelo') ? 1 : ha(c, 'sabbia') ? .9 : c.arc === 'norreni' ? .4 : 0, frase: 'La sabbia e i poteri della clessidra fanno scattare il Disgelo a ogni turno.' },
  { nome: 'Sogno', peso: 1.2, gruppo: .35, usa: c => c.sog ? c.r / 2 : 0, da: c => ha(c, 'sogni') ? 1 : c.kw === 'guardia' && c.r < 2 ? .6 : ha(c, 'stop') ? .5 : 0, frase: 'Guardie e insidie proteggono i tuoi punti Vita mentre le creature sognano in viaggio.' },
  { nome: 'Reperto', peso: 1.1, gruppo: .35, usa: c => c.rep ? 1 : 0, da: c => ha(c, 'reperto') ? 1 : c.rep && c.r < 1 ? .4 : 0, frase: 'Le creature cadute continuano ad agire dal cimitero, una alla volta.' },
  { nome: 'Primo Colpo', peso: 1.1, gruppo: .3, usa: c => c.pri ? 1 : 0, da: c => ha(c, 'rinfodera') ? 1 : c.pri && c.kw === 'furia' ? .4 : ha(c, 'tick') ? .4 : 0, frase: 'Attacca presto con ogni creatura, poi rinfodera per ripetere i Primi Colpi.' },
  { nome: 'Rinascita', peso: 1.2, gruppo: 0, usa: c => ha(c, 'revive') ? 1 : 0, da: c => creatura(c) && c.r <= 2 ? (c.death ? .7 : 0) + (c.f + c.t > 380 && c.rar < 6 ? .5 : 0) : 0, frase: 'Le creature che cadono tornano in campo dal cimitero.' },
  { nome: 'Schiera', peso: .8, gruppo: 0, usa: c => potenzia(c, 'aAll') ? 1 : 0, da: c => creatura(c) && c.r < 2 ? .8 : 0, frase: 'Le creature rapide riempiono il campo e ricevono insieme i potenziamenti.' },
  { nome: 'Risveglio rapido', peso: .9, gruppo: 0, usa: c => creatura(c) && c.r > 1 ? (c.r - 1) / 2 : 0, da: c => ha(c, 'tick') ? 1 : creatura(c) && c.r === 0 ? .35 : 0, frase: 'Le creature potenti arrivano prima, togliendo rintocchi o con un’offerta.' },
  { nome: 'Assalto', peso: 1, gruppo: .5, usa: c => c.kw === 'furia' || c.atk ? 1 : creatura(c) && c.r < 2 && c.f > c.t ? .4 : 0, da: c => ha(c, 'temp', 'ancora') ? 1 : c.tipo !== 'arena' && ha(c, 'dmg') ? .5 : 0, frase: 'Attacchi ripetuti e danni diretti chiudono in fretta il duello.' },
  { nome: 'Fragilità', peso: 1, gruppo: 0, usa: c => effetti(c).some(e => e[0] === 'hit') ? 1 : 0, da: c => indebolisce(c) ? .8 : 0, frase: 'Prima indebolisci le creature nemiche, poi le distruggi.' },
  { nome: 'Controllo', peso: .9, gruppo: .7, usa: c => ha(c, 'delay', 'bounce', 'reseal', 'discard') ? 1 : 0, da: c => c.kw === 'elusiva' ? .5 : 0, frase: 'Rallenti il rivale e ne approfitti per colpirlo.' },
  { nome: 'Resistenza', peso: .8, gruppo: .5, usa: c => c.kw === 'guardia' ? 1 : creatura(c) && c.t >= c.f + 40 ? .5 : 0, da: c => ha(c, 'heal') ? .7 : 0, frase: 'Le difese tengono il campo mentre recuperi punti Vita.' },
  { nome: 'Potenziamento', peso: .9, gruppo: 0, usa: c => ['elusiva', 'vampira', 'furia'].includes(c.kw) ? 1 : 0, da: c => potenzia(c, 'T') || potenzia(c, 'aAll') ? .8 : 0, frase: 'I potenziamenti rendono di più sulle creature con Elusiva, Vampira o Furia.' },
  { nome: 'Archetipo', peso: .8, gruppo: 0, usa: c => c.arc ? 1 : 0, da: (c, u) => c.arc && c.arc === u.arc ? 1 : 0, frase: 'Le creature dello stesso archetipo attivano il loro Legame e formano le Costellazioni.' },
  { nome: 'Elemento', peso: 1.2, gruppo: 0, usa: c => creatura(c) ? 1 : 0, da: (c, u) => c.tipo === 'arena' && c.tutti.el?.includes(u.el) ? 1 : 0, frase: 'L’arena rafforza le creature del suo elemento.' }
];
const PROFILO = {};
const profilo = id => PROFILO[id] ??= TEMI.map(t => t.usa(DB[id]));
// Quanto un tema lega due carte
const legame = (i, a, b) => { const t = TEMI[i], ua = profilo(a)[i], ub = profilo(b)[i]; return t.peso * ((ua && ua * t.da(DB[b], DB[a])) + (ub && ub * t.da(DB[a], DB[b])) + t.gruppo * ua * ub) };
const COPPIE = {};
const sinergia = (a, b) => COPPIE[a + ' ' + b] ??= TEMI.reduce((s, _, i) => s + legame(i, a, b), DB[a].casa === DB[b].casa ? .5 : 0);
const PESI = { rar: 1, forza: 1.6, viaggio: .8, guida: 1.5, mazzo: 1.7 };
const valore = c => c.rar * PESI.rar + (creatura(c) ? PESI.forza * ((c.f + c.t) / 100 - c.r * PESI.viaggio) + (c.kw ? .4 : 0) : 1.2);
/* Restituisce un mazzo valido di n carte attorno a guida, usando solo le copie possedute. base = carte già scelte, che restano.
   Sceglie una carta alla volta: conta il legame con la guida, quello con le carte già scelte, il valore e l'equilibrio del mazzo */
function mazzoDa(guida, coll, n = 30, base = []) {
  const g = DB[guida], m = [], k = {}, perRar = {}, tipo = {}, viaggio = [0, 0, 0, 0];
  const libera = c => (k[c.id] || 0) < Math.min(maxCopie(c.id), coll[c.id] || 0) && (!LIMITI[c.rar] || (perRar[c.rar] || 0) < LIMITI[c.rar]);
  const metti = c => { m.push(c.id); k[c.id] = (k[c.id] || 0) + 1; perRar[c.rar] = (perRar[c.rar] || 0) + 1; tipo[c.tipo] = (tipo[c.tipo] || 0) + 1; if (creatura(c)) viaggio[c.r]++ };
  for (const id of base) metti(DB[id]);
  while (libera(g) && m.length < n) metti(g);
  if (!m.length) return m;
  const posti = { arena: Math.round(n / 15) + (g.dom || g.tipo === 'arena' ? 1 : 0), insidia: Math.round(n * .13), strategia: Math.round(n * .15) };
  posti.creatura = n - posti.arena - posti.insidia - posti.strategia;
  const curva = [.3, .4, .22, .08].map(q => q * posti.creatura);
  const mie = CARTE.filter(c => coll[c.id]), somme = mie.map(c => m.reduce((s, id) => s + sinergia(id, c.id), 0)), conGuida = mie.map(c => valore(c) + PESI.guida * sinergia(guida, c.id) + (c.casa === g.casa ? .8 : 0));
  while (m.length < n) {
    let scelta = null, meglio = -Infinity;
    for (const [i, c] of mie.entries()) {
      if (!libera(c)) continue;
      let v = conGuida[i] - (k[c.id] || 0) * .25 + PESI.mazzo * somme[i] / m.length;
      if ((tipo[c.tipo] || 0) >= posti[c.tipo]) v -= c.tipo === 'creatura' ? 4 : 9; // il posto in più va prima alle creature
      if (creatura(c)) v -= Math.max(0, viaggio[c.r] + 1 - curva[c.r]) * 1.2;
      if (v > meglio) { meglio = v; scelta = c }
    }
    if (!scelta) break; metti(scelta); mie.forEach((c, i) => { somme[i] += sinergia(scelta.id, c.id) });
  }
  return conCostellazioni(m, coll, [guida, ...base]);
}
// Se il mazzo forma meno di 3 Costellazioni, scambia le creature meno utili con quelle che servono, sempre tra le carte possedute
function conCostellazioni(m, coll, ferme) {
  const quanti = l => cieloDi(l, FIRMAMENTO, coll).length, fisse = [...ferme];
  const libera = (l, c) => l.filter(x => x === c.id).length < Math.min(maxCopie(c.id), coll[c.id] || 0) && (!LIMITI[c.rar] || l.filter(x => DB[x].rar === c.rar).length < LIMITI[c.rar]);
  const affine = c => valore(c) + PESI.guida * sinergia(ferme[0], c.id);
  for (let giro = 0; giro < FIRMAMENTO && quanti(m) < FIRMAMENTO; giro++) {
    let meglio = null; const ora = quanti(m);
    for (const s of COSTELLAZIONI.filter(s => coll[s.id])) {
      let p = [...m], costo = 0, persi = 0; if (!mancanti(s, p).length) continue;
      while (persi++ < 3) {
        const x = mancanti(s, p)[0]; if (!x) break;
        // la carta che manca, al posto della creatura meno utile che non serve già
        const tolte = [...fisse], via = p.map((id, i) => [id, i]).filter(([id]) => { const k = tolte.indexOf(id); if (k >= 0) { tolte.splice(k, 1); return false } return creatura(DB[id]) && !s.unione.some(u => vaBene(u, id)) }).sort((a, b) => affine(DB[a[0]]) - affine(DB[b[0]]))[0];
        if (!via) break; const q = p.filter((_, i) => i !== via[1]), c = CARTE.filter(c => coll[c.id] && vaBene(x, c.id) && libera(q, c)).sort((a, b) => affine(b) - affine(a))[0];
        if (!c) break; costo += Math.max(0, affine(DB[via[0]]) - affine(c)) + .5; p = [...q, c.id];
      }
      if (!mancanti(s, p).length && quanti(p) > ora && (!meglio || costo < meglio.costo)) meglio = { p, costo };
    }
    if (!meglio) break; m = meglio.p;
  }
  return m;
}
// Le carte possedute migliori per formare una Costellazione, oppure null se non bastano
function materialiPer(s, coll) {
  const l = []; for (const m of [...s.unione].sort((a, b) => (a[0] === '@') - (b[0] === '@'))) {
    const c = CARTE.filter(c => vaBene(m, c.id) && l.filter(x => x === c.id).length < Math.min(maxCopie(c.id), coll[c.id] || 0) && (!LIMITI[c.rar] || l.filter(x => DB[x].rar === c.rar).length < LIMITI[c.rar])).sort((a, b) => valore(b) - b.r - valore(a) + a.r)[0];
    if (!c) return null; l.push(c.id);
  }
  return l;
}
// Per la creazione automatica: la carta posseduta attorno a cui viene il mazzo migliore
function guidaMigliore(coll, base = []) {
  if (base.length) return [...new Set(base)].sort((a, b) => base.reduce((s, x) => s + sinergia(b, x) - sinergia(a, x), 0) + valore(DB[b]) - valore(DB[a]))[0];
  const mie = CARTE.filter(c => coll[c.id]), forza = c => valore(c) + mie.map(x => x === c ? 0 : sinergia(c.id, x.id) + valore(x) * .3).sort((a, b) => b - a).slice(0, 25).reduce((a, b) => a + b, 0) / 10;
  const prove = CASE.flatMap((_, h) => mie.filter(c => c.casa === h && creatura(c)).sort((a, b) => valore(b) - valore(a)).slice(0, 3));
  return prove.map(c => [c, forza(c)]).sort((a, b) => b[1] - a[1])[0]?.[0].id;
}
// I temi che tengono insieme il mazzo, dal più importante: quante carte lo sfruttano e quante lo attivano
function temiDi(m, guida) {
  return TEMI.map((t, i) => {
    const usano = m.filter(id => profilo(id)[i] >= .5 && (t.gruppo || m.some(d => d !== id && t.da(DB[d], DB[id]) >= .5))), attivano = m.filter(id => !usano.includes(id) && usano.some(u => t.da(DB[id], DB[u]) >= .5));
    const conGuida = m.reduce((s, id) => s + (id === guida ? 0 : legame(i, guida, id)), 0);
    return { ...t, usano: usano.length, attivano: attivano.length, forza: conGuida };
  }).filter(t => t.forza > 1 && t.usano && t.usano + t.attivano > 2).sort((a, b) => b.forza - a.forza).slice(0, 3);
}
if (typeof module !== 'undefined') Object.assign(globalThis, { mazzoDa, materialiPer, guidaMigliore, conCostellazioni, temiDi, sinergia, valore, TEMI, PESI });
