/* Modalità speciali: Spedizione, boss, draft e sfide della settimana. In alto dati e regole, che girano anche senza pagina; sotto l'interfaccia. */
/* Poteri: valgono per tutto il duello. Le chiavi inizio, fine, risveglio, attacco, morte, ora, strategia, insidia, unione sono effetti come quelli delle carte;
   volte = quante volte per turno. fisso = bonus costante (fronte: solo in prima linea; ora: solo nell'ora della propria Casa; el/kw: solo quelle creature).
   mano, vita, sabbia, insidiaPronta valgono all'inizio del duello; viaggio e strategie cambiano le regole. liv = 1 comune, 2 raro, 0 solo per boss e sfide */
const POTERI = {
  rugiada: { nome: 'Rugiada', casa: 0, liv: 1, testo: 'All’inizio del tuo turno recuperi 50 punti Vita.', inizio: [['heal', 50]] },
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
  bCrollo: { nome: 'Crollo delle stelle', liv: 0, testo: 'All’inizio del turno del boss viene distrutta la tua creatura con il Vigore più basso, se ha Vigore 150 o inferiore.', inizio: [['hit', 'eWeak', 150]] },
  bGelo: { nome: 'Gelo antico', liv: 0, testo: 'All’inizio del turno del boss la tua creatura più forte perde 20 Forza.', inizio: [['buff', 'eStrong', -20, 0]] },
  bGhiaccio: { nome: 'Tutto si ferma', liv: 0, testo: 'All’inizio del turno del boss la tua creatura risvegliata con il Vigore più basso perde 20 Forza e 20 Vigore.', inizio: [['buff', 'eWeak', -20, -20]] },
  bVeglia: { nome: 'Nessuno dorme', liv: 0, testo: 'Alla fine del turno del boss subisci 20 danni.', fine: [['dmg', 20]] },
  bIncubo: { nome: 'Incubo ricorrente', liv: 0, testo: 'La prima volta in ogni turno in cui una creatura del boss si risveglia, la tua creatura più forte perde 20 Vigore.', risveglio: [['buff', 'eStrong', 0, -20]], volte: 1 },
  bScavo: { nome: 'Ciò che è sepolto', liv: 0, testo: 'Alla fine del turno del boss si attiva il Reperto in cima al suo cimitero.', fine: [['reperto']] },
  bComando: { nome: 'Ultimo comando', liv: 0, testo: 'La prima volta in ogni turno in cui una creatura del boss viene distrutta, subisci 30 danni.', morte: [['dmg', 30]], volte: 1 },
  bFodero: { nome: 'Lama sempre pronta', liv: 0, testo: 'Alla fine del turno del boss le sue creature possono ripetere il Primo Colpo.', fine: [['rinfodera']] },
  bBuio: { nome: 'Passi nel buio', liv: 0, testo: 'La prima volta in ogni turno in cui una creatura del boss attacca, scarti una carta a caso.', attacco: [['discard', 1]], volte: 1 }
};
/* Boss: la prima fase vale dall'inizio; le altre scattano quando la Vita scende alla soglia. campo = creature che entrano, fissa = ora che non cambia, fx = effetto immediato */
const BOSS = {
  tauron: { nome: 'Tauron, Signore del Colosseo', volto: 'tauron', casa: 1, atto: 0, vita: 340, frase: 'La folla vuole un vincitore. Io voglio un avversario.', mazzo: 'tauron fante3 gladiatore2 soldatino3 toro2 scorpione2 cinghiale2 trombettiere2 mantide2 riflesso2 fuoco arrembaggio lottatore2',
    fasi: [{ nome: 'Il campione', poteri: ['bArena'] }, { nome: 'La furia del toro', soglia: .5, poteri: ['bArena', 'bFolla'], campo: ['gladiatore'] }] },
  calipsa: { nome: 'Calipsa, Regina dei Relitti', volto: 'calipsa', casa: 2, atto: 0, vita: 440, frase: 'Tutto ciò che affonda diventa mio.', mazzo: 'calipsa anguilla2 medusa2 mozzo3 vedetta2 polpo2 sirena2 gabbiano2 granchio2 spettrale2 volpe2 contrattempo2 minuti piranha2',
    fasi: [{ nome: 'Bassa marea', poteri: ['bRisacca'] }, { nome: 'Mare in tempesta', soglia: .5, poteri: ['bRisacca', 'bGorgo'] }] },
  arcanum: { nome: 'Arcanum, il Gioco Perfetto', volto: 'arcanum', casa: 2, atto: 1, vita: 600, arena: 'teatro', frase: 'Hai già perso. Devi solo arrivarci.', mazzo: 'arcanum scacco spadaccina2 cucu2 chiavetta2 marionetta3 prestigiatore2 illusionista2 ballerina2 polpo2 mercante2 contrattempo2 minuti2 maschere spinta2 falena2',
    fasi: [{ nome: 'Apertura', poteri: ['bCalcolo'] }, { nome: 'Matto in tre', soglia: .5, poteri: ['bCalcolo', 'bScacco'], fx: [['reseal', 'eStrong', 2]] }] },
  moros: { nome: 'Moros, Drago delle Tombe', volto: 'moros', casa: 3, atto: 1, vita: 600, arena: 'cripta', frase: 'Ogni tua vittoria riempie il mio regno.', mazzo: 'moros topo3 lupo3 ossolino2 civetta2 ragno2 becchino2 mummia2 cavaliere2 vedova2 medusa cenere2 fossa2 rintocco patto negromante2',
    fasi: [{ nome: 'Il guardiano', poteri: ['bOssa'] }, { nome: 'Il regno si alza', soglia: .5, poteri: ['bOssa', 'bRitorno'], campo: ['lupo'] }] },
  obliton: { nome: 'Obliton, la Fine del Tempo', volto: 'obliton', casa: 3, atto: 2, vita: 700, arena: 'torre', frase: 'Prima di me non c’era il tempo. Dopo di me, nemmeno.', mazzo: 'obliton orazero carceriere2 meccanica2 mietitore2 becchino2 chirottero2 chirurgo2 ramato2 corvomolla2 sposa2 gufo2 lupo2 cavaliere2 rintocco cenere2 abisso fossa vendetta sospensione',
    fasi: [{ nome: 'Gli ingranaggi', poteri: ['bRuggine'] }, { nome: 'La notte ferma', soglia: .66, poteri: ['bRuggine', 'bCalcolo'], fissa: 3 }, { nome: 'L’ultimo rintocco', soglia: .33, poteri: ['bFine', 'bCalcolo'], campo: ['orazero'], fissa: 3 }] },
  vuoto: { nome: 'Nyxar, il Cielo Vuoto', volto: 'vuoto', casa: 3, atto: 2, vita: 780, arena: 'cimiterostelle', frase: 'Ho spento stelle più antiche del tuo nome.', mazzo: 'vuoto saturnia fantasmaastro2 topoluna3 iguanacosmica2 cannibalelune2 lupamannara2 lince2 lupo2 civetta2 cavaliere2 razza2 necrovar cenere2 richiamocaccia2 sepolturaviva abisso2 vendetta fossa',
    fasi: [{ nome: 'Eclissi', poteri: ['bVuoto'] }, { nome: 'Le stelle cadono', soglia: .66, poteri: ['bVuoto', 'bOssa'], fx: [['dmg', 80]] }, { nome: 'Il vuoto', soglia: .33, poteri: ['bVuoto', 'bCrollo'], fx: [['reseal', 'eAll', 1]] }] },
  ymirak: { nome: 'Imrak, l’Inverno Prima del Mondo', volto: 'ymirak', serie: 10, casa: 3, atto: 1, vita: 600, arena: 'cimiteronavi', frase: 'Ho dormito mille inverni. Sei tu che fai rumore?', mazzo: 'ymirak nevara reginacristalli2 stregabufera3 conteghiaccio3 sciamanaluna3 draugr3 fondale2 abisso2 invernoeterno ultimorespiro3 squaloghiaccio pirabarca2 ghigliottina relitto',
    fasi: [{ nome: 'La montagna si muove', poteri: ['bGelo'] }, { nome: 'Glaciazione', soglia: .5, poteri: ['bGelo', 'bGhiaccio'], fx: [['reseal', 'eStrong', 2]] }] },
  insomnia: { nome: 'Insomnia, l’Occhio Aperto', volto: 'insomnia', serie: 11, casa: 3, atto: 2, vita: 780, arena: 'casaincubi', frase: 'Chiudi pure gli occhi. Io ti guardo lo stesso.', mazzo: 'insomnia pavoria mostroarmadio2 segugioinsonne3 bambolarotta2 gufooscuro3 dentista3 uomonero2 gufo paralisi falenaincubo2 abisso2 cavallonero2 contareombre ombraletto2 spettroarmadio',
    fasi: [{ nome: 'Luci spente', poteri: ['bVeglia'] }, { nome: 'Le tre di notte', soglia: .66, poteri: ['bIncubo'], fissa: 3 }, { nome: 'L’occhio si apre', soglia: .33, poteri: ['bVeglia', 'bIncubo'], campo: ['uomonero'] }] },
  omegaron: { nome: 'Omegar, l’Ultimo Comando', volto: 'omegaron', serie: 12, casa: 3, atto: 2, vita: 560, arena: 'necropolibronzo', frase: 'Tutti sono usciti. Resti solo tu.', mazzo: 'omegaron khepron colossosepolto2 galatys bibliotecaria2 vampiracircuito necroartefice3 sacerdotevetro2 lumicinotomba3 fanteterracotta3 estinzione abisso2 vegliantemorti risvegliocitta2 servocoppe3 ririparazione',
    fasi: [{ nome: 'Riaccensione', poteri: ['bScavo'] }, { nome: 'Protocollo sepolto', soglia: .66, poteri: ['bScavo'], campo: ['fanteterracotta'] }, { nome: 'Spegnere la luce', soglia: .33, poteri: ['bScavo', 'bComando'], fissa: 3 }] },
  yamirei: { nome: 'Yamirei, l’Ultima Ombra', volto: 'yamirei', serie: 13, casa: 3, atto: 2, vita: 560, arena: 'villaggiosenzanome', frase: 'Non voltarti. Non serve più.', mazzo: 'yamirei kuromei yugarei passivuoti2 capoclan2 signoracorvi3 lamaassetata3 mascheravolpe3 sicariapioggia2 lanternaspenta3 mezzanottesenzastelle2 centolanterne2 abisso2 ombraalleata fondale lamacanneto',
    fasi: [{ nome: 'La lama nel fodero', poteri: ['bFodero'] }, { nome: 'Luci che si spengono', soglia: .66, poteri: ['bFodero'], campo: ['vedettaluna'] }, { nome: 'L’ultima ombra', soglia: .33, poteri: ['bFodero', 'bBuio'], fissa: 3 }] }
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
  { nome: 'Le strade di Quadrante', sfondo: 'bazar', sorti: [36, 40, 19, 5], vita: [300, 360], liv: 0, rivali: ['branco', 'brina', 'latta', 'compagnia', 'rocco', 'traghettatore', 'piumino', 'sognantica', 'paleontologa', 'ostessa'] },
  { nome: 'Le terre contese', sfondo: 'colosseo', sorti: [18, 36, 32, 12, 2], vita: [420, 500], liv: 1, rivali: ['calante', 'campanaro', 'salmastra', 'carceriere', 'nino', 'medicopeste', 'contrabbandiera', 'halla', 'cacciatorebianco', 'mastrabrina', 'custodemausoleo', 'madrecorvina'] },
  { nome: 'La Torre dell’Orologio', sfondo: 'torre', sorti: [4, 26, 40, 23, 7], vita: [560, 650], liv: 1, rivali: ['duccio', 'rotella', 'custodessa', 'orazero', 'sfingebianca', 'robin', 'babamorta', 'scheraza', 'torgrim', 'ninnolo', 'bambinaia', 'zannaria', 'settimo', 'akemira', 'mirazuki'] }
];
// Chi parte: un mazzo piccolo e un potere della propria Casa
const VIANDANTI = [
  { nome: 'Il Pellegrino', copertina: 'monaca', potere: 'rugiada', stile: 'Resiste e guarisce', mazzo: 'lepre2 allodola2 custode2 ariete2 ape2 tartaruga sentinella rovi gallo monaca' },
  { nome: 'La Fiammiferaia', copertina: 'domatrice', potere: 'scintilla', stile: 'Colpisce in fretta', mazzo: 'vipera2 galletto2 fante2 scorpione2 soldatino2 cinghiale geco colpo riflesso leone' },
  { nome: 'Il Borseggiatore', copertina: 'usurpatore', potere: 'trappolaio', stile: 'Inganna e controlla', mazzo: 'gatto2 volpe2 marionetta2 falena2 gabbiano2 corvo spinta contrattempo minuti polpo' },
  { nome: 'La Becchina', copertina: 'becchino', potere: 'lutto', stile: 'Trasforma le perdite in forza', mazzo: 'topo2 lupo2 civetta2 ragno2 cenere mozzo2 gufo nebbia imboscata vedova' }
];
const GRADI_SPED = 6; // gradi di difficoltà: ognuno aggiunge una condizione a quelle precedenti
const PENE = ['Nessuna condizione aggiuntiva.', 'I rivali hanno il 10% di Vita in più.', 'Dopo una vittoria recuperi meno Vita.', 'I boss hanno il 15% di Vita in più.', 'I rivali cominciano con una carta in più.', 'Cominci con 1000 punti Vita invece di 1200.'];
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
  const max = grado > 4 ? 1000 : 1200;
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
  const cura = curaX(X, n.t === 'boss' ? X.max : X.grado > 1 ? 150 : 250), monete = { duello: 30, arduo: 50, boss: 70 }[n.t]; X.monete += monete;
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
const erroreDraft = X => [15, 11, 7, 4, 1][Math.min(4, X.vinte)];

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
const sfidaBoss = (id, mazzo, cielo) => { const b = BOSS[id], m = leggi(b.mazzo), v = { tauron: 650, calipsa: 850, obliton: 1000, insomnia: 1000, omegaron: 560, yamirei: 560 }[id] || [700, 1000, 1200][b.atto]; return { io: { mazzo, cielo }, lui: { mazzo: m, cielo: cieloDi(m, 3), boss: id, vita: v, max: v, arena: b.arena } } };

/* ---- Enigmi: vinci in questo turno. Mazzi vuoti e nessuna insidia, quindi nulla è lasciato al caso ----
   io e lui = creature in campo, la prima in prima linea ('' = posto vuoto, 'id:2' = in viaggio con 2 rintocchi); mossa = la prima di una soluzione, per l'aiuto */
function enigma(E) {
  let u = 1; const crea = id => ({ u: u++, id }), campo = l => { const c = Array(1 + REGOLE.retrovia).fill(null); l.forEach((x, k) => { if (!x) return; const [id, sig] = x.split(':'); c[k] = { ...unita(crea(id)), sig: +sig || 0, vista: true } }); return c };
  const P = (l, o = {}) => ({ vita: 1000, mazzo: [], mano: [], cimitero: [], insidie: [], usato: {}, cielo: [], sabbia: 0, quadrante: [0, 0, 0, 0], campo: campo(l), ...o });
  const io = P(E.io), lui = P(E.lui, { vita: E.vita, vitaMax: E.vita }); io.mano = E.mano.map(crea); io.cielo = (E.cielo || []).map(crea); io.cimitero = (E.cimitero || []).map(crea); io.sabbia = E.sabbia; io.quadrante = [...E.quadrante];
  return new Duello({ p: [io, lui], turno: 3, attivo: 0, primo: 0, ora: E.ora, arena: null, vince: null, fase: 1 });
}
const ENIGMI = [
  { ora: 2, sabbia: 2, quadrante: [1, 0, 0, 0], vita: 560, io: ['minotauro'], lui: ['illusionistad', 'cagnolino'], mano: ['alleanza', 'vedova', 'carroaurora'], mossa: { a: 'evoca', h: 5 } },
  { ora: 2, sabbia: 0, quadrante: [0, 0, 0, 1], vita: 830, io: ['', 'coccodrillo'], lui: ['ragnobosco', 'troll'], mano: ['alghe', 'sekhmira', 'colosseo'], mossa: { a: 'evoca', h: 5, off: 1 } },
  { ora: 0, sabbia: 0, quadrante: [1, 0, 0, 1], vita: 520, io: ['centaura', 'tassoardente', 'djinnfuoco'], lui: ['regolo', 'coriandola'], mano: ['primapioggia', 'centurioneastro'], mossa: { a: 'evoca', h: 7, off: 2 } },
  { ora: 0, sabbia: 1, quadrante: [0, 1, 0, 0], vita: 350, io: ['', 'razza:1', 'gazzabosco', 'salamandrabosco:1'], lui: ['lupo', 'leone'], mano: ['marcia', 'fenicealba'], mossa: { a: 'strategia', h: 6, s: 1, tg: 1 } },
  { ora: 2, sabbia: 3, quadrante: [0, 0, 1, 1], vita: 420, io: ['nerezza', 'aurelia:2'], lui: ['mangiafiamme', 'cignostella'], mano: ['colpo', 'salamandrina'], mossa: { a: 'strategia', h: 5 } },
  { ora: 0, sabbia: 1, quadrante: [1, 0, 0, 0], vita: 440, io: ['ammiraglio', 'rospo'], lui: ['torretta'], mano: ['maremoto', 'farfalla'], mossa: { a: 'strategia', h: 4 } },
  { ora: 0, sabbia: 1, quadrante: [0, 0, 1, 0], vita: 550, io: ['acquaiola'], lui: ['lupamannara'], mano: ['maledizionefaraone', 'ombrano', 'granfinale'], mossa: { a: 'evoca', h: 4 } },
  { ora: 1, sabbia: 0, quadrante: [0, 1, 0, 1], vita: 510, io: ['', 'ragnobosco:1', 'nefti'], lui: ['ammiraglio'], mano: ['contrario', 'medicopeste'], mossa: { a: 'schiera', u: 2 } },
  { ora: 2, sabbia: 1, quadrante: [0, 0, 1, 0], vita: 620, io: ['', 'civettuola:1', 'quaresima:2'], lui: ['coriandola'], mano: ['sterpaglie', 'capitanfracassa', 'fuoco'], mossa: { a: 'versa', h: 4 } },
  { ora: 2, sabbia: 0, quadrante: [1, 1, 1, 0], vita: 980, io: ['', 'ingannalberi', 'ignazar'], lui: ['pinguino'], mano: ['marcia', 'caronte'], mossa: { a: 'evoca', h: 5, off: 1 } },
  { ora: 0, sabbia: 0, quadrante: [0, 0, 1, 1], vita: 980, io: ['', 'campionessa'], lui: ['aquila'], mano: ['maschere', 'geco', 'pressione'], mossa: { a: 'strategia', h: 3, tg: 2 } },
  { ora: 3, sabbia: 0, quadrante: [0, 1, 1, 0], vita: 510, io: ['', 'volpecielo:2', 'faraonemorto'], lui: ['custode', 'foca'], mano: ['invito', 'ombrarazziatore'], mossa: { a: 'schiera', u: 2 } },
  { ora: 2, sabbia: 0, quadrante: [1, 1, 0, 1], vita: 620, io: ['leone', 'sepolcro'], lui: ['predone', 'orazero'], mano: ['valvola', 'sciamana'], mossa: { a: 'strategia', h: 5 } },
  { ora: 3, sabbia: 0, quadrante: [0, 1, 1, 0], vita: 360, io: ['', 'scintillastro'], lui: ['sfinge'], mano: ['tributo', 'salamandrina'], mossa: { a: 'schiera', u: 1 } },
  { ora: 0, sabbia: 1, quadrante: [0, 1, 0, 0], vita: 760, io: ['', 'volpe:2', 'oberonte'], lui: ['cavalloscopa'], mano: ['arrembaggio', 'carosello', 'mattutino'], mossa: { a: 'evoca', h: 5 } },
  { ora: 0, sabbia: 0, quadrante: [1, 0, 1, 1], vita: 710, io: ['tartaruga'], lui: ['tartaruga', 'sciacallo', 'orsofuoco'], mano: ['maschere', 'aquila', 'controballo'], mossa: { a: 'strategia', h: 5, tg: 4 } },
  { ora: 1, sabbia: 0, quadrante: [1, 1, 0, 0], vita: 510, io: ['', 'fauna', 'lanternaio', 'pescevela:1'], lui: ['troll', 'lepre', 'predonesabbia'], mano: ['colpo', 'mercenario'], mossa: { a: 'schiera', u: 1 } },
  { ora: 2, sabbia: 4, quadrante: [0, 0, 0, 1], vita: 410, io: ['funebre'], lui: ['', 'incantaserpenti'], mano: ['arrembaggio', 'chirottero'], mossa: { a: 'evoca', h: 4 } },
  { ora: 0, sabbia: 3, quadrante: [1, 0, 0, 0], vita: 660, io: ['', 'sentinella:2'], lui: ['leonealato'], mano: ['falce', 'sekhmira', 'tamburi'], mossa: { a: 'versa', h: 4 } },
  { ora: 0, sabbia: 1, quadrante: [0, 1, 0, 0], vita: 730, io: ['elianto', 'scarabeo', 'pantera'], lui: ['negromante'], mano: ['mappastellare', 'lucertolina', 'tregua'], mossa: { a: 'evoca', h: 6 } },
  { ora: 1, sabbia: 4, quadrante: [1, 0, 0, 1], vita: 510, io: ['sicario'], lui: ['rospomago'], mano: ['lunanera', 'passerotto'], mossa: { a: 'evoca', h: 4 } },
  { ora: 2, sabbia: 1, quadrante: [1, 1, 0, 0], vita: 520, io: ['', 'regineamazzoni:2'], lui: ['trombettiere'], mano: ['lunanera', 'manta', 'teatro'], mossa: { a: 'strategia', h: 3 } },
  { ora: 3, sabbia: 0, quadrante: [0, 1, 1, 1], vita: 410, io: ['civettadama'], lui: ['stregarampicante', 'ghiandino'], mano: ['semina', 'becchinofesta', 'vampata'], mossa: { a: 'versa', h: 4 } },
  { ora: 0, sabbia: 1, quadrante: [0, 0, 1, 1], vita: 530, io: ['picchio'], lui: ['sepolcro', 'orsoballo'], mano: ['bagliore', 'dogaressa', 'tregua'], mossa: { a: 'evoca', h: 5 } }
];

/* ---- Salvataggio: S.modi. Ciò che non torna si scarta, il resto si tiene ---- */
function normModi(o) {
  o = o && typeof o === 'object' ? o : {}; const n = v => Math.max(0, Math.floor(Number(v) || 0)), carte = l => (Array.isArray(l) ? l : []).filter(id => DB[id] && !DB[id].stella && id[0] !== '?' && id !== 'ignota'), pot = l => (Array.isArray(l) ? l : []).filter(k => Object.hasOwn(POTERI, k));
  const ris = { gradi: [0, 1, 2, 3].map(h => Math.min(GRADI_SPED, n(o.gradi?.[h]))), boss: Object.fromEntries(ORDINE_BOSS.map(k => [k, n(o.boss?.[k])])), spedizioni: n(o.spedizioni), draftMax: Math.min(DRAFT.vittorie, n(o.draftMax)), enigmi: [...new Set((Array.isArray(o.enigmi) ? o.enigmi : []).map(n))].filter(i => ENIGMI[i]), sett: { n: n(o.sett?.n), vinte: [0, 1, 2].map(i => !!o.sett?.vinte?.[i]) }, sped: null, draft: null };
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
if (typeof module !== 'undefined') Object.assign(globalThis, { POTERI, BOSS, bonusPoteri, duelloModo, treCarte, cartaPer, ATTI, VIANDANTI, nuovaSpedizione, sfidaSpedizione, vintoSpedizione, apriNodo, avanza, prendiPotere, curaX, INCONTRI, nodoOra, erroreSpedizione, giova, DRAFT, nuovoDraft, mazzoDraft, limitaScelte, sfidaDraft, erroreDraft, prossimoDraft, REGOLE_SETTIMANA, sfideSettimana, sfidaSettimana, settimanaDi, ORDINE_BOSS, sfidaBoss, normModi, enigma, ENIGMI, PREZZI, PREZZO_POTERE, PREZZO_TOGLI, PREZZO_CURA, premioSpedizione, debole, togliCarta });

/* ---- Interfaccia ---- */
const VISTA_MODO = { sped: 'spedizione', boss: 'boss', draft: 'draft', sett: 'settimana', enigma: 'enigmi' };
const nPoteri = l => `<ul class="poteriL">${l.map(id => `<li class="${POTERI[id].casa === undefined ? '' : 'k' + POTERI[id].casa}">${POTERI[id].casa === undefined ? segno('quadrante', 'casata') : stemma(POTERI[id].casa)}<div><b>${POTERI[id].nome}</b><span>${POTERI[id].testo}</span></div></li>`).join('')}</ul>`;
const riga = (img, titolo, testo, attr, extra = '', cl = '') => `<button class="rigaM ${cl}" ${attr}>${img}<span><b>${titolo}</b><small>${testo}</small></span>${extra}</button>`;
// Le voci nel menu Gioca
function sezioneModi(modo) {
  const M = S.modi, X = M.sped, D = M.draft, sett = settimanaOra(), vintiB = ORDINE_BOSS.filter(k => M.boss[k]).length;
  return `<h2>Modalità speciali</h2><div class="listaModi speciali">${[
    modo('href="#spedizione"', illustra('torre'), 'Spedizione', 'Un viaggio diverso ogni volta, con un mazzo che cresce', X ? `In corso: atto ${Math.min(3, X.atto + 1)} di 3` : M.spedizioni ? `Completata ${n1(M.spedizioni, 'volta', 'volte')}` : 'Parti da 15 carte'),
    modo('href="#boss"', illustra('tauron'), 'Boss', 'Nemici con poteri e fasi, contro il tuo mazzo', `${vintiB} sconfitti su ${ORDINE_BOSS.length}`),
    modo('href="#draft"', illustra('scheraza'), 'Draft', 'Costruisci il mazzo scegliendo 1 carta su 3', D ? D.mazzo.length < DRAFT.carte ? `Scelta ${D.mazzo.length + 1} di ${DRAFT.carte}` : `${D.vinte} vinte, ${D.perse} perse` : 'Usi anche le carte che non hai'),
    modo('href="#settimana"', illustra('celeste'), 'Sfide della settimana', 'Tre duelli con regole speciali', `${sett.vinte.filter(Boolean).length} vinte su 3`),
    modo('href="#enigmi"', illustra('arcanum'), 'Enigmi', 'Vinci in questo turno, con le carte che hai', `${M.enigmi.length} risolti su ${ENIGMI.length}`)].join('')}</div>`;
}
const settimanaOra = () => { const n = settimanaDi(); if (S.modi.sett.n !== n) S.modi.sett = { n, vinte: [false, false, false] }; return S.modi.sett };

/* Il duello di una modalità. rivale.modo dice da dove viene, così si può riprendere e concludere */
function rivaleModo(m) {
  try {
    if (m.t === 'sped') { const X = S.modi.sped, n = X.atto === m.a && X.passo === m.p && X.mappa[X.atto][X.passo][m.k]; return !n ? null : n.t === 'boss' ? rivaleBoss(n.r, m, erroreSpedizione(X)) : { ...rivaleDi(n.r), liv: 1, errore: erroreSpedizione(X), modo: m } }
    if (m.t === 'boss') return Object.hasOwn(BOSS, m.id) ? rivaleBoss(m.id, m, 0) : null;
    if (m.t === 'draft') { const X = S.modi.draft; return X?.rivale ? { ...RIVALI.find(r => r.id === X.rivale.r), errore: erroreDraft(X), modo: m } : null }
    if (m.t === 'enigma') return ENIGMI[m.k] ? { id: 'enigma', nome: `Enigma ${m.k + 1}`, volto: 'celeste', casa: 0, liv: 1, errore: 0, senzaMissioni: true, modo: m } : null;
    if (m.t === 'sett') { const s = m.n === settimanaDi() && sfideSettimana(m.n)[m.k]; return s ? { ...RIVALI.find(r => r.id === s.r), errore: 0, modo: m } : null }
  } catch { } return null;
}
const rivaleBoss = (id, modo, errore) => ({ ...BOSS[id], nome: BOSS[id].nome.split(',')[0], id, boss: id, liv: 5, errore, modo });
function avviaModo(m, cfg, titolo) {
  rivale = rivaleModo(m); livello = 1; D = duelloModo(cfg); D.umano = 0; tut = null;
  V = D.ev[0]?.s || clone(D.G); scelta = null; diario = [titolo, `${V.primo ? rivale.nome + ' gioca per primo' : 'Giochi per primo'}.`]; finito = false; occupato = false; conto = contoVuoto(); salvaDuello(); vai('duello');
}
const sospesoModo = t => { const s = leggiLocale('meridiana-duello'); return s?.m?.t === t && rivaleModo(s.m) ? '<a class="tasto grosso" href="#duello">Riprendi il duello</a>' : '' };
const buttaSospeso = t => { if (leggiLocale('meridiana-duello')?.m?.t === t) { scriviLocale('meridiana-duello', null); D = null } };
function dona(n, serie) { const l = {}; for (let k = 0; k < n; k++) { const s = serie ? serie - 1 : Math.random() * ESPANSIONI.length | 0; S.omaggi[s]++; l[s] = (l[s] || 0) + 1 } return Object.entries(l).map(([s, k]) => `${n1(k, 'bustina', 'bustine')} ${ESPANSIONI[s].nome}`).join(', ') }

/* Sul tavolo: poteri in vigore, tacche delle fasi sulla Vita, annuncio di una nuova fase */
const segnoPoteri = i => V.p[i].poteri?.length ? `<button class="mini poteriB" data-poteri="${i}" aria-label="${i ? 'Poteri del rivale' : 'I tuoi poteri'}: ${V.p[i].poteri.length}">✦${V.p[i].poteri.length}</button>` : '';
const tacche = p => p.boss ? BOSS[p.boss].fasi.slice(1).map((f, k) => k + 1 > p.fase ? `<u class="tacca" style="left:${f.soglia * 100}%"></u>` : '').join('') : '';
const fasiBoss = (id, ora = -1) => `<ol class="fasiB">${BOSS[id].fasi.map((f, k) => `<li class="${k === ora ? 'quiX' : k < ora ? 'passatoX' : ''}"><h3>${f.nome}<small>${k ? `Quando scende al ${Math.round(f.soglia * 100)}% della Vita` : 'Dall’inizio'}</small></h3>${nPoteri(f.poteri)}${f.fissa !== undefined ? `<p>L’ora si ferma su ${CASE[f.fissa].nome}.</p>` : ''}${f.campo ? `<p>Entra in campo ${f.campo.map(c => DB[c].nome).join(' e ')}.</p>` : ''}${f.fx ? `<p>Appena comincia: ${testoFx(f.fx)}</p>` : ''}</li>`).join('')}</ol>`;
const testoFx = fx => { const t = descrivi({ tipo: 'strategia', fx }); return t[0].toLowerCase() + t.slice(1) };
function mostraPoteri(i) {
  const p = V.p[i]; apriFinestra(`<div class="guida"><h2>${i ? `Poteri ${diNome(rivale.nome)}` : 'I tuoi poteri'}</h2>${p.boss ? `${fasiBoss(p.boss, p.fase)}<p>Il colpo che porta il boss a una nuova fase si ferma alla soglia: nessuna fase si può saltare.</p>` : nPoteri(p.poteri)}</div>`);
}
async function annunciaFase(e) {
  const f = BOSS[rivale.boss].fasi[e.fase], a = $('#annuncio'), c = TINTE[rivale.casa]; if (!a) return; suona('allarme'); scuoti(14); lampo(c[1], .5);
  const nuovi = f.poteri.filter(k => !BOSS[rivale.boss].fasi[e.fase - 1].poteri.includes(k));
  a.innerHTML = `<div class="faseB">${raggi(rivale.casa)}${ritratto(rivale)}<b>${f.nome}</b>${nuovi.map(k => `<p>${POTERI[k].testo}</p>`).join('')}</div>`; const q = centroTavolo(); scoppio(q.x, q.y, c, { n: 60, vel: 560, f: 's', g: 0, vita: .9 }); anello(q.x, q.y, c[0], q.w * .7, .9); suona('leggenda');
  await muta(a.firstChild, [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'none' }], 380); await pausa(2600); await muta(a.firstChild, [{ opacity: 1 }, { opacity: 0 }], 260); a.innerHTML = '';
}

/* ---- Fine del duello ---- */
function concludiModo(vinto) {
  const m = rivale.modo, M = S.modi, voci = []; let testo = '', tasti = '', g = 0, sotto = ''; finito = true; disegnaTavolo(); if (m.t !== 'enigma') { S.partite++; if (vinto) S.stat.vittorie++ }
  if (m.t === 'sped') {
    const X = M.sped; X.stato = { f: 'mappa', k: m.k };
    if (vinto) {
      vintoSpedizione(X, D.G.p[0].vita); const s = X.stato; testo = `Hai sconfitto ${rivale.nome}.`; sotto = `<ul class="voci"><li>Vita recuperata<b>+${s.cura}</b></li><li>Monete<b>+${s.monete}</b></li></ul>`; tasti = '<a class="tasto" href="#spedizione">Continua il viaggio</a>';
      if (X.atto === ATTI.length - 1 && X.passo === X.mappa[X.atto].length - 1) { X.atto++; X.stato = { f: 'fine' }; sotto = '' }
    } else { g = premioSpedizione(X, false); testo = `La spedizione finisce nell’atto ${X.atto + 1}, dopo ${n1(X.fatti, 'duello vinto', 'duelli vinti')}.`; M.sped = null; tasti = '<a class="tasto" href="#spedizione">Nuova spedizione</a><a class="tasto vuoto" href="#gioca">Altre modalità</a>' }
  }
  if (m.t === 'boss') {
    const prima = vinto && !M.boss[m.id]; if (vinto) M.boss[m.id]++; g = vinto ? prima ? PREMI_BOSS[BOSS[m.id].atto] : 90 + BOSS[m.id].atto * 40 : 30; testo = vinto ? `${rivale.nome} è caduto al turno ${D.G.turno}.` : `${rivale.nome} resta in piedi, fase ${D.G.p[1].fase + 1} di ${BOSS[m.id].fasi.length}.`;
    if (prima) voci.push(`Prima vittoria: ${dona(BOSS[m.id].atto + 1, BOSS[m.id].serie)}`); tasti = `<button class="tasto" data-m="boss" data-v="${m.id}">${vinto ? 'Sfidalo ancora' : 'Riprova'}</button><a class="tasto vuoto" href="#boss">Altri boss</a>${vinto ? '' : '<a class="tasto vuoto" href="#mazzo">Mazzo</a>'}`;
  }
  if (m.t === 'draft') {
    const X = M.draft; vinto ? X.vinte++ : X.perse++; X.rivale = null; testo = `Draft: ${n1(X.vinte, 'vittoria', 'vittorie')}, ${n1(X.perse, 'sconfitta', 'sconfitte')}.`;
    if (X.vinte >= DRAFT.vittorie || X.perse >= DRAFT.sconfitte) { g = DRAFT.premi[X.vinte]; if (DRAFT.buste[X.vinte]) voci.push(dona(DRAFT.buste[X.vinte])); M.draftMax = Math.max(M.draftMax, X.vinte); M.draft = null; testo += ' Il draft è concluso.'; tasti = '<a class="tasto" href="#draft">Nuovo draft</a><a class="tasto vuoto" href="#gioca">Altre modalità</a>' } else { X.rivale = prossimoDraft(); tasti = '<a class="tasto" href="#draft">Prossimo duello</a>' }
  }
  if (m.t === 'sett') {
    const W = settimanaOra(), s = sfideSettimana(m.n)[m.k], prima = vinto && W.n === m.n && !W.vinte[m.k]; g = vinto ? prima ? s.premio : 40 : 20; testo = vinto ? `Hai sconfitto ${rivale.nome} al turno ${D.G.turno}.` : `${rivale.nome} ha vinto il duello.`;
    if (prima) { W.vinte[m.k] = true; if (W.vinte.every(Boolean)) voci.push(`Tutte e tre le sfide: ${dona(3)}`) } tasti = `${vinto ? '' : `<button class="tasto" data-m="sett" data-v="${m.k}">Riprova</button>`}<a class="tasto ${vinto ? '' : 'vuoto'}" href="#settimana">Sfide della settimana</a>`;
  }
  if (m.t === 'enigma') {
    const prima = vinto && !M.enigmi.includes(m.k), poi = ENIGMI.findIndex((_, i) => i !== m.k && !M.enigmi.includes(i)); testo = vinto ? 'Enigma risolto.' : 'Il turno è finito e il rivale è ancora in piedi.';
    if (prima) { M.enigmi.push(m.k); g = 40; if (M.enigmi.length % 6 === 0) voci.push(`${M.enigmi.length} enigmi risolti: ${dona(1)}`) }
    tasti = `${vinto ? poi < 0 ? '' : `<button class="tasto" data-m="enigma" data-v="${poi}">Prossimo enigma</button>` : `<button class="tasto" data-m="enigma" data-v="${m.k}">Riprova</button><button class="tasto vuoto" data-m="aiuto" data-v="${m.k}">Aiuto</button>`}<a class="tasto vuoto" href="#enigmi">Tutti gli enigmi</a>`;
  }
  S.soldi += g; const tr = controllaTraguardi(); salva(); salvaDuello(); soldi(); suona(vinto ? 'vince' : 'perde'); const tot = g + tr.reduce((a, x) => a + x[2], 0);
  apriFinestra(`<div class="esito ${vinto ? 'si' : 'no'}">${ritratto(rivale)}<h2>${vinto ? 'Vittoria' : m.t === 'enigma' ? 'Non ancora' : 'Sconfitta'}</h2><p>${testo}</p>${tot ? `<p class="guadagnati"><b>+${tot}</b> granelli</p>` : ''}${sotto}${voci.length || tr.length ? `<ul class="voci">${voci.map(x => `<li>${x}</li>`).join('')}${tr.map(x => `<li>${x[3]}<b>+${x[2]}</b></li>`).join('')}</ul>` : ''}<div class="tasti">${tasti}</div></div>`); if (vinto) festeggia();
}

/* ---- Schermate ---- */
let casaX = 0, gradoX = 0;
const mazzoFinestra = (m, titolo) => { const u = [...new Set(m)].sort((a, b) => ORDINE_TIPI.indexOf(tipoDi(DB[a])) - ORDINE_TIPI.indexOf(tipoDi(DB[b])) || DB[a].r - DB[b].r), c = cieloDi(m); apriFinestra(`<div class="guida"><h2>${titolo}</h2><p>${m.length} carte${c.length ? `. Costellazioni pronte: ${c.map(id => DB[id].nome).join(', ')}` : ''}</p><div class="griglia mazzoX">${[...u, ...c].map(id => { const n = m.filter(x => x === id).length; return `<button data-vedi="${id}" aria-label="${DB[id].nome}">${cartina(id)}${n > 1 ? `<i class="quanteX">×${n}</i>` : ''}</button>` }).join('')}</div></div>`) };
// Una carta fra cui scegliere: immagine, testo completo e un pulsante
function offerta(id, m, azione, etichetta, no) {
  const c = DB[id], nuove = cieloDi([...m, id], 40).filter(x => !cieloDi(m, 40).includes(x)), gia = m.filter(x => x === id).length;
  return `<li class="offertaX rar${c.rar}"><button data-m="vedi" data-v="${id}" aria-label="Vedi ${c.nome}">${cartina(id)}</button><div><b>${c.nome}</b><small>${RARITA[c.rar]}, ${TIPI[c.tipo]}${c.arc ? ', ' + ARCHETIPI[c.arc].nome : ''}${gia ? `. Ne hai ${gia}` : ''}</small><p>${testoCarta(c)}</p>${nuove.length ? `<em>Permette ${nuove.slice(0, 2).map(x => DB[x].nome).join(' e ')}</em>` : ''}<button class="tasto" data-m="${azione}" data-v="${id}" ${no ? 'disabled' : ''}>${etichetta}</button></div></li>`;
}
const offertaP = (id, azione, etichetta, no) => `<li class="offertaP ${POTERI[id].casa === undefined ? '' : 'k' + POTERI[id].casa}">${POTERI[id].casa === undefined ? segno('quadrante', 'casata') : stemma(POTERI[id].casa)}<div><b>${POTERI[id].nome}${POTERI[id].liv > 1 ? '<small>Raro</small>' : ''}</b><p>${POTERI[id].testo}</p></div><button class="tasto" data-m="${azione}" data-v="${id}" ${no ? 'disabled' : ''}>${etichetta}</button></li>`;
const SEGNO_NODO = { duello: 'tipo-strategia', arduo: 'tipo-insidia', sosta: 'el-fuoco', mercante: 'el-luce', evento: 'quadrante', boss: 'dorso' };
if (typeof VISTE !== 'undefined') VISTE.spedizione = () => {
  if (!S) return vai('gioca'); const M = S.modi, X = M.sped;
  if (!X) {
    gradoX = Math.min(gradoX, M.gradi[casaX], GRADI_SPED - 1); const W = VIANDANTI[casaX];
    vista.innerHTML = `<section class="modoV"><h1>Spedizione</h1><p>Parti con 15 carte e attraversa tre atti. Dopo ogni vittoria scegli una carta, e i nemici più forti lasciano un potere. Tra un duello e l’altro recuperi solo una parte della Vita: se perdi, il viaggio finisce.</p>
      <div class="viandanti">${VIANDANTI.map((v, h) => `<button class="k${h}" data-m="casa" data-v="${h}" aria-pressed="${h === casaX}">${illustra(v.copertina)}<b>${v.nome}</b><small>${v.stile}</small></button>`).join('')}</div>
      <div class="schedaX k${casaX}"><h2>${W.nome}</h2>${nPoteri([W.potere])}<div class="tasti"><button class="tasto vuoto" data-m="mazzoIn">Vedi le 15 carte</button></div>
      <h3>Grado ${gradoX + 1}</h3><div class="gradiX">${PENE.map((t, g) => `<button data-m="grado" data-v="${g}" aria-pressed="${g === gradoX}" ${g > M.gradi[casaX] ? 'disabled' : ''} aria-label="Grado ${g + 1}">${g + 1}</button>`).join('')}</div><p>${gradoX ? PENE.slice(1, gradoX + 1).join(' ') : M.gradi[casaX] ? PENE[0] : 'Completa il viaggio per aprire il grado successivo.'}</p></div>
      <div class="tasti"><button class="tasto grosso" data-m="parti">Parti</button></div></section>`; return;
  }
  const s = X.stato, A = ATTI[Math.min(2, X.atto)], testa = `<div class="testaX"><div class="vitaX" role="img" aria-label="Vita ${X.vita} di ${X.max}"><i style="width:${X.vita / X.max * 100}%"></i><b>${X.vita} / ${X.max}</b></div><span class="moneteX"><b>${X.monete}</b> monete</span><button class="mini" data-m="mazzo">Mazzo: ${X.mazzo.length}</button><button class="mini" data-m="poteri">Poteri: ${X.poteri.length}</button></div>`;
  let corpo = '';
  if (s.f === 'avvio') corpo = `<h2>Prima di partire</h2><p>Scegli un potere: ti accompagna per tutto il viaggio.</p><ul class="offerteX">${s.poteri.map(p => offertaP(p, 'avvio', 'Scegli')).join('')}</ul>`;
  if (s.f === 'premio') corpo = `${s.poteri.length ? `<h2>Scegli un potere</h2><ul class="offerteX">${s.poteri.map(p => offertaP(p, 'potere', 'Scegli')).join('')}</ul>` : `<h2>Scegli una carta</h2><p>Entra nel mazzo fino alla fine del viaggio.</p><ul class="offerteX">${s.carte.map(c => offerta(c, X.mazzo, 'carta', 'Prendi')).join('')}</ul><div class="tasti"><button class="tasto vuoto" data-m="salta">Nessuna di queste</button></div>`}`;
  if (s.f === 'sosta') corpo = `<h2>Fuoco da campo</h2><p>C’è tempo per una cosa sola.</p><div class="listaR">${riga(segno('el-luce', ''), 'Riposa', `Recuperi ${Math.min(X.max - X.vita, Math.round(X.max * .4))} punti Vita`, 'data-m="riposa"')}${riga(segno('el-fuoco', ''), 'Brucia una carta', 'La togli dal mazzo per il resto del viaggio', `data-m="brucia" ${X.mazzo.length > 10 ? '' : 'disabled'}`)}${riga(segno('el-aria', ''), 'Studia', 'Aggiungi una copia di una tua carta', 'data-m="copia"')}</div>`;
  if (s.f === 'mercante') corpo = `<h2>Il mercante</h2><p>«Tutto ha un prezzo. Anche andarsene.»</p><ul class="offerteX">${s.carte.filter(c => !s.presi.includes(c)).map(c => offerta(c, X.mazzo, 'compra', `${PREZZI[DB[c].rar]} monete`, X.monete < PREZZI[DB[c].rar])).join('')}${s.poteri.filter(p => !s.presi.includes(p)).map(p => offertaP(p, 'compraP', `${PREZZO_POTERE} monete`, X.monete < PREZZO_POTERE)).join('')}</ul><div class="listaR">${riga(segno('el-fuoco', ''), 'Togli una carta', `${PREZZO_TOGLI} monete${s.presi.includes('togli') ? ', già fatto' : ''}`, `data-m="compraTogli" ${X.monete < PREZZO_TOGLI || s.presi.includes('togli') || X.mazzo.length <= 10 ? 'disabled' : ''}`)}${riga(segno('el-acqua', ''), 'Balsamo', `${PREZZO_CURA} monete, recuperi 200 punti Vita${s.presi.includes('cura') ? ', già preso' : ''}`, `data-m="compraCura" ${X.monete < PREZZO_CURA || s.presi.includes('cura') || X.vita >= X.max ? 'disabled' : ''}`)}</div><div class="tasti"><button class="tasto" data-m="prosegui">Prosegui</button></div>`;
  if (s.f === 'evento') { const I = INCONTRI[s.id]; corpo = `<div class="incontroX">${illustra(I.img)}<h2>${I.nome}</h2><p>${I.testo}</p><div class="listaR">${I.scelte.map((c, k) => riga('', c.t, c.e, `data-m="incontro" data-v="${k}" ${!c.si || c.si(X) ? '' : 'disabled'}`)).join('')}</div></div>` }
  if (s.f === 'fine') { const g = premioSpedizione(X, true); corpo = `<div class="incontroX">${illustra('torre')}<h2>Viaggio compiuto</h2><p>${VIANDANTI[X.casa].nome} scende dalla Torre con ${n1(X.mazzo.length, 'carta', 'carte')} e ${n1(X.poteri.length, 'potere', 'poteri')}.</p><p class="guadagnati"><b>+${g}</b> granelli e 3 bustine</p><div class="tasti"><button class="tasto grosso" data-m="riscuotiX">Riscuoti</button></div></div>` }
  if (s.f === 'mappa') { const fermo = sospesoModo('sped'); corpo = `${fermo}<ol class="mappaX">${X.mappa[X.atto].map((l, p) => `<li class="${p < X.passo ? 'passatoX' : p === X.passo ? 'quiX' : ''}">${l.map((n, k) => {
    const lotta = ['duello', 'arduo', 'boss'].includes(n.t), r = n.t === 'boss' ? BOSS[n.r] : lotta ? rivaleDi(n.r) : null, attr = `data-m="nodo" data-v="${k}" ${p === X.passo && !fermo ? '' : 'disabled'}`;
    return lotta ? riga(ritratto(r), r.nome, n.t === 'boss' ? 'Boss dell’atto' : n.t === 'arduo' ? `Duello arduo: lascia un potere` : 'Duello', attr, `<em>${sfidaSpedizione(X, n).lui.vita} Vita</em>`, n.t) : riga(segno(SEGNO_NODO[n.t], ''), TIPI_SOSTA[n.t][0], TIPI_SOSTA[n.t][1], attr, '', n.t);
  }).join('')}</li>`).join('')}</ol>` }
  vista.innerHTML = `<section class="modoV spedX k${X.casa}"><div class="fondaleX">${illustra(A.sfondo)}</div><h1>${s.f === 'fine' ? 'Spedizione' : `<small>Atto ${X.atto + 1} di 3</small>${A.nome}`}</h1>${testa}${corpo}${s.f === 'fine' ? '' : '<p class="tasti abbandona"><button class="tasto vuoto" data-m="abbandona">Abbandona la spedizione</button></p>'}</section>`;
  if (s.f === 'mappa') $('.mappaX .quiX')?.scrollIntoView({ block: 'center' });
};
if (typeof VISTE !== 'undefined') VISTE.boss = () => {
  if (!S) return vai('gioca'); const m = S.mazzi[S.scelto].carte, ok = pronto(m);
  vista.innerHTML = `<section class="modoV"><h1>Boss</h1><p>Hanno più Vita, poteri propri e fasi che cambiano il duello. Si affrontano con il mazzo scelto: <a href="#mazzo">${nomeMazzo()}</a>${ok ? '' : `, che ha ${m.length} carte e ne richiede da ${REGOLE.mazzoMin} a ${REGOLE.mazzoMax}`}.</p>${sospesoModo('boss')}<div class="listaB">${ORDINE_BOSS.map(id => { const b = BOSS[id], v = S.modi.boss[id]; return `<button class="bossX k${b.casa}" data-m="schedaBoss" data-v="${id}">${ritratto(b)}<span><b>${b.nome}</b><q>${b.frase}</q><small>${b.fasi.length} fasi. ${v ? n1(v, 'vittoria', 'vittorie') : `Prima vittoria: ${PREMI_BOSS[b.atto]} granelli e ${n1(b.atto + 1, 'bustina', 'bustine')}${b.serie ? ` di ${ESPANSIONI[b.serie - 1].nome}` : ''}`}</small></span></button>` }).join('')}</div></section>`;
};
if (typeof VISTE !== 'undefined') VISTE.settimana = () => {
  if (!S) return vai('gioca'); const W = settimanaOra(), m = S.mazzi[S.scelto].carte, ok = pronto(m), g = (8 - (new Date().getDay() || 7)) || 7;
  vista.innerHTML = `<section class="modoV"><h1>Sfide della settimana</h1><p>Ogni lunedì cambiano regole e rivali. Mancano ${n1(g, 'giorno', 'giorni')}. Vincile tutte e tre per avere anche 3 bustine.</p><p>Mazzo: <a href="#mazzo">${nomeMazzo()}</a>${ok ? '' : `, ${m.length} carte: ne servono da ${REGOLE.mazzoMin} a ${REGOLE.mazzoMax}`}</p>${sospesoModo('sett')}<div class="listaB">${sfideSettimana(W.n).map((s, k) => { const r = RIVALI.find(r => r.id === s.r); return `<button class="bossX k${r.casa} ${W.vinte[k] ? 'vinta' : ''}" data-m="sett" data-v="${k}" ${ok ? '' : 'disabled'}>${ritratto(r)}<span><b>${s.regole.map(i => REGOLE_SETTIMANA[i].nome).join(' e ')}</b>${s.regole.map(i => `<i>${REGOLE_SETTIMANA[i].testo}</i>`).join('')}<small>${r.nome}, ${LIVELLI[s.liv].nome}. ${W.vinte[k] ? 'Vinta' : `Premio: ${s.premio} granelli`}</small></span></button>` }).join('')}</div></section>`;
};
if (typeof VISTE !== 'undefined') VISTE.draft = () => {
  if (!S) return vai('gioca'); const X = S.modi.draft;
  if (!X) { vista.innerHTML = `<section class="modoV"><h1>Draft</h1><p>Scegli ${DRAFT.carte} volte una carta su tre, anche fra quelle che non possiedi. Poi duella con quel mazzo finché arrivi a ${DRAFT.vittorie} vittorie o a ${DRAFT.sconfitte} sconfitte.</p><p>Quando il mazzo finisce, il cimitero si rimescola e perdi un po’ di Vita.</p><table class="premiX"><tr><th>Vittorie</th><th>Granelli</th><th>Bustine</th></tr>${DRAFT.premi.map((g, v) => `<tr class="${v && v === S.modi.draftMax ? 'mio' : ''}"><td>${v}</td><td>${g}</td><td>${DRAFT.buste[v] || '–'}</td></tr>`).join('')}</table>${S.modi.draftMax ? `<p>Il tuo record: ${n1(S.modi.draftMax, 'vittoria', 'vittorie')}.</p>` : ''}<div class="tasti"><button class="tasto grosso" data-m="nuovoDraft">Comincia</button></div></section>`; return }
  if (X.offerta) { const cr = X.mazzo.filter(id => DB[id].tipo === 'creatura').length; vista.innerHTML = `<section class="modoV"><h1>Draft</h1><div class="testaX"><div class="vitaX"><i style="width:${X.mazzo.length / DRAFT.carte * 100}%"></i><b>Scelta ${X.mazzo.length + 1} di ${DRAFT.carte}</b></div><span class="moneteX"><b>${cr}</b> creature</span><button class="mini" data-m="mazzo">Mazzo ${X.mazzo.length}</button></div><ul class="offerteX">${X.offerta.map(c => offerta(c, X.mazzo, 'pesca', 'Prendi')).join('')}</ul></section>`; return }
  const r = RIVALI.find(r => r.id === X.rivale.r);
  vista.innerHTML = `<section class="modoV"><h1>Draft</h1>${sospesoModo('draft')}<div class="esitiX">${[...Array(DRAFT.vittorie)].map((_, k) => `<i class="${k < X.vinte ? 'si' : ''}"></i>`).join('')}<span></span>${[...Array(DRAFT.sconfitte)].map((_, k) => `<i class="${k < X.perse ? 'no' : ''}"></i>`).join('')}</div><p>${n1(X.vinte, 'vittoria', 'vittorie')} su ${DRAFT.vittorie}, ${n1(X.perse, 'sconfitta', 'sconfitte')} su ${DRAFT.sconfitte}.</p><div class="listaB"><button class="bossX k${r.casa}" data-m="sfidaDraft">${ritratto(r)}<span><b>${r.nome}</b><q>${r.frase}</q><small>Anche il suo mazzo viene da un draft</small></span></button></div><div class="tasti"><button class="tasto grosso" data-m="sfidaDraft">Duella</button><button class="tasto vuoto" data-m="mazzo">Vedi il mazzo</button></div></section>`;
};
// La prima mossa di una soluzione, detta a parole
function primaMossa(E) {
  const m = E.mossa, G = enigma(E).G, carte = G.p.flatMap(p => [...p.mano, ...p.cielo, ...p.cimitero, ...p.campo.filter(Boolean)]), n = u => DB[carte.find(c => c.u === +u).id].nome, su = m.tg ? ` su ${n(m.tg)}` : '';
  return { schiera: () => `schiera ${n(m.u)} in prima linea.`, evoca: () => `evoca ${n(m.h)}${m.off ? ` offrendo ${n(m.off)}` : ''}.`, strategia: () => `usa ${n(m.h)}${su}.`, arena: () => `gioca ${n(m.h)}.`, versa: () => `versa ${n(m.h)} nella Clessidra.`, sabbia: () => `usa ${CLESSIDRA[m.s].nome}${su}.`, meridiana: () => `usa ${MERIDIANA[m.s].nome}, il potere della meridiana.`, unisci: () => `forma ${n(m.c)}.`, fase: () => 'passa subito al Confronto.' }[m.a]();
}
if (typeof VISTE !== 'undefined') VISTE.enigmi = () => {
  if (!S) return vai('gioca'); const M = S.modi, ora = ENIGMI.findIndex((_, i) => !M.enigmi.includes(i));
  vista.innerHTML = `<section class="modoV"><h1>Enigmi</h1><p>Hai un solo turno per vincere, con carte già decise. I mazzi sono vuoti e il rivale non ha insidie: una soluzione c’è sempre. Puoi riprovare quante volte vuoi.</p><p>${M.enigmi.length} risolti su ${ENIGMI.length}. Ogni enigma vale 40 granelli, ogni sei una bustina.</p><div class="enigmiX">${ENIGMI.map((E, i) => `<button class="k${E.ora} ${M.enigmi.includes(i) ? 'risolto' : ''} ${i === ora ? 'prossimoX' : ''}" data-m="enigma" data-v="${i}" aria-label="Enigma ${i + 1}, ${CASE[E.ora].nome}${M.enigmi.includes(i) ? ', risolto' : ''}">${stemma(E.ora)}<b>${i + 1}</b><small>${E.vita} Vita</small></button>`).join('')}</div></section>`;
};
const scegliDalMazzo = (X, azione, titolo) => apriFinestra(`<div class="guida"><h2>${titolo}</h2><div class="griglia mazzoX">${[...new Set(X.mazzo)].filter(id => azione !== 'copiaC' || X.mazzo.filter(x => x === id).length < maxCopie(id)).map(id => `<button data-m="${azione}" data-v="${id}" aria-label="${DB[id].nome}">${cartina(id)}${X.mazzo.filter(x => x === id).length > 1 ? `<i class="quanteX">×${X.mazzo.filter(x => x === id).length}</i>` : ''}</button>`).join('')}</div></div>`);
const fatto = () => { salva(); if (finestra.open) finestra.close(); mostra() };
const AZIONI = {
  vedi: v => mostraCarta(v), casa: v => { casaX = +v; gradoX = S.modi.gradi[casaX]; VISTE.spedizione() }, grado: v => { gradoX = +v; VISTE.spedizione() }, mazzoIn: () => mazzoFinestra(leggi(VIANDANTI[casaX].mazzo), VIANDANTI[casaX].nome),
  parti: () => { buttaSospeso('sped'); S.modi.sped = nuovaSpedizione(casaX, gradoX); suona('mescola'); fatto() },
  mazzo: () => mazzoFinestra(document.body.dataset.vista === 'draft' ? S.modi.draft.mazzo : S.modi.sped.mazzo, 'Il tuo mazzo'), poteri: () => apriFinestra(`<div class="guida"><h2>I tuoi poteri</h2>${nPoteri(S.modi.sped.poteri)}</div>`),
  avvio: v => { const X = S.modi.sped; if (!X.stato.poteri.includes(v)) return; prendiPotere(X, v); X.stato = { f: 'mappa' }; suona('potenzia'); fatto() },
  potere: v => { const X = S.modi.sped; if (!X.stato.poteri.includes(v)) return; prendiPotere(X, v); X.stato.poteri = []; suona('potenzia'); fatto() },
  carta: v => { const X = S.modi.sped; if (!X.stato.carte.includes(v)) return; X.mazzo.push(v); avanza(X); suona('carta'); fatto() }, salta: () => { avanza(S.modi.sped); fatto() },
  nodo: v => { const X = S.modi.sped, n = X.mappa[X.atto][X.passo][+v]; if (n.t === 'boss' || n.t === 'arduo') return schedaNodo(X, n, +v); if (n.t === 'duello') return iniziaNodo(X, +v); apriNodo(X, +v); suona('carta'); fatto() },
  vaiNodo: v => iniziaNodo(S.modi.sped, +v),
  riposa: () => { const X = S.modi.sped, n = curaX(X, Math.round(X.max * .4)); avanza(X); suona('cura'); fatto(); avvisa(`Recuperi ${n} punti Vita.`) }, brucia: () => scegliDalMazzo(S.modi.sped, 'bruciaC', 'Quale carta bruci?'), copia: () => scegliDalMazzo(S.modi.sped, 'copiaC', 'Quale carta copi?'),
  bruciaC: v => { togliCarta(S.modi.sped, v); avanza(S.modi.sped); suona('distrugge'); fatto() }, copiaC: v => { S.modi.sped.mazzo.push(v); avanza(S.modi.sped); suona('carta'); fatto() },
  compra: v => { const X = S.modi.sped, p = PREZZI[DB[v].rar]; if (X.monete < p || X.stato.presi.includes(v)) return; X.monete -= p; X.mazzo.push(v); X.stato.presi.push(v); suona('granelli'); fatto() },
  compraP: v => { const X = S.modi.sped; if (X.monete < PREZZO_POTERE || X.stato.presi.includes(v)) return; X.monete -= PREZZO_POTERE; prendiPotere(X, v); X.stato.presi.push(v); suona('granelli'); fatto() },
  compraTogli: () => scegliDalMazzo(S.modi.sped, 'compraTogliC', 'Quale carta togli?'), compraTogliC: v => { const X = S.modi.sped; if (X.monete < PREZZO_TOGLI) return; X.monete -= PREZZO_TOGLI; togliCarta(X, v); X.stato.presi.push('togli'); suona('distrugge'); fatto() },
  compraCura: () => { const X = S.modi.sped; if (X.monete < PREZZO_CURA) return; X.monete -= PREZZO_CURA; curaX(X, 200); X.stato.presi.push('cura'); suona('cura'); fatto() }, prosegui: () => { avanza(S.modi.sped); fatto() },
  incontro: v => { const X = S.modi.sped, c = INCONTRI[X.stato.id].scelte[+v]; if (c.si && !c.si(X)) return; const [t, id] = [c.fai(X)].flat(); avanza(X); suona('magia'); fatto(); apriFinestra(`<div class="guida raccontoX"><h2>${c.t}</h2>${id ? `<div class="unaX">${cartina(id)}</div>` : ''}<p>${t}</p><div class="tasti"><button class="tasto" data-chiudi>Continua</button></div></div>`) },
  riscuotiX: () => { const X = S.modi.sped, M = S.modi; if (X?.stato.f !== 'fine') return; const g = premioSpedizione(X, true), prima = X.grado >= M.gradi[X.casa] && X.grado < GRADI_SPED - 1; S.soldi += g; const b = dona(3); M.spedizioni++; M.gradi[X.casa] = Math.max(M.gradi[X.casa], X.grado + 1); M.sped = null; suona('granelli'); fatto(); soldi(); avvisa(`+${g} granelli e ${b}.${prima ? ` Si apre il grado ${X.grado + 2}.` : ''}`) },
  abbandona: () => apriFinestra(`<div class="guida"><h2>Abbandonare la spedizione?</h2><p>Ricevi ${premioSpedizione(S.modi.sped, false)} granelli per i duelli già vinti, ma il viaggio ricomincia da capo.</p><div class="tasti"><button class="tasto rischio" data-m="abbandonaSi">Abbandona</button><button class="tasto vuoto" data-chiudi>Resta</button></div></div>`),
  abbandonaSi: () => { S.soldi += premioSpedizione(S.modi.sped, false); S.modi.sped = null; buttaSospeso('sped'); fatto() },
  schedaBoss: v => { const b = BOSS[v], x = sfidaBoss(v, [], []).lui; apriFinestra(`<div class="guida schedaB">${ritratto(b)}<h2>${b.nome}</h2><p>${x.vita} punti Vita${b.arena ? `. Comincia con ${DB[b.arena].nome}` : ''}</p>${fasiBoss(v)}<div class="tasti">${pronto(S.mazzi[S.scelto].carte) ? `<button class="tasto" data-m="boss" data-v="${v}">Affronta</button>` : '<a class="tasto" href="#mazzo">Completa il mazzo</a>'}</div></div>`) },
  boss: v => { finestra.close(); avviaModo({ t: 'boss', id: v }, sfidaBoss(v, S.mazzi[S.scelto].carte, cieloMazzo()), `Boss: ${BOSS[v].nome}.`) },
  sett: v => { if (finestra.open) finestra.close(); const W = settimanaOra(), s = sfideSettimana(W.n)[+v]; avviaModo({ t: 'sett', n: W.n, k: +v }, sfidaSettimana(s, S.mazzi[S.scelto].carte, cieloMazzo()), s.regole.map(i => REGOLE_SETTIMANA[i].testo).join(' ')) },
  nuovoDraft: () => { buttaSospeso('draft'); S.modi.draft = nuovoDraft(); fatto() }, pesca: v => { const X = S.modi.draft; if (!X.offerta?.includes(v)) return; X.mazzo.push(v); limitaScelte(X); suona('carta'); fatto() },
  enigma: v => {
    const k = +v; if (finestra.open) finestra.close(); rivale = rivaleModo({ t: 'enigma', k }); livello = 1; D = enigma(ENIGMI[k]); D.umano = 0; tut = null; V = clone(D.G); scelta = null; diario = ['Vinci in questo turno: il rivale non avrà il tempo di rispondere.']; finito = false; occupato = false; conto = contoVuoto(); giro++;
    if (document.body.dataset.vista === 'duello') VISTE.duello(); else vai('duello'); avvisaTavolo('Vinci in questo turno.');
  },
  aiuto: v => apriFinestra(`<div class="guida"><h2>Aiuto</h2><p>Una soluzione comincia così: ${primaMossa(ENIGMI[+v])}</p><div class="tasti"><button class="tasto" data-m="enigma" data-v="${+v}">Riprova</button></div></div>`),
  sfidaDraft: () => { const X = S.modi.draft; salva(); avviaModo({ t: 'draft' }, sfidaDraft(X), `Draft, duello ${X.vinte + X.perse + 1}.`) }
};
function iniziaNodo(X, k) { if (finestra.open) finestra.close(); const n = X.mappa[X.atto][X.passo][k]; avviaModo({ t: 'sped', a: X.atto, p: X.passo, k }, sfidaSpedizione(X, n), `Spedizione, atto ${X.atto + 1}.`) }
function schedaNodo(X, n, k) {
  const b = n.t === 'boss', r = b ? BOSS[n.r] : rivaleDi(n.r); apriFinestra(`<div class="guida schedaB">${ritratto(r)}<h2>${r.nome}</h2><p>${sfidaSpedizione(X, n).lui.vita} punti Vita. Tu ne hai ${X.vita}.</p>${b ? fasiBoss(n.r) : nPoteri([n.p])}<div class="tasti"><button class="tasto" data-m="vaiNodo" data-v="${k}">Affronta</button><button class="tasto vuoto" data-chiudi>Indietro</button></div></div>`);
}
for (const x of typeof document !== 'undefined' ? [vista, finestra] : []) x.addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (b && !b.disabled && S) AZIONI[b.dataset.m]?.(b.dataset.v) });
