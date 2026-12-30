/* Modalità speciali: Spedizione, boss, draft e sfide della settimana. In alto dati e regole, che girano anche senza pagina; sotto l'interfaccia. */
/* Poteri: valgono per tutto il duello. Le chiavi inizio, fine, risveglio, attacco, morte, ora, strategia, insidia, unione sono effetti come quelli delle carte;
   volte = quante volte per turno. fisso = bonus costante (fronte: solo in prima linea; ora: solo nell'ora della propria Casa; el/kw: solo quelle creature).
   mano, vita, sabbia, insidiaPronta valgono all'inizio del duello; viaggio e strategie cambiano le regole. liv = 1 comune, 2 raro, 0 solo per boss e sfide */
const POTERI = {
  rugiada: { nome: 'Rugiada', casa: 0, liv: 1, testo: 'All’inizio del tuo turno recuperi 30 punti Vita.', inizio: [['heal', 30]] },
  scorza: { nome: 'Scorza antica', casa: 0, liv: 1, testo: 'Le tue creature hanno +20 Vigore.', fisso: { t: 20 } },
  benedizione: { nome: 'Benedizione', casa: 0, liv: 1, testo: 'Le tue creature che si risvegliano ottengono +10 Forza e +10 Vigore.', risveglio: [['buff', 'self', 10, 10]] },
  cuore: { nome: 'Cuore grande', casa: 0, liv: 1, testo: 'La tua Vita massima aumenta di 200 e ne recuperi altrettanta.', vita: 200 },
  egidalba: { nome: 'Prima luce', casa: 0, liv: 2, testo: 'Una volta per turno, la creatura che si risveglia riceve uno scudo.', risveglio: [['shield', 'self']], volte: 1 },
  vessillo: { nome: 'Vessillo', casa: 1, liv: 1, testo: 'Le tue creature hanno +20 Forza.', fisso: { f: 20 } },
  scintilla: { nome: 'Scintilla', casa: 1, liv: 1, testo: 'Quando una tua creatura si risveglia, infliggi 20 danni al rivale.', risveglio: [['dmg', 20]] },
  avanguardia: { nome: 'Avanguardia', casa: 1, liv: 1, testo: 'La tua combattente in prima linea ha +40 Forza.', fisso: { f: 40, fronte: true } },
  braciere: { nome: 'Braciere', casa: 1, liv: 1, testo: 'Quando una tua creatura attacca, infliggi 15 danni al rivale.', attacco: [['dmg', 15]] },
  impeto: { nome: 'Impeto', casa: 1, liv: 2, testo: 'Quando una tua creatura attacca, ottiene +20 Forza per sempre.', attacco: [['buff', 'self', 20, 0]] },
  trappolaio: { nome: 'Trappolaio', casa: 2, liv: 1, testo: 'Quando attivi un’insidia, infliggi 60 danni al rivale e peschi una carta.', insidia: [['dmg', 60], ['draw', 1]] },
  agguato: { nome: 'Agguato', casa: 2, liv: 1, testo: 'Cominci ogni duello con un’insidia già preparata.', insidiaPronta: 1 },
  eco: { nome: 'Eco', casa: 2, liv: 1, testo: 'La prima volta in ogni turno in cui usi una strategia, peschi una carta.', strategia: [['draw', 1]], volte: 1 },
  doppiamente: { nome: 'Doppia mente', casa: 2, liv: 2, testo: 'Puoi usare una strategia in più in ogni turno.', strategie: true },
  malocchio: { nome: 'Malocchio', casa: 2, liv: 1, testo: 'All’inizio del tuo turno la creatura nemica più forte perde 20 Forza.', inizio: [['buff', 'eStrong', -20, 0]] },
  lutto: { nome: 'Lutto', casa: 3, liv: 1, testo: 'La prima volta in ogni turno in cui una tua creatura viene distrutta, peschi una carta.', morte: [['draw', 1]], volte: 1 },
  vendicatore: { nome: 'Vendetta dei caduti', casa: 3, liv: 1, testo: 'Quando una tua creatura viene distrutta, infliggi 40 danni al rivale.', morte: [['dmg', 40]] },
  rinascita: { nome: 'Rinascita', casa: 3, liv: 2, testo: 'La prima volta in ogni turno in cui una tua creatura viene distrutta, torna in campo la tua creatura più forte con viaggio 0 caduta prima.', morte: [['revive', 0]], volte: 1 },
  campana: { nome: 'Campana funebre', casa: 3, liv: 1, testo: 'Quando l’ora cambia, infliggi 25 danni al rivale.', ora: [['dmg', 25]] },
  clessidra: { nome: 'Molla carica', liv: 1, testo: 'All’inizio del tuo turno le tue creature in viaggio perdono un rintocco in più.', inizio: [['tick', 1]] },
  scorciatoia: { nome: 'Scorciatoia', liv: 2, testo: 'Le tue creature con viaggio 2 o più hanno un rintocco in meno.', viaggio: true },
  sintonia: { nome: 'Sintonia', liv: 1, testo: 'Le tue creature hanno +30 Forza e +30 Vigore nell’ora della loro Casa.', fisso: { f: 30, t: 30, ora: true } },
  riserva: { nome: 'Riserva', liv: 1, testo: 'Cominci ogni duello con una carta in più in mano.', mano: 1 },
  granaio: { nome: 'Granaio di sabbia', liv: 1, testo: 'Cominci ogni duello con 3 di sabbia in più nella Clessidra.', sabbia: 3 },
  lancettista: { nome: 'Mano sulla lancetta', liv: 2, testo: 'La prima volta in ogni turno in cui l’ora cambia, ottieni 1 di sabbia.', ora: [['sabbia', 1]], volte: 1 },
  abbondanza: { nome: 'Abbondanza', liv: 2, testo: 'All’inizio del tuo turno peschi una carta in più.', inizio: [['draw', 1]] },
  astrolabio: { nome: 'Astrolabio', liv: 1, testo: 'Quando formi una Costellazione, infliggi 80 danni al rivale e recuperi 80 punti Vita.', unione: [['dmg', 80], ['heal', 80]] },
  // Solo per le sfide della settimana: valgono per tutti e due
  sMente: { nome: 'Doppia mente', liv: 0, testo: 'Ogni duellante può usare una strategia in più in ogni turno.', strategie: true },
  sVia: { nome: 'Strade corte', liv: 0, testo: 'Tutte le creature con viaggio 2 o più hanno un rintocco in meno.', viaggio: true },
  sVetro: { nome: 'Lame di vetro', liv: 0, testo: 'Tutte le creature hanno +50 Forza e −20 Vigore.', fisso: { f: 50, t: -20 } },
  sPietra: { nome: 'Pelle di pietra', liv: 0, testo: 'Tutte le creature hanno +50 Vigore.', fisso: { t: 50 } },
  sPiena: { nome: 'Mani piene', liv: 0, testo: 'Ogni duellante pesca una carta in più all’inizio del turno.', inizio: [['draw', 1]] },
  sCorsa: { nome: 'Il tempo corre', liv: 0, testo: 'A ogni turno la meridiana avanza di un’ora in più.', inizio: [['push', 1]] },
  sOra: { nome: 'Ora del potere', liv: 0, testo: 'Le creature nell’ora della loro Casa hanno +40 Forza e +40 Vigore.', fisso: { f: 40, t: 40, ora: true } },
  sFaville: { nome: 'Pioggia di faville', liv: 0, testo: 'Quando una creatura si risveglia, il rivale di chi la possiede subisce 25 danni.', risveglio: [['dmg', 25]] },
  sPalco: { nome: 'A carte scoperte', liv: 0, testo: 'Alla fine del turno le creature risvegliate di chi ha giocato vengono scoperte.', fine: [['svela']] },
  sLutto: { nome: 'Nessuno dimentica', liv: 0, testo: 'Quando una creatura viene distrutta, chi la possedeva infligge 30 danni.', morte: [['dmg', 30]] },
  // Solo per i boss
  bArena: { nome: 'Signore dell’arena', liv: 0, testo: 'La combattente del boss ha +20 Forza e +20 Vigore.', fisso: { f: 20, t: 20, fronte: true } },
  bFolla: { nome: 'Grido della folla', liv: 0, testo: 'Quando una creatura del boss attacca, subisci 20 danni.', attacco: [['dmg', 20]] },
  bRisacca: { nome: 'Risacca', liv: 0, testo: 'Quando l’ora cambia, la tua creatura più forte perde 20 Vigore e il boss recupera 20 punti Vita.', ora: [['buff', 'eStrong', 0, -20], ['heal', 20]] },
  bGorgo: { nome: 'Gorgo', liv: 0, testo: 'All’inizio del turno del boss la tua creatura risvegliata con il Vigore più basso torna in mano.', inizio: [['bounce', 'eWeak']] },
  bCalcolo: { nome: 'Mossa calcolata', liv: 0, testo: 'All’inizio del turno del boss la tua creatura più forte perde 20 Forza e 20 Vigore.', inizio: [['buff', 'eStrong', -20, -20]] },
  bScacco: { nome: 'Scacco al re', liv: 0, testo: 'Ogni turno del boss: scarti una carta a caso e lui ne pesca una in più.', inizio: [['discard', 1], ['draw', 1]] },
  bOssa: { nome: 'Fiato di tomba', liv: 0, testo: 'Quando una creatura del boss viene distrutta, subisci 40 danni.', morte: [['dmg', 40]] },
  bRitorno: { nome: 'Nessuno riposa', liv: 0, testo: 'All’inizio del turno del boss una sua creatura con viaggio 1 o inferiore torna dal cimitero.', inizio: [['revive', 1]] },
  bRuggine: { nome: 'Ruggine', liv: 0, testo: 'La prima volta in ogni turno in cui una creatura del boss si risveglia, le tue creature in viaggio ottengono un rintocco.', risveglio: [['delay', 1]], volte: 1 },
  bFine: { nome: 'Ultimo rintocco', liv: 0, testo: 'All’inizio del turno del boss subisci 40 danni.', inizio: [['dmg', 40]] },
  bVuoto: { nome: 'Cielo vuoto', liv: 0, testo: 'Le creature del boss hanno +20 Forza e +20 Vigore.', fisso: { f: 20, t: 20 } },
  bCrollo: { nome: 'Crollo delle stelle', liv: 0, testo: 'All’inizio del turno del boss viene distrutta la tua creatura con il Vigore più basso, se ha Vigore 150 o inferiore.', inizio: [['hit', 'eWeak', 150]] }
};
/* Boss: la prima fase vale dall'inizio; le altre scattano quando la Vita scende alla soglia. campo = creature che entrano, fissa = ora che non cambia, fx = effetto immediato */
const BOSS = {
  tauron: { nome: 'Tauron, Signore del Colosseo', volto: 'tauron', casa: 1, atto: 0, vita: 440, frase: 'La folla vuole un vincitore. Io voglio un avversario.', mazzo: 'tauron fante3 gladiatore2 soldatino3 toro2 scorpione2 cinghiale2 trombettiere2 mantide2 riflesso2 fuoco arrembaggio lottatore2',
    fasi: [{ nome: 'Il campione', poteri: ['bArena'] }, { nome: 'La furia del toro', soglia: .5, poteri: ['bArena', 'bFolla'], campo: ['gladiatore'] }] },
  calipsa: { nome: 'Calipsa, Regina dei Relitti', volto: 'calipsa', casa: 2, atto: 0, vita: 420, frase: 'Tutto ciò che affonda diventa mio.', mazzo: 'calipsa anguilla2 medusa2 mozzo3 vedetta2 polpo2 sirena2 gabbiano2 granchio2 spettrale2 volpe2 contrattempo2 minuti piranha2',
    fasi: [{ nome: 'Bassa marea', poteri: ['bRisacca'] }, { nome: 'Mare in tempesta', soglia: .5, poteri: ['bRisacca', 'bGorgo'] }] },
  arcanum: { nome: 'Arcanum, il Gioco Perfetto', volto: 'arcanum', casa: 2, atto: 1, vita: 650, arena: 'teatro', frase: 'Hai già perso. Devi solo arrivarci.', mazzo: 'arcanum scacco spadaccina2 cucu2 chiavetta2 marionetta3 prestigiatore2 illusionista2 ballerina2 polpo2 mercante2 contrattempo2 minuti2 maschere spinta2 falena2',
    fasi: [{ nome: 'Apertura', poteri: ['bCalcolo'] }, { nome: 'Matto in tre', soglia: .5, poteri: ['bCalcolo', 'bScacco'], fx: [['reseal', 'eStrong', 2]] }] },
  moros: { nome: 'Moros, Drago delle Tombe', volto: 'moros', casa: 3, atto: 1, vita: 650, arena: 'cripta', frase: 'Ogni tua vittoria riempie il mio regno.', mazzo: 'moros topo3 lupo3 ossolino2 civetta2 ragno2 becchino2 mummia2 cavaliere2 vedova2 medusa cenere2 fossa2 rintocco patto negromante2',
    fasi: [{ nome: 'Il guardiano', poteri: ['bOssa'] }, { nome: 'Il regno si alza', soglia: .5, poteri: ['bOssa', 'bRitorno'], campo: ['lupo'] }] },
  obliton: { nome: 'Obliton, la Fine del Tempo', volto: 'obliton', casa: 3, atto: 2, vita: 840, arena: 'torre', frase: 'Prima di me non c’era il tempo. Dopo di me, nemmeno.', mazzo: 'obliton orazero carceriere2 meccanica2 mietitore2 becchino2 chirottero2 chirurgo2 ramato2 corvomolla2 sposa2 gufo2 lupo2 cavaliere2 rintocco cenere2 abisso fossa vendetta sospensione',
    fasi: [{ nome: 'Gli ingranaggi', poteri: ['bRuggine'] }, { nome: 'La notte ferma', soglia: .66, poteri: ['bRuggine', 'bCalcolo'], fissa: 3 }, { nome: 'L’ultimo rintocco', soglia: .33, poteri: ['bFine', 'bCalcolo'], campo: ['orazero'], fissa: 3 }] },
  vuoto: { nome: 'Nyxar, il Cielo Vuoto', volto: 'vuoto', casa: 3, atto: 2, vita: 840, arena: 'cimiterostelle', frase: 'Ho spento stelle più antiche del tuo nome.', mazzo: 'vuoto saturnia fantasmaastro2 topoluna3 iguanacosmica2 cannibalelune2 lupamannara2 lince2 lupo2 civetta2 cavaliere2 razza2 necrovar cenere2 richiamocaccia2 sepolturaviva abisso2 vendetta fossa',
    fasi: [{ nome: 'Eclissi', poteri: ['bVuoto'] }, { nome: 'Le stelle cadono', soglia: .66, poteri: ['bVuoto', 'bOssa'], fx: [['dmg', 80]] }, { nome: 'Il vuoto', soglia: .33, poteri: ['bVuoto', 'bCrollo'], fx: [['reseal', 'eAll', 1]] }] }
};
// Bonus dei poteri, sommato in bonus() del motore. Vale per entrambi i lati, ciascuno con i propri
function bonusPoteri(G, c, k) {
  if (c.sig) return 0; const p = G.p.find(p => p.poteri && p.campo.some(x => x?.u === c.u)); if (!p) return 0; let v = 0; const b = DB[c.id];
  for (const id of p.poteri) { const f = POTERI[id].fisso; if (f?.[k] && (!f.fronte || p.campo[0]?.u === c.u) && (!f.ora || b.casa === G.ora) && (!f.el || f.el === b.el)) v += f[k] }
  return v;
}
/* Prepara un duello di una modalità. io e lui: { mazzo, cielo, vita, max, poteri }; lui può avere anche boss e arena.
   ora, fissa, rimescola: condizioni del duello */
function duelloModo({ io, lui, ora, fissa, rimescola, primo = Math.random() * 2 | 0 }) {
  return Duello.nuovo(io.mazzo, lui.mazzo, primo, REGOLE.vita, (G, crea) => {
    if (fissa !== undefined) G.ora = G.fissa = fissa; else if (ora !== undefined) G.ora = ora;
    if (rimescola) G.rimescola = true;
    [io, lui].forEach((x, i) => {
      const p = G.p[i]; p.poteri = [...x.poteri || []]; p.vitaMax = x.max || x.vita || REGOLE.vita; p.vita = Math.min(p.vitaMax, x.vita || REGOLE.vita);
      if (x.boss) { p.boss = x.boss; p.fase = 0; p.poteri = [...BOSS[x.boss].fasi[0].poteri] }
      if (x.arena) G.arena = { ...crea(x.arena), i, i0: i };
      for (const id of p.poteri) {
        const w = POTERI[id]; for (let k = 0; k < (w.mano || 0) && p.mazzo.length; k++) p.mano.push(p.mazzo.pop());
        if (w.sabbia) p.sabbia = Math.min(REGOLE.sabbiaMax, (p.sabbia || 0) + w.sabbia);
        if (w.insidiaPronta) { const k = p.mazzo.findIndex(c => DB[c.id].tipo === 'insidia'); p.insidie.push(k < 0 ? crea(['rovi', 'riflesso', 'miraggio', 'promessa'][Math.random() * 4 | 0]) : p.mazzo.splice(k, 1)[0]) }
      }
    });
  }, [io.cielo || [], lui.cielo || []]);
}
const aCaso = l => l[Math.random() * l.length | 0];
// Una carta a caso della rarità data che il mazzo può ancora accogliere; affine = preferisce quelle che legano con il mazzo
function cartaPer(mazzo, rar, { affine = false, tipo, fuori = [] } = {}) {
  const l = CARTE.filter(c => c.rar === rar && (!tipo || c.tipo === tipo) && !fuori.includes(c.id) && mazzo.filter(x => x === c.id).length < maxCopie(c.id)); if (!l.length) return null;
  if (!affine || !mazzo.length) return aCaso(l).id;
  return [...Array(6)].map(() => aCaso(l)).map(c => [c.id, mazzo.reduce((t, x) => t + sinergia(x, c.id), 0)]).sort((a, b) => b[1] - a[1])[0][0];
}
const sorteggia = p => { let x = Math.random() * p.reduce((a, b) => a + b, 0), r = 1; for (const q of p) { if ((x -= q) < 0) return r; r++ } return p.length };
// Tre carte diverse: la prima e la seconda legano con il mazzo, la terza è una sorpresa. Una creatura c'è sempre
function treCarte(mazzo, sorti, stessa) {
  const l = [], r0 = sorteggia(sorti);
  for (let k = 0; k < 3; k++) { const id = cartaPer(mazzo, stessa ? r0 : sorteggia(sorti), { affine: k < 2, fuori: l, tipo: k ? undefined : 'creatura' }); if (id) l.push(id) }
  return mescola(l);
}

/* ---- Spedizione ---- */
const ATTI = [
  { nome: 'Le strade di Quadrante', sfondo: 'bazar', sorti: [36, 40, 19, 5], vita: [320, 400], liv: 0, rivali: ['branco', 'brina', 'latta', 'compagnia', 'rocco', 'traghettatore'] },
  { nome: 'Le terre contese', sfondo: 'colosseo', sorti: [18, 36, 32, 12, 2], vita: [460, 540], liv: 1, rivali: ['calante', 'campanaro', 'salmastra', 'carceriere', 'nino', 'medicopeste', 'contrabbandiera'] },
  { nome: 'La Torre dell’Orologio', sfondo: 'torre', sorti: [4, 26, 40, 23, 7], vita: [600, 700], liv: 1, rivali: ['duccio', 'rotella', 'custodessa', 'orazero', 'sfingebianca', 'robin', 'babamorta', 'scheraza'] }
];
// Chi parte: un mazzo piccolo e un potere della propria Casa
const VIANDANTI = [
  { nome: 'Il Pellegrino', copertina: 'monaca', potere: 'rugiada', stile: 'Resiste e guarisce', mazzo: 'lepre2 allodola2 custode2 ariete2 ape2 tartaruga sentinella rovi gallo monaca' },
  { nome: 'La Fiammiferaia', copertina: 'domatrice', potere: 'scintilla', stile: 'Colpisce in fretta', mazzo: 'vipera2 galletto2 fante2 scorpione2 soldatino2 cinghiale geco colpo riflesso leone' },
  { nome: 'Il Borseggiatore', copertina: 'usurpatore', potere: 'trappolaio', stile: 'Inganna e controlla', mazzo: 'gatto2 volpe2 marionetta2 falena2 gabbiano2 corvo spinta contrattempo minuti polpo' },
  { nome: 'La Becchina', copertina: 'becchino', potere: 'lutto', stile: 'Trasforma le perdite in forza', mazzo: 'topo2 lupo2 civetta2 ragno2 cenere mozzo2 gufo nebbia imboscata vedova' }
];
const GRADI_SPED = 6; // gradi di difficoltà: ognuno aggiunge una condizione a quelle precedenti
const PENE = ['Nessuna condizione aggiuntiva.', 'I rivali hanno il 10% di Vita in più.', 'Dopo una vittoria recuperi meno Vita.', 'I boss hanno il 15% di Vita in più.', 'I rivali cominciano con una carta in più.', 'Cominci con 800 punti Vita.'];
const TIPI_SOSTA = { sosta: ['Fuoco da campo', 'Recupera Vita o migliora il mazzo'], mercante: ['Mercante', 'Spendi le monete in carte e poteri'], evento: ['Incontro', 'Non sai che cosa ti aspetta'] };
const nuovaMappa = () => ATTI.map((a, i) => {
  const r = mescola([...a.rivali]), due = () => mescola(['sosta', 'mercante', 'evento']).slice(0, 2).map(t => ({ t })), b = aCaso(Object.keys(BOSS).filter(k => BOSS[k].atto === i));
  return [[{ t: 'duello', r: r[0] }, { t: 'duello', r: r[1] }], due(), [{ t: 'duello', r: r[2] }, { t: 'arduo', r: r[3], p: poteriPer([], 1, true)[0] }], due(), [{ t: 'boss', r: b }]];
});
function poteriPer(avuti, n = 3, arduo) {
  const l = mescola(Object.keys(POTERI).filter(k => POTERI[k].liv && !avuti.includes(k) && (!arduo || !POTERI[k].vita && POTERI[k].liv < 2)));
  if (arduo) return l.slice(0, n); const rari = l.filter(k => POTERI[k].liv > 1), comuni = l.filter(k => POTERI[k].liv < 2), v = [];
  while (v.length < n && (rari.length || comuni.length)) v.push((Math.random() < .28 && rari.length || !comuni.length ? rari : comuni).pop()); return v;
}
function nuovaSpedizione(casa, grado = 0) {
  const max = grado > 4 ? 800 : 1000;
  return { casa, grado, vita: max, max, mazzo: leggi(VIANDANTI[casa].mazzo), poteri: [VIANDANTI[casa].potere], monete: 0, atto: 0, passo: 0, mappa: nuovaMappa(), fatti: 0, stato: { f: 'avvio', poteri: poteriPer([VIANDANTI[casa].potere]) } };
}
const rivaleDi = id => FIGURE[id] ? { ...FIGURE[id], id } : RIVALI.find(r => r.id === id);
// Il duello di un nodo della spedizione
function sfidaSpedizione(X, nodo) {
  const A = ATTI[X.atto], g = X.grado, io = { mazzo: X.mazzo, cielo: cieloDi(X.mazzo), vita: X.vita, max: X.max, poteri: X.poteri };
  if (nodo.t === 'boss') { const b = BOSS[nodo.r], v = Math.round(b.vita * (g > 2 ? 1.15 : 1) / 10) * 10, m = leggi(b.mazzo); return { io, lui: { mazzo: m, cielo: cieloDi(m, X.atto + 1), boss: nodo.r, vita: v, max: v, arena: b.arena }, rimescola: true } }
  const r = rivaleDi(nodo.r), m = mazzoStoria(r, A.liv), v = Math.round((A.vita[0] + (X.passo > 1 ? A.vita[1] - A.vita[0] : 0)) * (nodo.t === 'arduo' ? 1.2 : 1) * (g > 0 ? 1.1 : 1) / 10) * 10;
  return { io, lui: { mazzo: m, cielo: cieloDi(m, X.atto), vita: v, max: v, poteri: [...(nodo.t === 'arduo' ? [nodo.p] : []), ...(g > 3 ? ['riserva'] : [])] }, rimescola: true };
}
const nodoOra = X => X.mappa[X.atto]?.[X.passo]?.[X.stato.k];
const erroreSpedizione = X => [6, 2, 0][X.atto];
const curaX = (X, n) => { const p = X.vita; X.vita = Math.min(X.max, X.vita + n); return X.vita - p };
function prendiPotere(X, id) { X.poteri.push(id); if (POTERI[id].vita) { X.max += POTERI[id].vita; curaX(X, POTERI[id].vita) } }
function avanza(X) { if (++X.passo >= X.mappa[X.atto].length) { X.passo = 0; X.atto++ } X.stato = { f: X.atto >= ATTI.length ? 'fine' : 'mappa' } }
// Dopo una vittoria: Vita recuperata, monete, e una scelta. I duelli ardui e i boss danno anche un potere
function vintoSpedizione(X, vita) {
  const n = nodoOra(X), A = ATTI[X.atto], forte = n.t !== 'duello'; X.fatti++; X.vita = Math.max(1, Math.min(X.max, vita));
  const cura = curaX(X, n.t === 'boss' ? X.max : X.grado > 1 ? 100 : 180), monete = { duello: 30, arduo: 50, boss: 70 }[n.t]; X.monete += monete;
  X.stato = { f: 'premio', cura, monete, carte: treCarte(X.mazzo, forte ? A.sorti.map((q, i) => i < 2 ? q / 2 : q * 2) : A.sorti), poteri: forte ? poteriPer(X.poteri) : [] };
}
const PREZZI = [0, 25, 35, 55, 85, 120, 160], PREZZO_POTERE = 90, PREZZO_TOGLI = 35, PREZZO_CURA = 30;
function apriNodo(X, k) {
  const n = X.mappa[X.atto][X.passo][k], A = ATTI[X.atto]; X.stato = { f: n.t, k };
  if (n.t === 'mercante') { const c = []; for (let i = 0; i < 4; i++) { const id = cartaPer(X.mazzo, sorteggia(A.sorti.map((q, j) => j < 1 ? q / 3 : q * 1.3)), { affine: i < 3, fuori: c }); if (id) c.push(id) } Object.assign(X.stato, { carte: c, poteri: poteriPer(X.poteri, 2), presi: [] }) }
  if (n.t === 'evento') { const id = X.stato.id = aCaso(Object.keys(INCONTRI).filter(e => !X.visti?.includes(e))) || Object.keys(INCONTRI)[0]; (X.visti ||= []).push(id); if (INCONTRI[id].prepara) X.stato.dati = INCONTRI[id].prepara(X) }
}
const togliCarta = (X, id) => { const k = X.mazzo.indexOf(id); if (k > -1) X.mazzo.splice(k, 1) };
const debole = X => [...X.mazzo].sort((a, b) => valore(DB[a]) - valore(DB[b]))[0];
/* Incontri: ogni scelta ha un testo, l'effetto dichiarato e una funzione che restituisce il racconto di ciò che è successo */
const INCONTRI = {
  fonte: { nome: 'La fonte immobile', img: 'naiade', testo: 'L’acqua è ferma come vetro. Riflette un’ora diversa dalla tua.', scelte: [
    { t: 'Bevi', e: 'Recuperi 300 punti Vita', fai: X => `Recuperi ${curaX(X, 300)} punti Vita.` }, { t: 'Immergi una carta', e: 'La tua carta più debole diventa una rara', fai: X => { const v = debole(X); togliCarta(X, v); const n = cartaPer(X.mazzo, 3, { affine: true }); X.mazzo.push(n); return [`${DB[v].nome} riemerge come ${DB[n].nome}.`, n] } }] },
  bisca: { nome: 'La bisca sotto il ponte', img: 'croupier', testo: '«Una moneta lanciata non mente mai. Chi la lancia, a volte.»', scelte: [
    { t: 'Punta tutto', e: 'Metà delle volte raddoppi le monete, metà le perdi', si: X => X.monete > 0, fai: X => { const v = Math.random() < .5; X.monete = v ? X.monete * 2 : 0; return v ? `Vinci: ora hai ${X.monete} monete.` : 'Perdi tutte le monete.' } }, { t: 'Gioca con il sangue', e: 'Perdi 150 punti Vita, ottieni 80 monete', si: X => X.vita > 150, fai: X => { X.vita -= 150; X.monete += 80; return 'Esci con 80 monete e le gambe molli.' } }, { t: 'Vai via', e: 'Non succede nulla', fai: () => 'La porta si chiude alle tue spalle.' }] },
  orologiaio: { nome: 'L’orologiaio cieco', img: 'fabbro', testo: 'Tocca le tue carte una a una e ne sente il ticchettio. «Questa è di troppo.»', scelte: [
    { t: 'Dagli la carta più debole', e: 'La togli dal mazzo', si: X => X.mazzo.length > 10, fai: X => { const v = debole(X); togliCarta(X, v); return `${DB[v].nome} lascia il mazzo.` } }, { t: 'Fagli copiare la migliore', e: 'Aggiungi una copia della tua carta più forte, se il limite lo permette', fai: X => { const c = [...X.mazzo].sort((a, b) => valore(DB[b]) - valore(DB[a])).find(id => X.mazzo.filter(x => x === id).length < maxCopie(id)); if (!c) return 'Nessuna carta si può copiare.'; X.mazzo.push(c); return [`Ora hai una copia in più di ${DB[c].nome}.`, c] } }] },
  altare: { nome: 'L’altare delle ore perdute', img: 'sepolcro', testo: 'Una clessidra vuota aspetta di essere riempita. Non accetta sabbia.', scelte: [
    { t: 'Offri il tuo tempo', e: 'La Vita massima scende di 150, ottieni un potere', si: X => X.max > 400, fai: X => { X.max -= 150; X.vita = Math.min(X.vita, X.max); const p = poteriPer(X.poteri, 1)[0]; if (!p) return 'La clessidra resta vuota.'; prendiPotere(X, p); return `Ottieni ${POTERI[p].nome}: ${POTERI[p].testo}` } }, { t: 'Prega e basta', e: 'Recuperi 120 punti Vita', fai: X => `Recuperi ${curaX(X, 120)} punti Vita.` }] },
  carrozza: { nome: 'La carrozza rovesciata', img: 'mercante', testo: 'Il cocchiere è scappato. Nel fango brillano monete e una cassa chiusa.', scelte: [
    { t: 'Raccogli le monete', e: 'Ottieni 45 monete', fai: X => { X.monete += 45; return 'Ottieni 45 monete.' } }, { t: 'Forza la cassa', e: 'Una carta epica, ma perdi 200 punti Vita', si: X => X.vita > 200, fai: X => { X.vita -= 200; const n = cartaPer(X.mazzo, 4, { affine: true }); X.mazzo.push(n); return [`La serratura morde. Dentro c’è ${DB[n].nome}.`, n] } }] },
  specchio: { nome: 'Lo specchio in ritardo', img: 'sosia', testo: 'Il tuo riflesso si muove un istante dopo di te. Poi ti porge la mano.', scelte: [
    { t: 'Stringila', e: 'Scambi il tuo ultimo potere con uno a caso', si: X => X.poteri.length > 0, fai: X => { const v = X.poteri.pop(); if (POTERI[v].vita) { X.max -= POTERI[v].vita; X.vita = Math.min(X.vita, X.max) } const p = poteriPer([...X.poteri, v], 1)[0]; prendiPotere(X, p); return `${POTERI[v].nome} svanisce. Ottieni ${POTERI[p].nome}: ${POTERI[p].testo}` } }, { t: 'Rompi lo specchio', e: 'Perdi 80 punti Vita, ottieni 2 carte non comuni', si: X => X.vita > 80, fai: X => { X.vita -= 80; const l = [0, 0].map(() => { const n = cartaPer(X.mazzo, 2, { affine: true }); X.mazzo.push(n); return n }); return [`Tra le schegge trovi ${l.map(i => DB[i].nome).join(' e ')}.`, l[0]] } }] },
  bambina: { nome: 'La bambina con la lanterna', img: 'lanternaio', testo: '«Mi sono persa ieri. Tu quando ti sei perso?»', scelte: [
    { t: 'Accompagnala', e: 'Perdi 100 punti Vita, la Vita massima sale di 100', si: X => X.vita > 100, fai: X => { X.vita -= 100; X.max += 100; return 'All’alba la bambina non c’è più. Ti senti più forte: la Vita massima sale di 100.' } }, { t: 'Prendi la lanterna', e: 'Ottieni 25 monete e una carta non comune', fai: X => { X.monete += 25; const n = cartaPer(X.mazzo, 2, { affine: true }); X.mazzo.push(n); return [`Ottieni 25 monete e ${DB[n].nome}.`, n] } }] }
};
// Granelli e bustine alla fine: contano i duelli vinti, gli atti superati e il grado
const premioSpedizione = (X, vinta) => Math.round((X.fatti * 20 + X.atto * 60 + (vinta ? 200 : 0)) * (1 + X.grado * .15) / 5) * 5;

/* ---- Draft ---- */
const DRAFT = { carte: 20, vittorie: 5, sconfitte: 2, forti: [0, 6, 13, 19], premi: [20, 60, 110, 180, 270, 400], buste: [0, 0, 0, 1, 1, 3] };
const offertaDraft = m => treCarte(m, DRAFT.forti.includes(m.length) ? [0, 0, 0, 70, 24, 6] : [44, 36, 20], true);
const nuovoDraft = () => ({ mazzo: [], offerta: offertaDraft([]), vinte: 0, perse: 0, rivale: null });
// Quanto una carta giova a un mazzo in costruzione: serve all'avversario del draft e alle simulazioni
function giova(m, id) {
  const n = m.filter(x => DB[x].tipo === 'creatura').length, c = DB[id], t = m.length, lente = m.filter(x => DB[x].r > 1).length;
  return valore(c) + (t ? 1.7 * m.reduce((s, x) => s + sinergia(x, id), 0) / t : 0) + (c.tipo === 'creatura' ? n < t * .7 ? 1.5 : 0 : n < t * .62 ? -3 : 0) - (c.r > 1 && lente > t * .3 ? 1.5 : 0);
}
function mazzoDraft() { const m = []; while (m.length < DRAFT.carte) { const l = offertaDraft(m); m.push(l.sort((a, b) => giova(m, b) - giova(m, a))[0]) } return m }
const limitaScelte = X => { if (X.mazzo.length < DRAFT.carte) X.offerta = offertaDraft(X.mazzo); else { X.offerta = null; X.rivale ||= prossimoDraft() } };
const prossimoDraft = () => ({ r: aCaso(RIVALI).id, mazzo: mazzoDraft() });
const sfidaDraft = X => ({ io: { mazzo: X.mazzo, cielo: cieloDi(X.mazzo) }, lui: { mazzo: X.rivale.mazzo, cielo: cieloDi(X.rivale.mazzo) }, rimescola: true });
const erroreDraft = X => [9, 6, 3, 1, 0][Math.min(4, X.vinte)];

/* ---- Sfide della settimana ---- */
const REGOLE_SETTIMANA = [
  ...['Alba perenne', 'Mezzogiorno senza fine', 'Crepuscolo eterno', 'Notte senza fine'].map((nome, h) => ({ nome, testo: `L’ora resta sempre ${CASE[h].nome}, con la sua legge: ${LEGGI[h].testo[0].toLowerCase()}${LEGGI[h].testo.slice(1)}`, fissa: h })),
  ...['sMente', 'sVia', 'sVetro', 'sPietra', 'sPiena', 'sCorsa', 'sOra', 'sFaville', 'sPalco', 'sLutto'].map(k => ({ nome: POTERI[k].nome, testo: POTERI[k].testo, potere: k })),
  { nome: 'Duello breve', testo: 'I duellanti hanno 500 punti Vita.', vita: 500 }, { nome: 'Lunga giornata', testo: 'I duellanti hanno 1600 punti Vita.', vita: 1600 },
  { nome: 'Sabbie contese', testo: 'Il Colosseo del Sole Eterno è già in campo, e lo controlla il rivale.', arena: 'colosseo' }
];
// La settimana comincia il lunedì; il numero è uguale per tutti, quindi anche le sfide
const settimanaDi = (t = Date.now()) => { const d = new Date(t); return Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5 + 3) / 7) };
function seme(n) { let a = n * 2654435761 >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }
const PREMI_SETTIMANA = [100, 160, 260];
function sfideSettimana(n = settimanaDi()) {
  const c = seme(n), pesca = l => l.splice(c() * l.length | 0, 1)[0], regole = REGOLE_SETTIMANA.map((_, i) => i), rivali = RIVALI.map(r => r.id);
  // Le prime due hanno una regola, la terza due che non si contraddicono
  return [0, 1, 2].map(k => { const a = pesca(regole), l = [a]; if (k === 2) { const R = REGOLE_SETTIMANA[a], ok = regole.filter(i => { const q = REGOLE_SETTIMANA[i]; return !(R.fissa !== undefined && (q.fissa !== undefined || q.potere === 'sCorsa') || q.fissa !== undefined && R.potere === 'sCorsa' || R.vita && q.vita) }); l.push(ok[c() * ok.length | 0]) } return { regole: l, r: pesca(rivali), liv: [1, 1, 2][k], premio: PREMI_SETTIMANA[k] } });
}
function sfidaSettimana(s, mazzo, cielo) {
  const R = s.regole.map(i => REGOLE_SETTIMANA[i]), poteri = R.flatMap(r => r.potere || []), vita = R.find(r => r.vita)?.vita || REGOLE.vita, arena = R.find(r => r.arena)?.arena, suo = mazzoRivale(RIVALI.find(r => r.id === s.r), s.liv);
  return { io: { mazzo, cielo, vita, poteri }, lui: { mazzo: suo, cielo: cieloRivale(suo, s.liv), vita, poteri, arena }, fissa: R.find(r => r.fissa !== undefined)?.fissa };
}
/* ---- Boss, con il proprio mazzo ---- */
const ORDINE_BOSS = Object.keys(BOSS), PREMI_BOSS = [250, 400, 600];
const sfidaBoss = (id, mazzo, cielo) => { const b = BOSS[id], m = leggi(b.mazzo), v = [700, 1000, 1200][b.atto]; return { io: { mazzo, cielo }, lui: { mazzo: m, cielo: cieloDi(m, 3), boss: id, vita: v, max: v, arena: b.arena } } };

/* ---- Salvataggio: S.modi. Ciò che non torna si scarta, il resto si tiene ---- */
function normModi(o) {
  o = o && typeof o === 'object' ? o : {}; const n = v => Math.max(0, Math.floor(Number(v) || 0)), carte = l => (Array.isArray(l) ? l : []).filter(id => DB[id] && !DB[id].stella && id[0] !== '?' && id !== 'ignota'), pot = l => (Array.isArray(l) ? l : []).filter(k => Object.hasOwn(POTERI, k));
  const ris = { gradi: [0, 1, 2, 3].map(h => Math.min(GRADI_SPED, n(o.gradi?.[h]))), boss: Object.fromEntries(ORDINE_BOSS.map(k => [k, n(o.boss?.[k])])), spedizioni: n(o.spedizioni), draftMax: Math.min(DRAFT.vittorie, n(o.draftMax)), sett: { n: n(o.sett?.n), vinte: [0, 1, 2].map(i => !!o.sett?.vinte?.[i]) }, sped: null, draft: null };
  try {
    const x = o.sped; if (x) {
      const nodi = { duello: r => rivaleDi(r), arduo: r => rivaleDi(r), boss: r => Object.hasOwn(BOSS, r), sosta: () => 1, mercante: () => 1, evento: () => 1 }, s = x.stato || {};
      const X = { casa: n(x.casa) % 4, grado: Math.min(GRADI_SPED - 1, n(x.grado)), vita: n(x.vita), max: n(x.max), mazzo: carte(x.mazzo), poteri: pot(x.poteri), monete: n(x.monete), atto: n(x.atto), passo: n(x.passo), fatti: n(x.fatti), visti: (Array.isArray(x.visti) ? x.visti : []).filter(k => Object.hasOwn(INCONTRI, k)), mappa: x.mappa.map(a => a.map(l => l.map(q => { if (!Object.hasOwn(nodi, q.t) || !nodi[q.t](q.r)) throw 0; return { t: q.t, ...(q.r ? { r: q.r } : {}), ...(q.p && pot([q.p])[0] ? { p: q.p } : {}) } }))) };
      const nodo = X.mappa[X.atto]?.[X.passo]?.[n(s.k)]; if (!X.vita || !X.max || X.mazzo.length < 5 || X.mappa.length !== ATTI.length || X.atto < ATTI.length && !X.mappa[X.atto][X.passo]) throw 0;
      X.stato = X.atto >= ATTI.length ? { f: 'fine' } : s.f === 'avvio' && !X.atto && !X.passo && pot(s.poteri).length ? { f: 'avvio', poteri: pot(s.poteri) } : !nodo || !['premio', 'sosta', 'mercante', 'evento'].includes(s.f) || s.f !== 'premio' && s.f !== nodo.t || s.f === 'evento' && !Object.hasOwn(INCONTRI, s.id) ? { f: 'mappa' } : { f: s.f, k: n(s.k), cura: n(s.cura), monete: n(s.monete), carte: carte(s.carte), poteri: pot(s.poteri), presi: (Array.isArray(s.presi) ? s.presi : []).filter(q => typeof q === 'string').slice(0, 9), ...(s.id ? { id: s.id } : {}) };
      ris.sped = X;
    }
  } catch { }
  try { const x = o.draft; if (x) { const m = carte(x.mazzo).slice(0, DRAFT.carte), D = { mazzo: m, offerta: carte(x.offerta), vinte: n(x.vinte), perse: n(x.perse), rivale: null }; if (x.rivale && RIVALI.some(r => r.id === x.rivale.r) && carte(x.rivale.mazzo).length === DRAFT.carte) D.rivale = { r: x.rivale.r, mazzo: carte(x.rivale.mazzo) }; if (m.length >= DRAFT.carte || !D.offerta.length) limitaScelte(D); if (D.vinte < DRAFT.vittorie && D.perse < DRAFT.sconfitte) ris.draft = D } } catch { }
  return ris;
}
if (typeof module !== 'undefined') Object.assign(globalThis, { POTERI, BOSS, bonusPoteri, duelloModo, treCarte, cartaPer, ATTI, VIANDANTI, nuovaSpedizione, sfidaSpedizione, vintoSpedizione, apriNodo, avanza, prendiPotere, curaX, INCONTRI, nodoOra, erroreSpedizione, giova, DRAFT, nuovoDraft, mazzoDraft, limitaScelte, sfidaDraft, erroreDraft, prossimoDraft, REGOLE_SETTIMANA, sfideSettimana, sfidaSettimana, settimanaDi, ORDINE_BOSS, sfidaBoss, normModi, PREZZI, PREZZO_POTERE, PREZZO_TOGLI, PREZZO_CURA, premioSpedizione, debole, togliCarta });
