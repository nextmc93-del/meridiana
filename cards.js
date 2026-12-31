// Tutte le regole numeriche e le carte stanno qui: cambia questi valori per cambiare il gioco.
const REGOLE = {
  vita: 1000, manoIniziale: 4, extraPrimo: 1, manoMassima: 7, mazzoMin: 20, mazzoMax: 40, copie: 3,
  retrovia: 3, postiInsidie: 2, bonusOra: 10, bonusElemento: 20, offerta: 2, fatica: 50,
  sabbiaTurno: 1, sabbiaMax: 6, sabbiaInizio: [0, 2], oreMeridiana: 3, zenit: 20
};
// Le fasi del turno, nell'ordine. Adunanza e Riposo si svolgono da sole
const FASI = [
  { nome: 'Adunanza', cosa: 'Le tue creature in viaggio perdono i rintocchi e peschi una carta.' },
  { nome: 'Schieramento', cosa: 'Evochi e schieri le creature: se la prima linea è vuota, una creatura evocata con viaggio 0 va subito lì. Può attaccare già in questo turno. Giochi le arene, ne usi il bonus, usi una strategia e i poteri della clessidra.' },
  { nome: 'Confronto', cosa: 'Attacchi con la combattente e con le creature risvegliate della retrovia, che però colpiscono solo altre creature. Se il difensore ha più Vigore della tua Forza, la differenza la subisci tu.' },
  { nome: 'Consiglio', cosa: 'Prepari le insidie. Potrai attivarle dal turno successivo.' },
  { nome: 'Riposo', cosa: 'Il turno passa all’altro giocatore.' }
];
const CASE = [
  { id: 'alba', nome: 'Alba', motto: 'Guarigione e protezione' },
  { id: 'zenit', nome: 'Zenit', motto: 'Fuoco e attacco' },
  { id: 'vespro', nome: 'Vespro', motto: 'Inganno e controllo' },
  { id: 'notte', nome: 'Notte', motto: 'Veleno e rinascita' }
];
// Ogni elemento prevale su uno solo: nello scontro diretto chi prevale ottiene il bonus
const ELEMENTI = {
  luce: { nome: 'Luce', batte: 'ombra' }, ombra: { nome: 'Ombra', batte: 'acqua' }, acqua: { nome: 'Acqua', batte: 'fuoco' },
  fuoco: { nome: 'Fuoco', batte: 'aria' }, aria: { nome: 'Aria', batte: 'terra' }, terra: { nome: 'Terra', batte: 'luce' }
};
const PAROLE = {
  guardia: ['Guardia', 'Protegge la retrovia e i tuoi punti Vita: va attaccata per prima, anche dalle Elusive. Se è coperta, si rivela e riceve il colpo al posto del bersaglio scelto.'],
  elusiva: ['Elusiva', 'Può ignorare le creature che difendono e attaccare direttamente il rivale, anche dalla retrovia, salvo Guardia.'],
  veleno: ['Veleno', 'Distrugge qualsiasi creatura con cui combatte, sia quando attacca sia quando difende.'],
  vampira: ['Vampira', 'Recuperi punti Vita pari ai danni che infligge al rivale in combattimento.'],
  furia: ['Furia', 'Può attaccare due volte per turno.'],
  errante: ['Errante', 'Nelle Unioni vale come una creatura di qualsiasi archetipo.']
};
// La Clessidra: ogni giocatore riceve sabbia a ogni suo turno e la spende nello Schieramento. Ogni potere si usa una volta per turno
const CLESSIDRA = {
  affretta: { nome: 'Affretta', costo: 2, need: 'sigillata', testo: 'Una tua creatura in viaggio perde un rintocco.' },
  lancetta: { nome: 'Muovi la lancetta', costo: 1, testo: 'L’ora avanza di uno.' },
  riavvolgi: { nome: 'Riavvolgi', costo: 2, testo: 'Riprendi in mano l’ultima creatura finita nel tuo cimitero.' },
  raddoppia: { nome: 'Raddoppia', costo: 3, testo: 'Puoi evocare un’altra creatura in questo turno.' }
};
// Le leggi dell'ora valgono per entrambi. Le prove dell'ora accendono il quadrante di chi le compie
const LEGGI = [
  { nome: 'Rugiada', testo: 'La prima creatura che evochi in ogni turno viaggia 1 rintocco in meno.' },
  { nome: 'Solleone', testo: `Ogni attacco dichiarato infligge ${REGOLE.zenit} danni al rivale, prima dello scontro.` },
  { nome: 'Doppio gioco', testo: 'Puoi usare due strategie nello stesso turno.' },
  { nome: 'Veglia', testo: 'La prima volta in ogni turno in cui una tua creatura viene distrutta, peschi una carta.' }
];
const PROVE = ['Risveglia una tua creatura', 'Distruggi una creatura del rivale', 'Usa una strategia o attiva un’insidia', 'Manda al cimitero una tua creatura, anche con un’offerta o un’unione'];
// I poteri della meridiana: con abbastanza ore accese se ne sceglie uno, poi il quadrante si spegne
const MERIDIANA = [
  { nome: 'Aurora', fx: [['heal', 150], ['shield', 'aAll']], testo: 'Recuperi 150 punti Vita e le tue creature ottengono Scudo.' },
  { nome: 'Mezzogiorno', fx: [['temp', 'aAll', 60], ['ancora']], testo: 'Le tue creature ottengono +60 Forza fino a fine turno e la tua combattente può attaccare una volta in più.' },
  { nome: 'Crepuscolo', fx: [['reseal', 'eStrong', 3], ['draw', 1]], testo: 'La creatura nemica più forte torna in viaggio con 3 rintocchi. Peschi una carta.' },
  { nome: 'Mezzanotte', fx: [['revive', 3], ['draw', 1]], testo: 'Richiami dal tuo cimitero la creatura più forte con viaggio fino a 3. Peschi una carta.' }
];
/* Creatura: r = rintocchi di viaggio, f = Forza, t = Vigore.
   Effetti: open (Risveglio), death (quando è distrutta), start (Carica: inizio del tuo turno), atk (quando attacca), hora (Richiamo: arriva la sua ora), ombra (Marea: l'ora cambia), dom (Dominio: inizio turno, se possiedi l'arena), masc (Maschera: quando da coperta viene scoperta), cong (Congiunzione: quando formi una Costellazione), rad (Radici: fine del tuo turno, se non ha attaccato), mir (Miraggio: quando torna in mano o viene offerta).
   Strategia: fx + need (bersaglio), oppure scelte = [{ fx, need }] fra cui sceglierne una; no = cosa non si può fare nello stesso turno (insidie, attacco, evoca). Insidia: when (attack, direct, open, death) + fx; si può attivare dal turno successivo a quello in cui è preparata.
   Arena: tutti (bonus per entrambi: el = elementi, fronte = solo combattenti, rintocco = rintocchi in più) + fx, il bonus del possessore, una volta per turno. */
const C = (id, casa, rar, el, nome, r, f, t, x = {}) => ({ id, casa, rar, el, nome, tipo: 'creatura', r, f, t, ...x });
const R = (id, casa, rar, nome, fx, x = {}) => ({ id, casa, rar, nome, tipo: 'strategia', fx, ...x });
const I = (id, casa, rar, nome, when, fx, x = {}) => ({ id, casa, rar, nome, tipo: 'insidia', when, fx, ...x });
const A = (id, casa, rar, nome, tutti, fx, x = {}) => ({ id, casa, rar, nome, tipo: 'arena', tutti, fx, ...x });
const serie = (n, l) => l.map(c => ({ ...c, serie: n }));
const CARTE = [
  ...serie(1, [
  // Alba
  C('lepre', 0, 1, 'acqua', 'Lepre di Rugiada', 0, 60, 70, { open: [['heal', 30]], art: ['hare'] }),
  C('allodola', 0, 1, 'luce', 'Allodola Araldo', 0, 80, 40, { open: [['tick', 1]], art: ['bird', 'crest'] }),
  C('custode', 0, 1, 'terra', 'Custode del Cancello', 1, 70, 170, { kw: 'guardia', art: ['golem'] }),
  C('ariete', 0, 1, 'luce', 'Ariete di Rame', 1, 140, 110, { art: ['horned', 'ram'] }),
  C('monaca', 0, 3, 'luce', 'Monaca del Primo Raggio', 1, 130, 190, { start: [['heal', 20]], art: ['robed', 'sun'] }),
  C('cervo', 0, 4, 'luce', 'Cervo d’Aurora', 2, 210, 280, { open: [['buff', 'aAll', 20, 20]], art: ['horned', 'stag'] }),
  C('germoglio', 0, 2, 'terra', 'Germoglio Antico', 3, 230, 370, { kw: 'guardia', open: [['heal', 50]], art: ['tree'] }),
  C('solenne', 0, 5, 'luce', 'Solenne, Drago del Mattino', 2, 290, 320, { open: [['heal', 80], ['shield', 'aAll']], art: ['dragon'] }),
  R('gallo', 0, 1, 'Canto del Gallo', [['hour', 0], ['draw', 1]], { art: ['bird', 'comb'] }),
  R('brina', 0, 3, 'Benedizione della Brina', [['buff', 'T', 60, 60], ['shield', 'T']], { need: 'ally', art: ['flower'] }),
  I('rovi', 0, 2, 'Rovi di Luce', 'attack', [['stop'], ['buff', 'ctx', -50, 0]], { art: ['thorns'] }),
  I('promessa', 0, 2, 'Promessa dell’Alba', 'death', [['heal', 50], ['draw', 1]], { art: ['chalice'] }),
  // Zenit
  C('vipera', 1, 1, 'fuoco', 'Vipera di Vetro', 0, 90, 50, { art: ['cobra'] }),
  C('galletto', 1, 1, 'fuoco', 'Galletto Incendiario', 0, 90, 50, { death: [['dmg', 40]], art: ['bird', 'comb'] }),
  C('fante', 1, 1, 'fuoco', 'Fante del Meriggio', 1, 160, 120, { art: ['knight', 'plume'] }),
  C('scorpione', 1, 1, 'terra', 'Scorpione Solare', 1, 130, 110, { open: [['hit', 'eWeak', 100]], art: ['scorpion'] }),
  C('leone', 1, 3, 'fuoco', 'Leone di Mezzogiorno', 2, 250, 210, { atk: [['dmg', 30]], art: ['lion'] }),
  C('fenice', 1, 4, 'fuoco', 'Fenice Inquieta', 1, 200, 150, { death: [['selfhand']], art: ['bird', 'plumes'] }),
  C('toro', 1, 2, 'terra', 'Toro di Magma', 2, 280, 200, { art: ['horned', 'bull'] }),
  C('ignazar', 1, 5, 'fuoco', 'Ignazar, Re senza Ombra', 2, 370, 290, { open: [['hit', 'eAll', 160]], art: ['lion', 'crown'] }),
  R('colpo', 1, 1, 'Colpo di Sole', [['dmg', 90]], { art: ['sunburst'] }),
  R('fuoco', 1, 2, 'Ora di Fuoco', [['temp', 'aAll', 80]], { art: ['hourglass'] }),
  I('riflesso', 1, 2, 'Riflesso Rovente', 'direct', [['dmg', 120]], { art: ['mirror'] }),
  I('miraggio', 1, 3, 'Miraggio', 'open', [['hit', 'ctx', 210]], { art: ['eye'] }),
  // Vespro
  C('gatto', 2, 1, 'aria', 'Gatto dei Tetti', 0, 40, 40, { kw: 'elusiva', art: ['cat'] }),
  C('volpe', 2, 1, 'ombra', 'Volpe Ladra di Ore', 1, 120, 100, { open: [['delay', 1]], art: ['cat', 'fox'] }),
  C('marionetta', 2, 1, 'ombra', 'Marionetta senza Fili', 1, 140, 100, { art: ['puppet'] }),
  C('falena', 2, 1, 'aria', 'Falena del Crepuscolo', 1, 110, 90, { kw: 'elusiva', art: ['moth'] }),
  C('mercante', 2, 2, 'ombra', 'Mercante di Ombre', 2, 160, 180, { open: [['draw', 1]], art: ['robed', 'scale'] }),
  C('polpo', 2, 3, 'acqua', 'Polpo delle Maree', 2, 160, 210, { open: [['bounce', 'eWeak']], art: ['octopus'] }),
  C('corvo', 2, 2, 'aria', 'Corvo degli Archivi', 3, 270, 220, { open: [['discard', 1]], art: ['bird', 'crow'] }),
  C('zefira', 2, 5, 'aria', 'Zefira, Regina dell’Ultimo Sole', 2, 240, 240, { open: [['bounce', 'eStrong'], ['delay', 1]], art: ['robed', 'queen'] }),
  R('spinta', 2, 1, 'Lancetta Rubata', [['push', 1], ['tick', 1]], { art: ['gnomon'] }),
  R('maschere', 2, 3, 'Scambio di Maschere', [['bounce', 'T'], ['self', 100]], { need: 'enemy', art: ['mask'] }),
  I('porta', 2, 4, 'Porta Girevole', 'attack', [['stop'], ['reseal', 'ctx', 1]], { art: ['door'] }),
  I('contrattempo', 2, 2, 'Contrattempo', 'open', [['reseal', 'ctx', 1], ['self', 30]], { art: ['hourglass'] }),
  // Notte
  C('topo', 3, 1, 'terra', 'Topo d’Ossario', 0, 70, 50, { death: [['draw', 1]], art: ['hare', 'mouse'] }),
  C('civetta', 3, 1, 'aria', 'Civetta Cieca', 0, 50, 80, { open: [['dmg', 20]], art: ['owl'] }),
  C('lupo', 3, 1, 'ombra', 'Lupo senza Luna', 1, 160, 120, { art: ['cat', 'wolf'] }),
  C('ragno', 3, 1, 'terra', 'Ragno Tessibuio', 1, 90, 140, { kw: 'veleno', art: ['spider'] }),
  C('vedova', 3, 3, 'ombra', 'Vedova delle Candele', 2, 230, 230, { kw: 'vampira', art: ['robed', 'candle'] }),
  C('cavaliere', 3, 2, 'ombra', 'Cavaliere Cavo', 2, 210, 190, { death: [['revive', 1]], art: ['knight', 'hollow'] }),
  C('balena', 3, 2, 'acqua', 'Balena dell’Abisso', 3, 300, 330, { art: ['whale'] }),
  C('nerezza', 3, 5, 'ombra', 'Nerezza, Madre delle Eclissi', 2, 310, 300, { kw: 'vampira', open: [['kill', 'eWeak']], art: ['dragon', 'moon'] }),
  R('rintocco', 3, 4, 'Rintocco Funebre', [['kill', 'T'], ['heal', 30]], { need: 'enemy', art: ['bell'] }),
  R('cenere', 3, 1, 'Ritorno dalla Cenere', [['revive', 2]], { art: ['urn'] }),
  I('fossa', 3, 2, 'Fossa Aperta', 'attack', [['hit', 'ctx', 150]], { art: ['tomb'] }),
  I('vendetta', 3, 3, 'Lama Ereditaria', 'death', [['hit', 'eStrong', 200]], { art: ['dagger'] }),
  // Arene
  A('chiostro', 0, 1, 'Chiostro dell’Aurora', { el: ['luce'], f: 20, t: 20 }, [['heal', 20]]),
  A('fucina', 1, 1, 'Fucina di Mezzogiorno', { el: ['fuoco'], f: 20, t: 20 }, [['dmg', 20]]),
  A('teatro', 2, 1, 'Teatro del Crepuscolo', { el: ['aria'], f: 20, t: 20 }, [['tick', 'T', 1]], { need: 'sigillata' }),
  A('cripta', 3, 1, 'Cripta delle Candele', { el: ['ombra'], f: 20, t: 20 }, [['buff', 'T', -10, -10]], { need: 'enemy' }),
  // Carte aggiunte per arrivare a 80
  // Alba
  C('ermellino', 0, 1, 'luce', 'Ermellino Candido', 0, 70, 80, { art: ['hare', 'mouse'], storia: 'Attraversa la neve senza lasciare traccia.' }),
  C('cigno', 0, 2, 'acqua', 'Cigno di Brina', 1, 140, 150, { open: [['shield', 'self']], art: ['heron'], storia: 'Il lago gela per tenerlo con sé.' }),
  C('unicorno', 0, 3, 'luce', 'Unicorno del Primo Passo', 2, 230, 240, { open: [['buff', 'aAll', 10, 20]], art: ['horse'], storia: 'Si lascia seguire soltanto da chi non lo insegue.' }),
  C('orsa', 0, 4, 'terra', 'Orsa della Soglia', 2, 230, 330, { kw: 'guardia', open: [['heal', 60]], art: ['boar'], storia: 'Dorme con un occhio aperto e una zampa sulla porta.' }),
  C('serafina', 0, 6, 'luce', 'Serafina, Prima Luce del Mondo', 3, 360, 420, { open: [['heal', 100], ['buff', 'aAll', 20, 20], ['shield', 'aAll']], art: ['robed', 'angel'], storia: 'Prima di lei non esisteva la parola mattino.' }),
  R('raggio', 0, 2, 'Raggio di Grazia', [['heal', 50], ['draw', 1]], { art: ['sunburst'], storia: 'Trova sempre una fessura da cui entrare.' }),
  I('egida', 0, 3, 'Egida dell’Aurora', 'attack', [['stop'], ['buff', 'aAll', 0, 20]], { art: ['star'], storia: 'Il colpo arrivò. La luce era arrivata prima.' }),
  // Zenit
  C('falco', 1, 1, 'fuoco', 'Falco Solare', 0, 90, 60, { art: ['bird', 'crest'], storia: 'Caccia con il sole alle spalle.' }),
  C('bisonte', 1, 2, 'terra', 'Bisonte delle Braci', 2, 260, 200, { atk: [['buff', 'self', 20, 0]], art: ['horned', 'bull'], storia: 'A ogni carica corre più forte.' }),
  C('coccodrillo', 1, 3, 'fuoco', 'Coccodrillo dei Vulcani', 2, 260, 220, { open: [['hit', 'eWeak', 150]], art: ['gecko'], storia: 'Attende immobile sotto la lava, poi non attende più.' }),
  C('condottiera', 1, 4, 'fuoco', 'Condottiera del Solleone', 2, 260, 220, { kw: 'furia', open: [['temp', 'aAll', 40]], art: ['knight', 'plume'], storia: 'Il suo ordine è uno solo: avanti.' }),
  C('helion', 1, 6, 'fuoco', 'Helion, Drago del Mezzogiorno', 3, 440, 360, { kw: 'furia', open: [['dmg', 120]], art: ['dragon'], storia: 'Il sole è soltanto la scintilla che gli è sfuggita.' }),
  R('forgiatura', 1, 2, 'Colpo di Forgia', [['buff', 'T', 70, 20]], { need: 'ally', art: ['volcano'], storia: 'Un colpo per la lama, uno per chi la impugna.' }),
  I('controfiamma', 1, 3, 'Controfiamma', 'attack', [['hit', 'ctx', 200], ['dmg', 40]], { art: ['comet'], storia: 'Il fuoco si combatte con un fuoco più grande.' }),
  // Vespro
  C('gazza', 2, 1, 'aria', 'Gazza Truffatrice', 0, 60, 50, { open: [['buff', 'eStrong', -20, 0]], art: ['bird', 'crow'], storia: 'Tutto ciò che luccica le appartiene già.' }),
  C('camaleonte', 2, 2, 'ombra', 'Camaleonte di Velluto', 1, 140, 130, { open: [['delay', 1]], art: ['gecko'], storia: 'Lo hai già superato. Lui no.' }),
  C('spadaccina', 2, 3, 'aria', 'Spadaccina Mascherata', 1, 170, 130, { kw: 'elusiva', art: ['knight', 'plume'], storia: 'Firma ogni duello con un inchino.' }),
  C('vesperia', 2, 6, 'aria', 'Vesperia, Signora dei Due Cieli', 3, 380, 370, { kw: 'elusiva', open: [['bounce', 'eStrong'], ['discard', 1]], art: ['robed', 'queen'], storia: 'Con una mano spegne il giorno, con l’altra accende la notte.' }),
  I('nodo', 2, 2, 'Nodo Scorsoio', 'attack', [['buff', 'ctx', -60, -30]], { art: ['thorns'], storia: 'Più tiri, più stringe.' }),
  R('sipario', 2, 4, 'Cala il Sipario', [['bounce', 'eStrong'], ['draw', 1]], { art: ['door'], storia: 'Gli applausi arrivano sempre dopo l’uscita di scena.' }),
  R('eterna', 2, 6, 'L’Ora che non Passa', [['reseal', 'eAll', 2], ['draw', 1]], { art: ['hourglass'], storia: 'Il crepuscolo durò cento anni. Nessuno se ne accorse.' }),
  // Notte
  C('avvoltoio', 3, 1, 'aria', 'Avvoltoio delle Cripte', 1, 140, 110, { death: [['heal', 20]], art: ['bird', 'crow'], storia: 'Conosce la fine prima di chi combatte.' }),
  C('lince', 3, 2, 'ombra', 'Lince delle Tombe', 1, 150, 120, { open: [['hit', 'eWeak', 60]], art: ['cat', 'wolf'], storia: 'Cammina sulle lapidi per non svegliare nessuno.' }),
  C('negromante', 3, 3, 'ombra', 'Negromante del Lutto', 2, 190, 200, { open: [['revive', 1]], art: ['robed', 'candle'], storia: 'Chiama per nome, e qualcuno risponde sempre.' }),
  C('cerbero', 3, 4, 'terra', 'Cerbero delle Cripte', 2, 270, 280, { kw: 'guardia', death: [['dmg', 60]], art: ['cat', 'alpha'], storia: 'Tre teste, una sola porta da sorvegliare.' }),
  C('noctis', 3, 6, 'ombra', 'Noctis, l’Ultimo Respiro', 3, 400, 380, { kw: 'vampira', open: [['kill', 'eStrong']], art: ['dragon', 'moon'], storia: 'Quando apre le ali, le stelle trattengono il fiato.' }),
  R('falce', 3, 2, 'Falce di Luna', [['hit', 'eWeak', 130], ['heal', 30]], { art: ['pendulum'], storia: 'Miete soltanto nelle notti senza vento.' }),
  I('giudizio', 3, 6, 'Giudizio della Luna', 'attack', [['stop'], ['kill', 'ctx'], ['heal', 100]], { art: ['guillotine'], storia: 'La sentenza cade dall’alto, in silenzio.' })
  ]),
  ...serie(2, [
  // Alba
  C('ape', 0, 1, 'luce', 'Ape del Polline', 0, 60, 60, { open: [['buff', 'aAll', 10, 0]], art: ['bee'] }),
  C('chiocciola', 0, 2, 'terra', 'Chiocciola Campanaria', 1, 80, 170, { hora: [['heal', 40]], art: ['snail'] }),
  C('airone', 0, 4, 'luce', 'Airone del Lago Rosa', 2, 290, 250, { hora: [['draw', 1]], art: ['heron'] }),
  C('aurelia', 0, 5, 'luce', 'Aurelia, Voce del Primo Canto', 2, 290, 330, { hora: [['buff', 'aAll', 20, 20]], art: ['robed', 'angel'] }),
  R('rugiada', 0, 1, 'Rugiada Condivisa', [['heal', 40], ['tick', 1]], { art: ['drop'] }),
  I('guscio', 0, 3, 'Guscio d’Alba', 'direct', [['stop'], ['heal', 80]], { art: ['egg'] }),
  // Zenit
  C('geco', 1, 1, 'fuoco', 'Geco Fiammifero', 0, 80, 60, { hora: [['dmg', 20]], art: ['gecko'] }),
  C('cinghiale', 1, 1, 'terra', 'Cinghiale di Brace', 1, 120, 110, { kw: 'furia', art: ['boar'] }),
  C('tigre', 1, 4, 'fuoco', 'Tigre delle Dune', 2, 250, 250, { kw: 'furia', art: ['cat', 'tiger'] }),
  C('vulcana', 1, 5, 'fuoco', 'Vulcana, Martello del Giorno', 2, 320, 310, { kw: 'furia', hora: [['dmg', 50]], art: ['volcano'] }),
  R('scintille', 1, 2, 'Pioggia di Scintille', [['hit', 'eAll', 100]], { art: ['comet'] }),
  I('polvere', 1, 3, 'Polvere da Sparo', 'death', [['dmg', 110]], { art: ['barrel'] }),
  // Vespro
  C('rana', 2, 1, 'acqua', 'Rana dello Stagno Muto', 0, 50, 50, { open: [['buff', 'eStrong', -30, 0]], art: ['frog'] }),
  C('pipistrello', 2, 2, 'aria', 'Pipistrello dei Sussurri', 1, 140, 110, { hora: [['discard', 1]], art: ['bat'] }),
  C('pavone', 2, 4, 'aria', 'Pavone dai Cento Sguardi', 2, 220, 230, { hora: [['buff', 'eAll', -20, -20]], art: ['peacock'] }),
  C('sibillo', 2, 5, 'ombra', 'Sibillo, Gatto dalle Nove Ore', 2, 270, 270, { kw: 'elusiva', death: [['selfhand']], art: ['cat', 'hat'] }),
  I('lanterna', 2, 1, 'Lanterna Cieca', 'attack', [['buff', 'ctx', -50, 0]], { art: ['lantern'] }),
  R('minuti', 2, 3, 'Furto di Minuti', [['delay', 1], ['draw', 1]], { art: ['clock'] }),
  // Notte
  C('ossolino', 3, 1, 'ombra', 'Guardiano d’Ossa', 0, 70, 50, { death: [['buff', 'eStrong', -30, 0]], art: ['skull'] }),
  C('medusa', 3, 2, 'acqua', 'Medusa Fioca', 1, 120, 160, { hora: [['dmg', 20], ['heal', 20]], art: ['jelly'] }),
  C('traghettatore', 3, 4, 'acqua', 'Traghettatore Muto', 2, 230, 280, { hora: [['revive', 1]], art: ['robed', 'oar'] }),
  C('ombrano', 3, 5, 'ombra', 'Ombrano, Lupo dell’Ultima Notte', 2, 330, 290, { open: [['buff', 'eAll', -40, -40]], art: ['cat', 'alpha'] }),
  I('nebbia', 3, 1, 'Nebbia dei Dispersi', 'open', [['buff', 'ctx', -60, -60]], { art: ['ghost'] }),
  R('patto', 3, 3, 'Patto Notturno', [['self', 30], ['draw', 2]], { art: ['scroll'] }),
  // Carte aggiunte per arrivare a 80
  // Alba
  C('coccinella', 0, 1, 'terra', 'Coccinella Portafortuna', 0, 60, 70, { hora: [['heal', 20]], art: ['beetle'], storia: 'Conta i punti sul dorso e scegli un desiderio.' }),
  C('cardellino', 0, 1, 'aria', 'Cardellino Cantore', 0, 70, 50, { open: [['heal', 20]], art: ['bird', 'crest'], storia: 'Nessuna gabbia ha mai avuto la sua voce.' }),
  C('capra', 0, 1, 'terra', 'Capra delle Nevi', 1, 130, 130, { art: ['horned', 'ram'], storia: 'Dove finisce il sentiero comincia il suo.' }),
  C('lontra', 0, 1, 'acqua', 'Lontra del Mulino', 1, 110, 120, { hora: [['heal', 30]], art: ['hare', 'mouse'], storia: 'Tiene il tempo della ruota con la coda.' }),
  R('mattutino', 0, 1, 'Mattutino', [['hour', 0], ['heal', 30]], { art: ['bell'], storia: 'La prima campana perdona, la seconda chiama.' }),
  C('gru', 0, 2, 'acqua', 'Gru della Risaia', 1, 150, 150, { hora: [['buff', 'self', 10, 10]], art: ['heron'], storia: 'Mille ne furono piegate nella carta. Una sola volò.' }),
  C('alce', 0, 2, 'acqua', 'Alce dei Ghiacci', 3, 240, 370, { kw: 'guardia', art: ['horned', 'stag'], storia: 'Il ghiaccio regge finché regge lui.' }),
  I('campanule', 0, 2, 'Canto di Campanule', 'open', [['buff', 'ctx', -30, 0], ['heal', 40]], { art: ['flower'], storia: 'Suonano piano, e la rabbia passa.' }),
  R('semina', 0, 2, 'Semina d’Aprile', [['buff', 'aAll', 10, 20], ['tick', 1]], { art: ['drop'], storia: 'Oggi un gesto, domani un campo.' }),
  C('farfalla', 0, 3, 'aria', 'Farfalla dell’Equinozio', 1, 150, 130, { kw: 'elusiva', hora: [['buff', 'aAll', 10, 0]], art: ['moth'], storia: 'Vive un giorno, purché sia lungo quanto la notte.' }),
  C('badessa', 0, 3, 'luce', 'Badessa dei Rintocchi', 2, 200, 260, { hora: [['heal', 50]], art: ['robed', 'sun'], storia: 'Ha contato ogni ora dalla fondazione del chiostro.' }),
  C('grifone', 0, 4, 'luce', 'Grifone del Campanile', 2, 260, 250, { hora: [['shield', 'self'], ['heal', 30]], art: ['lion', 'crown'], storia: 'Pietra di notte, piume al primo rintocco.' }),
  C('eos', 0, 6, 'luce', 'Eos, Fenice dell’Eterno Mattino', 3, 370, 400, { hora: [['heal', 60], ['buff', 'aAll', 20, 20]], death: [['selfhand']], art: ['bird', 'plumes'], storia: 'È già rinata più volte di quante il sole sia sorto.' }),
  R('primavera', 0, 6, 'La Prima Primavera', [['heal', 150], ['buff', 'aAll', 40, 40], ['shield', 'aAll']], { art: ['flower'], storia: 'Quel giorno fiorirono anche le pietre.' }),
  // Zenit
  C('grillo', 1, 1, 'fuoco', 'Grillo Saltafuoco', 0, 80, 50, { hora: [['dmg', 20]], art: ['beetle'], storia: 'Ogni salto accende un filo d’erba.' }),
  C('iguana', 1, 1, 'terra', 'Iguana dei Crateri', 1, 140, 130, { art: ['gecko'], storia: 'Trova fresca la roccia che scotta gli altri.' }),
  C('lottatore', 1, 1, 'terra', 'Lottatore del Deserto', 1, 150, 100, { open: [['temp', 'self', 30]], art: ['golem'], storia: 'Si allena spostando le dune.' }),
  C('mantide', 1, 1, 'fuoco', 'Mantide Rovente', 1, 140, 90, { atk: [['dmg', 20]], art: ['beetle'], storia: 'Prega prima di colpire, mai dopo.' }),
  R('vampata', 1, 1, 'Vampata', [['dmg', 50], ['temp', 'aAll', 30]], { art: ['sunburst'], storia: 'Dura un respiro. Basta a tutti.' }),
  C('iena', 1, 2, 'terra', 'Iena Sogghignante', 1, 160, 110, { hora: [['dmg', 30]], art: ['cat', 'wolf'], storia: 'Ride perché conosce il finale.' }),
  C('aquila', 1, 2, 'aria', 'Aquila delle Lame', 2, 220, 180, { kw: 'furia', art: ['bird', 'plumes'], storia: 'Ogni piuma è affilata a mano dal vento.' }),
  I('tagliola', 1, 2, 'Tagliola Arroventata', 'attack', [['hit', 'ctx', 140], ['dmg', 20]], { art: ['mine'], storia: 'Scatta una volta sola, ma scatta sempre.' }),
  R('tamburi', 1, 2, 'Tamburi di Guerra', [['hour', 1], ['temp', 'aAll', 40]], { art: ['barrel'], storia: 'Il cuore impara il ritmo prima delle gambe.' }),
  C('sciamana', 1, 3, 'fuoco', 'Sciamana del Falò', 2, 210, 210, { hora: [['hit', 'eWeak', 120]], art: ['robed', 'candle'], storia: 'Legge nelle fiamme i nomi dei prossimi caduti.' }),
  C('pantera', 1, 3, 'fuoco', 'Pantera di Lava', 2, 230, 190, { kw: 'furia', hora: [['buff', 'self', 20, 0]], art: ['cat', 'tiger'], storia: 'Le sue impronte restano accese fino all’alba.' }),
  C('minotauro', 1, 4, 'terra', 'Minotauro dell’Arsura', 2, 280, 230, { kw: 'furia', hora: [['dmg', 30]], art: ['horned', 'bull'], storia: 'Nel suo labirinto l’unica uscita è lui.' }),
  C('pyraxis', 1, 6, 'fuoco', 'Pyraxis, Cuore del Vulcano', 3, 430, 380, { hora: [['dmg', 80], ['hit', 'eAll', 150]], art: ['volcano'], storia: 'La montagna gli cresce intorno per contenerlo.' }),
  I('eruzione', 1, 6, 'Eruzione', 'attack', [['hit', 'eAll', 300], ['dmg', 80]], { art: ['volcano'], storia: 'La terra ricorda ogni passo. Poi risponde.' }),
  // Vespro
  C('donnola', 2, 1, 'ombra', 'Donnola Borseggiatrice', 0, 60, 50, { open: [['buff', 'eWeak', -20, -10]], art: ['cat', 'fox'], storia: 'Ti stringe la mano e ti restituisce le dita.' }),
  C('libellula', 2, 1, 'aria', 'Libellula del Canneto', 1, 110, 90, { kw: 'elusiva', art: ['bee'], storia: 'Cambia direzione prima di averla scelta.' }),
  C('banditore', 2, 1, 'aria', 'Banditore Notturno', 1, 120, 110, { hora: [['delay', 1]], art: ['robed', 'scale'], storia: 'Annuncia notizie false con voce sincera.' }),
  C('scimmia', 2, 1, 'terra', 'Scimmia dei Bazar', 1, 140, 120, { art: ['puppet'], storia: 'Contratta su tutto, anche sulla banana.' }),
  I('fumo', 2, 1, 'Cortina di Fumo', 'attack', [['buff', 'ctx', -30, -30]], { art: ['ghost'], storia: 'Quando si dirada, non c’è più nessuno.' }),
  C('cartomante', 2, 2, 'ombra', 'Cartomante dei Vicoli', 1, 110, 130, { hora: [['draw', 1]], art: ['robed', 'scale'], storia: 'Il futuro costa poco. È il passato che si paga.' }),
  C('upupa', 2, 2, 'aria', 'Upupa Messaggera', 2, 190, 180, { open: [['draw', 1]], art: ['bird', 'comb'], storia: 'Porta lettere che nessuno ha ancora scritto.' }),
  R('voci', 2, 2, 'Voci di Corridoio', [['discard', 1], ['delay', 1]], { art: ['mask'], storia: 'Comincia con «non dirlo a nessuno».' }),
  I('pista', 2, 2, 'Falsa Pista', 'direct', [['stop'], ['push', 1]], { art: ['gnomon'], storia: 'Le orme erano perfette. Troppo.' }),
  C('funambolo', 2, 3, 'aria', 'Funambolo del Crepuscolo', 2, 200, 190, { kw: 'elusiva', hora: [['buff', 'self', 20, 0]], art: ['puppet'], storia: 'Il filo è teso tra due ore diverse.' }),
  C('illusionista', 2, 3, 'ombra', 'Illusionista dei Fumi', 2, 200, 220, { hora: [['buff', 'eStrong', -30, -30]], art: ['robed', 'tophat'], storia: 'Guarda la mano sinistra. No, l’altra sinistra.' }),
  C('incantatore', 2, 3, 'terra', 'Cobra Incantatore', 1, 120, 140, { kw: 'veleno', art: ['cobra'], storia: 'È il serpente a suonare il flauto.' }),
  C('baronessa', 2, 4, 'ombra', 'Baronessa delle Falene', 2, 230, 240, { hora: [['bounce', 'eWeak']], art: ['robed', 'queen'], storia: 'I suoi ospiti volano via prima di cena.' }),
  C('crepusca', 2, 6, 'aria', 'Crepusca, Tessitrice di Destini', 3, 370, 370, { kw: 'elusiva', hora: [['draw', 1], ['discard', 1]], art: ['spider'], storia: 'Taglia un filo e ne annoda un altro. Il tuo era il primo.' }),
  // Notte
  C('lucciola', 3, 1, 'ombra', 'Lucciola dei Sepolcri', 0, 60, 60, { hora: [['heal', 20]], art: ['bee'], storia: 'Ogni lume accompagna qualcuno a casa.' }),
  C('segugio', 3, 1, 'ombra', 'Segugio Spettrale', 1, 160, 110, { art: ['cat', 'wolf'], storia: 'Segue ancora l’odore del padrone.' }),
  C('rospo', 3, 1, 'acqua', 'Rospo delle Paludi', 1, 100, 140, { death: [['buff', 'eStrong', -30, 0]], art: ['frog'], storia: 'Nessuno lo ha mai baciato due volte.' }),
  C('bambola', 3, 1, 'ombra', 'Bambola di Cenere', 1, 120, 120, { death: [['dmg', 30]], art: ['ballerina'], storia: 'Sorride da quando la casa è bruciata.' }),
  R('veglia', 3, 1, 'Veglia Funebre', [['hour', 3], ['heal', 30]], { art: ['lantern'], storia: 'Una candela per ogni nome, un nome per ogni ora.' }),
  C('serpe', 3, 2, 'terra', 'Serpe delle Lapidi', 1, 110, 120, { kw: 'veleno', art: ['cobra'], storia: 'Si scalda sulle pietre con il tuo nome.' }),
  C('strega', 3, 2, 'ombra', 'Strega del Pozzo', 2, 190, 200, { hora: [['dmg', 30]], art: ['robed', 'tophat'], storia: 'Esaudisce i desideri di chi cade, non di chi lancia monete.' }),
  C('scheletrico', 3, 2, 'ombra', 'Destriero Scheletrico', 2, 240, 200, { art: ['horse'], storia: 'Galoppa senza rumore, perché non tocca terra.' }),
  I('maledizione', 3, 2, 'Maledizione Sussurrata', 'death', [['buff', 'eAll', -30, -30]], { art: ['mask'], storia: 'Le ultime parole non erano un addio.' }),
  C('mietitrice', 3, 3, 'ombra', 'Mietitrice dell’Ora Tarda', 2, 220, 190, { hora: [['hit', 'eWeak', 130]], art: ['robed', 'oar'], storia: 'È puntuale. È l’unica cosa che le si può rimproverare.' }),
  C('conte', 3, 3, 'ombra', 'Conte Vermiglio', 2, 220, 220, { kw: 'vampira', art: ['robed', 'tophat'], storia: 'Vi prega di accomodarvi. La cena siete voi.' }),
  R('appello', 3, 3, 'Appello dei Defunti', [['revive', 2], ['draw', 1]], { art: ['scroll'], storia: 'Presente. Presente. Presente.' }),
  C('banshee', 3, 4, 'aria', 'Banshee della Torre', 2, 230, 260, { hora: [['buff', 'eAll', -20, -20], ['dmg', 20]], art: ['ghost'], storia: 'Il suo grido arriva un istante prima della sventura.' }),
  C('mortifer', 3, 6, 'ombra', 'Mortifer, Re dell’Ultimo Rintocco', 3, 390, 390, { kw: 'vampira', hora: [['kill', 'eWeak'], ['heal', 40]], art: ['skull', 'hat'], storia: 'Regna su tutto ciò che è già finito, e aspetta il resto.' })
  ]),
  ...serie(3, [
  // Alba
  C('stella', 0, 1, 'acqua', 'Stella di Mare', 0, 60, 70, { ombra: [['heal', 30]], art: ['star'] }),
  C('tartaruga', 0, 1, 'acqua', 'Tartaruga dei Bastioni', 1, 70, 170, { kw: 'guardia', art: ['turtle'] }),
  C('cavalluccio', 0, 3, 'acqua', 'Cavalluccio Messaggero', 1, 160, 130, { ombra: [['draw', 1]], art: ['seahorse'] }),
  C('marisol', 0, 5, 'acqua', 'Marisol, Balia delle Onde', 2, 280, 340, { ombra: [['heal', 30], ['buff', 'aAll', 20, 20]], art: ['robed', 'mermaid'] }),
  R('onda', 0, 2, 'Onda Gentile', [['heal', 30], ['buff', 'aAll', 0, 30]], { art: ['wave'] }),
  I('perla', 0, 4, 'Perla Contesa', 'attack', [['stop'], ['draw', 2]], { art: ['oyster'] }),
  // Zenit
  C('granchio', 1, 1, 'acqua', 'Granchio Corazzato', 0, 90, 60, { art: ['crab'] }),
  C('spadaccino', 1, 1, 'acqua', 'Pesce Spada Reale', 1, 150, 110, { atk: [['dmg', 20]], art: ['swordfish'] }),
  C('aragosta', 1, 3, 'acqua', 'Aragosta Reale', 2, 220, 210, { kw: 'furia', art: ['lobster'] }),
  C('ramiro', 1, 5, 'acqua', 'Ramiro, Squalo di Fornace', 2, 370, 290, { ombra: [['dmg', 50]], art: ['shark'] }),
  I('mina', 1, 2, 'Mina Galleggiante', 'attack', [['hit', 'ctx', 170]], { art: ['mine'] }),
  R('maremoto', 1, 4, 'Mare in Fiamme', [['dmg', 80], ['hit', 'eWeak', 160]], { art: ['ship'] }),
  // Vespro
  C('calamaro', 2, 1, 'acqua', 'Calamaro d’Inchiostro', 0, 50, 50, { ombra: [['buff', 'eStrong', -20, 0]], art: ['octopus', 'squid'] }),
  C('sirena', 2, 1, 'acqua', 'Sirena del Crepuscolo', 1, 120, 110, { open: [['buff', 'eWeak', -30, -30]], art: ['robed', 'mermaid'] }),
  C('murena', 2, 3, 'acqua', 'Murena delle Rovine', 2, 220, 180, { ombra: [['discard', 1]], art: ['eel'] }),
  C('calipsa', 2, 5, 'acqua', 'Calipsa, Regina dei Relitti', 2, 270, 260, { ombra: [['bounce', 'eWeak']], art: ['octopus', 'crown'] }),
  R('bottiglia', 2, 2, 'Messaggio in Bottiglia', [['draw', 1], ['discard', 1]], { art: ['bottle'] }),
  I('gorgo', 2, 4, 'Il Gorgo', 'open', [['bounce', 'ctx']], { art: ['whirl'] }),
  // Notte
  C('lanternaio', 3, 1, 'acqua', 'Pesce Lanterna', 0, 70, 60, { open: [['dmg', 20]], art: ['angler'] }),
  C('mozzo', 3, 1, 'ombra', 'Mozzo Annegato', 1, 140, 120, { death: [['dmg', 30]], art: ['skull', 'hat'] }),
  C('razza', 3, 3, 'ombra', 'Razza Crepuscolare', 2, 210, 220, { kw: 'elusiva', art: ['ray'] }),
  C('abissio', 3, 5, 'acqua', 'Abissio, il Leviatano', 2, 300, 330, { kw: 'guardia', ombra: [['hit', 'eWeak', 160]], art: ['whale', 'crown'] }),
  I('ancora', 3, 2, 'Ancora Spezzata', 'death', [['revive', 1]], { art: ['anchor'] }),
  R('relitto', 3, 4, 'Canto del Relitto', [['revive', 3], ['self', 50]], { art: ['ship', 'wreck'] }),
  // Carte aggiunte per arrivare a 80
  // Alba
  C('pagliaccio', 0, 1, 'acqua', 'Pesce Pagliaccio', 0, 60, 60, { ombra: [['heal', 20]], art: ['swordfish'], storia: 'Ha fatto ridere perfino la murena.' }),
  C('foca', 0, 1, 'acqua', 'Foca delle Banchise', 1, 110, 130, { open: [['heal', 30]], art: ['whale'], storia: 'Applaude chiunque torni a riva.' }),
  C('pinguino', 0, 1, 'aria', 'Pinguino Cerimoniere', 1, 110, 150, { art: ['owl'], storia: 'È sempre vestito per l’occasione.' }),
  C('paguro', 0, 1, 'terra', 'Paguro Pellegrino', 0, 40, 90, { kw: 'guardia', art: ['snail'], storia: 'Ha cambiato casa cento volte, mai strada.' }),
  R('brezza', 0, 1, 'Brezza Salmastra', [['push', 1], ['heal', 40]], { art: ['wave'], storia: 'Sa di sale e di ritorno.' }),
  C('delfino', 0, 2, 'acqua', 'Delfino Guida', 1, 140, 130, { ombra: [['tick', 1]], art: ['shark'], storia: 'Precede le navi che meritano di arrivare.' }),
  C('pellicano', 0, 2, 'aria', 'Pellicano Soccorritore', 2, 190, 210, { ombra: [['heal', 40]], art: ['heron'], storia: 'Nel becco porta acqua dolce a chi si è perso.' }),
  C('nautilo', 0, 2, 'acqua', 'Nautilo Antico', 3, 220, 380, { kw: 'guardia', art: ['snail'], storia: 'Ogni spira è un secolo.' }),
  I('corallo', 0, 2, 'Barriera Corallina', 'attack', [['stop'], ['heal', 30]], { art: ['thorns'], storia: 'Cresce di un dito l’anno e ha fermato intere flotte.' }),
  C('ondina', 0, 3, 'acqua', 'Ondina delle Sorgenti', 2, 200, 230, { ombra: [['buff', 'aAll', 10, 10]], art: ['robed', 'mermaid'], storia: 'Dove canta, l’acqua torna limpida.' }),
  C('narvalo', 0, 3, 'luce', 'Narvalo Lunare', 2, 230, 240, { ombra: [['shield', 'self']], art: ['whale'], storia: 'Con il corno accorda le maree.' }),
  R('faro', 0, 3, 'Luce del Faro', [['shield', 'T'], ['draw', 1], ['heal', 30]], { need: 'ally', art: ['lantern'], storia: 'Il guardiano non c’è più. La luce sì.' }),
  C('tritone', 0, 4, 'acqua', 'Tritone Custode', 2, 240, 290, { kw: 'guardia', ombra: [['heal', 40]], art: ['knight', 'plume'], storia: 'La sua conchiglia zittisce le tempeste.' }),
  C('talassia', 0, 6, 'acqua', 'Talassia, Madre delle Maree', 3, 360, 430, { ombra: [['heal', 50], ['tick', 1], ['buff', 'aAll', 20, 20]], art: ['robed', 'mermaid'], storia: 'La luna la segue, non il contrario.' }),
  // Zenit
  C('piranha', 1, 1, 'fuoco', 'Piranha Rovente', 0, 80, 40, { atk: [['dmg', 20]], art: ['angler'], storia: 'Piccolo morso, grande numero.' }),
  C('gambero', 1, 1, 'acqua', 'Gambero Pistolero', 1, 130, 90, { open: [['dmg', 40]], art: ['lobster'], storia: 'Spara prima e non fa mai domande.' }),
  C('corsaro', 1, 1, 'fuoco', 'Corsaro di Zenit', 1, 160, 120, { art: ['skull', 'hat'], storia: 'Ha un occhio solo e lo tiene sul bottino.' }),
  C('martello', 1, 1, 'acqua', 'Squalo Martello', 1, 150, 100, { ombra: [['buff', 'self', 10, 0]], art: ['shark'], storia: 'Per lui ogni scafo è un chiodo.' }),
  R('cannonata', 1, 1, 'Cannonata', [['hit', 'eWeak', 90], ['dmg', 30]], { art: ['bomb'], storia: 'Prima il lampo, poi il conto dei presenti.' }),
  C('pescepalla', 1, 2, 'acqua', 'Pesce Palla Spinato', 1, 110, 140, { death: [['dmg', 60]], art: ['mine'], storia: 'Non è arrabbiato. È pieno.' }),
  C('artigliere', 1, 2, 'fuoco', 'Artigliere di Bordo', 2, 220, 180, { ombra: [['dmg', 30]], art: ['nutcracker'], storia: 'Misura il mondo in gittate.' }),
  C('orca', 1, 2, 'acqua', 'Orca Predatrice', 2, 270, 220, { art: ['shark'], storia: 'Gli squali le cedono il passo.' }),
  I('arpione', 1, 2, 'Arpione Teso', 'direct', [['hit', 'ctx', 220]], { art: ['dagger'], storia: 'La corda è lunga quanto la pazienza.' }),
  C('bucaniera', 1, 3, 'fuoco', 'Bucaniera delle Fiamme', 2, 230, 200, { kw: 'furia', art: ['knight', 'plume'], storia: 'Due sciabole, nessuna bandiera.' }),
  C('geyser', 1, 3, 'acqua', 'Serpente dei Geyser', 2, 240, 210, { ombra: [['hit', 'eWeak', 100]], art: ['eel'], storia: 'Il mare bolle dove ha deciso di salire.' }),
  R('arrembaggio', 1, 3, 'Arrembaggio', [['temp', 'aAll', 50], ['ancora']], { art: ['ship'], storia: 'Le passerelle calarono tutte nello stesso istante.' }),
  C('tizzone', 1, 4, 'fuoco', 'Capitan Tizzone', 2, 280, 230, { ombra: [['dmg', 40]], art: ['skull', 'hat'], storia: 'La sua barba fuma anche sott’acqua.' }),
  C('vorago', 1, 6, 'fuoco', 'Vorago, Kraken di Fuoco', 3, 430, 370, { ombra: [['dmg', 60], ['hit', 'eWeak', 250]], art: ['octopus', 'crown'], storia: 'Otto braccia e un oceano intero da incendiare.' }),
  // Vespro
  C('seppia', 2, 1, 'acqua', 'Seppia Mimetica', 0, 50, 60, { open: [['delay', 1]], art: ['octopus', 'squid'], storia: 'Era lo scoglio a cui ti sei appoggiato.' }),
  C('rondine', 2, 1, 'aria', 'Rondine di Mare', 1, 110, 90, { kw: 'elusiva', art: ['bird', 'crest'], storia: 'Sfiora l’onda e non si bagna mai.' }),
  C('contrabbandiere', 2, 1, 'ombra', 'Contrabbandiere del Molo', 1, 130, 110, { open: [['buff', 'eWeak', -20, -20]], art: ['robed', 'oar'], storia: 'La cassa è vuota. Lo giura.' }),
  C('lampreda', 2, 1, 'acqua', 'Lampreda Silente', 1, 120, 110, { ombra: [['buff', 'eWeak', -20, 0]], art: ['eel'], storia: 'Si attacca per affetto, dice.' }),
  I('rete', 2, 1, 'Rete a Strascico', 'open', [['buff', 'ctx', -50, 0]], { art: ['spider'], storia: 'Prende tutto e lascia andare poco.' }),
  C('medium', 2, 2, 'acqua', 'Medium delle Conchiglie', 2, 180, 190, { open: [['draw', 1]], art: ['robed', 'mermaid'], storia: 'Avvicina l’orecchio e il mare fa i nomi.' }),
  C('pescevela', 2, 2, 'aria', 'Pesce Vela', 1, 130, 120, { kw: 'elusiva', art: ['swordfish'], storia: 'Arriva insieme al rumore del suo arrivo.' }),
  R('banco', 2, 2, 'Banco di Nebbia', [['delay', 1], ['buff', 'eAll', -20, 0]], { art: ['ghost'], storia: 'Le vedette giurarono di non aver visto nulla.' }),
  I('ammaliatore', 2, 2, 'Canto Ammaliatore', 'attack', [['stop'], ['buff', 'ctx', -20, -20]], { art: ['seahorse'], storia: 'Posarono i remi per ascoltare meglio.' }),
  C('manta', 2, 3, 'acqua', 'Manta dei Miraggi', 2, 200, 200, { kw: 'elusiva', ombra: [['delay', 1]], art: ['ray'], storia: 'La sua ombra nuota da sola.' }),
  C('spia', 2, 3, 'ombra', 'Spia degli Abissi', 2, 180, 190, { open: [['discard', 1], ['draw', 1]], art: ['angler'], storia: 'Ha letto le tue lettere e ne ha tenuta una.' }),
  C('scilla', 2, 4, 'acqua', 'Scilla dai Sei Volti', 2, 250, 250, { ombra: [['buff', 'eAll', -20, -20]], art: ['octopus', 'crown'], storia: 'Ogni volto conosce una paura diversa.' }),
  C('abyssa', 2, 6, 'acqua', 'Abyssa, Imperatrice dei Naufragi', 3, 380, 370, { kw: 'elusiva', ombra: [['bounce', 'eStrong']], art: ['octopus', 'crown'], storia: 'Il suo palazzo è fatto di prue.' }),
  R('diluvio', 2, 6, 'Diluvio', [['bounce', 'eAll'], ['draw', 1]], { art: ['wave'], storia: 'Il mare venne a riprendersi tutto, anche le montagne.' }),
  // Notte
  C('riccio', 3, 1, 'acqua', 'Riccio degli Abissi', 0, 50, 70, { death: [['dmg', 30]], art: ['mine'], storia: 'Non ha nemici. Ha gente scalza.' }),
  C('vedetta', 3, 1, 'ombra', 'Vedetta Annegata', 1, 150, 110, { art: ['skull', 'hat'], storia: 'Avvista ancora terra, ogni notte.' }),
  C('anguilla', 3, 1, 'acqua', 'Anguilla Elettrica', 1, 120, 110, { open: [['dmg', 30]], art: ['eel'], storia: 'Il temporale più piccolo del mare.' }),
  C('verme', 3, 1, 'terra', 'Verme dei Fondali', 1, 110, 130, { death: [['heal', 30]], art: ['eel'], storia: 'Digerisce relitti con infinita calma.' }),
  R('alghe', 3, 1, 'Alghe Voraci', [['hit', 'eWeak', 70], ['heal', 20]], { art: ['thorns'], storia: 'Accarezzano la caviglia, poi stringono.' }),
  C('spettrale', 3, 2, 'ombra', 'Squalo Spettrale', 2, 230, 190, { ombra: [['heal', 20]], art: ['shark'], storia: 'Lo arpionarono cent’anni fa. Non ci ha fatto caso.' }),
  C('caravella', 3, 2, 'acqua', 'Caravella Urticante', 1, 100, 130, { kw: 'veleno', art: ['jelly'], storia: 'Una vela di seta su cento fili di fuoco.' }),
  R('mareanera', 3, 2, 'Marea Nera', [['push', 1], ['hit', 'eWeak', 110]], { art: ['wave'], storia: 'Salì senza luna e senza rumore.' }),
  I('cassa', 3, 2, 'Cassa del Naufrago', 'death', [['draw', 1], ['heal', 40]], { art: ['forziere'], storia: 'Ciò che lui ha perso, la corrente lo consegna.' }),
  C('nocchiera', 3, 3, 'ombra', 'Nocchiera dei Perduti', 2, 200, 230, { ombra: [['dmg', 20], ['heal', 20]], art: ['robed', 'oar'], storia: 'Un posto a bordo c’è sempre.' }),
  C('fondale', 3, 3, 'acqua', 'Mostro della Fossa', 3, 310, 320, { open: [['hit', 'eWeak', 200]], art: ['angler'], storia: 'Laggiù nessuno gli ha mai dato un nome.' }),
  C('ammiraglio', 3, 4, 'ombra', 'Ammiraglio Fantasma', 2, 240, 260, { ombra: [['revive', 1]], art: ['skull', 'hat'], storia: 'La sua flotta salpa a ogni cambio di marea.' }),
  C('nautheron', 3, 6, 'acqua', 'Nautheron, Divoratore di Mari', 3, 410, 400, { kw: 'guardia', ombra: [['kill', 'eWeak']], art: ['whale', 'crown'], storia: 'Quando ha sete, le coste avanzano.' }),
  I('fauci', 3, 6, 'Fauci dell’Abisso', 'open', [['kill', 'ctx'], ['discard', 1]], { art: ['whirl'], storia: 'Il fondale non c’era. C’era una bocca.' })
  ]),
  ...serie(4, [
  // Alba
  C('ballerina', 0, 1, 'luce', 'Ballerina di Carillon', 0, 60, 60, { start: [['buff', 'self', 10, 10]], art: ['ballerina'] }),
  C('passerotto', 0, 1, 'luce', 'Passerotto a Molla', 1, 130, 100, { death: [['heal', 50]], art: ['bird', 'gear'] }),
  C('dondolo', 0, 3, 'terra', 'Destriero di Legno', 2, 220, 210, { start: [['buff', 'self', 20, 0]], art: ['horse'] }),
  C('celeste', 0, 5, 'luce', 'Celeste, Orologiaia del Re', 2, 280, 340, { start: [['tick', 1], ['buff', 'aAll', 0, 20]], art: ['robed', 'gear'] }),
  I('sveglia', 0, 2, 'Sveglia Puntuale', 'death', [['tick', 2]], { art: ['alarm'] }),
  R('olio', 0, 4, 'Olio di Rosa', [['buff', 'aAll', 20, 0], ['shield', 'aAll']], { art: ['oilcan'] }),
  // Zenit
  C('scarabeo', 1, 1, 'fuoco', 'Scarabeo a Vapore', 0, 80, 60, { art: ['beetle'] }),
  C('soldatino', 1, 1, 'terra', 'Soldatino di Latta', 1, 140, 120, { start: [['buff', 'self', 10, 0]], art: ['nutcracker'] }),
  C('rinoceronte', 1, 3, 'terra', 'Rinoceronte a Caldaia', 2, 230, 220, { start: [['buff', 'self', 30, 0]], art: ['rhino'] }),
  C('ferragosto', 1, 5, 'fuoco', 'Bronteo, Colosso a Vapore', 2, 340, 310, { kw: 'guardia', start: [['buff', 'self', 40, 0]], art: ['robot'] }),
  R('pressione', 1, 2, 'Sovraccarico', [['dmg', 40], ['hit', 'eWeak', 100]], { art: ['bomb'] }),
  I('scatola', 1, 4, 'Scatola a Sorpresa', 'attack', [['hit', 'ctx', 250]], { art: ['jackbox'] }),
  // Vespro
  C('cucu', 2, 1, 'aria', 'Cucù Ingannatore', 0, 50, 50, { open: [['delay', 1]], art: ['cuckoo'] }),
  C('chiavetta', 2, 1, 'terra', 'Topo Meccanico', 1, 110, 110, { start: [['buff', 'self', 10, 10]], art: ['hare', 'windup'] }),
  C('prestigiatore', 2, 3, 'aria', 'Prestigiatore Automatico', 2, 180, 200, { open: [['draw', 2]], art: ['robed', 'tophat'] }),
  C('scacco', 2, 5, 'ombra', 'Madama Scacco', 2, 270, 270, { start: [['buff', 'eStrong', -30, -30]], art: ['chess'] }),
  I('ingranaggio', 2, 2, 'Ingranaggio Spezzato', 'open', [['buff', 'ctx', -70, 0]], { art: ['gear'] }),
  R('contrario', 2, 4, 'Carica Inversa', [['buff', 'eAll', -50, -50]], { art: ['key'] }),
  // Notte
  C('gufo', 3, 1, 'terra', 'Gufo di Ghisa', 1, 100, 170, { kw: 'guardia', art: ['owl', 'gear'] }),
  C('becchino', 3, 1, 'fuoco', 'Becchino di Ferro', 1, 130, 130, { atk: [['heal', 20]], art: ['robot', 'digger'] }),
  C('meccanica', 3, 3, 'ombra', 'Vedova Meccanica', 1, 120, 160, { kw: 'veleno', art: ['spider', 'gear'] }),
  C('orazero', 3, 5, 'ombra', 'L’Ora Zero', 2, 320, 290, { start: [['dmg', 30], ['heal', 30]], art: ['clockking'] }),
  R('pendolo', 3, 2, 'Pendolo Nero', [['hit', 'eWeak', 150]], { art: ['pendulum'] }),
  I('ghigliottina', 3, 4, 'Ghigliottina', 'attack', [['hit', 'ctx', 240]], { art: ['guillotine'] }),
  // Carte aggiunte per arrivare a 80
  // Alba
  C('orsetto', 0, 1, 'terra', 'Orsetto di Pezza', 0, 60, 60, { start: [['buff', 'self', 0, 10]], art: ['boar'], storia: 'Cucito tre volte, abbracciato mille.' }),
  C('fatina', 0, 1, 'aria', 'Fatina del Carillon', 0, 60, 50, { open: [['heal', 30]], art: ['bee'], storia: 'Esce solo quando il coperchio è aperto.' }),
  C('cagnolino', 0, 1, 'terra', 'Cagnolino a Rotelle', 1, 120, 120, { open: [['tick', 1]], art: ['cat', 'fox'], storia: 'Lo si tira con un filo, ma guida lui.' }),
  C('violinista', 0, 1, 'luce', 'Violinista Meccanico', 1, 120, 110, { start: [['heal', 10]], art: ['nutcracker'], storia: 'Conosce un solo valzer, perfetto.' }),
  I('allarme', 0, 1, 'Allarme di Bottega', 'attack', [['buff', 'aAll', 0, 30]], { art: ['alarm'], storia: 'Al primo squillo tutti ai propri posti.' }),
  C('lampionaia', 0, 2, 'luce', 'Lampionaia di Corte', 1, 130, 140, { start: [['heal', 20]], art: ['robed', 'candle'], storia: 'Accende la sera un lampione alla volta.' }),
  C('elefantino', 0, 2, 'terra', 'Elefante di Stagno', 3, 230, 360, { kw: 'guardia', start: [['buff', 'self', 0, 10]], art: ['rhino'], storia: 'Non dimentica, perché è scritto nel rullo.' }),
  R('manutenzione', 0, 2, 'Manutenzione', [['buff', 'T', 30, 40], ['draw', 1]], { need: 'ally', art: ['gear'], storia: 'Una vite stretta oggi, una guerra vinta domani.' }),
  I('sicurezza', 0, 2, 'Rete di Sicurezza', 'direct', [['stop'], ['draw', 1]], { art: ['spider'], storia: 'L’artista cadde. Il pubblico applaudì due volte.' }),
  C('sarta', 0, 3, 'luce', 'Sarta dei Quadranti', 2, 190, 240, { start: [['buff', 'aAll', 0, 10]], art: ['robed', 'gear'], storia: 'Cuce i minuti strappati.' }),
  C('carosello', 0, 3, 'luce', 'Destriera della Giostra', 2, 220, 240, { start: [['heal', 30]], art: ['horse'], storia: 'Ha percorso il mondo intero, in tondo.' }),
  C('paladino', 0, 4, 'luce', 'Paladino d’Ottone', 2, 240, 280, { kw: 'guardia', start: [['buff', 'self', 10, 10]], art: ['robot'], storia: 'Il giuramento è inciso all’interno della corazza.' }),
  C('oriel', 0, 6, 'luce', 'Oriel, Angelo Meccanico', 3, 370, 410, { open: [['shield', 'aAll']], start: [['heal', 40], ['buff', 'aAll', 10, 10]], art: ['robed', 'angel'], storia: 'L’unico congegno che nessuno ricorda di aver costruito.' }),
  R('orologio', 0, 6, 'Il Grande Orologio', [['tick', 3], ['draw', 2], ['heal', 80]], { art: ['clock'], storia: 'Per una volta batté a favore di tutti.' }),
  // Zenit
  C('petardo', 1, 1, 'fuoco', 'Topolino Petardo', 0, 70, 40, { death: [['dmg', 40]], art: ['hare', 'windup'], storia: 'Miccia corta, carattere anche.' }),
  C('trombettiere', 1, 1, 'aria', 'Trombettiere di Latta', 1, 130, 110, { open: [['temp', 'aAll', 20]], art: ['nutcracker'], storia: 'Una nota stonata, ma tutti partono.' }),
  C('trottola', 1, 1, 'fuoco', 'Trottola Tagliente', 1, 140, 90, { atk: [['buff', 'self', 10, 0]], art: ['gear'], storia: 'Finché gira ha ragione lei.' }),
  C('minatore', 1, 1, 'terra', 'Minatore a Pistoni', 1, 140, 130, { art: ['robot', 'digger'], storia: 'Scava anche nei giorni di festa.' }),
  R('carbone', 1, 1, 'Palata di Carbone', [['buff', 'T', 50, 10]], { need: 'ally', art: ['volcano'], storia: 'La fornace ringrazia con un ruggito.' }),
  C('cannone', 1, 2, 'fuoco', 'Cannone Semovente', 2, 210, 170, { start: [['dmg', 20]], art: ['bomb'], storia: 'Ha imparato a mirare. Nessuno gliel’ha insegnato.' }),
  C('locomotiva', 1, 2, 'fuoco', 'Locomotiva Imbizzarrita', 3, 350, 290, { art: ['rhino'], storia: 'I binari erano un suggerimento.' }),
  I('molla', 1, 2, 'Molla Compressa', 'attack', [['buff', 'ctx', -40, -40], ['dmg', 20]], { art: ['jackbox'], storia: 'Tutta la forza sta nell’attesa.' }),
  R('valvola', 1, 2, 'Valvola di Sfogo', [['hit', 'eAll', 110], ['self', 30]], { art: ['oilcan'], storia: 'Meglio fuori che dentro.' }),
  C('fabbro', 1, 3, 'terra', 'Fabbro Automatico', 2, 210, 220, { start: [['buff', 'aAll', 10, 0]], art: ['robot'], storia: 'Batte il ferro anche quando è freddo.' }),
  C('lanciafiamme', 1, 3, 'fuoco', 'Bruciatore Ambulante', 2, 240, 190, { start: [['hit', 'eWeak', 70]], art: ['robot'], storia: 'Doveva scaldare gli inverni.' }),
  I('sabotaggio', 1, 3, 'Sabotaggio', 'open', [['hit', 'ctx', 190], ['dmg', 30]], { art: ['key'], storia: 'Mancava una vite. L’avevano loro.' }),
  C('vaporeo', 1, 4, 'fuoco', 'Drago a Vapore', 2, 280, 230, { start: [['buff', 'self', 20, 0]], atk: [['dmg', 30]], art: ['dragon'], storia: 'Fischia prima di sputare fuoco. È educato.' }),
  C('ferragor', 1, 6, 'fuoco', 'Ferragor, Titano della Fornace', 3, 430, 380, { kw: 'furia', start: [['buff', 'self', 30, 10], ['dmg', 30]], art: ['robot'], storia: 'La città fu costruita per alimentarlo.' }),
  // Vespro
  C('gattomolla', 2, 1, 'aria', 'Gatto a Molla', 0, 40, 40, { kw: 'elusiva', art: ['cat'], storia: 'Cade sempre in piedi, con un cigolio.' }),
  C('sicario', 2, 1, 'ombra', 'Sicario a Orologeria', 1, 120, 100, { open: [['buff', 'eStrong', -30, 0]], art: ['puppet'], storia: 'Puntuale per contratto.' }),
  C('aquilone', 2, 1, 'aria', 'Aquilone Vivente', 1, 110, 90, { kw: 'elusiva', art: ['ray'], storia: 'Il filo si è spezzato anni fa.' }),
  C('giocoliere', 2, 1, 'terra', 'Giocoliere di Legno', 1, 130, 130, { art: ['puppet'], storia: 'Tiene in aria sei coltelli e un segreto.' }),
  R('monetina', 2, 1, 'Testa o Croce', null, { scelte: [{ fx: [['draw', 1]] }, { fx: [['delay', 1]] }], art: ['dado'], storia: 'La moneta aveva due facce identiche.' }),
  C('ventriloquo', 2, 2, 'ombra', 'Ventriloquo di Corte', 2, 150, 170, { open: [['bounce', 'eWeak']], art: ['robed', 'tophat'], storia: 'È il pupazzo a tenere la mano sulla sua schiena.' }),
  C('sosia', 2, 2, 'ombra', 'Sosia di Specchio', 1, 140, 140, { open: [['buff', 'eStrong', -20, -20]], art: ['mirror'], storia: 'Fece un passo avanti quando l’altro si fermò.' }),
  R('truccato', 2, 2, 'Mazzo Truccato', [['draw', 2], ['self', 60]], { art: ['carte'], storia: 'La fortuna aiuta chi segna gli assi.' }),
  I('doppiofondo', 2, 2, 'Doppio Fondo', 'direct', [['stop'], ['buff', 'ctx', -40, 0]], { art: ['forziere'], storia: 'La lama passò. Dentro non c’era nessuno.' }),
  C('croupier', 2, 3, 'ombra', 'Croupier della Corte', 2, 190, 210, { open: [['draw', 1], ['delay', 1]], art: ['robed', 'scale'], storia: 'Il banco non perde. Il banco è lui.' }),
  C('argento', 2, 3, 'aria', 'Volpe d’Argento Vivo', 2, 200, 190, { kw: 'elusiva', start: [['buff', 'self', 10, 0]], art: ['cat', 'fox'], storia: 'Prende la forma della trappola e ne esce.' }),
  I('labirinto', 2, 3, 'Labirinto di Specchi', 'attack', [['stop'], ['delay', 1]], { art: ['mirror'], storia: 'Colpì cento nemici. Erano tutti lui.' }),
  C('burattinaia', 2, 4, 'aria', 'Burattinaia di Corte', 2, 230, 240, { open: [['draw', 1]], start: [['buff', 'eWeak', -20, -20]], art: ['robed', 'queen'], storia: 'Nella sua sala danzano anche i re.' }),
  C('arcanum', 2, 6, 'ombra', 'Arcanum, il Gioco Perfetto', 3, 360, 370, { kw: 'elusiva', start: [['draw', 1], ['buff', 'eStrong', -20, -20]], art: ['chess'], storia: 'La partita era finita quando ti sei seduto.' }),
  // Notte
  C('corvomolla', 3, 1, 'aria', 'Corvo Caricato a Molla', 0, 60, 60, { open: [['dmg', 20]], art: ['bird', 'gear'], storia: 'Gracchia l’ora esatta della tua disfatta.' }),
  C('funebre', 3, 1, 'ombra', 'Organetto Funebre', 1, 90, 150, { death: [['heal', 40]], art: ['jackbox'], storia: 'Suona da solo quando la stanza si svuota.' }),
  C('chirottero', 3, 1, 'ombra', 'Pipistrello di Ferro', 1, 140, 120, { art: ['bat'], storia: 'Le ali cigolano. È già un avvertimento.' }),
  C('manovella', 3, 1, 'ombra', 'Scheletro a Manovella', 1, 120, 110, { start: [['buff', 'self', 10, 0]], art: ['skull'], storia: 'Qualcuno, da qualche parte, continua a girare.' }),
  I('chiodo', 3, 1, 'Chiodo Arrugginito', 'attack', [['hit', 'ctx', 100]], { art: ['dagger'], storia: 'Il più vecchio trucco del corridoio.' }),
  C('chirurgo', 3, 2, 'ombra', 'Chirurgo delle Cinghie', 2, 190, 190, { kw: 'vampira', art: ['robed', 'gear'], storia: 'Ripara tutti con i pezzi di qualcuno.' }),
  C('ramato', 3, 2, 'terra', 'Scorpione di Rame', 1, 110, 120, { kw: 'veleno', art: ['scorpion'], storia: 'Verderame puro sulla punta della coda.' }),
  R('necrologio', 3, 2, 'Necrologio', [['discard', 1], ['dmg', 40]], { art: ['scroll'], storia: 'Stampato con un giorno di anticipo.' }),
  I('postumo', 3, 2, 'Meccanismo Postumo', 'death', [['hit', 'eWeak', 140]], { art: ['gear'], storia: 'L’ultimo battito aziona la prima leva.' }),
  C('carceriere', 3, 3, 'ombra', 'Carceriere delle Ore', 2, 200, 250, { kw: 'guardia', start: [['dmg', 20]], art: ['knight', 'hollow'], storia: 'Alla sua cintura pendono ventiquattro chiavi.' }),
  C('sposa', 3, 3, 'ombra', 'Sposa a Carica', 2, 210, 210, { start: [['dmg', 20], ['heal', 20]], art: ['ballerina'], storia: 'Ripete la promessa finché dura la molla.' }),
  C('mietitore', 3, 4, 'ombra', 'Mietitore Meccanico', 2, 260, 240, { start: [['hit', 'eWeak', 90]], art: ['robot', 'digger'], storia: 'Progettato per il grano. Poi venne la guerra.' }),
  C('obliton', 3, 6, 'ombra', 'Obliton, la Fine del Tempo', 3, 400, 390, { kw: 'vampira', start: [['hit', 'eWeak', 200], ['heal', 30]], art: ['clockking'], storia: 'Dopo di lui l’orologio non segna nulla. Neppure lo zero.' }),
  I('ticchettio', 3, 6, 'L’Ultimo Ticchettio', 'death', [['kill', 'eStrong'], ['revive', 3]], { art: ['pendulum'], storia: 'Il silenzio che seguì fu il vero rumore.' })
  ]),
  ...serie(5, [
  // Alba
  C('sentinella', 0, 1, 'terra', 'Sentinella del Chiostro', 1, 100, 150, { dom: [['buff', 'self', 10, 10]], art: ['golem'] }),
  C('quercia', 0, 3, 'terra', 'Quercia Giurata', 2, 170, 260, { kw: 'guardia', dom: [['heal', 30]], art: ['tree'] }),
  C('elianto', 0, 5, 'luce', 'Elianto, Re dei Cervi', 2, 290, 330, { dom: [['buff', 'aAll', 10, 20]], art: ['horned', 'stag'] }),
  R('marcia', 0, 2, 'Marcia Forzata', null, { scelte: [{ fx: [['extra']] }, { fx: [['tick', 'T', 1]], need: 'sigillata' }], no: ['insidie'], art: ['stivale'] }),
  R('tregua', 0, 1, 'Tregua dell’Aurora', [['heal', 80]], { no: ['attacco'], art: ['colomba'] }),
  R('vessillo', 0, 2, 'Vessillo del Mattino', [['buff', 'aAll', 20, 20]], { art: ['vessillo'] }),
  A('giardino', 0, 2, 'Giardino Sospeso', { el: ['terra'], f: 20, t: 20 }, [['buff', 'T', 10, 10]], { need: 'ally' }),
  A('santuario', 0, 4, 'Santuario del Primo Raggio', { el: ['luce', 'aria'], f: 30, t: 30 }, [['shield', 'T']], { need: 'ally' }),
  // Zenit
  C('brace', 1, 1, 'fuoco', 'Salamandra di Brace', 0, 80, 60, { dom: [['dmg', 20]], art: ['gecko'] }),
  C('gladiatore', 1, 3, 'fuoco', 'Gladiatore del Meriggio', 1, 190, 130, { dom: [['buff', 'self', 30, 0]], art: ['knight', 'plume'] }),
  C('tauron', 1, 5, 'terra', 'Tauron, Signore del Colosseo', 2, 320, 300, { kw: 'furia', dom: [['buff', 'self', 20, 20]], art: ['horned', 'bull'] }),
  R('azzardo', 1, 3, 'Tutto per Tutto', [['temp', 'T', 100]], { need: 'ally', no: ['evoca'], art: ['dado'] }),
  R('saccheggio', 1, 2, 'Saccheggio', null, { scelte: [{ fx: [['dmg', 100]] }, { fx: [['hit', 'eWeak', 160]] }], no: ['insidie'], art: ['forziere'] }),
  R('sisma', 1, 2, 'Sisma', [['sfratta'], ['dmg', 60]], { art: ['sisma'] }),
  A('caldera', 1, 3, 'Caldera Ardente', { el: ['fuoco', 'terra'], f: 30, t: 10 }, [['dmg', 30]]),
  A('colosseo', 1, 5, 'Colosseo del Sole Eterno', { fronte: 1, f: 40, t: 20 }, [['ancora']]),
  // Vespro
  C('gabbiano', 2, 1, 'aria', 'Gabbiano di Ventura', 1, 130, 110, { dom: [['buff', 'eStrong', -20, 0]], art: ['bird', 'crest'] }),
  C('arlecchino', 2, 3, 'aria', 'Arlecchino del Vento', 1, 140, 130, { kw: 'elusiva', dom: [['buff', 'self', 20, 0]], art: ['puppet'] }),
  C('eolia', 2, 5, 'aria', 'Eolia, Regina dei Venti', 2, 280, 270, { dom: [['buff', 'eWeak', -40, -40]], art: ['robed', 'angel'] }),
  R('doppiogioco', 2, 3, 'Doppio Gioco', [['draw', 3]], { no: ['attacco'], art: ['carte'] }),
  R('sospensione', 2, 4, 'Tempo Sospeso', null, { scelte: [{ fx: [['reseal', 'T', 2]], need: 'enemy' }, { fx: [['delay', 'T', 2]], need: 'nemsig' }], no: ['evoca'], art: ['clessidra'] }),
  R('editto', 2, 2, 'Editto Sovrano', [['conquista'], ['draw', 1]], { art: ['scroll'] }),
  A('picco', 2, 3, 'Picco dei Venti', { el: ['aria', 'acqua'], f: 30, t: 10 }, [['delay', 'T', 1]], { need: 'nemsig' }),
  A('torre', 2, 5, 'Torre dell’Orologio', { rintocco: 1 }, [['push', 1], ['tick', 1]]),
  // Notte
  C('cornacchia', 3, 1, 'ombra', 'Cornacchia di Cenere', 0, 70, 60, { death: [['dmg', 30]], art: ['bird', 'crow'] }),
  C('sepolcro', 3, 3, 'ombra', 'Guardiano del Sepolcro', 2, 220, 250, { kw: 'guardia', dom: [['dmg', 20], ['heal', 20]], art: ['knight', 'hollow'] }),
  C('moros', 3, 5, 'ombra', 'Moros, Drago delle Tombe', 2, 340, 310, { dom: [['hit', 'eWeak', 160]], art: ['dragon', 'moon'] }),
  R('esodo', 3, 1, 'Esodo Notturno', [['tick', 1], ['draw', 1]], { no: ['attacco'], art: ['sentiero'] }),
  R('proibito', 3, 3, 'Grimorio Proibito', [['revive', 3]], { no: ['evoca', 'insidie'], art: ['libro'] }),
  I('imboscata', 3, 2, 'Imboscata', 'attack', [['buff', 'ctx', -40, -40]], { art: ['eye'] }),
  A('scogliera', 3, 2, 'Scogliera delle Maree', { el: ['acqua'], f: 20, t: 20 }, [['tick', 'T', 1]], { need: 'sigillata' }),
  A('abisso', 3, 4, 'Trono degli Abissi', { el: ['acqua', 'ombra'], f: 30, t: 30 }, [['self', 20], ['draw', 1]]),
  // Carte aggiunte per arrivare a 80
  // Alba
  C('asino', 0, 1, 'terra', 'Asino da Soma', 0, 60, 90, { art: ['horse'], storia: 'Porta il doppio e si lamenta la metà.' }),
  C('giardiniera', 0, 1, 'terra', 'Giardiniera Paziente', 0, 50, 70, { dom: [['buff', 'self', 10, 10]], art: ['robed', 'sun'], storia: 'Conquista i regni un seme alla volta.' }),
  C('scudiera', 0, 1, 'luce', 'Scudiera di Alba', 1, 110, 130, { dom: [['heal', 20]], art: ['knight', 'plume'], storia: 'Lucida lo scudo finché vi si specchia il mattino.' }),
  C('cicogna', 0, 1, 'aria', 'Cicogna dei Comignoli', 1, 120, 110, { open: [['tick', 1]], art: ['heron'], storia: 'Arriva sempre con qualcosa di nuovo.' }),
  C('talpa', 0, 1, 'terra', 'Talpa Geometra', 1, 130, 130, { art: ['hare', 'mouse'], storia: 'Non ha mai visto una strada, ma le ha tracciate tutte.' }),
  I('palizzata', 0, 1, 'Palizzata', 'attack', [['buff', 'ctx', -40, 0], ['heal', 20]], { art: ['thorns'], storia: 'Alzata in una notte, rimpianta per una stagione.' }),
  C('architetta', 0, 2, 'luce', 'Architetta dei Ponti', 1, 130, 140, { dom: [['tick', 1]], art: ['robed', 'gear'], storia: 'Dove altri vedono un fossato, lei vede un arco.' }),
  C('bue', 0, 2, 'terra', 'Bue del Raccolto', 3, 250, 360, { kw: 'guardia', art: ['horned', 'bull'], storia: 'Il solco è dritto perché lo è lui.' }),
  R('alleanza', 0, 2, 'Giuramento d’Alleanza', [['conquista'], ['buff', 'aAll', 10, 20]], { art: ['vessillo'], storia: 'Due stendardi, la stessa asta.' }),
  C('araldo', 0, 3, 'luce', 'Araldo dell’Aurora', 2, 180, 210, { dom: [['draw', 1]], art: ['knight', 'plume'], storia: 'La sua tromba vale un esercito, il suo silenzio due.' }),
  C('pegaso', 0, 4, 'aria', 'Pegaso delle Vette', 2, 270, 280, { dom: [['heal', 40], ['shield', 'self']], art: ['horse'], storia: 'Le cime più alte portano il segno dei suoi zoccoli.' }),
  C('arborea', 0, 6, 'terra', 'Arborea, Regno Vivente', 3, 360, 440, { kw: 'guardia', dom: [['heal', 50], ['buff', 'aAll', 10, 20]], art: ['tree'], storia: 'Quello che chiamavate foresta era soltanto la sua mano.' }),
  // Zenit
  C('sciacallo', 1, 1, 'terra', 'Sciacallo delle Dune', 0, 80, 60, { dom: [['buff', 'self', 10, 0]], art: ['cat', 'fox'], storia: 'Ringrazia chi combatte al posto suo.' }),
  C('arciera', 1, 1, 'fuoco', 'Arciera del Solstizio', 1, 140, 100, { dom: [['dmg', 20]], art: ['knight', 'plume'], storia: 'Nel giorno più lungo non sbaglia mai.' }),
  C('mercenario', 1, 1, 'terra', 'Mercenario del Passo', 1, 160, 120, { art: ['knight', 'hollow'], storia: 'Il pedaggio è in monete o in denti.' }),
  C('armadillo', 1, 1, 'terra', 'Armadillo Corazzato', 1, 100, 160, { art: ['beetle'], storia: 'Si chiude in sé stesso e vince per noia.' }),
  C('predone', 1, 1, 'fuoco', 'Predone a Cavallo', 1, 140, 100, { open: [['dmg', 30]], art: ['horse'], storia: 'Quando vedi la polvere è già passato.' }),
  R('assalto', 1, 1, 'Assalto alle Mura', [['temp', 'aAll', 40], ['dmg', 20]], { art: ['barrel'], storia: 'Il primo a salire scelse il nome della torre.' }),
  C('domatrice', 1, 2, 'fuoco', 'Domatrice di Fiere', 1, 150, 130, { dom: [['temp', 'aAll', 20]], art: ['robed', 'queen'], storia: 'Non usa la frusta. Usa lo sguardo.' }),
  C('mammut', 1, 2, 'terra', 'Elefante da Guerra', 3, 330, 320, { art: ['rhino'], storia: 'Le torri che porta sono più piccole di lui.' }),
  I('pece', 1, 2, 'Pece Bollente', 'attack', [['hit', 'ctx', 130], ['dmg', 30]], { art: ['barrel'], storia: 'Benvenuti alle mura.' }),
  C('campionessa', 1, 3, 'fuoco', 'Campionessa dell’Arena', 2, 230, 200, { kw: 'furia', dom: [['temp', 'self', 30]], art: ['knight', 'plume'], storia: 'Il pubblico ha smesso di scommettere contro di lei.' }),
  C('manticora', 1, 4, 'fuoco', 'Manticora del Deserto', 2, 280, 230, { dom: [['hit', 'eWeak', 130]], art: ['lion'], storia: 'Volto di re, coda di tradimento.' }),
  C('bellator', 1, 6, 'fuoco', 'Bellator, Furia dei Regni', 3, 420, 340, { kw: 'furia', dom: [['buff', 'aAll', 20, 0], ['dmg', 40]], art: ['knight', 'plume'], storia: 'Ogni confine sulla mappa è un suo fendente.' }),
  // Vespro
  C('ladruncolo', 2, 1, 'ombra', 'Ladruncolo dei Mercati', 0, 60, 50, { dom: [['buff', 'eWeak', -10, -10]], art: ['puppet'], storia: 'Mani leggere, tasche pesanti.' }),
  C('nomade', 2, 1, 'aria', 'Nomade dei Venti', 1, 120, 110, { open: [['delay', 1]], art: ['robed', 'oar'], storia: 'La sua casa è la prossima duna.' }),
  C('nibbio', 2, 1, 'aria', 'Nibbio del Valico', 1, 110, 90, { kw: 'elusiva', art: ['bird', 'crest'], storia: 'Nessuna dogana ha mai fermato un’ombra.' }),
  C('fennec', 2, 1, 'aria', 'Volpe delle Sabbie', 1, 130, 130, { art: ['cat', 'fox'], storia: 'Sente i passi due giorni prima.' }),
  I('smarriti', 2, 1, 'Sentieri Smarriti', 'open', [['buff', 'ctx', -30, -40]], { art: ['sentiero'], storia: 'Il cartello era stato girato da poco.' }),
  C('ambasciatrice', 2, 2, 'aria', 'Ambasciatrice Velata', 2, 170, 180, { open: [['conquista'], ['draw', 1]], art: ['robed', 'queen'], storia: 'Entrò con un dono, uscì con le chiavi.' }),
  C('scriba', 2, 2, 'ombra', 'Scriba dei Confini', 1, 130, 140, { dom: [['delay', 1]], art: ['robed', 'scale'], storia: 'Sposta le frontiere con una virgola.' }),
  R('esilio', 2, 2, 'Esilio', [['reseal', 'T', 1]], { need: 'enemy', no: ['evoca'], art: ['door'], storia: 'Gli lasciarono il mantello e una direzione.' }),
  C('usurpatore', 2, 3, 'ombra', 'Usurpatore Silenzioso', 2, 210, 190, { kw: 'elusiva', open: [['conquista']], art: ['robed', 'tophat'], storia: 'Il trono era ancora caldo.' }),
  C('sfinge', 2, 4, 'aria', 'Sfinge del Valico', 2, 240, 250, { dom: [['buff', 'eStrong', -40, -20]], art: ['lion', 'crown'], storia: 'La risposta esatta cambia ogni volta.' }),
  C('aeris', 2, 6, 'aria', 'Aeris, Sovrana di Ogni Vento', 3, 370, 370, { kw: 'elusiva', dom: [['bounce', 'eWeak']], art: ['robed', 'angel'], storia: 'Le bandiere di ogni regno indicano lei.' }),
  R('corona', 2, 6, 'La Corona Contesa', [['conquista'], ['kill', 'eStrong'], ['draw', 1]], { art: ['chalice'], storia: 'Mille mani l’hanno toccata. Nessuna l’ha tenuta.' }),
  // Notte
  C('tombarolo', 3, 1, 'ombra', 'Tombarolo Furtivo', 0, 60, 50, { dom: [['heal', 20]], art: ['skull', 'hat'], storia: 'I morti non reclamano, quasi mai.' }),
  C('locuste', 3, 1, 'aria', 'Sciame di Locuste', 1, 120, 90, { death: [['dmg', 40]], art: ['bee'], storia: 'Un rumore di pioggia in un cielo sereno.' }),
  C('mummia', 3, 1, 'terra', 'Mummia Errante', 1, 110, 150, { art: ['golem'], storia: 'Cerca chi le ha rubato il nome.' }),
  C('rovine', 3, 1, 'ombra', 'Lupo delle Rovine', 1, 140, 110, { dom: [['buff', 'self', 10, 0]], art: ['cat', 'wolf'], storia: 'Il suo branco dorme sotto le colonne.' }),
  R('tributo', 3, 1, 'Tributo di Sangue', [['self', 40], ['hit', 'eWeak', 130]], { art: ['chalice'], storia: 'La terra accetta soltanto pagamenti anticipati.' }),
  C('sacerdotessa', 3, 2, 'ombra', 'Sacerdotessa dell’Eclissi', 2, 190, 200, { dom: [['dmg', 20], ['heal', 20]], art: ['robed', 'candle'], storia: 'Prega un sole che ha già smesso di rispondere.' }),
  C('basilisco', 3, 2, 'terra', 'Basilisco delle Rovine', 1, 110, 120, { kw: 'veleno', art: ['cobra'], storia: 'Le statue del cortile un tempo camminavano.' }),
  I('ossa', 3, 2, 'Ossa Inquiete', 'death', [['dmg', 50], ['heal', 50]], { art: ['tomb'], storia: 'Il campo di battaglia ha buona memoria.' }),
  C('peste', 3, 3, 'ombra', 'Cavaliere della Peste', 2, 220, 200, { dom: [['buff', 'eAll', -10, -10]], art: ['knight', 'hollow'], storia: 'Dove passa, le porte si segnano da sole.' }),
  C('idra', 3, 4, 'acqua', 'Idra delle Paludi', 2, 270, 260, { dom: [['heal', 40]], art: ['cobra'], storia: 'Taglia pure. Ha tempo.' }),
  C('necrovar', 3, 6, 'ombra', 'Necrovar, Sovrano dei Sepolcri', 3, 390, 390, { kw: 'vampira', dom: [['revive', 2]], art: ['knight', 'hollow'], storia: 'Il suo esercito cresce a ogni tua vittoria.' }),
  I('trincea', 3, 6, 'L’Ultima Trincea', 'direct', [['stop'], ['kill', 'eStrong'], ['heal', 150]], { art: ['tomb'], storia: 'Oltre questa linea non è mai passato nessuno.' })
  ]),
  ...serie(6, [
  // Alba
  C('coriandola', 0, 1, 'luce', 'Coriandola', 0, 60, 60, { arc: 'saltimbanchi', masc: [['heal', 50]], art: ['bird', 'plumes'], storia: 'Dove passa lei, il selciato resta colorato fino a Pasqua.' }),
  C('lanternina', 0, 1, 'luce', 'Portatrice di Lampioncini', 0, 70, 60, { arc: 'custodi', masc: [['tick', 1]], art: ['robed', 'candle'], storia: 'Illumina la strada a chi è ancora mascherato.' }),
  C('mascheraio', 0, 1, 'terra', 'Mascheraio di Bottega', 1, 100, 140, { masc: [['buff', 'aAll', 10, 10]], art: ['robed', 'scale'], storia: 'Conosce il volto di tutti, e non lo dice a nessuno.' }),
  C('orsoballo', 0, 1, 'terra', 'Orso Danzante', 1, 110, 160, { arc: 'saltimbanchi', masc: [['shield', 'self']], art: ['golem'], storia: 'Nessuno l’ha addestrato. Gli piace la musica.' }),
  C('cavalloscopa', 0, 1, 'aria', 'Cavaliere di Cartapesta', 1, 140, 130, { arc: 'saltimbanchi', art: ['knight', 'plume'], storia: 'L’armatura è di carta, il coraggio no.' }),
  C('trampoliera', 0, 2, 'aria', 'Trampoliera del Mattino', 1, 130, 140, { arc: 'saltimbanchi', masc: [['heal', 40], ['draw', 1]], art: ['robed', 'sun'], storia: 'Vede arrivare l’alba prima di chiunque altro.' }),
  C('pavonessa', 0, 2, 'luce', 'Pavonessa di Gala', 2, 180, 220, { arc: 'stormo', masc: [['buff', 'aAll', 0, 30]], art: ['peacock'], storia: 'Ogni occhio sulla sua coda ha visto un segreto.' }),
  C('gigantone', 0, 2, 'terra', 'Gigante del Corteo', 3, 260, 350, { kw: 'guardia', arc: 'custodi', art: ['golem'], storia: 'Lo portano in venti. A volte cammina da solo.' }),
  C('medicopeste', 0, 3, 'luce', 'Dottore dal Becco d’Oro', 1, 120, 170, { arc: 'maschere', masc: [['heal', 80], ['shield', 'aWeak']], art: ['robed', 'tophat'], storia: 'Sotto il becco nasconde erbe buone e un sorriso stanco.' }),
  C('dogaressa', 0, 3, 'luce', 'Dogaressa di Primavera', 2, 200, 230, { arc: 'maschere', masc: [['heal', 60], ['buff', 'aAll', 10, 20]], art: ['robed', 'queen'], storia: 'Apre le danze e, con un cenno, chiude le guerre.' }),
  C('fenicottera', 0, 3, 'acqua', 'Fenicottera del Canale', 2, 210, 210, { arc: 'stormo', masc: [['draw', 1], ['tick', 1]], art: ['heron'], storia: 'Si specchia nell’acqua per essere in due a ballare.' }),
  C('leonealato', 0, 4, 'luce', 'Leone Alato della Piazza', 2, 250, 240, { kw: 'guardia', arc: 'custodi', masc: [['heal', 100], ['shield', 'self']], art: ['lion'], storia: 'Scende dalla colonna una notte l’anno.' }),
  C('serenissima', 0, 5, 'luce', 'Serenissima, Voce del Carnevale', 2, 280, 330, { arc: 'stormo', masc: [['heal', 100], ['shield', 'aAll'], ['draw', 1]], art: ['robed', 'angel'], storia: 'Quando canta lei, anche le maschere si commuovono.' }),
  C('carnevalia', 0, 6, 'luce', 'Carnevalia, Regina della Festa', 3, 360, 380, { arc: 'custodi', open: [['copri', 'aAll']], masc: [['svela'], ['buff', 'aAll', 30, 30], ['heal', 100]], art: ['robed', 'queen'], storia: 'Per una notte tutti sono re. Per tutte le altre, comanda lei.' }),
  R('giulamaschera', 0, 1, 'Giù la Maschera', [['svela'], ['heal', 40]], { art: ['mask'], storia: 'A mezzanotte nessuno può più fingere.' }),
  R('invito', 0, 2, 'Invito al Ballo', [['extra'], ['heal', 30]], { no: ['attacco'], art: ['scroll'], storia: 'È firmato con un fiore, e nessuno sa di chi.' }),
  R('carroaurora', 0, 4, 'Carro dell’Aurora', [['tick', 2], ['svela'], ['buff', 'aAll', 20, 20]], { art: ['ship'], storia: 'Cento cavalli di carta tirano un sole vero.' }),
  I('rintanata', 0, 1, 'Mantello Prestato', 'attack', [['buff', 'ctx', -30, 0], ['heal', 30]], { art: ['mask'], storia: 'Nel dubbio, colpiscono tutti il mantello.' }),
  I('controfigura', 0, 3, 'Controfigura', 'attack', [['stop'], ['draw', 1]], { art: ['mirror'], storia: 'Il colpo era perfetto. Il bersaglio era di cartone.' }),
  A('piazza', 0, 2, 'Piazza delle Feste', { el: ['luce', 'aria'], f: 20, t: 20 }, [['copri', 'aAll'], ['heal', 20]], { storia: 'Le pietre conoscono a memoria ogni passo di danza.' }),
  // Zenit
  C('petardista', 1, 1, 'fuoco', 'Petardista', 0, 80, 40, { arc: 'saltimbanchi', masc: [['dmg', 50]], art: ['puppet'], storia: 'Conta fino a tre. Quasi sempre.' }),
  C('gallomatto', 1, 1, 'fuoco', 'Gallo Mattacchione', 0, 100, 70, { arc: 'braci', atk: [['temp', 'self', 20]], art: ['bird', 'comb'], storia: 'Canta a mezzogiorno, per dispetto.' }),
  C('sbandieratore', 1, 1, 'aria', 'Sbandieratore', 1, 130, 110, { arc: 'saltimbanchi', masc: [['temp', 'aAll', 30]], art: ['knight', 'plume'], storia: 'La bandiera vola, e la lancia era nascosta lì dietro.' }),
  C('torofinto', 1, 1, 'terra', 'Toro di Stoffa', 1, 150, 90, { arc: 'braci', art: ['horned', 'bull'], storia: 'Dentro ci sono due uomini. Forse.' }),
  C('giostraio', 1, 1, 'fuoco', 'Cavaliere della Quintana', 1, 150, 100, { arc: 'saltimbanchi', masc: [['hit', 'eWeak', 100]], art: ['knight', 'plume'], storia: 'Un solo passaggio, un solo anello, nessuna scusa.' }),
  C('mangiafiamme', 1, 2, 'fuoco', 'Mangiafiamme', 1, 160, 110, { arc: 'saltimbanchi', masc: [['dmg', 60]], art: ['robed', 'candle'], storia: 'Cena leggera: due torce e un braciere.' }),
  C('corsarobaule', 1, 2, 'acqua', 'Corsara in Costume', 1, 150, 120, { arc: 'ciurma', masc: [['dmg', 30], ['draw', 1]], art: ['robed', 'tophat'], storia: 'Tutti ridono del suo travestimento. Poi mancano le borse.' }),
  C('cannoncoriandoli', 1, 2, 'fuoco', 'Cannone da Parata', 2, 260, 150, { arc: 'saltimbanchi', masc: [['hit', 'eWeak', 160]], art: ['mine'], storia: 'Caricato a coriandoli. Di solito.' }),
  C('cinghialoro', 1, 3, 'terra', 'Cinghiale dai Mille Nastri', 2, 260, 170, { arc: 'braci', masc: [['buff', 'self', 40, 0], ['dmg', 30]], art: ['boar'], storia: 'Ogni nastro è di chi non si è scansato in tempo.' }),
  C('capitanfracassa', 1, 3, 'fuoco', 'Capitan Spaccamonti', 2, 260, 130, { arc: 'saltimbanchi', kw: 'furia', art: ['knight', 'plume'], storia: 'Racconta mille vittorie. Stavolta una è vera.' }),
  C('salamandrina', 1, 3, 'fuoco', 'Ballerina delle Braci', 1, 170, 110, { arc: 'saltimbanchi', masc: [['dmg', 40], ['temp', 'self', 40]], art: ['robed', 'mermaid'], storia: 'Danza scalza, e il pavimento si scusa.' }),
  C('dragocarro', 1, 4, 'fuoco', 'Drago del Corteo', 2, 310, 190, { arc: 'braci', masc: [['dmg', 100]], art: ['dragon'], storia: 'Cento piedi umani, un solo respiro di fuoco.' }),
  C('bragadoro', 1, 5, 'fuoco', 'Bragadoro, Re delle Risse', 2, 320, 230, { arc: 'saltimbanchi', kw: 'furia', masc: [['temp', 'aAll', 60]], art: ['horned', 'bull'], storia: 'La festa finisce quando lo dice lui.' }),
  C('pirandra', 1, 6, 'fuoco', 'Pirandra, l’Ultimo Fuoco', 3, 430, 340, { arc: 'braci', masc: [['hit', 'eAll', 200], ['dmg', 80]], atk: [['dmg', 40]], art: ['dragon', 'moon'], storia: 'Lo spettacolo pirotecnico è lei. Il cielo è solo il palco.' }),
  R('controballo', 1, 1, 'Colpo di Scena', [['svela'], ['temp', 'aAll', 20]], { art: ['mask'], storia: 'Il pubblico applaude. Il rivale un po’ meno.' }),
  R('girandole', 1, 2, 'Girandole Impazzite', [['dmg', 60], ['buff', 'eAll', -10, -10]], { art: ['comet'], storia: 'Dovevano girare tutte dalla stessa parte.' }),
  R('granfinale', 1, 4, 'Gran Finale', [['temp', 'aAll', 60], ['svela'], ['dmg', 60]], { no: ['insidie'], art: ['volcano'], storia: 'Tre minuti di fuoco, un anno di racconti.' }),
  I('mortaretto', 1, 1, 'Mortaretto Nascosto', 'direct', [['dmg', 60]], { art: ['mine'], storia: 'Era nella torta.' }),
  I('costumebruciato', 1, 3, 'Costume in Fiamme', 'attack', [['buff', 'ctx', -60, -60], ['dmg', 40]], { art: ['volcano'], storia: 'Bastava leggere l’etichetta.' }),
  A('viadeicarri', 1, 2, 'Viale dei Carri', { el: ['fuoco', 'terra'], f: 30, t: 10 }, [['temp', 'T', 40]], { need: 'ally', storia: 'Largo ai carri, o sotto i carri.' }),
  // Vespro
  C('gattonero', 2, 1, 'ombra', 'Gatta in Domino', 0, 70, 50, { arc: 'ladri', masc: [['discard', 1]], art: ['cat', 'hat'], storia: 'Il domino è un mantello. E anche un gioco. E lei bara.' }),
  C('zanni', 2, 1, 'aria', 'Zanni il Saltimbanco', 0, 80, 60, { arc: 'saltimbanchi', masc: [['buff', 'eStrong', -30, -10]], art: ['puppet'], storia: 'Cade sempre in piedi, e sempre addosso a qualcuno.' }),
  C('bautta', 2, 1, 'ombra', 'Bautta Silenziosa', 1, 120, 120, { arc: 'maschere', masc: [['draw', 1]], art: ['robed', 'tophat'], storia: 'Ha ascoltato tutto. Non ha detto una parola.' }),
  C('scimmietta', 2, 1, 'aria', 'Scimmietta dell’Organetto', 1, 120, 90, { arc: 'saltimbanchi', masc: [['delay', 1]], art: ['puppet'], storia: 'Porge il cappello. Controllate poi l’orologio.' }),
  C('sosiaspecchio', 2, 1, 'acqua', 'Volto Doppio', 1, 130, 130, { arc: 'maschere', art: ['mirror'], storia: 'Uno dei due è vero. Dipende dal giorno.' }),
  C('servetta', 2, 2, 'aria', 'Servetta Astuta', 1, 120, 90, { arc: 'maschere', masc: [['bounce', 'eWeak']], art: ['robed', 'queen'], storia: 'Accompagna gli ospiti alla porta. Quella sbagliata.' }),
  C('strillone', 2, 2, 'aria', 'Imbonitore di Fiera', 1, 130, 130, { arc: 'compagnia', open: [['copri', 'aAll']], masc: [['draw', 1]], art: ['robed', 'tophat'], storia: 'Venghino, signori: la verità costa solo due soldi.' }),
  C('corvomaschera', 2, 2, 'ombra', 'Corvo dal Volto Bianco', 2, 210, 180, { kw: 'elusiva', arc: 'maschere', art: ['bird', 'crow'], storia: 'Ha rubato una maschera, e adesso pretende l’inchino.' }),
  C('pulcinella', 2, 3, 'ombra', 'Burattino senza Fili', 1, 150, 130, { arc: 'saltimbanchi', masc: [['reseal', 'eWeak', 2]], art: ['puppet'], storia: 'Ha tagliato i fili, e li ha legati a qualcun altro.' }),
  C('contessamaschere', 2, 3, 'ombra', 'Contessa dai Cento Volti', 2, 210, 180, { arc: 'maschere', masc: [['buff', 'eStrong', -60, -40], ['copri', 'self']], art: ['robed', 'queen'], storia: 'Chi crede di averla riconosciuta ha già perso.' }),
  C('arlequin', 2, 4, 'aria', 'Principe degli Arlecchini', 2, 220, 200, { kw: 'elusiva', arc: 'compagnia', masc: [['bounce', 'eStrong']], art: ['puppet'], storia: 'Cento pezze, cento storie, nessuna sua.' }),
  C('larvata', 2, 5, 'ombra', 'Larvata, Dama senza Volto', 2, 290, 290, { arc: 'maschere', masc: [['reseal', 'eStrong', 3], ['discard', 1], ['draw', 1]], art: ['robed', 'moon'], storia: 'Ha perso il viso a carte. Ora gioca con i vostri.' }),
  C('momo', 2, 6, 'aria', 'Momo, Signore delle Burle', 3, 370, 370, { arc: 'compagnia', masc: [['bounce', 'eStrong'], ['discard', 1]], start: [['copri', 'self']], art: ['puppet'], storia: 'Gli dèi lo cacciarono perché rideva. Lui li aspettò al varco.' }),
  C('fatamorgana', 2, 6, 'acqua', 'Velia, il Volto Mai Visto', 3, 350, 390, { kw: 'elusiva', arc: 'maschere', masc: [['buff', 'eAll', -50, -50], ['draw', 2]], art: ['robed', 'mermaid'], storia: 'Chi l’ha vista davvero la descrive in modo diverso.' }),
  R('scambiovolti', 2, 1, 'Scambio di Volti', [['copri', 'aAll'], ['draw', 1]], { art: ['mask'], storia: 'Al terzo giro di valzer nessuno sapeva più chi fosse.' }),
  R('smascherare', 2, 2, 'Smascherare', [['buff', 'T', -40, -40], ['draw', 1]], { need: 'enemy', art: ['mirror'], storia: 'Il trucco cola sempre quando meno te lo aspetti.' }),
  R('ballomascherato', 2, 4, 'Gran Ballo in Maschera', [['copri', 'aAll'], ['bounce', 'eStrong'], ['draw', 1]], { no: ['attacco'], art: ['mask'], storia: 'Alla fine mancava sempre un invitato.' }),
  I('nasofinto', 2, 1, 'Naso Finto', 'open', [['buff', 'ctx', -40, -30]], { art: ['mask'], storia: 'Funziona meglio di quanto dovrebbe.' }),
  I('botola', 2, 3, 'Botola del Palcoscenico', 'attack', [['stop'], ['reseal', 'ctx', 2]], { art: ['door'], storia: 'Terza tavola da sinistra. Mai la quarta.' }),
  A('teatrino', 2, 2, 'Ridotto delle Maschere', { el: ['ombra', 'aria'], f: 20, t: 20 }, [['copri', 'aAll'], ['buff', 'eStrong', -10, -10]], { storia: 'Si entra con un nome, si esce con un altro.' }),
  // Notte
  C('lumicino', 3, 1, 'ombra', 'Lumicino dell’Ultima Notte', 0, 60, 60, { arc: 'defunti', masc: [['dmg', 30], ['heal', 30]], art: ['ghost'], storia: 'È quel che resta della festa quando tutti dormono.' }),
  C('topomaschera', 3, 1, 'ombra', 'Topo in Marsina', 0, 80, 50, { arc: 'defunti', masc: [['buff', 'eWeak', -30, -30]], art: ['hare', 'mouse'], storia: 'Si presenta come barone. Il formaggio gli crede.' }),
  C('scheletrino', 3, 1, 'terra', 'Scheletro Festaiolo', 1, 130, 110, { arc: 'defunti', masc: [['revive', 0]], art: ['skull', 'hat'], storia: 'Gli hanno detto che il costume è molto realistico.' }),
  C('lupocarnevale', 3, 1, 'ombra', 'Lupo in Maschera d’Agnello', 1, 150, 110, { arc: 'maschere', masc: [['hit', 'eWeak', 110]], art: ['cat', 'wolf'], storia: 'Il travestimento più vecchio del mondo funziona ancora.' }),
  C('becchinofesta', 3, 1, 'terra', 'Spazzino delle Ceneri', 1, 120, 150, { arc: 'defunti', art: ['robed', 'oar'], storia: 'Domattina la piazza deve sembrare innocente.' }),
  C('civettadama', 3, 2, 'aria', 'Civetta in Veletta', 1, 130, 130, { arc: 'maschere', masc: [['dmg', 40], ['heal', 40]], art: ['owl'], storia: 'Porta il lutto con molta eleganza.' }),
  C('caronte', 3, 2, 'acqua', 'Gondoliere dei Morti', 2, 200, 200, { arc: 'ciurma', masc: [['revive', 1]], art: ['robed', 'oar'], storia: 'Il viaggio di ritorno si paga doppio.' }),
  C('ragnomerletto', 3, 2, 'ombra', 'Ragno Merlettaio', 1, 90, 130, { arc: 'maschere', kw: 'veleno', masc: [['delay', 1]], art: ['spider'], storia: 'I suoi pizzi vestono le dame. Una volta sola.' }),
  C('dottorcorvo', 3, 3, 'ombra', 'Dottore della Peste', 2, 210, 210, { arc: 'defunti', masc: [['hit', 'eStrong', 220]], art: ['robed', 'tophat'], storia: 'La diagnosi è sempre la stessa.' }),
  C('danzamacabra', 3, 3, 'ombra', 'Ballerina Macabra', 1, 160, 130, { arc: 'defunti', masc: [['dmg', 40], ['heal', 40]], death: [['dmg', 30]], art: ['ballerina'], storia: 'L’ultimo valzer è suo per contratto.' }),
  C('marchesamorte', 3, 4, 'ombra', 'Marchesa di Mezzanotte', 2, 260, 240, { kw: 'vampira', arc: 'defunti', masc: [['hit', 'eWeak', 200]], art: ['robed', 'queen'], storia: 'Ospita feste memorabili, per chi se ne ricorda.' }),
  C('quaresima', 3, 5, 'ombra', 'Quaresima, Fine della Festa', 2, 300, 300, { arc: 'defunti', masc: [['kill', 'eStrong'], ['heal', 40]], art: ['knight', 'hollow'], storia: 'Arriva puntuale, spegne le luci, conta i presenti.' }),
  C('macabrante', 3, 6, 'ombra', 'Macabrante, Maestro della Danza', 3, 380, 380, { arc: 'defunti', masc: [['revive', 2], ['buff', 'aAll', 20, 20]], death: [['revive', 1]], art: ['skull', 'hat'], storia: 'Re e mendicanti, tutti tengono il suo tempo.' }),
  C('nottefonda', 3, 6, 'ombra', 'Nihila, Maschera della Notte', 3, 410, 370, { arc: 'maschere', kw: 'vampira', masc: [['hit', 'eAll', 220]], start: [['dmg', 30]], art: ['dragon', 'moon'], storia: 'Sotto la maschera c’è il cielo. Sotto il cielo non c’è niente.' }),
  R('ultimoballo', 3, 1, 'Ultimo Ballo', [['svela'], ['dmg', 30], ['heal', 30]], { art: ['bell'], storia: 'L’orchestra suona anche per chi non c’è più.' }),
  R('ceneri', 3, 2, 'Mercoledì delle Ceneri', [['buff', 'eAll', -20, -20], ['self', 20]], { art: ['urn'], storia: 'Il giorno dopo pesa più di tutta la festa.' }),
  R('testamentomaschera', 3, 4, 'Testamento del Carnevale', [['revive', 2], ['draw', 1], ['self', 30]], { art: ['scroll'], storia: 'Lascia tutto a tutti, debiti compresi.' }),
  I('mascheramortuaria', 3, 1, 'Maschera Funebre', 'death', [['dmg', 40], ['heal', 20]], { art: ['tomb'], storia: 'È l’unica che non si toglie mai.' }),
  I('invitofatale', 3, 3, 'Invito Fatale', 'open', [['hit', 'ctx', 200]], { art: ['scroll'], storia: 'È gradito l’abito scuro.' }),
  A('cimiteromaschere', 3, 2, 'Cimitero delle Maschere', { el: ['ombra', 'acqua'], f: 20, t: 20 }, [['copri', 'aAll'], ['dmg', 20]], { storia: 'Ogni anno se ne aggiunge una. Nessuno sa chi la porti.' })
  ]),
  ...serie(7, [
  // Alba
  C('stellina', 0, 1, 'luce', 'Stella Apprendista', 0, 70, 90, { arc: 'astrali', kw: 'errante', art: ['star'], storia: 'Sta ancora cercando la sua costellazione.' }),
  C('allodolastro', 0, 1, 'aria', 'Allodola del Firmamento', 0, 100, 80, { arc: 'stormo', cong: [['heal', 80]], art: ['bird', 'crest'], storia: 'Vola così in alto che torna con la brina di stelle.' }),
  C('astronoma', 0, 1, 'luce', 'Astronoma del Chiostro', 1, 110, 140, { arc: 'astrali', cong: [['draw', 1], ['heal', 40]], art: ['robed', 'scale'], storia: 'Conta le stelle ogni notte. Ne manca sempre una.' }),
  C('torretta', 0, 1, 'terra', 'Golem Osservatorio', 1, 80, 190, { kw: 'guardia', arc: 'custodi', art: ['golem'], storia: 'Porta un telescopio sulla schiena e una grande pazienza.' }),
  C('cignostella', 0, 1, 'acqua', 'Cigno di Rugiada Stellare', 1, 120, 150, { arc: 'stormo', art: ['heron'], storia: 'Ogni sua piuma è una promessa del mattino.' }),
  C('cartografa', 0, 2, 'luce', 'Cartografa dei Cieli', 1, 130, 150, { arc: 'astrali', cong: [['draw', 2]], art: ['robed', 'scale'], storia: 'Le sue mappe cambiano da sole durante la notte.' }),
  C('guardianocometa', 0, 2, 'aria', 'Guardiano delle Comete', 2, 200, 220, { arc: 'meteore', cong: [['shield', 'aAll'], ['heal', 40]], art: ['knight', 'plume'], storia: 'Le fa passare una alla volta, in ordine di coda.' }),
  C('gruastrale', 0, 2, 'aria', 'Gru del Solstizio', 2, 210, 190, { arc: 'stormo', open: [['heal', 40]], cong: [['heal', 80]], art: ['heron'], storia: 'Migra da una stella all’altra, e non ha mai fretta.' }),
  C('arcangela', 0, 3, 'luce', 'Tessitrice di Costellazioni', 1, 140, 160, { arc: 'astrali', kw: 'errante', open: [['draw', 1]], art: ['robed', 'angel'], storia: 'Unisce i punti. Al disegno pensa il destino.' }),
  C('fenicealba', 0, 3, 'fuoco', 'Fenice dell’Alba Astrale', 2, 220, 210, { arc: 'stormo', cong: [['revive', 2]], art: ['bird', 'plumes'], storia: 'Quando una stella si spegne, lei la riaccende.' }),
  C('bilancia', 0, 4, 'luce', 'Custode della Bilancia Celeste', 2, 230, 280, { kw: 'guardia', arc: 'astrali', cong: [['heal', 120], ['buff', 'aAll', 20, 20]], art: ['golem'], storia: 'Su un piatto il giorno, sull’altro chi vuole rubarlo.' }),
  C('aurigastra', 0, 5, 'luce', 'Auriga, Guida delle Stelle', 2, 290, 320, { arc: 'astrali', open: [['tick', 1]], cong: [['heal', 100], ['buff', 'aAll', 30, 30]], art: ['horse'], storia: 'Il suo carro non lascia tracce, lascia strade.' }),
  C('astrea', 0, 6, 'luce', 'Astrea, Madre delle Stelle', 3, 370, 410, { arc: 'astrali', kw: 'errante', open: [['draw', 2]], cong: [['heal', 200], ['shield', 'aAll']], art: ['robed', 'angel'], storia: 'Ogni stella è sua figlia, e lei le chiama tutte per nome.' }),
  C('aldebar', 0, 6, 'aria', 'Celestio, Grifone dell’Infinito', 3, 390, 380, { arc: 'stormo', kw: 'elusiva', cong: [['heal', 100], ['ancora']], start: [['heal', 40]], art: ['bird', 'crest'], storia: 'Le sue ali toccano due albe diverse.' }),
  R('desiderio', 0, 1, 'Desiderio Espresso', [['heal', 50], ['draw', 1]], { no: ['attacco'], art: ['star'], storia: 'Chiudi gli occhi. Fatto.' }),
  R('mappastellare', 0, 2, 'Mappa Stellare', [['extra'], ['tick', 1]], { no: ['attacco'], art: ['scroll'], storia: 'Voi siete qui. E anche lì, tra mille anni.' }),
  R('coroceleste', 0, 4, 'Coro Celeste', [['buff', 'aAll', 30, 30], ['shield', 'aAll'], ['heal', 60]], { art: ['bell'], storia: 'Si sente soltanto quando tutto il resto tace.' }),
  I('scudostelle', 0, 1, 'Scudo di Stelle', 'attack', [['buff', 'ctx', -40, 0], ['heal', 20]], { art: ['star'], storia: 'Punge appena, ma abbaglia molto.' }),
  I('meteorabianca', 0, 3, 'Meteora Bianca', 'attack', [['stop'], ['heal', 60]], { art: ['comet'], storia: 'È arrivata in tempo. Lo dicono anche i dinosauri.' }),
  A('osservatorio', 0, 2, 'Osservatorio dell’Alba', { el: ['luce', 'aria'], f: 20, t: 20 }, [['tick', 1]], { storia: 'La cupola si apre solo per chi sa aspettare.' }),
  // Zenit
  C('scintillastro', 1, 1, 'fuoco', 'Scintilla Vagabonda', 0, 80, 50, { arc: 'meteore', kw: 'errante', art: ['gecko'], storia: 'È caduta dal cielo e ha chiesto indicazioni.' }),
  C('galletastro', 1, 1, 'fuoco', 'Galletto Meteora', 0, 100, 60, { arc: 'meteore', cong: [['dmg', 60]], art: ['bird', 'comb'], storia: 'Atterra sempre prima di capire dove.' }),
  C('lancierestella', 1, 1, 'fuoco', 'Lanciere della Stella Rossa', 1, 150, 110, { arc: 'legione', cong: [['temp', 'aAll', 40]], art: ['knight', 'plume'], storia: 'Si orienta con una stella che non è sulle mappe.' }),
  C('mozzoastro', 1, 1, 'acqua', 'Mozzo delle Costellazioni', 1, 130, 120, { arc: 'ciurma', cong: [['draw', 1], ['dmg', 20]], art: ['robed', 'oar'], storia: 'Ha imparato a leggere dal cielo, mai dai libri.' }),
  C('cinghialastro', 1, 1, 'terra', 'Cinghiale Meteorite', 1, 170, 90, { arc: 'meteore', art: ['boar'], storia: 'Il cratere è suo. L’ha fatto lui.' }),
  C('forgiastelle', 1, 2, 'fuoco', 'Forgiatore di Stelle', 1, 150, 130, { arc: 'meteore', kw: 'errante', atk: [['dmg', 20]], art: ['robed', 'sun'], storia: 'Martella finché il ferro non comincia a brillare da solo.' }),
  C('leonessastro', 1, 2, 'fuoco', 'Leonessa Siderale', 2, 230, 170, { arc: 'braci', cong: [['hit', 'eStrong', 240]], art: ['lion'], storia: 'Caccia comete. Le piace che scappino.' }),
  C('centurioneastro', 1, 2, 'fuoco', 'Centurione della Volta', 2, 220, 190, { arc: 'legione', cong: [['ancora'], ['dmg', 30]], art: ['knight', 'plume'], storia: 'Tiene la posizione. Anche se la posizione è il cielo.' }),
  C('navigatrice', 1, 3, 'acqua', 'Navigatrice Astrale', 1, 160, 130, { arc: 'ciurma', open: [['draw', 1]], cong: [['dmg', 60]], art: ['robed', 'oar'], storia: 'Se il mare finisce, lei tira dritto.' }),
  C('toroastro', 1, 3, 'fuoco', 'Toro delle Supernove', 2, 290, 180, { arc: 'meteore', cong: [['dmg', 100]], art: ['horned', 'bull'], storia: 'Quando carica, da qualche parte una stella esplode.' }),
  C('sagittaria', 1, 4, 'fuoco', 'Sagittaria, Arco del Sole', 2, 300, 210, { arc: 'legione', atk: [['dmg', 40]], cong: [['hit', 'eAll', 180]], art: ['knight', 'plume'], storia: 'Mira alle stelle. Le stelle si spostano.' }),
  C('regolo', 1, 5, 'fuoco', 'Regolo, Cuore del Leone', 2, 350, 260, { arc: 'meteore', kw: 'furia', cong: [['temp', 'aAll', 60]], art: ['lion', 'crown'], storia: 'La stella più superba, e con ottime ragioni.' }),
  C('ipernova', 1, 6, 'fuoco', 'Ipernova, Furia del Cielo', 3, 450, 330, { arc: 'meteore', open: [['dmg', 80]], cong: [['kill', 'eStrong'], ['dmg', 100]], art: ['dragon'], storia: 'L’ultima luce che vedrai sarà bellissima.' }),
  C('orione', 1, 6, 'fuoco', 'Orion, il Cacciatore Eterno', 3, 430, 350, { arc: 'meteore', kw: 'errante', atk: [['hit', 'eWeak', 200]], cong: [['ancora'], ['temp', 'aAll', 60]], art: ['knight', 'plume'], storia: 'Insegue la stessa preda dall’inizio del tempo. Quasi la raggiunge.' }),
  R('pioggiastelle', 1, 1, 'Pioggia di Meteore', [['dmg', 40], ['hit', 'eWeak', 80]], { art: ['comet'], storia: 'Il cielo ha finito la pazienza.' }),
  R('bagliore', 1, 2, 'Bagliore Solare', [['temp', 'aAll', 30], ['buff', 'eAll', 0, -20]], { art: ['sunburst'], storia: 'Per un attimo ci furono due mezzogiorni.' }),
  R('collisione', 1, 4, 'Collisione Astrale', [['kill', 'eStrong'], ['dmg', 40]], { no: ['evoca'], art: ['comet'], storia: 'Avevano entrambe la precedenza.' }),
  I('frammento', 1, 1, 'Frammento Rovente', 'open', [['buff', 'ctx', 0, -60]], { art: ['comet'], storia: 'Ancora tiepido dopo mille anni.' }),
  I('esplosionestellare', 1, 3, 'Morte di una Stella', 'death', [['dmg', 70], ['buff', 'eAll', -20, -20]], { art: ['volcano'], storia: 'Non se ne va in silenzio.' }),
  A('cratere', 1, 2, 'Cratere della Stella Caduta', { el: ['fuoco', 'terra'], f: 30, t: 10 }, [['dmg', 30]], { storia: 'Qui è caduta una stella, e non ha smesso di arrabbiarsi.' }),
  // Vespro
  C('gattostella', 2, 1, 'ombra', 'Gatto delle Stelle Rubate', 0, 80, 80, { arc: 'ladri', cong: [['draw', 1], ['discard', 1]], art: ['cat'], storia: 'Ne porta sempre una in bocca, e nega tutto.' }),
  C('saltacometa', 2, 1, 'aria', 'Saltimbanco delle Comete', 0, 100, 80, { arc: 'meteore', cong: [['bounce', 'eWeak']], art: ['puppet'], storia: 'La scia fa parte del numero.' }),
  C('polverina', 2, 1, 'aria', 'Falena Astrale', 1, 120, 110, { arc: 'astrali', kw: 'errante', open: [['buff', 'eStrong', -20, 0]], art: ['moth'], storia: 'Segue ogni luce, e quindi sta bene ovunque.' }),
  C('ladrameridiana', 2, 1, 'ombra', 'Borseggiatrice della Volta', 1, 150, 130, { arc: 'ladri', cong: [['discard', 1]], art: ['robed', 'moon'], storia: 'Il cielo ha tasche profonde, ma lei ha dita lunghe.' }),
  C('ventaglina', 2, 1, 'aria', 'Danzatrice del Vespro', 1, 140, 120, { arc: 'compagnia', art: ['robed', 'mermaid'], storia: 'Fa calare la sera con un gesto del polso.' }),
  C('indovina', 2, 2, 'ombra', 'Indovina degli Astri', 1, 130, 140, { arc: 'astrali', cong: [['draw', 1], ['delay', 1]], art: ['robed', 'candle'], storia: 'Vede il futuro. Lo vende a metà prezzo, perché è brutto.' }),
  C('volpecielo', 2, 2, 'ombra', 'Volpe dell’Aurora Boreale', 2, 210, 180, { arc: 'ladri', kw: 'elusiva', art: ['cat', 'fox'], storia: 'La coda si vede da tre regni di distanza.' }),
  C('giocolierelune', 2, 2, 'aria', 'Giocoliere di Lune', 2, 200, 190, { arc: 'compagnia', cong: [['reseal', 'eStrong', 2]], art: ['puppet'], storia: 'Ne aveva quattro. Le maree ringraziano per la quarta.' }),
  C('specchioastrale', 2, 3, 'acqua', 'Riflesso della Volta', 1, 140, 140, { arc: 'astrali', kw: 'errante', cong: [['bounce', 'eStrong']], art: ['mirror'], storia: 'Prende la forma di chi manca.' }),
  C('contrabbandiera', 2, 3, 'ombra', 'Contrabbandiera di Stelle', 2, 240, 210, { arc: 'ladri', open: [['draw', 1]], cong: [['discard', 2]], art: ['robed', 'tophat'], storia: 'Merce delicata: tenere al buio.' }),
  C('astrologo', 2, 3, 'aria', 'Astrologo di Corte', 2, 200, 220, { arc: 'astrali', open: [['push', 1]], cong: [['draw', 2]], art: ['robed', 'tophat'], storia: 'Il re gli chiede consigli. Il cielo gli chiede il conto.' }),
  C('gemelle', 2, 4, 'aria', 'Le Gemelle Celesti', 2, 250, 240, { arc: 'compagnia', kw: 'elusiva', cong: [['bounce', 'eStrong'], ['draw', 1]], art: ['ballerina'], storia: 'Una dice sempre la verità. Anche l’altra, purtroppo.' }),
  C('cassiopea', 2, 5, 'ombra', 'Cassia, Regina Capovolta', 2, 290, 300, { arc: 'ladri', open: [['discard', 1]], cong: [['buff', 'eAll', -40, -40], ['draw', 2]], art: ['robed', 'queen'], storia: 'Ha rubato un trono di stelle e ci siede al contrario.' }),
  C('nebula', 2, 6, 'aria', 'Nebula, Sogno del Vespro', 3, 360, 390, { arc: 'astrali', kw: 'errante', open: [['reseal', 'eStrong', 2]], cong: [['bounce', 'eStrong'], ['draw', 2]], art: ['robed', 'moon'], storia: 'Dormiva da sempre. Qualcuno ha acceso una stella di troppo.' }),
  R('congiunzione', 2, 1, 'Allineamento', [['push', 1], ['draw', 1]], { art: ['gnomon'], storia: 'Succede ogni cento anni, oppure quando serve.' }),
  R('voltaceleste', 2, 2, 'Crepa nella Volta', [['reseal', 'T', 1], ['draw', 1]], { need: 'enemy', no: ['evoca'], art: ['door'], storia: 'Nessuno guardi dentro. Nessuno guardi fuori.' }),
  R('eclissitotale', 2, 4, 'Eclissi Totale', [['buff', 'eAll', -50, -30], ['delay', 1], ['draw', 1]], { art: ['mask'], storia: 'Quattro minuti di buio, e il mondo non fu più lo stesso.' }),
  I('polverestelle', 2, 1, 'Polvere negli Occhi', 'attack', [['buff', 'ctx', -50, 0]], { art: ['star'], storia: 'È polvere di stelle. Brucia lo stesso.' }),
  I('buconero', 2, 3, 'Orizzonte degli Eventi', 'attack', [['stop'], ['bounce', 'ctx'], ['self', 60]], { art: ['whirl'], storia: 'Ciò che entra torna indietro, ma molto confuso.' }),
  A('ponteastri', 2, 2, 'Ponte degli Astri', { el: ['aria', 'ombra'], f: 20, t: 20 }, [['delay', 'T', 1]], { need: 'nemsig', storia: 'Un passo, una stella. Mai guardare giù.' }),
  // Notte
  C('lumecosmico', 3, 1, 'ombra', 'Fuoco Fatuo Siderale', 0, 70, 50, { arc: 'astrali', kw: 'errante', art: ['ghost'], storia: 'Anche le stelle, morendo, lasciano un fantasma.' }),
  C('topoluna', 3, 1, 'ombra', 'Topo di Luna', 0, 90, 90, { arc: 'defunti', cong: [['dmg', 40], ['heal', 40]], art: ['hare', 'mouse'], storia: 'Ogni notte ne rosicchia uno spicchio.' }),
  C('lupostella', 3, 1, 'ombra', 'Lupo della Prima Stella', 1, 150, 110, { arc: 'meteore', cong: [['hit', 'eWeak', 140]], art: ['cat', 'wolf'], storia: 'Ulula solo quando appare lei.' }),
  C('gufoorrery', 3, 1, 'aria', 'Gufo Planetario', 1, 110, 150, { arc: 'automi', cong: [['tick', 2]], art: ['owl', 'gear'], storia: 'Dentro la testa gli girano otto pianeti.' }),
  C('naufragostelle', 3, 1, 'acqua', 'Naufrago delle Stelle', 1, 140, 120, { arc: 'ciurma', art: ['robed', 'oar'], storia: 'La sua zattera galleggia dove il mare è cielo.' }),
  C('strolaga', 3, 2, 'ombra', 'Lettrice di Stelle Morte', 1, 130, 140, { arc: 'astrali', cong: [['revive', 1]], art: ['robed', 'candle'], storia: 'Legge lettere spedite mille anni fa da chi non c’è più.' }),
  C('iguanacosmica', 3, 2, 'ombra', 'Iena dell’Eclissi', 1, 160, 110, { arc: 'branco', cong: [['temp', 'aAll', 40], ['dmg', 20]], art: ['cat', 'wolf'], storia: 'Ride quando il sole scompare.' }),
  C('astrolabio', 3, 2, 'terra', 'Astrolabio Semovente', 2, 190, 210, { arc: 'automi', cong: [['draw', 1], ['tick', 1]], art: ['gear'], storia: 'Sa sempre dov’è. È il quando che lo tormenta.' }),
  C('cannibalelune', 3, 3, 'ombra', 'Mastino delle Eclissi', 2, 240, 190, { arc: 'branco', cong: [['hit', 'eStrong', 260]], art: ['cat', 'wolf'], storia: 'Un giorno inghiottirà il sole. Per ora si allena.' }),
  C('fantasmaastro', 3, 3, 'ombra', 'Cavaliere della Stella Spenta', 2, 220, 210, { arc: 'defunti', death: [['heal', 60]], cong: [['revive', 2]], art: ['knight', 'hollow'], storia: 'Serve una luce che non arriva più.' }),
  C('serpentario', 3, 3, 'ombra', 'Serpente della Via Lattea', 2, 180, 220, { arc: 'meteore', kw: 'veleno', cong: [['dmg', 60]], art: ['cobra'], storia: 'È lungo quanto la notte, e altrettanto paziente.' }),
  C('orsamaggiore', 3, 4, 'ombra', 'Orsa del Grande Nord', 2, 270, 250, { arc: 'branco', kw: 'guardia', cong: [['buff', 'aAll', 40, 0], ['heal', 60]], art: ['cat', 'alpha'], storia: 'Gira attorno al polo da sempre. È il suo modo di fare la guardia.' }),
  C('saturnia', 3, 5, 'ombra', 'Saturna, Signora degli Anelli Neri', 2, 310, 290, { arc: 'automi', open: [['tick', 1]], cong: [['hit', 'eAll', 240]], art: ['clockking'], storia: 'Il tempo è il suo unico figlio, e lo ha mangiato.' }),
  C('vuoto', 3, 6, 'ombra', 'Nyxar, il Cielo Vuoto', 3, 400, 380, { arc: 'astrali', kw: 'errante', death: [['kill', 'eStrong']], cong: [['kill', 'eStrong'], ['heal', 100]], art: ['dragon', 'moon'], storia: 'Prima delle stelle c’era lui. Dopo, ci sarà di nuovo.' }),
  R('requiemastri', 3, 1, 'Requiem per una Stella', [['dmg', 30], ['heal', 30], ['draw', 1]], { no: ['attacco'], art: ['bell'], storia: 'L’hanno suonato piano, per non svegliare le altre.' }),
  R('lunanera', 3, 2, 'Luna Nera', [['hour', 3], ['buff', 'aAll', 20, 10]], { art: ['gnomon'], storia: 'La notte più lunga comincia senza avvisare.' }),
  R('ritornoastri', 3, 4, 'Ritorno delle Stelle Perdute', [['revive', 3], ['draw', 1]], { no: ['attacco'], art: ['star'], storia: 'Erano morte da secoli. La loro luce no.' }),
  I('stellacattiva', 3, 1, 'Cattiva Stella', 'open', [['buff', 'ctx', -40, -40]], { art: ['star'], storia: 'Nascere sotto di lei è già un errore.' }),
  I('gravita', 3, 3, 'Gravità Implacabile', 'attack', [['hit', 'ctx', 240]], { art: ['whirl'], storia: 'Tutto cade. È solo questione di quando.' }),
  A('cimiterostelle', 3, 2, 'Mare delle Stelle Spente', { el: ['ombra', 'acqua'], f: 20, t: 20 }, [['heal', 20], ['dmg', 20]], { storia: 'Ogni onda è una luce che ha smesso.' })
  ]),
  ...serie(8, [
  // Alba
  C('ghiandino', 0, 1, 'terra', 'Ghianda Curiosa', 0, 60, 90, { arc: 'silvani', rad: [['buff', 'self', 10, 10]], art: ['tree'], storia: 'Vuole diventare quercia entro sera.' }),
  C('pettirosso', 0, 1, 'aria', 'Pettirosso del Bosco', 0, 80, 60, { arc: 'stormo', rad: [['heal', 20]], art: ['bird', 'crest'], storia: 'Conosce una canzone per ogni albero.' }),
  C('riccioselva', 0, 1, 'terra', 'Riccio Giardiniere', 1, 90, 170, { kw: 'guardia', arc: 'silvani', art: ['hare', 'mouse'], storia: 'Porta i semi sulla schiena e li perde nei posti giusti.' }),
  C('fungaiola', 0, 1, 'terra', 'Raccoglitrice di Funghi', 1, 110, 140, { arc: 'custodi', rad: [['heal', 20]], art: ['robed', 'scale'], storia: 'Quelli buoni li dà agli amici. Quelli cattivi pure.' }),
  C('cerbiatta', 0, 1, 'luce', 'Cerbiatta di Radura', 1, 140, 140, { arc: 'silvani', art: ['horned', 'stag'], storia: 'Dove si ferma lei, il bosco trattiene il respiro.' }),
  C('driade', 0, 2, 'terra', 'Driade delle Betulle', 1, 120, 150, { arc: 'silvani', rad: [['buff', 'aAll', 0, 10]], art: ['robed', 'sun'], storia: 'Sussurra ai tronchi, e i tronchi si raddrizzano.' }),
  C('picchio', 0, 2, 'aria', 'Picchio Carpentiere', 1, 140, 140, { arc: 'fatati', rad: [['tick', 1]], art: ['bird', 'comb'], storia: 'Costruisce porte per chi deve ancora arrivare.' }),
  C('entelder', 0, 2, 'terra', 'Sambuco Errante', 2, 180, 240, { arc: 'silvani', kw: 'guardia', rad: [['buff', 'self', 10, 20]], art: ['tree'], storia: 'Si è spostato di tre passi. Dal secolo scorso.' }),
  C('tassosaggio', 0, 3, 'terra', 'Tasso Cantastorie', 1, 150, 190, { arc: 'custodi', rad: [['draw', 1], ['self', 10]], art: ['robed', 'candle'], storia: 'Ogni storia comincia con: “Quando ero piccolo, e c’erano i draghi”.' }),
  C('aironebosco', 0, 3, 'acqua', 'Airone delle Sorgenti', 2, 200, 220, { arc: 'stormo', rad: [['heal', 40]], art: ['heron'], storia: 'Sta immobile finché l’acqua non dimentica che c’è.' }),
  C('unicornobosco', 0, 3, 'luce', 'Unicorno Muschiato', 2, 210, 230, { arc: 'fatati', rad: [['shield', 'aWeak'], ['heal', 20]], art: ['horse'], storia: 'Chi lo cerca non lo trova. Chi si perde, sì.' }),
  C('querciamadre', 0, 4, 'terra', 'Quercia dei Mille Nidi', 2, 200, 310, { kw: 'guardia', arc: 'silvani', rad: [['heal', 40], ['buff', 'self', 0, 20]], art: ['tree'], storia: 'Non ha mai cantato. Ma ospita tutti quelli che lo fanno.' }),
  C('fauna', 0, 5, 'terra', 'Faunia, Sposa del Bosco', 2, 280, 340, { arc: 'fatati', rad: [['buff', 'aAll', 10, 10], ['heal', 30]], art: ['horned', 'stag'], storia: 'Il bosco ha chiesto la sua mano. Lei ha chiesto il bosco.' }),
  C('silvanus', 0, 6, 'terra', 'Silvanus, Cuore della Selva', 3, 350, 450, { kw: 'guardia', arc: 'silvani', rad: [['buff', 'aAll', 20, 20], ['heal', 40]], art: ['horned', 'stag'], storia: 'Quando batte il suo cuore, a mille miglia sboccia un fiore.' }),
  R('primapioggia', 0, 1, 'Pioggia sul Fogliame', [['radici'], ['heal', 40]], { art: ['drop'], storia: 'Il bosco beve in silenzio, poi ringrazia.' }),
  R('innestare', 0, 2, 'Innesto Paziente', [['buff', 'T', 60, 80], ['radici']], { need: 'ally', no: ['attacco'], art: ['flower'], storia: 'Due rami, una sola primavera.' }),
  R('risvegliobosco', 0, 4, 'Risveglio del Bosco', [['radici'], ['shield', 'aAll'], ['tick', 1]], { art: ['tree'], storia: 'Un passo pesante. Poi mille.' }),
  I('rovoantico', 0, 1, 'Groviglio', 'attack', [['buff', 'ctx', -40, 0], ['heal', 20]], { art: ['thorns'], storia: 'Più tiri, più stringe.' }),
  I('cerchiofate', 0, 3, 'Cerchio delle Fate', 'attack', [['stop'], ['radici'], ['heal', 40]], { art: ['flower'], storia: 'Entrare è facile. Uscire è un’altra stagione.' }),
  A('radura', 0, 2, 'Radura del Primo Sole', { el: ['terra', 'luce'], f: 10, t: 30 }, [['buff', 'T', 10, 20]], { need: 'ally', storia: 'La luce arriva qui prima che altrove, e si siede.' }),
  // Zenit
  C('scoiattolo', 1, 1, 'fuoco', 'Scoiattolo Piccante', 0, 90, 50, { arc: 'braci', rad: [['dmg', 20]], art: ['cat', 'fox'], storia: 'Mangia solo peperoncini. Si vede.' }),
  C('vespone', 1, 1, 'aria', 'Vespa Guerriera', 0, 120, 60, { arc: 'legione', art: ['bee'], storia: 'Combatte per l’alveare. Quale, non lo ricorda.' }),
  C('cinghialeselva', 1, 1, 'terra', 'Cinghiale di Macchia', 1, 150, 120, { arc: 'braci', rad: [['buff', 'self', 20, 0]], art: ['boar'], storia: 'Più aspetta, più è di cattivo umore.' }),
  C('boscaiolo', 1, 1, 'terra', 'Boscaiolo della Frontiera', 1, 160, 120, { arc: 'legione', art: ['knight', 'plume'], storia: 'Chiede sempre permesso all’albero. L’albero non risponde.' }),
  C('cacciatrice', 1, 1, 'fuoco', 'Cacciatrice di Frodo', 1, 140, 110, { arc: 'legione', rad: [['dmg', 20]], art: ['robed', 'sun'], storia: 'Paziente come un ragno, precisa come il sole a picco.' }),
  C('tassoardente', 1, 2, 'fuoco', 'Tasso dei Carboni', 1, 140, 140, { arc: 'braci', rad: [['buff', 'self', 20, 10]], art: ['boar'], storia: 'Scava finché non trova qualcosa di caldo.' }),
  C('pianticarnivora', 1, 2, 'terra', 'Pianta Carnivora', 2, 210, 210, { arc: 'silvani', rad: [['hit', 'eWeak', 100]], art: ['thorns'], storia: 'Vegetariana solo per definizione.' }),
  C('centaura', 1, 2, 'fuoco', 'Centaura del Solleone', 2, 240, 180, { arc: 'legione', rad: [['buff', 'aAll', 10, 0], ['dmg', 20]], art: ['horse'], storia: 'Nessuno l’ha mai vista riposare. Eppure è quando è ferma che fa più paura.' }),
  C('salamandrabosco', 1, 3, 'fuoco', 'Salamandra del Sottobosco', 1, 170, 150, { arc: 'braci', rad: [['dmg', 40]], art: ['gecko'], storia: 'Dove dorme, l’inverno successivo non nevica.' }),
  C('orsofuoco', 1, 3, 'fuoco', 'Orso degli Incendi', 2, 250, 200, { arc: 'braci', rad: [['buff', 'self', 30, 10]], art: ['boar'], storia: 'Dopo di lui il bosco ricresce più forte. Se ricresce.' }),
  C('generalecervo', 1, 4, 'terra', 'Cervo Volante Corazzato', 2, 290, 230, { arc: 'legione', kw: 'furia', rad: [['buff', 'self', 20, 20]], art: ['beetle'], storia: 'La sua corazza ha le incisioni di quaranta battaglie, tutte vinte di corna.' }),
  C('sirrush', 1, 5, 'fuoco', 'Boscofuoco, Drago delle Resine', 2, 340, 280, { arc: 'braci', rad: [['dmg', 60], ['buff', 'self', 20, 0]], art: ['dragon'], storia: 'È nato da una goccia d’ambra con dentro una scintilla.' }),
  C('ignisylva', 1, 6, 'fuoco', 'Ignisilva, l’Incendio Vivente', 3, 440, 340, { arc: 'braci', rad: [['dmg', 60], ['hit', 'eWeak', 200]], atk: [['dmg', 40]], art: ['volcano'], storia: 'Non odia il bosco. Lo ama troppo, e troppo in fretta.' }),
  C('minotauroselva', 1, 6, 'terra', 'Tarvos, Toro delle Tre Gru', 3, 430, 370, { arc: 'legione', kw: 'furia', rad: [['buff', 'aAll', 30, 0]], art: ['horned', 'bull'], storia: 'Tre gru sulla schiena, e nessuno che osi chiedere perché.' }),
  R('sterpaglie', 1, 1, 'Sterpaglie in Fiamme', [['dmg', 40], ['temp', 'aAll', 20]], { art: ['volcano'], storia: 'Bastava una lente, e un’estate così.' }),
  R('richiamocaccia', 1, 2, 'Corno di Caccia', [['radici'], ['temp', 'aAll', 20]], { art: ['bell'], storia: 'Un solo suono, e tutto il bosco cambia posto.' }),
  R('terrabruciata', 1, 4, 'Terra Bruciata', [['hit', 'eAll', 150], ['sfratta'], ['dmg', 40]], { no: ['evoca'], art: ['volcano'], storia: 'Il generale chiamava questa cosa “spazio”.' }),
  I('tagliolabosco', 1, 1, 'Fossa Mimetica', 'attack', [['buff', 'ctx', -20, -50]], { art: ['thorns'], storia: 'Le foglie erano troppo ordinate.' }),
  I('alveare', 1, 3, 'Alveare Furioso', 'attack', [['dmg', 60], ['buff', 'ctx', -50, -30]], { art: ['egg'], storia: 'Qualcuno l’ha scambiato per un sacco.' }),
  A('foresta', 1, 2, 'Pineta di Mezzogiorno', { el: ['terra', 'fuoco'], f: 20, t: 20 }, [['radici']], { storia: 'La resina scotta, e le cicale non tacciono mai.' }),
  // Vespro
  C('folletto', 2, 1, 'ombra', 'Folletto dei Dispetti', 0, 80, 60, { arc: 'fatati', rad: [['buff', 'eWeak', -10, 0]], art: ['puppet'], storia: 'Annoda i lacci. Anche a chi è scalzo.' }),
  C('lucertolina', 2, 1, 'aria', 'Fatina delle Spore', 0, 70, 70, { arc: 'fatati', open: [['buff', 'eStrong', -20, 0]], art: ['moth'], storia: 'Uno starnuto, e siete dalla sua parte.' }),
  C('volpebosco', 2, 1, 'ombra', 'Volpe dei Sentieri', 1, 150, 120, { arc: 'ladri', art: ['cat', 'fox'], storia: 'Conosce tutte le scorciatoie, e nessuna porta dove pensi.' }),
  C('civettuola', 2, 1, 'aria', 'Gufetta Mormorante', 1, 120, 140, { arc: 'fatati', rad: [['buff', 'eStrong', -10, -10]], art: ['owl'], storia: 'Ripete i segreti, ma sbaglia sempre un nome.' }),
  C('rospomago', 2, 1, 'acqua', 'Rospo Illusionista', 1, 130, 130, { arc: 'fatati', rad: [['delay', 1]], art: ['frog'], storia: 'Baciarlo non serve. Pagarlo, a volte.' }),
  C('naiade', 2, 2, 'acqua', 'Ninfa dello Stagno', 1, 140, 140, { arc: 'fatati', rad: [['buff', 'eStrong', -20, -10]], art: ['robed', 'mermaid'], storia: 'Lo stagno è poco profondo. Così dice lei.' }),
  C('gazzabosco', 2, 2, 'aria', 'Ghiandaia Ladra', 1, 150, 120, { arc: 'ladri', rad: [['draw', 1], ['self', 20]], art: ['bird', 'crest'], storia: 'Ruba ghiande, bottoni e, nei giorni buoni, corone.' }),
  C('ingannalberi', 2, 2, 'terra', 'Mimo di Corteccia', 2, 200, 210, { arc: 'silvani', rad: [['buff', 'self', 10, 10], ['buff', 'eWeak', -10, -10]], art: ['tree'], storia: 'È un albero. No. Aspetta.' }),
  C('stregarampicante', 2, 3, 'ombra', 'Strega dei Rampicanti', 2, 210, 210, { arc: 'silvani', rad: [['delay', 1], ['buff', 'eStrong', -20, -20]], art: ['robed', 'queen'], storia: 'La sua casa cresce. I visitatori restano.' }),
  C('lincefantasma', 2, 3, 'ombra', 'Lince dei Sussurri', 1, 170, 120, { kw: 'elusiva', arc: 'ladri', rad: [['buff', 'self', 20, 0]], art: ['cat'], storia: 'Quando la senti, sta già tornando a casa.' }),
  C('robin', 2, 3, 'aria', 'Principe dei Banditi Verdi', 2, 240, 190, { arc: 'ladri', open: [['discard', 1]], rad: [['draw', 1], ['self', 20]], art: ['knight', 'plume'], storia: 'Ruba ai ricchi. Dei poveri si occupa domani.' }),
  C('oberonte', 2, 4, 'aria', 'Re delle Fate Notturne', 2, 260, 250, { arc: 'fatati', rad: [['buff', 'eAll', -10, -20]], open: [['reseal', 'eWeak', 2]], art: ['robed', 'moon'], storia: 'Un suo capriccio dura cento anni. Un suo favore, un’ora.' }),
  C('morganae', 2, 5, 'ombra', 'Titanie, Regina dei Capricci', 2, 290, 310, { arc: 'fatati', open: [['bounce', 'eStrong']], rad: [['draw', 1]], art: ['robed', 'queen'], storia: 'Ha cambiato idea tre volte mentre leggevi il suo nome.' }),
  C('sussurro', 2, 6, 'ombra', 'Sussurro, Voce della Selva', 3, 360, 410, { arc: 'fatati', rad: [['buff', 'eAll', -30, -30], ['draw', 1]], art: ['ghost'], storia: 'Ti ha già convinto. Non te ne sei accorto.' }),
  R('scorciatoia', 2, 1, 'Sentiero Sbagliato', [['delay', 1], ['draw', 1]], { no: ['attacco'], art: ['sentiero'], storia: 'Il cartello era giusto. Il bosco no.' }),
  R('incantesimosonno', 2, 2, 'Ninnananna del Bosco', [['reseal', 'T', 2]], { need: 'enemy', no: ['attacco', 'evoca'], art: ['flower'], storia: 'Alla seconda strofa russava anche il drago.' }),
  R('labirintoverde', 2, 4, 'Labirinto di Siepi', [['reseal', 'eStrong', 2], ['radici'], ['draw', 1]], { no: ['attacco'], art: ['sentiero'], storia: 'Ha una sola uscita, e cambia idea.' }),
  I('sporeallucinanti', 2, 1, 'Spore Stordenti', 'open', [['buff', 'ctx', -50, -20]], { art: ['ghost'], storia: 'Vide tre lune, e le salutò tutte.' }),
  I('voceingannevole', 2, 3, 'Voce nel Bosco', 'attack', [['stop'], ['reseal', 'ctx', 1], ['draw', 1]], { art: ['eye'], storia: 'Era la voce di sua madre. Sua madre era a casa.' }),
  A('boscostregato', 2, 2, 'Bosco dei Sussurri', { el: ['ombra', 'aria'], f: 20, t: 20 }, [['radici']], { storia: 'Gli alberi parlano di te. Non è un complimento.' }),
  // Notte
  C('funghetto', 3, 1, 'terra', 'Funghetto Velenoso', 0, 60, 70, { arc: 'silvani', kw: 'veleno', art: ['jelly'], storia: 'È il più carino del bosco. Non per caso.' }),
  C('spiritello', 3, 1, 'ombra', 'Spirito del Ceppo', 0, 80, 90, { arc: 'fatati', rad: [['dmg', 10], ['heal', 10]], art: ['ghost'], storia: 'Era un albero. Non l’ha presa bene.' }),
  C('lupettobosco', 3, 1, 'ombra', 'Lupo del Folto', 1, 160, 120, { arc: 'branco', art: ['cat', 'wolf'], storia: 'Il buio tra gli alberi ha denti, e i denti sono suoi.' }),
  C('ragnobosco', 3, 1, 'ombra', 'Ragna dei Rami', 1, 120, 140, { arc: 'silvani', rad: [['buff', 'eWeak', -20, -10]], art: ['spider'], storia: 'Tesse da un albero all’altro, senza alcuna fretta.' }),
  C('becchinobosco', 3, 1, 'terra', 'Custode del Compost', 1, 110, 150, { arc: 'defunti', rad: [['heal', 20]], art: ['robed', 'oar'], storia: 'Dalla morte nascono ottimi pomodori.' }),
  C('lupamannara', 3, 2, 'ombra', 'Mannara della Selva', 1, 170, 120, { arc: 'branco', rad: [['buff', 'self', 20, 0]], art: ['cat', 'wolf'], storia: 'Di giorno raccoglie erbe. Di notte raccoglie erboristi.' }),
  C('scarabeonecro', 3, 2, 'terra', 'Scarabeo delle Carogne', 1, 130, 160, { arc: 'defunti', death: [['heal', 40]], rad: [['buff', 'self', 10, 10]], art: ['beetle'], storia: 'Il bosco è pulito grazie a lui. Non ringraziatelo da vicino.' }),
  C('troll', 3, 2, 'terra', 'Troll delle Paludi', 2, 210, 210, { arc: 'silvani', rad: [['buff', 'self', 20, 20]], art: ['golem'], storia: 'Il ponte è suo. Anche quello che non ha ancora costruito.' }),
  C('strigedelbosco', 3, 3, 'ombra', 'Strige del Tasso Nero', 2, 230, 210, { arc: 'defunti', kw: 'vampira', rad: [['dmg', 20]], art: ['owl'], storia: 'Un battito d’ali, un battito in meno.' }),
  C('mandragora', 3, 3, 'terra', 'Mandragora Urlante', 1, 130, 170, { arc: 'silvani', rad: [['dmg', 30]], death: [['dmg', 60]], art: ['tree'], storia: 'Lasciatela dov’è. Davvero.' }),
  C('alcenera', 3, 4, 'ombra', 'Alce del Bosco Morto', 2, 280, 250, { arc: 'branco', rad: [['buff', 'aAll', 20, 0], ['heal', 20]], art: ['horned', 'stag'], storia: 'Tra le sue corna si impigliano le anime distratte.' }),
  C('babamorta', 3, 5, 'ombra', 'Nonna Radicenera', 2, 290, 330, { arc: 'defunti', rad: [['dmg', 40], ['heal', 40]], art: ['robed', 'candle'], storia: 'Vi offre la cena. Non specifica il ruolo.' }),
  C('fenrisalva', 3, 6, 'ombra', 'Vargr, Fame dell’Inverno', 3, 440, 360, { arc: 'branco', kw: 'furia', rad: [['buff', 'aAll', 20, 20]], art: ['cat', 'alpha'], storia: 'Il bosco si addormenta quando lui comincia a camminare.' }),
  C('yggmorta', 3, 6, 'terra', 'Nidragora, l’Albero che Divora', 3, 340, 460, { arc: 'silvani', kw: 'guardia', rad: [['hit', 'eWeak', 220], ['heal', 60]], art: ['tree'], storia: 'Le sue radici hanno trovato tutti. Ora cercano voi.' }),
  R('concimefunebre', 3, 1, 'Concime Funebre', [['radici'], ['dmg', 20], ['heal', 20]], { art: ['urn'], storia: 'Niente si crea, niente si butta.' }),
  R('rimpianto', 3, 2, 'Patto col Bosco', [['self', 50], ['buff', 'aAll', 30, 30]], { art: ['thorns'], storia: 'Il bosco dà sempre. Poi passa a prendere.' }),
  R('nottedeilupi', 3, 4, 'Notte dei Lupi', [['revive', 2], ['temp', 'aAll', 40]], { no: ['insidie'], art: ['gnomon'], storia: 'Un ululato chiama. Gli altri rispondono, anche da sottoterra.' }),
  I('radicistrette', 3, 1, 'Stretta delle Radici', 'attack', [['buff', 'ctx', -30, -30]], { art: ['thorns'], storia: 'Non correre. Inciamperai.' }),
  I('sepolturaviva', 3, 3, 'Inghiottito dal Bosco', 'attack', [['hit', 'ctx', 200], ['heal', 40]], { art: ['tomb'], storia: 'La primavera dopo c’era un albero nuovo.' }),
  A('paludenera', 3, 2, 'Palude dei Fuochi Fatui', { el: ['ombra', 'terra'], f: 20, t: 20 }, [['buff', 'T', -10, -20]], { need: 'enemy', storia: 'Seguite le luci, se avete finito di vivere.' })
  ]),
  ...serie(9, [
  // Alba
  C('gerboa', 0, 1, 'terra', 'Gerboa dell’Oasi', 0, 90, 110, { arc: 'miraggi', mir: [['heal', 80], ['tick', 1]], art: ['hare'], storia: 'Salta via prima che tu finisca di dire “che carino”.' }),
  C('ibis', 0, 1, 'aria', 'Ibis Scriba', 0, 90, 80, { arc: 'dinastia', mir: [['draw', 1]], art: ['heron'], storia: 'Annota tutto. Anche quello che non è ancora successo.' }),
  C('acquaiola', 0, 1, 'acqua', 'Portatrice d’Acqua', 1, 110, 160, { arc: 'custodi', open: [['heal', 30]], mir: [['heal', 40]], art: ['robed', 'scale'], storia: 'Nel deserto è più ricca di un re.' }),
  C('obeliscoguardia', 0, 1, 'terra', 'Obelisco Vigilante', 1, 100, 210, { kw: 'guardia', arc: 'dinastia', art: ['golem'], storia: 'Ha imparato a stare fermo da chi l’ha scolpito.' }),
  C('cammelliere', 0, 1, 'luce', 'Cammelliere del Mattino', 1, 140, 150, { arc: 'miraggi', mir: [['tick', 1]], art: ['horse'], storia: 'Il cammello conosce la strada. Lui conosce il cammello.' }),
  C('erborista', 0, 2, 'terra', 'Speziale della Carovana', 1, 140, 160, { arc: 'custodi', open: [['bounce', 'aWeak'], ['heal', 40]], art: ['robed', 'candle'], storia: 'Ha una polvere per tutto. Per la sete, due.' }),
  C('gruomira', 0, 2, 'aria', 'Fenicottero del Miraggio', 1, 140, 150, { arc: 'miraggi', mir: [['heal', 60], ['draw', 1]], art: ['heron'], storia: 'È reale solo dalla vita in giù.' }),
  C('leonessaoasi', 0, 2, 'luce', 'Leonessa dell’Oasi', 2, 210, 240, { kw: 'guardia', arc: 'custodi', mir: [['shield', 'aAll']], art: ['lion'], storia: 'Beve per ultima. Nessuno le ha mai chiesto perché.' }),
  C('danzatricevento', 0, 3, 'aria', 'Danzatrice del Khamsin', 1, 170, 180, { arc: 'miraggi', mir: [['buff', 'aAll', 20, 20]], art: ['robed', 'mermaid'], storia: 'Il vento la segue, e mai il contrario.' }),
  C('sacerdotesole', 0, 3, 'luce', 'Sacerdote del Sole Nascente', 2, 220, 250, { arc: 'dinastia', open: [['bounce', 'aWeak'], ['heal', 80]], art: ['robed', 'sun'], storia: 'Ogni mattina ringrazia il sole. Ogni mattina il sole risponde.' }),
  C('sfingebianca', 0, 4, 'luce', 'Sfinge dell’Alba', 2, 240, 300, { kw: 'guardia', arc: 'dinastia', mir: [['heal', 100], ['draw', 1]], art: ['lion', 'crown'], storia: 'Fa una sola domanda. La risposta è sempre “domani”.' }),
  C('ramose', 0, 5, 'luce', 'Amonet, Faraone dell’Aurora', 2, 290, 350, { arc: 'dinastia', open: [['heal', 60]], mir: [['buff', 'aAll', 30, 30], ['heal', 100]], art: ['robed', 'queen'], storia: 'Muore ogni sera, regna ogni mattina.' }),
  C('nefer', 0, 6, 'luce', 'Nefer, l’Eterna Oasi', 3, 360, 440, { arc: 'custodi', start: [['heal', 60]], mir: [['heal', 200], ['shield', 'aAll'], ['draw', 1]], art: ['robed', 'mermaid'], storia: 'Mille carovane l’hanno cercata. Lei ne ha salvate mille e una.' }),
  C('bennu', 0, 6, 'fuoco', 'Bennu, l’Uccello del Ritorno', 3, 380, 410, { arc: 'stormo', kw: 'elusiva', death: [['selfhand']], mir: [['heal', 100], ['buff', 'aAll', 20, 20]], art: ['bird', 'plumes'], storia: 'Non conta le sue vite. Ha perso il conto alla millesima.' }),
  R('soffiodeserto', 0, 1, 'Soffio del Deserto', [['bounce', 'T'], ['heal', 60]], { need: 'ally', art: ['colomba'], storia: 'Un attimo prima era lì.' }),
  R('offertaoasi', 0, 2, 'Dono dell’Oasi', [['draw', 2]], { no: ['attacco'], art: ['chalice'], storia: 'Bevi piano. Non tornerà.' }),
  R('bibliotecasabbia', 0, 4, 'Biblioteca Sepolta', [['bounce', 'T'], ['draw', 2], ['extra']], { need: 'ally', no: ['attacco'], art: ['libro'], storia: 'Ogni libro è asciutto, e nessuno è finito.' }),
  I('muraglia', 0, 1, 'Muro di Sabbia', 'attack', [['buff', 'ctx', -40, 0], ['heal', 20]], { art: ['wave'], storia: 'Alto dieci uomini, e arrabbiato come undici.' }),
  I('falsaoasi', 0, 3, 'Falsa Oasi', 'attack', [['stop'], ['heal', 60]], { art: ['mirror'], storia: 'Aveva una sete tale che bevve lo stesso.' }),
  A('oasi', 0, 2, 'Oasi delle Palme', { el: ['acqua', 'luce'], f: 10, t: 30 }, [['heal', 40]], { storia: 'L’unico posto del deserto dove si sussurra.' }),
  // Zenit
  C('lucertolasole', 1, 1, 'fuoco', 'Lucertola Fulminea', 0, 120, 80, { arc: 'braci', mir: [['dmg', 40]], art: ['gecko'], storia: 'Corre su due zampe, perché le altre due scottano.' }),
  C('predonesabbia', 1, 1, 'fuoco', 'Razziatore delle Dune', 1, 160, 130, { arc: 'legione', mir: [['dmg', 40]], art: ['knight', 'plume'], storia: 'Arriva col vento, e se ne va con le tende.' }),
  C('scarabeofuoco', 1, 1, 'fuoco', 'Scarabeo del Mezzodì', 0, 100, 80, { arc: 'dinastia', mir: [['temp', 'aAll', 30]], art: ['beetle'], storia: 'Spinge il sole un pezzetto alla volta.' }),
  C('fabbroarmi', 1, 1, 'terra', 'Lottatrice delle Carovane', 1, 150, 140, { arc: 'legione', art: ['knight', 'plume'], storia: 'Scorta mercanti. Li scorta anche da se stessi.' }),
  C('marinaiodune', 1, 1, 'aria', 'Marinaio delle Dune', 1, 150, 130, { arc: 'miraggi', mir: [['draw', 1]], art: ['robed', 'oar'], storia: 'La sua nave ha le ruote, e la sua sete non ha fondo.' }),
  C('incantaserpenti', 1, 2, 'fuoco', 'Incantatrice di Serpenti', 1, 160, 140, { arc: 'braci', open: [['bounce', 'aWeak'], ['dmg', 50]], art: ['robed', 'sun'], storia: 'Il serpente è il più onesto dei due.' }),
  C('carroguerra', 1, 2, 'terra', 'Carro da Guerra', 2, 260, 180, { arc: 'legione', mir: [['dmg', 60]], art: ['horse'], storia: 'Due cavalli, due arcieri, nessun freno.' }),
  C('scorpionere', 1, 2, 'fuoco', 'Scorpione delle Fornaci', 1, 170, 140, { arc: 'braci', mir: [['hit', 'eWeak', 150]], art: ['scorpion'], storia: 'La sua ombra punge quasi quanto lui.' }),
  C('djinnfuoco', 1, 3, 'fuoco', 'Ifrit della Lampada', 2, 280, 180, { arc: 'miraggi', mir: [['dmg', 100]], art: ['volcano'], storia: 'Esaudisce tre desideri. I suoi.' }),
  C('regineamazzoni', 1, 3, 'terra', 'Capitana delle Sabbie Rosse', 1, 190, 150, { arc: 'legione', atk: [['temp', 'self', 30]], mir: [['temp', 'aAll', 50]], art: ['knight', 'plume'], storia: 'Ha perso una battaglia sola, e l’ha rifatta.' }),
  C('monteone', 1, 3, 'terra', 'Ariete delle Sabbie Roventi', 2, 290, 210, { arc: 'braci', atk: [['dmg', 20]], mir: [['dmg', 40], ['tick', 1]], art: ['horned', 'ram'], storia: 'Il suo vello è sabbia che ha deciso di arrabbiarsi.' }),
  C('leonesabbia', 1, 4, 'fuoco', 'Leone di Sabbia', 2, 320, 210, { arc: 'braci', death: [['selfhand']], mir: [['dmg', 60]], art: ['lion'], storia: 'Lo disperdi. Si ricompone. Si è offeso.' }),
  C('sekhmira', 1, 5, 'fuoco', 'Sekhara, Ira del Sole', 2, 360, 280, { arc: 'dinastia', kw: 'furia', mir: [['hit', 'eAll', 200], ['dmg', 40]], art: ['lion', 'crown'], storia: 'Il sole l’ha mandata a dare un avvertimento. Lei ha frainteso.' }),
  C('apofis', 1, 6, 'fuoco', 'Azhar, Serpente del Mezzogiorno', 3, 450, 350, { arc: 'braci', open: [['bounce', 'aWeak'], ['hit', 'eStrong', 350]], mir: [['dmg', 150]], art: ['cobra'], storia: 'È lungo quanto l’orizzonte. Quello che chiamavi duna respira.' }),
  R('tempestasabbia', 1, 1, 'Tempesta di Sabbia', [['buff', 'eAll', -10, -20], ['dmg', 20]], { art: ['wave'], storia: 'Chiudi gli occhi, la bocca e, se puoi, il regno.' }),
  R('scambiocarovana', 1, 2, 'Baratto Violento', [['bounce', 'T'], ['dmg', 80]], { need: 'ally', art: ['forziere'], storia: 'Trattativa breve, ricevuta scritta col sangue.' }),
  R('solespietato', 1, 4, 'Sole Spietato', [['buff', 'eAll', -30, -50], ['dmg', 60]], { no: ['evoca'], art: ['sunburst'], storia: 'A quell’ora anche le ombre cercavano ombra.' }),
  I('sabbiemobili', 1, 1, 'Sabbie Mobili', 'attack', [['buff', 'ctx', -40, -30]], { art: ['whirl'], storia: 'Più ti agiti, più ti vuole bene.' }),
  I('dardifuoco', 1, 3, 'Dardi della Piramide', 'attack', [['hit', 'ctx', 150], ['dmg', 40]], { art: ['dagger'], storia: 'La terza mattonella, dicevano. Era la quarta.' }),
  A('piramide', 1, 2, 'Piramide del Solleone', { el: ['fuoco', 'terra'], f: 30, t: 10 }, [['temp', 'T', 40]], { need: 'ally', storia: 'A mezzogiorno la punta tocca il sole.' }),
  // Vespro
  C('gattotempio', 2, 1, 'ombra', 'Gatto del Tempio', 0, 70, 80, { arc: 'ladri', mir: [['draw', 1]], art: ['cat'], storia: 'Lo adorano. Lui la trova una cosa normale.' }),
  C('scimmiabazar', 2, 1, 'aria', 'Monello del Bazar', 0, 90, 70, { arc: 'ladri', mir: [['discard', 1]], art: ['puppet'], storia: 'Il venditore insegue lui. Suo fratello svuota il banco.' }),
  C('venditoretappeti', 2, 1, 'aria', 'Mercante di Tappeti Volanti', 1, 130, 150, { arc: 'miraggi', mir: [['bounce', 'eWeak']], art: ['robed', 'tophat'], storia: 'Garantiti fino al primo temporale.' }),
  C('fatamira', 2, 1, 'acqua', 'Miraggio Danzante', 1, 140, 140, { arc: 'miraggi', open: [['bounce', 'aWeak']], art: ['robed', 'mermaid'], storia: 'Balla per chi ha sete, e nessuno le lascia mance.' }),
  C('ombrarazziatore', 2, 1, 'ombra', 'Ombra della Duna', 1, 150, 140, { arc: 'ladri', art: ['robed', 'moon'], storia: 'La duna ne proietta due. Una è di troppo.' }),
  C('genietto', 2, 2, 'aria', 'Genio della Bottiglia', 1, 140, 140, { arc: 'miraggi', mir: [['draw', 1], ['buff', 'eStrong', -30, -30]], art: ['ghost'], storia: 'Bottiglia piccola, contratto lungo.' }),
  C('contrabspezie', 2, 2, 'ombra', 'Trafficante di Spezie', 1, 160, 150, { arc: 'ladri', open: [['bounce', 'aWeak'], ['draw', 1]], art: ['robed', 'tophat'], storia: 'Zafferano fuori, segreti dentro.' }),
  C('sciacallodorato', 2, 2, 'ombra', 'Volpe del Deserto Viola', 2, 220, 200, { kw: 'elusiva', arc: 'miraggi', mir: [['discard', 1]], art: ['cat', 'fox'], storia: 'Lascia sempre orme che tornano indietro.' }),
  C('illusionistad', 2, 3, 'aria', 'Maestra dei Miraggi', 1, 170, 160, { arc: 'miraggi', open: [['bounce', 'aWeak']], mir: [['bounce', 'eStrong']], art: ['robed', 'mermaid'], storia: 'Ha costruito una città intera. Affitti bassi, muri assenti.' }),
  C('visircorte', 2, 3, 'ombra', 'Visir delle Mille Trame', 2, 240, 250, { arc: 'ladri', open: [['delay', 1]], mir: [['discard', 1], ['draw', 1]], art: ['robed', 'tophat'], storia: 'Consiglia il sultano. Il sultano non ricorda di averlo assunto.' }),
  C('sfingeviola', 2, 4, 'aria', 'Lamia degli Specchi', 2, 270, 250, { arc: 'compagnia', mir: [['reseal', 'eStrong', 3], ['draw', 1]], art: ['cobra'], storia: 'Ogni specchio ti mostra lei. Lei ti mostra la porta.' }),
  C('scheraza', 2, 5, 'aria', 'Sherade, Mille e Un Inganno', 2, 290, 320, { arc: 'miraggi', open: [['bounce', 'aWeak'], ['draw', 1]], mir: [['reseal', 'eStrong', 2], ['draw', 1]], art: ['robed', 'queen'], storia: 'Il finale arriva domani. Domani, dice, è un’altra storia.' }),
  C('fatamorg', 2, 6, 'acqua', 'Fata Morgana', 3, 360, 410, { arc: 'miraggi', kw: 'elusiva', open: [['bounce', 'aWeak']], mir: [['bounce', 'eStrong'], ['discard', 1], ['draw', 1]], art: ['robed', 'moon'], storia: 'Non è mai esistita. Eppure eccovi qui, a cercarla.' }),
  C('ladrotesori', 2, 6, 'ombra', 'Zahir, Re dei Quaranta', 3, 400, 370, { arc: 'ladri', atk: [['discard', 1]], mir: [['draw', 2], ['dmg', 60]], art: ['knight', 'plume'], storia: 'Conosce la parola che apre ogni porta. È “permesso”.' }),
  R('svanire', 2, 1, 'Svanire nella Sabbia', [['bounce', 'T'], ['draw', 1]], { need: 'ally', art: ['sentiero'], storia: 'Non è fuggito. Ha smesso di essere visto.' }),
  R('miraggiocollettivo', 2, 2, 'Abbaglio Collettivo', [['buff', 'eAll', -30, -30], ['draw', 1]], { no: ['attacco'], art: ['mirror'], storia: 'Videro tutti il mare. Portarono anche i remi.' }),
  R('cittaperduta', 2, 4, 'La Città che Non C’è', [['bounce', 'eStrong'], ['bounce', 'T'], ['draw', 1]], { need: 'ally', no: ['attacco'], art: ['door'], storia: 'Sulla mappa c’è. Sulla sabbia dipende.' }),
  I('tappetoscivoloso', 2, 1, 'Tappeto Ribelle', 'attack', [['buff', 'ctx', -30, -20], ['heal', 10]], { art: ['wave'], storia: 'Non gli piaceva essere calpestato. Ora si sa.' }),
  I('specchiocalore', 2, 3, 'Aria Tremolante', 'attack', [['stop'], ['bounce', 'ctx']], { art: ['mirror'], storia: 'Colpì l’aria. L’aria fece un inchino.' }),
  A('bazar', 2, 2, 'Bazar del Crepuscolo', { el: ['aria', 'ombra'], f: 20, t: 20 }, [['buff', 'eWeak', -20, -20]], { storia: 'Si vende tutto. Soprattutto ciò che era già tuo.' }),
  // Notte
  C('mummietta', 3, 1, 'terra', 'Mummia Pasticciona', 0, 90, 110, { arc: 'dinastia', mir: [['heal', 30], ['dmg', 20]], art: ['skull'], storia: 'Si srotola a metà delle frasi.' }),
  C('cornacchiad', 3, 1, 'aria', 'Avvoltoio delle Rovine', 0, 100, 70, { arc: 'defunti', mir: [['dmg', 40]], art: ['bird', 'crow'], storia: 'Gira in tondo. È il suo modo di fare la fila.' }),
  C('scarabeonero', 3, 1, 'ombra', 'Scarabeo dei Sepolcri', 1, 130, 150, { arc: 'automi', mir: [['tick', 1], ['heal', 20]], art: ['beetle'], storia: 'Un ingranaggio, sei zampe, tremila anni di garanzia.' }),
  C('sciacallonero', 3, 1, 'ombra', 'Sciacallo della Necropoli', 1, 160, 130, { arc: 'branco', mir: [['hit', 'eWeak', 120]], art: ['cat', 'wolf'], storia: 'Non scava per fame. Scava per curiosità.' }),
  C('beduinomorto', 3, 1, 'terra', 'Carovaniere Disseccato', 1, 140, 150, { arc: 'defunti', art: ['robed', 'oar'], storia: 'È partito con sei borracce. Mancava solo la settima.' }),
  C('ushabti', 3, 2, 'terra', 'Servitore d’Argilla', 1, 130, 170, { arc: 'dinastia', open: [['bounce', 'aWeak'], ['tick', 1]], art: ['golem'], storia: 'Fu sepolto per obbedire. Nessuno gli ha detto che può smettere.' }),
  C('tessitricebende', 3, 2, 'ombra', 'Imbalsamatrice', 1, 140, 150, { arc: 'dinastia', mir: [['revive', 1]], art: ['robed', 'scale'], storia: 'Lavora bene. Finora nessun reclamo.' }),
  C('cobrare', 3, 2, 'ombra', 'Cobra del Sarcofago', 1, 100, 160, { arc: 'dinastia', kw: 'veleno', mir: [['hit', 'eWeak', 130]], art: ['cobra'], storia: 'È compreso nel prezzo della tomba.' }),
  C('faraonemorto', 3, 3, 'ombra', 'Faraone Dimenticato', 2, 240, 250, { arc: 'dinastia', mir: [['revive', 2]], art: ['knight', 'hollow'], storia: 'Hanno cancellato il suo nome. Lui ricorda i loro.' }),
  C('anubita', 3, 3, 'ombra', 'Pesatore di Cuori', 2, 240, 220, { arc: 'dinastia', open: [['hit', 'eWeak', 160]], mir: [['dmg', 40], ['heal', 40]], art: ['cat', 'wolf'], storia: 'La bilancia non mente. Lui, ogni tanto, ci soffia sopra.' }),
  C('barcasolare', 3, 3, 'acqua', 'Barca dei Sospiri', 2, 210, 260, { arc: 'ciurma', open: [['bounce', 'aWeak']], death: [['draw', 1], ['heal', 40]], art: ['whale'], storia: 'Porta le anime al tramonto. Il ritorno è a nuoto.' }),
  C('devoratrice', 3, 4, 'ombra', 'Divoratrice di Anime', 2, 300, 240, { arc: 'defunti', kw: 'vampira', mir: [['kill', 'eWeak']], art: ['boar'], storia: 'Aspetta sotto la bilancia. Spera sempre nel peggio.' }),
  C('nefti', 3, 5, 'ombra', 'Neftara, Signora dei Sepolcri', 2, 300, 330, { arc: 'dinastia', open: [['revive', 1]], mir: [['revive', 2], ['heal', 60]], art: ['robed', 'queen'], storia: 'Conosce ogni morto per nome. E loro, il suo passo.' }),
  C('setekh', 3, 6, 'ombra', 'Setekh, Tempesta dei Morti', 3, 420, 390, { arc: 'dinastia', open: [['bounce', 'aWeak'], ['dmg', 40]], mir: [['kill', 'eStrong'], ['heal', 80]], art: ['cat', 'alpha'], storia: 'Il deserto non era un deserto, prima di lui.' }),
  R('ritonecropoli', 3, 1, 'Rito delle Bende', [['bounce', 'T'], ['dmg', 20]], { need: 'ally', art: ['tomb'], storia: 'Tre giri a destra, un nodo, e a domani.' }),
  R('maledizionefaraone', 3, 2, 'Maledizione del Faraone', [['buff', 'T', -60, -60], ['dmg', 20]], { need: 'enemy', art: ['scroll'], storia: 'C’era un cartello. Era in geroglifico.' }),
  R('librodeimorti', 3, 4, 'Libro dei Ritorni', [['revive', 3], ['draw', 1]], { no: ['attacco'], art: ['libro'], storia: 'L’ultima pagina rimanda alla prima.' }),
  I('trappolatomba', 3, 1, 'Lastra Mobile', 'open', [['buff', 'ctx', -30, -50]], { art: ['tomb'], storia: 'Cliccò. Non era un buon segno.' }),
  I('sarcofago', 3, 3, 'Sarcofago Vuoto', 'attack', [['stop'], ['hit', 'ctx', 140]], { art: ['tomb'], storia: 'Vuoto, ma non per molto.' }),
  A('necropoli', 3, 2, 'Necropoli delle Sabbie', { el: ['ombra', 'terra'], f: 20, t: 20 }, [['self', 20], ['draw', 1]], { storia: 'Mille porte, tutte chiuse da dentro.' })
  ])
];
const STORIE = {
  lepre: 'Dove posa le zampe, l’erba si rialza.',
  allodola: 'Il suo canto precede sempre l’esercito.',
  custode: 'Nessuno ha mai varcato la soglia senza il suo consenso.',
  ariete: 'Le sue corna hanno aperto la prima porta di Alba.',
  monaca: 'Prega in piedi, rivolta a oriente.',
  cervo: 'Tra i suoi palchi la notte finisce prima.',
  germoglio: 'Ha radici più antiche delle quattro Case.',
  solenne: 'Quando spiega le ali, il mondo ricomincia.',
  gallo: 'Una sola nota basta a richiamare il sole.',
  brina: 'Il gelo protegge ciò che ama.',
  rovi: 'La luce sa difendersi.',
  promessa: 'Ogni caduta prepara un risveglio.',
  vipera: 'Trasparente al sole, letale nell’ombra.',
  galletto: 'Arde per intero, una volta soltanto.',
  fante: 'Marcia nell’ora in cui nessuno proietta ombra.',
  scorpione: 'Conserva nella coda il calore di cento estati.',
  leone: 'Il suo ruggito è il segnale dell’assalto.',
  fenice: 'Le ceneri non la trattengono mai a lungo.',
  toro: 'La terra si fende al suo passaggio.',
  ignazar: 'Ha regnato un solo giorno, e quel giorno non è mai finito.',
  colpo: 'Il cielo colpisce senza preavviso.',
  fuoco: 'Per un’ora soltanto, ogni lama è una fiamma.',
  riflesso: 'Chi colpisce la luce ne viene accecato.',
  miraggio: 'Credeva di essere arrivato all’oasi.',
  gatto: 'Conosce ogni passaggio sopra la città.',
  volpe: 'Ruba soltanto ciò che nessuno può ricomprare.',
  marionetta: 'Nessuno la muove. Eppure danza.',
  falena: 'Segue l’ultima luce rimasta accesa.',
  mercante: 'Ogni ombra ha un prezzo. Lui li conosce tutti.',
  polpo: 'Ciò che afferra, la corrente lo riporta indietro.',
  corvo: 'Custodisce i nomi che altri vorrebbero dimenticare.',
  zefira: 'Ha promesso al sole che il suo tramonto sarebbe stato eterno.',
  spinta: 'Chi possiede la lancetta possiede l’istante.',
  maschere: 'Al ballo del crepuscolo nessuno esce com’era entrato.',
  porta: 'Ogni uscita riconduce all’ingresso.',
  contrattempo: 'Un istante di ritardo può decidere una guerra.',
  topo: 'Abita dove il silenzio è più profondo.',
  civetta: 'Non vede il presente. Le basta il futuro.',
  lupo: 'Caccia nelle notti che nessun calendario registra.',
  ragno: 'La sua tela si avverte solo quando è tardi.',
  vedova: 'Ogni candela spenta le restituisce un anno.',
  cavaliere: 'L’armatura ricorda ancora il giuramento.',
  balena: 'Le stelle sul fondo del mare sono i suoi occhi.',
  nerezza: 'Dove passa, il cielo dimentica il sole.',
  rintocco: 'Quando suona, qualcuno è già stato scelto.',
  cenere: 'Il fuoco spento conserva la forma di ciò che ha amato.',
  fossa: 'È stata scavata per chi attacca per primo.',
  vendetta: 'Passa di mano in mano finché il debito non è saldato.',
  ape: 'Un solo volo risveglia un intero giardino.',
  chiocciola: 'Porta sul dorso la campana del primo monastero.',
  airone: 'Attende immobile l’ora che gli appartiene.',
  aurelia: 'La sua voce ha destato le prime creature del mondo.',
  rugiada: 'Nessuno resta assetato alla corte di Alba.',
  guscio: 'Fragile soltanto in apparenza.',
  geco: 'Una scintilla sulla parete, poi l’incendio.',
  cinghiale: 'Non conosce la ritirata.',
  tigre: 'Le dune cambiano forma dove ha cacciato.',
  vulcana: 'Ha forgiato il sole colpo dopo colpo.',
  scintille: 'Prima la luce, poi il silenzio.',
  polvere: 'Ogni caduto lascia dietro di sé una miccia accesa.',
  rana: 'La voce che senti alle spalle è la sua.',
  pipistrello: 'Ascolta i segreti e li consegna al miglior offerente.',
  pavone: 'Chi lo osserva abbassa le armi senza saperlo.',
  sibillo: 'Ha già vissuto questa partita otto volte.',
  lanterna: 'Illumina la strada sbagliata.',
  minuti: 'Sottratti uno alla volta, nessuno se ne accorge.',
  ossolino: 'Ha giurato fedeltà oltre l’ultimo respiro.',
  medusa: 'La sua luce si nutre di ciò che spegne.',
  traghettatore: 'Non chiede il nome a chi riporta indietro.',
  ombrano: 'Quando ulula, anche le altre ombre si inginocchiano.',
  nebbia: 'Molti vi sono entrati. Se ne sente ancora la voce.',
  patto: 'Firmato al buio, riscosso all’alba.',
  stella: 'Caduta dal cielo, accolta dal mare.',
  tartaruga: 'Un porto intero riposa sul suo guscio.',
  cavalluccio: 'Nessuna corrente ha mai fermato i suoi dispacci.',
  marisol: 'Le onde si calmano al suono del suo nome.',
  onda: 'Il mare sa anche essere clemente.',
  perla: 'Per averla sono affondate tre flotte.',
  granchio: 'Difende la secca come fosse un regno.',
  spadaccino: 'La prima lama della flotta di Zenit.',
  aragosta: 'Porta la corona e la difende con entrambe le chele.',
  ramiro: 'Nelle sue fauci il mare ribolle.',
  mina: 'Attende da una guerra che nessuno ricorda.',
  maremoto: 'Quella notte l’orizzonte bruciò fino all’alba.',
  calamaro: 'Riscrive la battaglia mentre viene combattuta.',
  sirena: 'Il suo canto toglie forza alle mani.',
  murena: 'Esige un tributo da chiunque attraversi il relitto.',
  calipsa: 'Ogni nave perduta appartiene alla sua corte.',
  bottiglia: 'Una notizia per te, una perdita per qualcun altro.',
  gorgo: 'Il mare restituisce soltanto ciò che non gli serve.',
  lanternaio: 'Nell’abisso ogni luce è un’esca.',
  mozzo: 'Il suo turno di guardia non è mai terminato.',
  razza: 'Scivola tra le difese come un’ombra sull’acqua.',
  abissio: 'Non è mai emerso per intero.',
  ancora: 'Ciò che era trattenuto sul fondo ora risale.',
  relitto: 'Gli annegati rispondono ancora all’appello.',
  ballerina: 'A ogni giro di molla i suoi passi si fanno più sicuri.',
  passerotto: 'Il suo ultimo battito è un dono.',
  dondolo: 'Nato come giocattolo, addestrato alla guerra.',
  celeste: 'Regola il cuore del re ogni mattina, all’alba.',
  sveglia: 'Nessuno dorme quando cade un compagno.',
  olio: 'Una sola goccia e il metallo torna giovane.',
  scarabeo: 'Piccolo, preciso, instancabile.',
  soldatino: 'Il passo è breve, la disciplina assoluta.',
  rinoceronte: 'A ogni turno la pressione aumenta.',
  ferragosto: 'La fornace nel suo petto non si è mai spenta.',
  pressione: 'Quando la valvola cede, è già tardi.',
  scatola: 'La molla è carica dal giorno in cui fu chiusa.',
  cucu: 'Annuncia sempre l’ora sbagliata.',
  chiavetta: 'Finché la chiave gira, continua a crescere.',
  prestigiatore: 'Il trucco è inciso negli ingranaggi.',
  scacco: 'Ha previsto la tua mossa tre turni fa.',
  ingranaggio: 'Basta un dente mancante per fermare un esercito.',
  contrario: 'Ciò che era forte ora si consuma.',
  gufo: 'Sorveglia la torre da quando fu fusa.',
  becchino: 'Trae calore da ciò che sotterra.',
  meccanica: 'Fili d’acciaio, veleno d’argento vivo.',
  orazero: 'Quando le lancette si fermeranno, resterà soltanto lui.',
  pendolo: 'A ogni oscillazione, una vita in meno.',
  ghigliottina: 'La sentenza era scritta prima dell’attacco.',
  chiostro: 'Qui il primo raggio si ferma a riposare.',
  fucina: 'Il suo fuoco non conosce tramonto.',
  teatro: 'Il sipario cala, ma lo spettacolo continua.',
  cripta: 'Ogni fiamma veglia un nome dimenticato.',
  sentinella: 'Non lascia il suo posto dal giorno in cui fu scolpita.',
  quercia: 'Sotto i suoi rami si giura una volta sola.',
  elianto: 'Dove poggia lo zoccolo, la terra gli appartiene.',
  marcia: 'Si dorme un’altra notte. Stanotte si cammina.',
  tregua: 'Per un giorno, le spade fanno ombra ai fiori.',
  azzardo: 'Una sola mossa, e nessuna via di ritorno.',
  saccheggio: 'Prima le porte, poi le casse, poi il silenzio.',
  doppiogioco: 'Ha giurato fedeltà a entrambi, con la stessa mano.',
  sospensione: 'La sabbia si fermò a metà della caduta.',
  esodo: 'Partirono in cento, seguendo una sola lanterna.',
  proibito: 'L’ultima pagina è stata strappata per un motivo.',
  vessillo: 'Finché sventola, nessuno arretra.',
  giardino: 'Le sue radici affondano nel cielo.',
  santuario: 'La luce che lo abita non proietta ombre.',
  brace: 'Dorme nel fuoco e si sveglia affamata.',
  gladiatore: 'Ha vinto cento duelli e ne ricorda ogni volto.',
  tauron: 'Il Colosseo trema quando entra in campo.',
  sisma: 'Nessun regno è più solido della terra che lo sostiene.',
  caldera: 'Sotto la crosta, il giorno continua ad ardere.',
  colosseo: 'Chi vi entra combatte. Chi vince resta.',
  gabbiano: 'Porta notizie dalle terre che cambiano padrone.',
  arlecchino: 'Danza dove il vento lo conduce, e colpisce.',
  eolia: 'Le tempeste attendono un suo cenno.',
  editto: 'Firmato al tramonto, valido per sempre.',
  picco: 'Lassù anche il tempo rallenta.',
  torre: 'I suoi rintocchi si sentono in ogni regno.',
  cornacchia: 'Si posa soltanto dove è già finita.',
  sepolcro: 'La sua veglia è cominciata prima della tomba.',
  moros: 'Custodisce i re che ha divorato.',
  imboscata: 'Li aspettavano da ore.',
  scogliera: 'Il mare la reclama a ogni marea.',
  abisso: 'Vi siede chi non teme il silenzio.'
};
// Il testo di ogni carta si ricava dai suoi effetti: stesse parole per le stesse regole, sempre allineate al motore.
const CHI = { aAll: ['le tue creature risvegliate', 1], eAll: ['le creature nemiche risvegliate', 1], eWeak: ['la creatura nemica con il Vigore più basso'], eStrong: ['la creatura nemica più forte'], aWeak: ['la tua altra creatura risvegliata con il Vigore più basso'], self: ['questa creatura'] };
const n1 = (n, uno, molti) => `${n} ${n === 1 ? uno : molti}`;
const CLAUSOLE = {
  heal: n => `recuperi ${n} punti Vita`, dmg: n => `infliggi ${n} danni al rivale`, self: n => `perdi ${n} punti Vita`, draw: n => `peschi ${n1(n, 'carta', 'carte')}`,
  discard: n => `il rivale scarta ${n1(n, 'carta', 'carte')} a caso`, tick: n => `le tue creature in viaggio perdono ${n1(n, 'rintocco', 'rintocchi')}`, delay: n => `le creature nemiche in viaggio ottengono ${n1(n, 'rintocco', 'rintocchi')}`,
  sfratta: () => 'l’arena attiva viene distrutta', conquista: () => 'prendi il controllo dell’arena attiva', ancora: () => 'la tua combattente può attaccare un’altra volta in questo turno',
  svela: () => 'le tue creature coperte vengono scoperte', copri: a => a === 'self' ? 'questa creatura, se è nella retrovia, torna coperta' : 'le tue creature risvegliate nella retrovia tornano coperte',
  radici: () => 'attivi le Radici delle tue creature risvegliate',
  extra: () => 'puoi evocare un’altra creatura in questo turno',
  hour: h => `la meridiana si sposta su ${CASE[h].nome}`, push: n => `la meridiana avanza di ${n1(n, 'ora', 'ore')}`, stop: () => 'annulli l’attacco', selfhand: () => 'questa creatura torna nella tua mano',
  revive: r => `la tua creatura più forte nel cimitero, con viaggio ${r} o inferiore, torna in campo risvegliata`
};
// Quando scatta ogni effetto di una creatura, nell'ordine in cui compare sulla carta. "quando" sta tra parentesi accanto al nome dell'effetto
const ARRIVA = ['l’Alba', 'lo Zenit', 'il Vespro', 'la Notte'];
const SCATTI = {
  open: ['Risveglio', () => 'appena si risveglia'], hora: ['Richiamo', c => `quando arriva ${ARRIVA[c.casa]}`], ombra: ['Marea', () => 'a ogni cambio d’ora'],
  start: ['Carica', () => 'all’inizio del tuo turno'], dom: ['Dominio', () => 'all’inizio del tuo turno, se l’arena è tua'], masc: ['Maschera', () => 'quando era coperta e viene scoperta'],
  cong: ['Congiunzione', () => 'quando formi una Costellazione'], rad: ['Radici', () => 'alla fine del tuo turno, se non ha attaccato'], mir: ['Miraggio', () => 'quando torna in mano o viene offerta'],
  atk: ['Quando attacca', () => 'prima dello scontro'], death: ['Quando viene distrutta']
};
function descrivi(c) {
  let serve = c.need;
  const chi = (t, scelta) => t === 'ctx' ? [c.when === 'attack' ? 'l’attaccante' : 'quella creatura'] : t === 'T' ? [scelta ? { ally: 'una tua creatura risvegliata', enemy: 'una creatura nemica risvegliata', sigillata: 'una tua creatura in viaggio', nemsig: 'una creatura nemica in viaggio' }[serve] : ''] : CHI[t];
  const valori = (f, t) => f < 0 || t < 0 ? [f && `${-f} Forza`, t && `${-t} Vigore`] : [f && `+${f} Forza`, t && `+${t} Vigore`];
  const su = t => t[0].toUpperCase() + t.slice(1), frasi = lista => {
    const v = []; let prima = null;
    for (const [op, a, b, d] of lista) {
      if (CLAUSOLE[op] && a !== 'T') { v.push(CLAUSOLE[op](a)); prima = null; continue }
      const [s, pl] = chi(a, true), verbo = (x, y) => pl ? y : x; let t;
      if (op === 'buff') t = `${s} ${b < 0 || d < 0 ? verbo('perde', 'perdono') : verbo('ottiene', 'ottengono')} ${valori(b, d).filter(Boolean).join(' e ')}`;
      if (op === 'tick') t = `${s} perde ${n1(b, 'rintocco', 'rintocchi')}`;
      if (op === 'delay') t = `${s} ottiene ${n1(b, 'rintocco', 'rintocchi')}`;
      if (op === 'temp') t = `${s} ${verbo('ottiene', 'ottengono')} +${b} Forza fino alla fine del turno`;
      if (op === 'shield') { t = `${verbo('riceve', 'ricevono')} uno scudo`; if (prima === a) { v[v.length - 1] += ' e ' + t; continue } t = `${s} ${t}` }
      if (op === 'kill') t = `distruggi ${s}`;
      if (op === 'hit') t = pl ? `distruggi ${s} con Vigore ${b} o inferiore` : `distruggi ${s}, se ha Vigore ${b} o inferiore`;
      if (op === 'bounce') t = `${s} ${verbo('torna', 'tornano')} nella ${a === 'self' || a === 'aWeak' || a === 'T' && serve === 'ally' ? 'tua mano' : 'mano del rivale'}`;
      if (op === 'reseal') t = `${s} ${verbo('torna', 'tornano')} in viaggio con ${n1(b, 'rintocco', 'rintocchi')}`;
      v.push(t); prima = a;
    }
    return v.map((t, i) => i ? t[0].toUpperCase() + t.slice(1) : t).join('. ') + '.';
  };
  if (c.tipo === 'arena') {
    const { el, f, t, fronte, rintocco } = c.tutti;
    c.bonusArena = rintocco ? `All’inizio di ogni turno le creature in viaggio perdono ${n1(rintocco, 'rintocco', 'rintocchi')} in più.` : `${fronte ? 'Le creature combattenti' : `Le creature di ${el.map(e => ELEMENTI[e].nome).join(' e ')}`} ottengono ${valori(f, t).filter(Boolean).join(' e ')}.`;
    c.bonusPossessore = su(frasi(c.fx)); return `Bonus arena: ${c.bonusArena} Bonus possessore: ${c.bonusPossessore}`;
  }
  if (c.tipo === 'strategia') {
    const vieta = { insidie: 'preparare insidie', attacco: 'attaccare', evoca: 'evocare creature' };
    const vantaggio = c.scelte ? 'Scegli: ' + c.scelte.map(s => { serve = s.need; return s.testo = frasi(s.fx).slice(0, -1) }).join(' oppure ') + '.' : su(frasi(c.fx));
    return vantaggio + (c.no ? ` Rinuncia: in questo turno non puoi ${c.no.map(k => vieta[k]).join(' né ')}.` : '');
  }
  if (c.tipo === 'insidia') return { attack: 'Quando una tua creatura viene attaccata: ', direct: 'Quando subisci un attacco diretto: ', open: 'Quando una creatura nemica si risveglia: ', death: 'Quando una tua creatura risvegliata viene distrutta: ' }[c.when] + frasi(c.fx);
  const doppio = c.open && c.ombra && JSON.stringify(c.open) === JSON.stringify(c.ombra);
  c.effetti = Object.entries(SCATTI).filter(([k]) => c[k] && !(doppio && k === 'ombra')).map(([k, [nome, quando]]) => doppio && k === 'open' ? { k, nome: 'Risveglio e Marea', quando: 'appena si risveglia e a ogni cambio d’ora', testo: frasi(c[k]) } : { k, nome, quando: quando?.(c) || '', testo: frasi(c[k]) });
  return c.effetti.map(e => `${e.nome}${e.quando ? ` (${e.quando})` : ''}: ${e.testo}`).join(' ');
}
for (const c of CARTE) { c.testo = descrivi(c); c.storia ??= STORIE[c.id] }
// Numero di collezione: per Casa, poi tipo, poi rarità
for (const s of [1, 2, 3, 4, 5, 6, 7, 8, 9]) CARTE.filter(c => c.serie === s).sort((a, b) => a.casa - b.casa || ['creatura', 'strategia', 'insidia', 'arena'].indexOf(a.tipo) - ['creatura', 'strategia', 'insidia', 'arena'].indexOf(b.tipo) || a.rar - b.rar).forEach((c, i) => c.numero = i + 1);
const DB = Object.fromEntries(CARTE.map(c => [c.id, c]));
// Le mitiche non si creano: si trovano soltanto nelle bustine
const COSTO_CREA = [0, 30, 60, 150, 350, 800, 0], RIMBORSO = [0, 10, 15, 40, 90, 200, 1000];
const RARITA = ['', 'Comune', 'Non comune', 'Rara', 'Epica', 'Leggendaria', 'Mitica'];
const LIMITI = { 4: 10, 5: 5, 6: 1 }; // massimo di epiche, leggendarie e mitiche in un mazzo
const maxCopie = id => DB[id].stella ? 1 : ({ 4: 2, 5: 1, 6: 1 })[DB[id].rar] || REGOLE.copie; // tre copie, due se epica, una se leggendaria o mitica
const RIVALI = [
  { id: 'brina', nome: 'Brina', titolo: 'Novizia di Alba', casa: 0, liv: 1, errore: 9, art: ['robed', 'sun'], frase: 'Il chiostro mi ha insegnato la pazienza.', mazzo: 'chiostro2 lepre2 allodola2 custode2 ariete2 germoglio gallo2 rovi ape2 stella2 vipera2 galletto2 fante2 scorpione2 chiocciola2 monaca' },
  { id: 'rocco', nome: 'Rocco Solleone', titolo: 'Maestro delle Fornaci', casa: 1, liv: 2, errore: 5, art: ['knight', 'plume'], frase: 'Il mio fuoco non attende nessuno.', mazzo: 'fucina2 brace gladiatore vipera2 galletto2 fante2 scorpione2 toro2 colpo2 riflesso2 geco2 cinghiale2 leone2 fuoco2 lepre2 ariete2 custode2 ignazar granchio azzardo2' },
  { id: 'calante', nome: 'Donna Calante', titolo: 'Signora del Crepuscolo', casa: 2, liv: 3, errore: 2, art: ['robed', 'queen'], frase: 'Il tuo tempo ormai mi appartiene.', mazzo: 'teatro2 gabbiano2 picco gatto2 volpe2 marionetta2 corvo2 mercante2 polpo2 spinta2 contrattempo2 maschere lanterna porta topo2 lupo2 ragno2 pipistrello2 rana2 zefira doppiogioco2' },
  { id: 'campanaro', nome: 'Il Campanaro', titolo: 'Voce dei Defunti', casa: 3, liv: 4, errore: 1, art: ['knight', 'hollow'], frase: 'Il dodicesimo rintocco sarà per te.', mazzo: 'cripta2 cornacchia2 gufo2 topo2 civetta2 lupo2 ragno balena cavaliere vedova cenere2 fossa2 rintocco nebbia vendetta ossolino2 medusa2 nerezza traghettatore marionetta2 volpe2 esodo2' },
  { id: 'salmastra', nome: 'Capitana Salmastra', titolo: 'Dominatrice degli Abissi', casa: 1, serie: 3, liv: 5, errore: 0, art: ['robed', 'oar'], frase: 'La marea risponde al mio comando.', mazzo: 'scogliera2 abisso granchio2 spadaccino2 aragosta2 ramiro mina2 maremoto2 colpo2 stella2 cavalluccio2 tartaruga2 fante2 vipera2 lanternaio2 mozzo2 cinghiale2 ignazar saccheggio2' },
  { id: 'nino', nome: 'Cavalier Nino', titolo: 'Voce della Legione', casa: 1, serie: 7, liv: 5.5, errore: 0, art: ['knight', 'sun'], frase: 'Ascolta bene: la strada è quella, e passa da te.', mazzo: 'soldatino2 fante3 mercenario2 predone2 trombettiere2 lottatore2 vespone2 domatrice2 centurioneastro campionessa gladiatore condottiera custode galletto2 viadeicarri fucina bagliore2 riflesso2' },
  { id: 'duccio', nome: 'Priore Duccio', titolo: 'Custode della Prima Luce', casa: 0, liv: 6, errore: 0, art: ['robed', 'angel'], frase: 'L’alba torna sempre. Io con lei.', mazzo: 'giardino2 chiostro rovi2 brina2 rugiada2 promessa miraggio2 allodola2 cervo2 lepre2 monaca2 ariete2 tigre2 fante2 vipera2 chiocciola2 solenne aurelia marisol tregua' },
  { id: 'rotella', nome: 'Mastro Ottone', titolo: 'Architetto degli Ingranaggi', casa: 2, serie: 4, liv: 7, errore: 0, art: ['robed', 'tophat'], frase: 'Ogni tua mossa è già stata calcolata.', mazzo: 'teatro picco arlecchino cucu2 chiavetta2 prestigiatore2 scacco cavalluccio ingranaggio2 contrario2 maschere2 minuti2 soldatino2 rinoceronte2 scatola2 ballerina2 dondolo2 polpo2 celeste sibillo sospensione' },
  { id: 'custodessa', nome: 'La Prima Ombra', titolo: 'Origine della Notte', casa: 3, liv: 8, errore: 0, art: ['robed', 'oar'], frase: 'Esistevo prima del sole.', mazzo: 'abisso2 cripta moros sepolcro2 ghigliottina2 rintocco2 relitto2 porta2 gorgo contrario lupo2 meccanica2 topo2 becchino2 vedova2 cavaliere2 razza2 traghettatore2 nerezza ombrano abissio orazero proibito2' }
];
const dellaCasa = (h, rar, serie = 1) => CARTE.filter(c => c.casa === h && c.rar === rar && (c.serie || 1) === serie).map(c => c.id);
const ESPANSIONI = [
  { serie: 1, nome: 'Prima Luce', motto: 'Le fondamenta delle quattro Case', mec: 'Risveglio', copertina: 'solenne' },
  { serie: 2, nome: 'Il Richiamo', motto: 'Creature che rispondono alla propria ora', mec: 'Richiamo', copertina: 'aurelia' },
  { serie: 3, nome: 'Abissi di Sale', motto: 'Il mare risponde a ogni cambio d’ora', mec: 'Marea', copertina: 'ramiro' },
  { serie: 4, nome: 'Corte degli Ingranaggi', motto: 'Automi che si rafforzano a ogni turno', mec: 'Carica', copertina: 'orazero' },
  { serie: 5, nome: 'Terre Contese', motto: 'Arene da conquistare e difendere', mec: 'Dominio', copertina: 'tauron' },
  { serie: 6, nome: 'Il Gran Carnevale', motto: 'Dietro ogni maschera, una sorpresa', mec: 'Maschera', copertina: 'carnevalia' },
  { serie: 7, nome: 'Cieli Infranti', motto: 'Le stelle cadono, le Costellazioni sorgono', mec: 'Congiunzione', copertina: 'astrea' },
  { serie: 8, nome: 'Selva dei Sussurri', motto: 'Chi sa attendere mette radici', mec: 'Radici', copertina: 'silvanus' },
  { serie: 9, nome: 'Sabbie del Miraggio', motto: 'Ciò che svanisce ritorna più forte', mec: 'Miraggio', copertina: 'nefer' }
];
// Mitiche: probabilità per bustina, in percentuale, e bustine della stessa espansione dopo le quali è garantita
const MITICA = { sorte: .25, garanzia: 200 };
// Premi dell'elenco: carte diverse ottenute in un'espansione, bustine gratuite di quell'espansione
const TAPPE = [[10, 1], [20, 1], [30, 2], [40, 2], [50, 3], [60, 3], [70, 4], [80, 10]];
const MECCANICHE = {
  Risveglio: 'Si attiva una volta sola, appena la creatura si risveglia: subito se entra con viaggio 0, altrimenti quando perde l’ultimo rintocco. Vale anche se torna in campo dal cimitero.',
  Richiamo: 'Si attiva quando la meridiana passa all’ora della sua Casa, nel turno di chiunque. Se la creatura si risveglia a ora già iniziata, aspetta il giro successivo.',
  Marea: 'Si attiva ogni volta che l’ora cambia, nel turno di chiunque: da sola ogni due turni, oppure con una carta o la clessidra.',
  Carica: 'Si attiva all’inizio di ogni tuo turno, dopo la pesca, anche se la creatura si è appena risvegliata.',
  Dominio: 'Si attiva all’inizio di ogni tuo turno, dopo la pesca, solo se l’arena attiva è tua.',
  Maschera: 'Si attiva quando la creatura è coperta nella retrovia e viene scoperta: perché attacca, viene attaccata o passa in prima linea. Se è già scoperta non si attiva.',
  Congiunzione: 'Si attiva quando formi una Costellazione, se la creatura è risvegliata sul tuo campo o è una di quelle unite.',
  Radici: 'Si attiva alla fine di ogni tuo turno, in prima linea o nella retrovia, se in quel turno la creatura non ha attaccato. Vale anche nel turno in cui entra già risvegliata.',
  Miraggio: 'Si attiva quando la creatura torna nella tua mano, dal campo o dal cimitero, oppure quando la offri per evocarne un’altra.',
  'Quando attacca': 'Si attiva appena dichiari l’attacco: prima delle insidie e del confronto tra Forza e Vigore.',
  'Quando viene distrutta': 'Si attiva solo se la creatura è risvegliata. Offrirla o unirla in una Costellazione non conta come distruzione.'
};
// Quando si usano le carte che non sono creature, e i termini che ricorrono nei testi: compaiono sotto la carta che li contiene
const USO = {
  strategia: ['Quando si usa', 'Nel tuo Schieramento, una per turno (due durante il Vespro). L’effetto è immediato.'],
  insidia: ['Quando si usa', 'La prepari nel tuo Consiglio. Dal turno successivo, quando si verifica la condizione indicata, il gioco ti chiede se attivarla. Vale in ogni turno, anche nel tuo, e si usa una volta sola.'],
  arena: ['Quando si usa', 'La giochi nel tuo Schieramento. Il bonus arena è sempre attivo per entrambi. Il bonus possessore si usa una volta per turno, nel tuo Schieramento, toccando l’arena.']
};
const TERMINI = [
  [/più forte/, 'Più forte', 'Quella con la somma di Forza e Vigore più alta. In campo contano solo le creature risvegliate.'],
  [/uno scudo/, 'Scudo', 'Annulla la prossima distruzione della creatura, poi svanisce.'],
  [/(ottiene|ottengono|perde|perdono) [+\d]+ (Forza|Vigore)(?! fino)/, 'Durata', 'La modifica resta finché la creatura è in campo, salvo “fino alla fine del turno”.'],
  [/rintocc|in viaggio/, 'Viaggio', 'Una creatura in viaggio non agisce. Perde 1 rintocco all’inizio di ogni turno del suo giocatore, 2 se è l’ora della sua Casa: a zero si risveglia.']
];
// Traguardi: chiave in S.stat, soglia, premio in granelli
const TRAGUARDI = [
  ['tutorial', 1, 200, 'Completa il tutorial'], ['vittorie', 1, 50, 'Vinci un duello'], ['vittorie', 10, 200, 'Vinci 10 duelli'], ['rivali', 9, 500, 'Sconfiggi tutti i 9 rivali'],
  ['aperte', 25, 100, 'Risveglia 25 creature'], ['insidie', 10, 100, 'Attiva 10 insidie'], ['ombre', 8, 80, 'Sposta l’ora 8 volte'], ['strappo', 150, 120, 'Infliggi 150 danni in un colpo'],
  ['richiami', 15, 120, 'Attiva 15 Richiami'], ['carte', 40, 150, 'Colleziona 40 carte diverse'], ['carte', CARTE.length, 1000, 'Completa la collezione'], ['leggende', 5, 300, 'Ottieni 5 carte leggendarie'],
  ['carte', 100, 300, 'Colleziona 100 carte diverse'], ['carte', 200, 500, 'Colleziona 200 carte diverse'], ['mitiche', 1, 500, 'Trova una carta mitica'],
  ['storia', 3, 100, 'Completa il primo capitolo della storia'], ['storia', 15, 600, 'Completa la prima parte della storia'],
  ['vittorie', 50, 500, 'Vinci 50 duelli'], ['vittorie', 150, 1000, 'Vinci 150 duelli'], ['difficile', 3, 300, 'Sconfiggi 3 rivali a Difficile'], ['difficile', 9, 1000, 'Sconfiggi tutti i 9 rivali a Difficile'],
  ['estremo', 1, 300, 'Sconfiggi un rivale a Estremo'], ['estremo', 9, 2000, 'Sconfiggi tutti i 9 rivali a Estremo'], ['strappo', 300, 250, 'Infliggi 300 danni in un colpo'], ['strappo', 500, 500, 'Infliggi 500 danni in un colpo'],
  ['aperte', 150, 250, 'Risveglia 150 creature'], ['aperte', 600, 600, 'Risveglia 600 creature'], ['insidie', 50, 250, 'Attiva 50 insidie'], ['insidie', 200, 600, 'Attiva 200 insidie'],
  ['ombre', 40, 250, 'Sposta l’ora 40 volte'], ['richiami', 75, 300, 'Attiva 75 Richiami'], ['carte', 400, 800, 'Colleziona 400 carte diverse'], ['leggende', 20, 600, 'Ottieni 20 carte leggendarie'],
  ['mitiche', 5, 1000, 'Trova 5 carte mitiche'], ['stelle', 3, 200, 'Trova 3 Costellazioni'], ['stelle', 15, 500, 'Trova 15 Costellazioni'], ['stelle', 40, 1500, 'Trova tutte le 40 Costellazioni'], ['storia', 9, 300, 'Completa tre capitoli della storia'],
  ['storia', 24, 800, 'Completa otto capitoli della storia'], ['storia', 30, 1200, 'Completa tutta la storia']
];
// Come si presentano nella scheda: sezioni e famiglie
const SEZIONI_TRAGUARDI = [
  ['Duelli', { vittorie: 'Vittorie', rivali: 'Rivali sconfitti', difficile: 'Sfide difficili', estremo: 'Sfide estreme', strappo: 'Colpo più forte' }],
  ['Sul campo', { aperte: 'Risvegli', insidie: 'Insidie', ombre: 'Cambi d’ora', richiami: 'Richiami' }],
  ['Collezione', { carte: 'Carte diverse', leggende: 'Leggendarie', mitiche: 'Mitiche', stelle: 'Costellazioni' }],
  ['Percorso', { tutorial: 'Tutorial', storia: 'Storia' }]
];
// Mazzi scritti a mano: la cifra in coda è il numero di copie
const leggi = t => t.split(' ').flatMap(x => { const [, id, n] = x.match(/^(.+?)([23])?$/); return Array(+n || 1).fill(id) });
// Mazzi iniziali: 30 carte, di cui 23 comuni, 5 non comuni e 2 rare
const INIZIALI = [
  { nome: 'Scudi dell’Aurora', copertina: 'custode', stile: 'Difesa e guarigione', come: 'Resisti con creature dal Vigore alto, recupera punti Vita e lascia che sia il rivale a stancarsi.', mazzo: 'lepre3 allodola2 custode3 ariete3 gallo2 chiostro2 ape2 tartaruga2 passerotto2 sentinella2 germoglio2 rovi2 promessa monaca brina' },
  { nome: 'Fiamme del Meriggio', copertina: 'fante', stile: 'Attacco rapido', come: 'Creature forti e veloci che colpiscono subito. Il Vigore è basso: chiudi il duello in fretta.', mazzo: 'vipera3 galletto2 fante3 scorpione2 colpo2 fucina2 geco2 cinghiale2 spadaccino2 soldatino3 toro3 riflesso fuoco leone gladiatore' },
  { nome: 'Maschere del Crepuscolo', copertina: 'marionetta', stile: 'Inganno e controllo', come: 'Rallenta il rivale, sposta le ore a tuo favore e supera le difese con le creature Elusive.', mazzo: 'gatto2 volpe3 marionetta3 falena2 spinta3 teatro2 sirena2 chiavetta gabbiano3 rana2 mercante2 corvo3 polpo2' },
  { nome: 'Veglia dei Defunti', copertina: 'lupo', stile: 'Veleno e rinascita', come: 'Logora il rivale con il Veleno e richiama dal cimitero le creature perdute.', mazzo: 'topo3 civetta2 lupo3 ragno2 cenere2 cripta2 nebbia2 mozzo2 gufo2 becchino2 esodo medusa2 pendolo2 imboscata vedova patto' }
];
const mazzoIniziale = casa => leggi(INIZIALI[casa].mazzo), mazzoNormale = r => leggi(r.mazzo);
/* I mazzi dei rivali, difficoltà per difficoltà: Normale, Difficile, Estremo. Vuoto = il mazzo scritto accanto al rivale, che resta quello della storia.
   La forza è misurata con migliaia di duelli simulati: a ogni livello il mazzo vince più spesso del precedente */
const MAZZI_LIVELLO = {
  brina: [
    '',
    'tritone orsa2 leonealato2 germoglio3 monaca3 fauna quercia2 tassosaggio3 gigantone2 acquaiola3 ramose coroceleste oasi2 cerchiofate guscio faro meteorabianca',
    'elianto ramose sfingebianca2 celeste aurigastra santuario2 fauna danzatricevento3 farfalla3 osservatorio gruomira germoglio2 monaca bilancia carroaurora2 coroceleste2 risvegliobosco cerchiofate guscio meteorabianca falsaoasi'],
  rocco: [
    '',
    'leonesabbia vulcana monteone3 sekhmira minotauro2 incantaserpenti3 scorpionere2 regineamazzoni3 fenice2 lucertolasole3 tigre viadeicarri piramide gallomatto3 scambiocarovana3',
    'orione regolo forgiastelle3 bragadoro sekhmira vulcana condottiera2 regineamazzoni3 sagittaria2 tauron navigatrice3 viadeicarri piramide granfinale2 bagliore2 solespietato costumebruciato2 esplosionestellare alveare'],
  calante: [
    '',
    'oberonte morganae scheraza sfingeviola2 illusionistad3 sciacallodorato3 venditoretappeti3 fatamira picco2 labirintoverde2 rospomago porta corvo scimmiabazar2 labirinto botola buconero maschere2 minuti',
    'fatamorgana larvata contessamaschere3 servetta3 scheraza morganae strillone3 arlequin2 ballomascherato2 pulcinella3 carroaurora2 picco2 granfinale cassiopea porta2 gorgo labirinto'],
  campanaro: [
    'scogliera2 cornacchia2 ramato2 topo2 civetta2 lupamannara2 ragno balena cavaliere vedova cenere2 fossa2 rintocco nebbia vendetta ossolino2 medusa2 nerezza traghettatore marionetta2 volpe2 esodo2',
    'cerbero orsamaggiore2 alcenera2 nefti ombrano iguanacosmica3 lupamannara3 sciacallonero3 cannibalelune2 fondale nottedeilupi paludenera2 appello2 proibito2 ancora3 sepolturaviva',
    'fenrisalva orsamaggiore2 iguanacosmica3 cerbero2 alcenera2 lupamannara3 ombrano lince3 cannibalelune2 nottedeilupi2 abisso2 richiamocaccia3 sarcofago3 egida'],
  salmastra: [
    '',
    'tizzone ramiro sekhmira regolo navigatrice3 bucaniera3 mozzoastro3 regineamazzoni3 piranha3 tamburi3 viadeicarri piramide granfinale2 condottiera granchio scatola2',
    'aragosta regolo bragadoro sekhmira regineamazzoni3 condottiera2 vulcana domatrice3 tauron salamandrina3 sagittaria granfinale2 viadeicarri piramide campionessa arrembaggio2 nottedeilupi costumebruciato esplosionestellare controfiamma alveare'],
  nino: [
    '',
    'generalecervo2 condottiera2 regineamazzoni3 sagittaria2 lancierestella3 tauron domatrice3 regolo campionessa3 viadeicarri piramide granfinale richiamocaccia3 arrembaggio monteone3',
    'helion regolo bragadoro sekhmira condottiera2 regineamazzoni3 vulcana tauron domatrice3 sagittaria2 lancierestella viadeicarri piramide granfinale2 arrembaggio2 azzardo campionessa costumebruciato esplosionestellare alveare minotauro2'],
  duccio: [
    'giardino2 chiostro rovi2 brina2 rugiada2 promessa miraggio2 allodola2 cervo2 lepre2 monaca2 ariete2 tigre2 fante2 vipera2 chiocciola2 solenne aurelia marisol tregua',
    'cervo ramose sfingebianca2 celeste aurigastra danzatricevento3 gruomira farfalla3 bilancia germoglio2 gerboa2 monaca santuario2 carroaurora coroceleste guscio faro2 meteorabianca cerchiofate falsaoasi semina',
    'elianto ramose sfingebianca2 celeste aurigastra santuario2 fauna danzatricevento3 farfalla3 osservatorio gruomira germoglio2 monaca bilancia carroaurora2 coroceleste2 risvegliobosco cerchiofate guscio meteorabianca falsaoasi'],
  rotella: [
    'teatro picco arlecchino cucu2 chiavetta2 prestigiatore2 illusionista cavalluccio ingranaggio2 voci2 maschere2 minuti2 soldatino2 rinoceronte2 riflesso scatola ballerina2 dondolo2 polpo2 carosello visircorte sospensione',
    'sfingeviola gemelle2 arlequin2 scheraza illusionistad3 scacco spadaccina3 arlecchino3 giocolierelune2 picco2 cittaperduta2 scimmiabazar bibliotecasabbia svanire labirinto botola buconero voceingannevole maschere',
    'fatamorgana larvata contessamaschere3 servetta3 scheraza celeste strillone3 arlequin2 carroaurora2 ballomascherato2 pulcinella3 picco2 granfinale morganae porta2 gorgo labirinto'],
  custodessa: [
    'scogliera abisso cripta conte sepolcro2 ghigliottina2 rintocco2 relitto2 porta2 gorgo contrario lupo2 meccanica2 topo2 becchino2 vedova2 cavaliere2 razza2 traghettatore2 faraonemorto2 cannibalelune carceriere proibito2',
    'devoratrice moros babamorta fantasmaastro3 quaresima topoluna3 danzamacabra3 marchesamorte cornacchiad3 scheletrino2 scarabeonecro3 nottedeilupi2 abisso2 relitto testamentomaschera sepolcro appello',
    'noctis moros babamorta quaresima devoratrice2 fantasmaastro3 danzamacabra3 scarabeonecro3 marchesamorte2 abisso2 fondale nottedeilupi2 ushabti carroaurora2 appello sarcofago sepolturaviva vendetta invitofatale']
};
/* errore = quanto sbaglia le valutazioni. premio = moltiplicatore dei granelli. prima = granelli per la prima vittoria */
const LIVELLI = [
  { nome: 'Facile', errore: 7, premio: .7, prima: 80, cosa: 'Mazzi semplici, con carte comuni e non comuni.' },
  { nome: 'Normale', errore: 0, premio: 1, prima: 150, cosa: 'Mazzi equilibrati, con qualche carta rara.' },
  { nome: 'Difficile', errore: -3, premio: 2, prima: 300, cosa: 'Mazzi forti, con carte epiche e leggendarie.' },
  { nome: 'Estremo', errore: -9, premio: 3, prima: 500, cosa: 'I mazzi migliori, pieni di carte epiche e leggendarie. Serve una grande collezione.' }
];
const erroreRivale = (r, liv) => Math.max(0, r.errore + LIVELLI[liv].errore);
const MAZZI_RIVALI = {};
const mazzoRivale = (r, liv = 1) => liv && MAZZI_LIVELLO[r.id]?.[liv - 1] ? leggi(MAZZI_LIVELLO[r.id][liv - 1]) : mazzoStoria(r, liv);
// Il mazzo abituale, oppure la sua versione Facile: stesse carte, ma le più rare lasciano il posto a comuni e non comuni della stessa Casa
function mazzoStoria(r, liv = 1) {
  if (liv) return mazzoNormale(r);
  if (MAZZI_RIVALI[r.id]) return [...MAZZI_RIVALI[r.id]];
  const base = r.liv > 4 ? 2 : 1, m = [], k = {}, vale = c => c.tipo === 'creatura' ? c.f + c.t - c.r * 60 + (c.kw ? 25 : 0) : 0;
  for (const c of mazzoNormale(r).map(id => DB[id]).sort((a, b) => b.rar - a.rar || (a.id < b.id ? -1 : 1))) {
    let n = c.rar <= base ? c : null;
    for (let q = Math.min(base, c.rar); !n && q > 0; q--) n = CARTE.filter(x => x.rar === q && x.tipo === c.tipo && (k[x.id] || 0) < maxCopie(x.id) && (c.tipo !== 'creatura' || x.r <= Math.max(2, c.r)))
      .sort((x, y) => (y.casa === c.casa) - (x.casa === c.casa) || (k[x.id] || 0) - (k[y.id] || 0) || vale(y) - vale(x) || (x.id < y.id ? -1 : 1))[0];
    n ||= c; m.push(n.id); k[n.id] = (k[n.id] || 0) + 1;
  }
  MAZZI_RIVALI[r.id] = m; return [...m];
}
if (typeof module !== 'undefined') { Object.assign(globalThis, { CLESSIDRA, LEGGI, PROVE, MERIDIANA, descrivi, ELEMENTI, ESPANSIONI, MECCANICHE, LIMITI, MITICA, TAPPE, RIMBORSO, COSTO_CREA, leggi, dellaCasa, TRAGUARDI, SEZIONI_TRAGUARDI, REGOLE, FASI, CASE, PAROLE, CARTE, DB, RARITA, RIVALI, maxCopie, INIZIALI, mazzoIniziale, mazzoRivale, mazzoStoria, LIVELLI, erroreRivale }); require('./archetipi.js') }
