// Tutte le regole numeriche e le carte stanno qui: cambia questi valori per cambiare il gioco.
const REGOLE = {
  vita: 800, manoIniziale: 4, extraPrimo: 1, manoMassima: 7, mazzoMin: 20, mazzoMax: 40, copie: 3,
  retrovia: 3, postiInsidie: 2, bonusOra: 10, bonusElemento: 20, offerta: 2, fatica: 50
};
// Le fasi del turno, nell'ordine. Adunanza e Riposo si svolgono da sole
const FASI = [
  { nome: 'Adunanza', cosa: 'Le tue creature in viaggio perdono i rintocchi e peschi una carta.' },
  { nome: 'Schieramento', cosa: 'Evochi e schieri le creature: se la prima linea è vuota, una creatura evocata con viaggio 0 va subito lì. Giochi le arene, ne usi il bonus e usi una strategia.' },
  { nome: 'Confronto', cosa: 'Attacchi con la combattente e con le creature risvegliate della retrovia. Se il difensore ha più Vigore della tua Forza, la differenza la subisci tu.' },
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
  elusiva: ['Elusiva', 'Può ignorare le creature che difendono e attaccare direttamente il rivale, salvo Guardia.'],
  veleno: ['Veleno', 'Distrugge qualsiasi creatura con cui combatte, sia quando attacca sia quando difende.'],
  vampira: ['Vampira', 'Recuperi punti Vita pari ai danni che infligge al rivale in combattimento.'],
  furia: ['Furia', 'Può attaccare due volte per turno.']
};
/* Creatura: r = rintocchi di viaggio, f = Forza, t = Vigore.
   Effetti: open (Risveglio), death (quando è distrutta), start (Carica: inizio del tuo turno), atk (quando attacca), hora (Richiamo: arriva la sua ora), ombra (Marea: l'ora cambia), dom (Dominio: inizio turno, se possiedi l'arena).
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
  C('monaca', 0, 3, 'luce', 'Monaca del Primo Raggio', 1, 120, 170, { start: [['heal', 20]], art: ['robed', 'sun'] }),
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
  C('orsa', 0, 4, 'terra', 'Orsa della Soglia', 2, 220, 310, { kw: 'guardia', open: [['heal', 60]], art: ['boar'], storia: 'Dorme con un occhio aperto e una zampa sulla porta.' }),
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
  C('airone', 0, 4, 'luce', 'Airone del Lago Rosa', 2, 270, 230, { hora: [['draw', 1]], art: ['heron'] }),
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
  C('gru', 0, 2, 'acqua', 'Gru della Risaia', 1, 140, 140, { hora: [['buff', 'self', 10, 10]], art: ['heron'], storia: 'Mille ne furono piegate nella carta. Una sola volò.' }),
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
  C('pegaso', 0, 4, 'aria', 'Pegaso delle Vette', 2, 250, 260, { dom: [['heal', 40], ['shield', 'self']], art: ['horse'], storia: 'Le cime più alte portano il segno dei suoi zoccoli.' }),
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
  C('bellator', 1, 6, 'fuoco', 'Bellator, Furia dei Regni', 3, 440, 360, { kw: 'furia', dom: [['buff', 'aAll', 20, 0], ['dmg', 40]], art: ['knight', 'plume'], storia: 'Ogni confine sulla mappa è un suo fendente.' }),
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
const CHI = { aAll: ['le tue creature risvegliate', 1], eAll: ['le creature nemiche risvegliate', 1], eWeak: ['la creatura nemica con il Vigore più basso'], eStrong: ['la creatura nemica più forte'], self: ['questa creatura'] };
const n1 = (n, uno, molti) => `${n} ${n === 1 ? uno : molti}`;
const CLAUSOLE = {
  heal: n => `recuperi ${n} punti Vita`, dmg: n => `infliggi ${n} danni al rivale`, self: n => `perdi ${n} punti Vita`, draw: n => `peschi ${n1(n, 'carta', 'carte')}`,
  discard: n => `il rivale scarta ${n1(n, 'carta', 'carte')} a caso`, tick: n => `le tue creature in viaggio perdono ${n1(n, 'rintocco', 'rintocchi')}`, delay: n => `le creature nemiche in viaggio ottengono ${n1(n, 'rintocco', 'rintocchi')}`,
  sfratta: () => 'l’arena attiva viene distrutta', conquista: () => 'prendi il controllo dell’arena attiva', ancora: () => 'la tua combattente può attaccare un’altra volta in questo turno',
  extra: () => 'puoi evocare un’altra creatura in questo turno',
  hour: h => `la meridiana si sposta su ${CASE[h].nome}`, push: n => `la meridiana avanza di ${n1(n, 'ora', 'ore')}`, stop: () => 'annulli l’attacco', selfhand: () => 'questa creatura torna nella tua mano',
  revive: r => `la tua creatura più forte nel cimitero, con viaggio ${r} o inferiore, torna in campo risvegliata`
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
      if (op === 'bounce') t = `${s} ${verbo('torna', 'tornano')} nella mano del rivale`;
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
  if (c.open && c.ombra && JSON.stringify(c.open) === JSON.stringify(c.ombra)) return 'Risveglio e Marea: ' + frasi(c.open);
  return [['open', 'Risveglio: '], ['hora', 'Richiamo: '], ['ombra', 'Marea: '], ['start', 'Carica: '], ['dom', 'Dominio: '], ['atk', 'Quando attacca: '], ['death', 'Quando viene distrutta: ']].filter(([k]) => c[k]).map(([k, t]) => t + frasi(c[k])).join(' ');
}
for (const c of CARTE) { c.testo = descrivi(c); c.storia ??= STORIE[c.id] }
// Numero di collezione: per Casa, poi tipo, poi rarità
for (const s of [1, 2, 3, 4, 5]) CARTE.filter(c => c.serie === s).sort((a, b) => a.casa - b.casa || ['creatura', 'strategia', 'insidia', 'arena'].indexOf(a.tipo) - ['creatura', 'strategia', 'insidia', 'arena'].indexOf(b.tipo) || a.rar - b.rar).forEach((c, i) => c.numero = i + 1);
const DB = Object.fromEntries(CARTE.map(c => [c.id, c]));
// Le mitiche non si creano: si trovano soltanto nelle bustine
const COSTO_CREA = [0, 30, 60, 150, 350, 800, 0], RIMBORSO = [0, 10, 15, 40, 90, 200, 1000];
const RARITA = ['', 'Comune', 'Non comune', 'Rara', 'Epica', 'Leggendaria', 'Mitica'];
const LIMITI = { 4: 10, 5: 5, 6: 1 }; // massimo di epiche, leggendarie e mitiche in un mazzo
const maxCopie = id => DB[id].stella ? 1 : ({ 4: 2, 5: 1, 6: 1 })[DB[id].rar] || REGOLE.copie; // tre copie, due se epica, una se leggendaria o mitica
const RIVALI = [
  { id: 'brina', nome: 'Brina', titolo: 'Novizia di Alba', casa: 0, liv: 1, errore: 9, vita: 600, art: ['robed', 'sun'], frase: 'Il chiostro mi ha insegnato la pazienza.', mazzo: 'chiostro2 lepre2 allodola2 custode2 ariete2 germoglio gallo2 rovi ape2 stella2 vipera2 galletto2 fante2 scorpione2 chiocciola2 monaca' },
  { id: 'rocco', nome: 'Rocco Solleone', titolo: 'Maestro delle Fornaci', casa: 1, liv: 2, errore: 5, vita: 600, art: ['knight', 'plume'], frase: 'Il mio fuoco non attende nessuno.', mazzo: 'fucina2 brace gladiatore vipera2 galletto2 fante2 scorpione2 toro2 colpo2 riflesso2 geco2 cinghiale2 leone2 fuoco2 lepre2 ariete2 custode2 ignazar granchio azzardo2' },
  { id: 'calante', nome: 'Donna Calante', titolo: 'Signora del Crepuscolo', casa: 2, liv: 3, errore: 2, vita: 650, art: ['robed', 'queen'], frase: 'Il tuo tempo ormai mi appartiene.', mazzo: 'teatro2 gabbiano2 picco gatto2 volpe2 marionetta2 corvo2 mercante2 polpo2 spinta2 contrattempo2 maschere lanterna porta topo2 lupo2 ragno2 pipistrello2 rana2 zefira doppiogioco2' },
  { id: 'campanaro', nome: 'Il Campanaro', titolo: 'Voce dei Defunti', casa: 3, liv: 4, errore: 1, vita: 700, art: ['knight', 'hollow'], frase: 'Il dodicesimo rintocco sarà per te.', mazzo: 'cripta2 cornacchia2 gufo2 topo2 civetta2 lupo2 ragno balena cavaliere vedova cenere2 fossa2 rintocco nebbia vendetta ossolino2 medusa2 nerezza traghettatore marionetta2 volpe2 esodo2' },
  { id: 'salmastra', nome: 'Capitana Salmastra', titolo: 'Dominatrice degli Abissi', casa: 1, serie: 3, liv: 5, errore: 0, art: ['robed', 'oar'], frase: 'La marea risponde al mio comando.', mazzo: 'scogliera2 abisso granchio2 spadaccino2 aragosta2 ramiro mina2 maremoto2 colpo2 stella2 cavalluccio2 tartaruga2 fante2 vipera2 lanternaio2 mozzo2 cinghiale2 ignazar saccheggio2' },
  { id: 'duccio', nome: 'Priore Duccio', titolo: 'Custode della Prima Luce', casa: 0, liv: 6, errore: 0, art: ['robed', 'angel'], frase: 'L’alba torna sempre. Io con lei.', mazzo: 'giardino2 chiostro rovi2 brina2 rugiada2 promessa miraggio2 allodola2 cervo2 lepre2 monaca2 ariete2 tigre2 fante2 vipera2 chiocciola2 solenne aurelia marisol tregua' },
  { id: 'rotella', nome: 'Mastro Ottone', titolo: 'Architetto degli Ingranaggi', casa: 2, serie: 4, liv: 7, errore: 0, vita: 850, art: ['robed', 'tophat'], frase: 'Ogni tua mossa è già stata calcolata.', mazzo: 'teatro picco arlecchino cucu2 chiavetta2 prestigiatore2 scacco cavalluccio ingranaggio2 contrario2 maschere2 minuti2 soldatino2 rinoceronte2 scatola2 ballerina2 dondolo2 polpo2 celeste sibillo sospensione' },
  { id: 'custodessa', nome: 'La Prima Ombra', titolo: 'Origine della Notte', casa: 3, liv: 8, errore: 0, vita: 950, art: ['robed', 'oar'], frase: 'Esistevo prima del sole.', mazzo: 'abisso2 cripta moros sepolcro2 ghigliottina2 rintocco2 relitto2 porta2 gorgo contrario lupo2 meccanica2 topo2 becchino2 vedova2 cavaliere2 razza2 traghettatore2 nerezza ombrano abissio orazero proibito2' }
];
const dellaCasa = (h, rar, serie = 1) => CARTE.filter(c => c.casa === h && c.rar === rar && (c.serie || 1) === serie).map(c => c.id);
const ESPANSIONI = [
  { serie: 1, nome: 'Prima Luce', motto: 'Le fondamenta delle quattro Case', mec: 'Risveglio', copertina: 'solenne' },
  { serie: 2, nome: 'Il Richiamo', motto: 'Creature che rispondono alla propria ora', mec: 'Richiamo', copertina: 'aurelia' },
  { serie: 3, nome: 'Abissi di Sale', motto: 'Il mare risponde a ogni cambio d’ora', mec: 'Marea', copertina: 'ramiro' },
  { serie: 4, nome: 'Corte degli Ingranaggi', motto: 'Automi che si rafforzano a ogni turno', mec: 'Carica', copertina: 'orazero' },
  { serie: 5, nome: 'Terre Contese', motto: 'Arene da conquistare e difendere', mec: 'Dominio', copertina: 'tauron' }
];
// Mitiche: probabilità per bustina, in percentuale, e bustine della stessa espansione dopo le quali è garantita
const MITICA = { sorte: .25, garanzia: 200 };
// Premi dell'elenco: carte diverse ottenute in un'espansione, bustine gratuite di quell'espansione
const TAPPE = [[10, 1], [20, 1], [30, 2], [40, 2], [50, 3], [60, 3], [70, 4], [80, 10]];
const MECCANICHE = {
  Risveglio: 'L’effetto si attiva quando la creatura si risveglia.', Richiamo: 'L’effetto si attiva quando la meridiana raggiunge l’ora della sua Casa.',
  Marea: 'L’effetto si attiva ogni volta che l’ora cambia, se la creatura è risvegliata.', Carica: 'L’effetto si attiva all’inizio di ogni tuo turno, se la creatura è risvegliata.',
  Dominio: 'L’effetto si attiva all’inizio di ogni tuo turno, se possiedi l’arena attiva.'
};
// Traguardi: chiave in S.stat, soglia, premio in granelli
const TRAGUARDI = [
  ['tutorial', 1, 200, 'Completa il tutorial'], ['vittorie', 1, 50, 'Vinci un duello'], ['vittorie', 10, 200, 'Vinci 10 duelli'], ['rivali', 8, 500, 'Sconfiggi tutti gli 8 rivali'],
  ['aperte', 25, 100, 'Risveglia 25 creature'], ['insidie', 10, 100, 'Attiva 10 insidie'], ['ombre', 8, 80, 'Sposta l’ora 8 volte con una carta'], ['strappo', 150, 120, 'Infliggi 150 danni in un colpo'],
  ['richiami', 15, 120, 'Attiva 15 Richiami'], ['carte', 40, 150, 'Colleziona 40 carte diverse'], ['carte', CARTE.length, 1000, 'Completa la collezione'], ['leggende', 5, 300, 'Ottieni 5 carte leggendarie'],
  ['carte', 100, 300, 'Colleziona 100 carte diverse'], ['carte', 200, 500, 'Colleziona 200 carte diverse'], ['mitiche', 1, 500, 'Trova una carta mitica'],
  ['storia', 3, 100, 'Completa il primo capitolo della storia'], ['storia', 15, 600, 'Completa la storia']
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
/* Difficoltà. Il mazzo scritto a mano di ogni rivale è quello Normale; gli altri livelli scambiano le carte con altre dello stesso tipo e della stessa Casa, più comuni o più rare.
   passi = di quanto cambia la rarità. errore = quanto sbaglia le valutazioni. premio = moltiplicatore dei granelli. prima = granelli per la prima vittoria */
const LIVELLI = [
  { nome: 'Facile', passi: -2, errore: 7, vita: -100, premio: .7, prima: 80, cosa: 'I rivali usano soltanto carte comuni e non comuni.' },
  { nome: 'Normale', passi: 0, errore: 0, vita: 0, premio: 1, prima: 150, cosa: 'Ogni rivale usa il proprio mazzo abituale.' },
  { nome: 'Difficile', passi: 1, errore: -3, vita: 0, tetto: { 4: 6, 5: 2 }, premio: 1.6, prima: 250, cosa: 'I mazzi hanno carte più rare, comprese epiche e leggendarie.' },
  { nome: 'Estremo', passi: 2, errore: -9, vita: 150, premio: 2.5, prima: 400, cosa: 'Mazzi pieni di epiche e leggendarie, con una mitica. Serve una grande collezione.' }
];
const vitaRivale = (r, liv) => (r.vita || REGOLE.vita) + LIVELLI[liv].vita, erroreRivale = (r, liv) => Math.max(0, r.errore + LIVELLI[liv].errore);
const MAZZI_RIVALI = {};
function mazzoRivale(r, liv = 1) {
  if (liv === 1) return mazzoNormale(r);
  const chiave = r.id + liv; if (MAZZI_RIVALI[chiave]) return [...MAZZI_RIVALI[chiave]];
  const base = r.liv > 4 ? 2 : 1, L = LIVELLI[liv], m = [], k = {}, perRar = {}, vale = c => c.tipo === 'creatura' ? c.f + c.t - c.r * 60 + (c.kw ? 25 : 0) : 0;
  const quante = {}; for (const id of mazzoNormale(r)) quante[DB[id].rar] = (quante[DB[id].rar] || 0) + 1;
  const entra = c => (k[c.id] || 0) < maxCopie(c.id) && (!LIMITI[c.rar] || (perRar[c.rar] || 0) < Math.max(quante[c.rar] || 0, L.tetto?.[c.rar] || LIMITI[c.rar]));
  const metti = c => { m.push(c.id); k[c.id] = (k[c.id] || 0) + 1; perRar[c.rar] = (perRar[c.rar] || 0) + 1 };
  // Prima le carte più rare, così i posti limitati vanno a quelle che contano
  for (const c of mazzoNormale(r).map(id => DB[id]).sort((a, b) => b.rar - a.rar || (a.id < b.id ? -1 : 1))) {
    const meta = L.passi < 0 ? Math.min(base, c.rar) : Math.min(5, c.rar + L.passi);
    let n = L.passi < 0 && c.rar <= base ? c : null;
    for (let q = meta; !n && q > 0; q--) n = CARTE.filter(x => x.rar === q && x.tipo === c.tipo && entra(x) && (c.tipo !== 'creatura' || x.r <= Math.max(2, c.r)))
      .sort((x, y) => (y.casa === c.casa) - (x.casa === c.casa) || (k[x.id] || 0) - (k[y.id] || 0) || vale(y) - vale(x) || (x.id < y.id ? -1 : 1))[0];
    metti(n || c);
  }
  // La mitica della Casa prende il posto dell'ultima creatura
  if (liv === 3) { const x = CARTE.filter(c => c.rar === 6 && c.tipo === 'creatura').sort((a, b) => (b.casa === r.casa) - (a.casa === r.casa) || (a.serie === (r.serie || 1) ? -1 : 0) - (b.serie === (r.serie || 1) ? -1 : 0))[0], q = m.map(id => DB[id].tipo).lastIndexOf('creatura'); if (!m.some(id => DB[id].rar === 6)) m[q] = x.id }
  MAZZI_RIVALI[chiave] = m; return [...m];
}
if (typeof module !== 'undefined') { Object.assign(globalThis, { descrivi, ELEMENTI, ESPANSIONI, MECCANICHE, LIMITI, MITICA, TAPPE, RIMBORSO, COSTO_CREA, leggi, dellaCasa, TRAGUARDI, REGOLE, FASI, CASE, PAROLE, CARTE, DB, RARITA, RIVALI, maxCopie, INIZIALI, mazzoIniziale, mazzoRivale, LIVELLI, vitaRivale, erroreRivale }); require('./archetipi.js') }
