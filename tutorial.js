// Lezioni: nove situazioni brevi, una cosa alla volta. Ogni passo illumina un punto e accetta solo la mossa che spiega.
let tut = null;
const passoOra = () => tut && LEZIONI[tut.lezione].passi[tut.passo];
const cartaDi = (m, id) => D.G.p[0].mano.find(c => c.u === m.h)?.id === id, mia = (m, id) => D.G.p[0].campo.find(c => c?.u === m.u)?.id === id;
const cercaIn = (id, i) => V.p[i].campo.find(c => c?.id === id);
const inMano = id => `[data-mano="${V.p[0].mano.find(c => c.id === id)?.u}"]`, inCampo = (id, i = 0) => `.pedina[data-u="${cercaIn(id, i)?.u}"]`;
const scelto = id => scelta && (idMano(scelta.u) === id || scelta.id === id);
const FO = (id, i = 0) => forzaDi(V, cercaIn(id, i)), TE = (id, i = 0) => vigoreDi(V, cercaIn(id, i));
/* Passi pronti all'uso. fai = l'azione da compiere, sempre una sola; perche = la spiegazione, una o due frasi. */
const leggiPasso = (perche, punta) => ({ perche, punta });
// Una carta della mano aperta in primo piano, per leggerne una parte; quale = il selettore del dettaglio da illuminare
const leggiCarta = (id, perche, quale) => ({ perche, carta: id, punta: () => scelta?.g ? `#foglio .grande ${quale}` : `#lato .grande ${quale}` });
// Il confronto tra Forza e Vigore, con il risultato, per i passi di combattimento
const scontroTra = (a, b) => () => {
  const x = cercaIn(a, 0), y = cercaIn(b, 1); if (!x || !y) return ''; const f = forzaDi(V, x, y), t = vigoreDi(V, y), d = f - t;
  return `<div class="scontro ${d < 0 ? 'perso' : ''}"><span><b>${ICONA.spada}${f}</b>Forza</span><i>contro</i><span><b>${ICONA.scudo}${t}</b>Vigore</span><strong>${d < 0 ? `Resiste: perderesti ${-d} Vita` : d ? `Distrutta, ${d} danni a Brina` : 'Distrutta'}</strong></div>`;
};
const conMira = () => scelta?.g; // la carta è in primo piano: prima del bersaglio va premuto il suo pulsante
const giocaDaMano = (id, azione, verbo, perche, altro = () => true) => ({ perche, fai: () => scelto(id) ? `Premi ${verbo}` : `Seleziona ${DB[id].nome}`, punta: () => scelto(id) ? `[data-fai=${azione}]` : inMano(id), mossa: m => m.a === azione && cartaDi(m, id) && altro(m) });
const attaccaCon = (id, tg, perche) => ({ perche, sotto: tg ? scontroTra(id, tg) : null, fai: () => scelto(id) ? conMira() ? 'Premi Attacca' : tg ? V.p[1].campo.indexOf(cercaIn(tg, 1)) > 0 && !cercaIn(tg, 1).vista ? 'Attacca la creatura coperta' : `Attacca ${DB[tg].nome}` : 'Attacca Brina, in alto' : `Seleziona ${DB[id].nome}`, punta: () => scelto(id) ? conMira() ? '#foglio [data-mira]' : (tg ? inCampo(tg, 1) : '#p1') : inCampo(id), mossa: m => m.a === 'attacca' && mia(m, id) && (tg ? m.tg === cercaIn(tg, 1)?.u : m.tg === 'rivale') });
const schieraCon = (id, perche) => ({ perche, fai: () => scelto(id) ? 'Premi Schiera' : `Seleziona ${DB[id].nome}`, punta: () => scelto(id) ? '#foglio [data-schiera],#lato [data-schiera]' : inCampo(id), mossa: m => m.a === 'schiera' && mia(m, id) });
const chiudi = perche => ({ perche, fai: 'Premi Passa a Riposo', punta: '#fine', fine: true });
const passa = (fase, perche) => ({ perche, fai: `Premi Passa a ${FASI[fase].nome}`, punta: '#fine', fase, mossa: m => m.a === 'fase' && m.f === fase });
// Le lezioni si giocano con le carte del mazzo iniziale scelto o in prova: qui le carte usate da ciascuno, nell'ordine Alba, Zenit, Vespro, Notte.
// rapida e lenta: viaggio 0 e 1. forte: per l'attacco diretto. coppia: attaccante e difensore della terza lezione. grande: evocata con un'offerta.
const RUOLI = [
  { rapida: 'lepre', lenta: 'ariete', forte: 'germoglio', debole: 'cucu', coppia: ['ariete', { id: 'lupo', bt: 50 }], arena: 'chiostro', nemica: 'fucina', strategia: 'gallo', insidia: 'rovi', grande: 'monaca', finale: 'L’insidia ha annullato l’attacco.' },
  { rapida: 'vipera', lenta: 'fante', forte: 'toro', debole: 'topo', coppia: ['soldatino', { id: 'monaca' }], arena: 'fucina', nemica: 'chiostro', strategia: 'colpo', insidia: 'riflesso', grande: 'toro', elusiva: 'gatto', finale: 'Il rivale ha ignorato la tua combattente con una creatura Elusiva e ti ha colpito direttamente: l’insidia gli ha inflitto danni.' },
  { rapida: 'gatto', lenta: 'marionetta', forte: 'corvo', debole: 'vipera', coppia: ['sirena', { id: 'fenice' }], arena: 'teatro', nemica: 'chiostro', strategia: 'spinta', insidia: 'lanterna', esterna: true, grande: 'mercante', finale: 'L’insidia ha indebolito l’attaccante: la tua creatura ha resistito e il rivale ha perso la differenza in punti Vita.' },
  { rapida: 'topo', lenta: 'lupo', forte: 'vedova', debole: 'cucu', coppia: ['lupo', { id: 'sirena', bt: 70 }], arena: 'cripta', nemica: 'chiostro', strategia: 'patto', insidia: 'imboscata', grande: 'vedova', finale: 'L’insidia ha indebolito l’attaccante: la tua creatura ha resistito e il rivale ha perso la differenza in punti Vita.' }
];
const minuscola = t => t.replace(/^./, x => x.toLowerCase());
function lezioniPer(h) {
  const C = [['custode', 'sentinella', 'bastione'], ['fante', 'soldatino', 'stendardo'], ['marionetta', 'giocoliere', 'bifronte'], ['lupo', 'lince', 'duelune']][h];
  const R = RUOLI[h], [a, { id: b }] = R.coppia, n = id => DB[id].nome, lontana = (h + 1) % 4, prima = (h + 3) % 4;
  const sua = id => DB[id].casa === lontana ? REGOLE.bonusOra : 0, colpo = x => DB[x].f + sua(x) + vantaggio({ id: x }, { id: R.debole }) - DB[R.debole].t - sua(R.debole); // danni in eccesso della seconda lezione
  return [
    { nome: 'Le creature', riassunto: 'Leggere una carta, evocare, schierare', ora: lontana,
      io: { mano: [R.rapida, R.lenta], retro: [] }, lui: { retro: [] },
      ricorda: ['Vince chi porta a zero i punti Vita dell’altro.', 'Viaggio 0: la creatura è subito risvegliata e può attaccare nello stesso turno.', 'Viaggio 1 o più: aspetta nella retrovia, un rintocco per turno.'],
      passi: [
        leggiPasso('Ti alleni contro Brina. Questi sono i suoi <b>punti Vita</b>: per vincere un duello devi portarli a zero prima che finiscano i tuoi.', '#p1'),
        leggiCarta(R.rapida, 'Ecco una creatura. La <b>Forza</b>, con la spada, serve per attaccare. Il <b>Vigore</b>, con lo scudo, serve per difendere.', '.base'),
        leggiCarta(R.rapida, 'Il numero nel cerchio è il <b>viaggio</b>: quanti tuoi turni passano prima che la creatura possa agire. Con 0 è subito pronta.', '.attesaN'),
        giocaDaMano(R.rapida, 'evoca', 'Evoca in prima linea', `Evochiamo ${n(R.rapida)}. La <b>prima linea</b> è vuota, quindi andrà subito lì a proteggere i tuoi punti Vita.`),
        chiudi('Puoi evocare <b>una creatura per turno</b>. Con viaggio 0 può attaccare già in questo turno: lo vedrai nella prossima lezione. Per ora termina il turno.'),
        giocaDaMano(R.lenta, 'evoca', 'Evoca', `${n(R.lenta)} ha viaggio 1: non è subito pronta, quindi aspetterà nella <b>retrovia</b>.`),
        leggiPasso('La creatura è <b>in viaggio</b>: per ora non attacca e non difende. All’inizio di ogni tuo turno il numero scende di 1, cioè di un <b>rintocco</b>.', () => inCampo(R.lenta)),
        chiudi('Termina il turno: al prossimo il viaggio sarà finito.'),
        leggiPasso('Si è <b>risvegliata</b>. Nella retrovia le creature sono <b>coperte</b>: Brina vede solo il dorso, finché non attaccano, vengono attaccate o passano in prima linea.', () => inCampo(R.lenta)),
        schieraCon(R.lenta, `Una volta per turno puoi <b>schierare</b> una creatura risvegliata in prima linea. ${n(R.rapida)} prenderà il suo posto nella retrovia.`)
      ], rivale: [] },
    { nome: 'Il combattimento', riassunto: 'Fasi del turno, attacchi e danni', ora: lontana, vitaRivale: colpo(R.lenta) + colpo(R.forte) + DB[R.forte].f - 10,
      io: { mano: [], fronte: R.lenta, retro: [R.forte] }, lui: { fronte: R.debole, retro: [R.debole] },
      ricorda: ['Conta la Forza di chi attacca contro il Vigore di chi difende.', 'La differenza è un danno: per il rivale se vinci lo scontro, per te se il difensore resiste.', 'Solo chi è in prima linea può colpire direttamente i punti Vita, se nessuno difende.'],
      passi: [
        leggiPasso('Un turno ha <b>cinque fasi</b>: nell’Adunanza peschi, nello Schieramento giochi le carte, nel Confronto attacchi, nel Consiglio prepari le insidie, nel Riposo finisci.', '#fasi'),
        passa(2, 'Le creature sono già in campo. Per attaccare passa al <b>Confronto</b>.'),
        attaccaCon(R.lenta, R.debole, 'La <b>Forza</b> di chi attacca si confronta con il <b>Vigore</b> di chi difende.'),
        leggiPasso('Hai vinto lo scontro e l’eccesso è diventato danno. Attenzione: se il Vigore è <b>più alto</b> della Forza, il difensore resiste e la differenza la perdi tu.', '#p1'),
        attaccaCon(R.forte, R.debole, 'Anche la <b>retrovia</b> attacca, ma solo altre creature. Colpisce prima la retrovia avversaria, anche se è coperta: qui sappiamo già chi si nasconde, di solito no.'),
        chiudi('Ogni creatura attacca <b>una volta per turno</b>. Brina non ha più difese: termina il turno e preparati al colpo finale.'),
        schieraCon(R.forte, `Solo chi è in <b>prima linea</b> può colpire i punti Vita. Porta lì ${n(R.forte)}, la tua creatura più forte.`),
        passa(2, 'Ora passa al Confronto.'),
        attaccaCon(R.forte, null, () => `Nessuno difende Brina: è un <b>attacco diretto</b>. ${n(R.forte)} toglie ${FO(R.forte)} punti Vita, abbastanza per vincere.`)
      ], rivale: [] },
    { nome: 'Ora ed elementi', riassunto: 'I due bonus che decidono gli scontri', ora: prima,
      io: { mano: [R.strategia, R.rapida], fronte: a, retro: [] }, lui: { fronte: R.coppia[1], retro: [] },
      ricorda: [`Durante la propria ora, una Casa ha +${REGOLE.bonusOra} Forza e +${REGOLE.bonusOra} Vigore.`, `L’elemento dà o toglie ${REGOLE.bonusElemento} Forza solo a chi attacca.`, 'L’ora cambia da sola ogni due turni: a volte conviene aspettare.'],
      passi: [
        leggiPasso(() => `Questa è l’<b>ora</b> in corso, uguale per tutti. Adesso è ${CASE[prima].nome}: le creature di quella Casa hanno <b>+${REGOLE.bonusOra} Forza e +${REGOLE.bonusOra} Vigore</b>.`, '.ora'),
        leggiPasso(() => `${n(b)} è della Casa ${CASE[prima].nome}, quindi adesso ha il bonus${R.coppia[1].bt ? '. Ha ricevuto anche un potenziamento' : ''}: il suo Vigore è <b>${TE(b, 1)}</b>.`, () => inCampo(b, 1)),
        leggiPasso(() => `Questo simbolo è l’<b>elemento</b>. ${ELEMENTI[DB[a].el].nome} prevale su ${ELEMENTI[DB[b].el].nome}: attaccando, ${n(a)} ottiene <b>+${REGOLE.bonusElemento} Forza</b>. Contro un elemento sfavorevole ne perderebbe ${REGOLE.bonusElemento}.`, () => inCampo(a) + ' .elem'),
        { ...chiudi(() => `Attaccare ora sarebbe un errore. La prossima ora però è <b>${CASE[h].nome}</b>, la Casa di ${n(a)}: conviene aspettare.`), sotto: scontroTra(a, b) },
        { ...passa(2, () => `È arrivata l’ora ${CASE[h].nome}: il bonus è passato dalla tua parte e lo scontro si è ribaltato. Passa al Confronto.`), sotto: () => DB[a].start ? '' : scontroTra(a, b)() },
        attaccaCon(a, b, () => `Bonus dell’ora ed elemento insieme${DB[a].start ? ', più l’effetto Carica della carta,' : ''} bastano per vincere.`)
      ], rivale: [] },
    { nome: 'Le arene', riassunto: 'Un bonus per tutti, uno solo per te', ora: lontana,
      io: { mano: [R.arena], fronte: R.lenta, retro: [{ id: R.forte, sig: 2 }] }, lui: { fronte: R.debole, retro: [] }, arena: [R.nemica, 1],
      ricorda: ['In campo c’è una sola arena: la nuova sostituisce la precedente.', 'Il bonus arena vale per entrambi.', 'Il bonus possessore è solo di chi l’ha giocata, una volta per turno.'],
      passi: [
        leggiPasso(() => `Al centro c’è l’<b>arena</b>, giocata da Brina. Il <b>bonus arena</b> vale per entrambi: ${minuscola(DB[R.nemica].bonusArena)}`, '.arenaA'),
        leggiPasso(() => `Il <b>bonus possessore</b> invece è solo di chi l’ha giocata, una volta per turno: ${minuscola(DB[R.nemica].bonusPossessore)}`, '.arenaA'),
        giocaDaMano(R.arena, 'arena', 'Sostituisci l’arena attiva', 'C’è posto per una sola arena. Gioca la tua: Brina perderà il suo bonus.'),
        { perche: () => `Ora l’arena è tua e puoi usarne il bonus: ${minuscola(DB[R.arena].bonusPossessore)}`, fai: () => scelta?.k !== 'arena' ? 'Seleziona l’arena' : $('#foglio [data-mira]') && conMira() ? 'Premi Usa il bonus' : $('.pedina.bers') ? 'Seleziona una creatura evidenziata' : 'Premi Usa il bonus', punta: () => scelta?.k !== 'arena' ? '.arenaA' : $('#foglio [data-mira]') && conMira() ? '#foglio [data-mira]' : $('.pedina.bers') ? '.pedina.bers' : '[data-bonus]', mossa: m => m.a === 'bonus' }
      ], rivale: [] },
    { nome: 'Strategie e offerte', riassunto: 'Effetti immediati e grandi creature', ora: lontana,
      io: { mano: [R.strategia, R.grande], retro: [R.rapida] }, lui: { fronte: R.elusiva || 'lupo', retro: [] },
      ricorda: ['Una strategia per turno, nello Schieramento.', `Un’offerta riduce il viaggio di ${REGOLE.offerta} rintocchi.`, 'La creatura offerta va al cimitero.'],
      passi: [
        giocaDaMano(R.strategia, 'strategia', 'Usa la strategia', () => `Le <b>strategie</b> hanno effetto immediato e se ne usa una per turno. ${n(R.strategia)}: ${minuscola(DB[R.strategia].testo)}`),
        { perche: `${n(R.grande)} ha viaggio ${DB[R.grande].r}: ${DB[R.grande].r > 1 ? 'un’attesa lunga' : 'non sarebbe subito in campo'}. Con un’<b>offerta</b> mandi al cimitero una tua creatura risvegliata e togli fino a ${REGOLE.offerta} rintocchi.`, fai: () => scelto(R.grande) ? `Premi Offri ${n(R.rapida)}` : `Seleziona ${n(R.grande)}`, punta: () => scelto(R.grande) ? '[data-off]' : inMano(R.grande), mossa: m => m.a === 'evoca' && cartaDi(m, R.grande) && !!m.off },
        leggiPasso(`Niente attesa: la creatura è già risvegliata in prima linea. Offri le creature deboli per far arrivare prima quelle forti.`, () => inCampo(R.grande))
      ], rivale: [] },
    { nome: 'Le insidie', riassunto: 'Sorprendere il rivale nel suo turno', ora: lontana,
      io: { mano: [R.insidia], fronte: R.grande, retro: [] }, lui: { fronte: R.elusiva || 'lupo', retro: [] },
      ricorda: ['Si preparano coperte nel Consiglio, fino a due.', 'Funzionano nel turno del rivale, quando la situazione è adatta.', 'È sempre una tua scelta: puoi anche conservarle.'],
      passi: [
        leggiPasso(() => `Nel suo turno Brina attaccherà con ${n(R.elusiva || 'lupo')}. Prepariamo una sorpresa.`, () => inCampo(R.elusiva || 'lupo', 1)),
        passa(3, 'Le <b>insidie</b> si preparano nel <b>Consiglio</b>, la fase dopo il Confronto. Oggi non attacchiamo: vai direttamente lì.'),
        giocaDaMano(R.insidia, 'prepara', 'Prepara coperta', `${n(R.insidia)}${R.esterna ? ', carta d’esempio fuori dal tuo mazzo' : ''}: ${minuscola(DB[R.insidia].testo)} Brina vedrà solo una carta coperta.`),
        chiudi('Durante l’attacco il gioco ti chiederà se usare l’insidia: tocca la carta per <b>attivarla</b>.'),
        leggiPasso(R.finale, () => inCampo(R.grande))
      ], rivale: [() => ({ a: 'fase', f: 2 }), d => ({ a: 'attacca', u: d.G.p[1].campo[0].u, tg: R.elusiva ? 'rivale' : d.G.p[0].campo[0].u })] },
    { nome: 'Il Firmamento', riassunto: 'Archetipi, Legami e Costellazioni', ora: lontana,
      io: { mano: [], fronte: C[0], retro: [C[1]], cielo: [C[2]] }, lui: { fronte: R.debole, retro: [] },
      ricorda: ['Due creature risvegliate dello stesso archetipo attivano il loro Legame.', 'Le Costellazioni non stanno nel mazzo: ne porti fino a tre nel Firmamento.', 'Puoi formarne una per turno, e può attaccare subito.'],
      passi: [
        leggiPasso(`${n(C[0])} e ${n(C[1])} appartengono allo stesso <b>archetipo</b>: ${ARCHETIPI[DB[C[2]].arc].nome}. Insieme attivano un <b>Legame</b>, un bonus scritto nel regolamento.`, () => inCampo(C[1])),
        leggiPasso('La pila blu sopra il mazzo è il tuo <b>Firmamento</b>: qui aspettano le <b>Costellazioni</b>, creature molto potenti che non stanno nel mazzo.', '#cielo'),
        { perche: () => `Unendo ${n(C[0])} e ${n(C[1])} puoi formare <b>${DB[C[2]].nome}</b>. Le due creature andranno al cimitero.`, fai: 'Apri il Firmamento, poi premi Unisci', punta: '#cielo', mossa: m => m.a === 'unisci' },
        leggiPasso(() => `${DB[C[2]].nome} è arrivata: ${FO(C[2])} Forza e ${TE(C[2])} Vigore. Non viaggia e può <b>attaccare subito</b>.`, () => inCampo(C[2])),
        passa(2, 'Mettiamola alla prova: passa al Confronto.'),
        h === 3 ? attaccaCon(C[2], null, `Entrando in campo, ${n(C[2])} ha già distrutto la difesa di Brina: attacca <b>direttamente</b>.`) : attaccaCon(C[2], R.debole, 'Ecco che cosa sa fare una Costellazione.')
      ], rivale: [] },
    { nome: 'La clessidra', riassunto: 'Le leggi delle ore, la sabbia e i risvegli', ora: 1, tempo: true,
      io: { mano: [R.lenta], fronte: C[0], retro: [{ id: 'germoglio', sig: 1 }, { id: 'mercante', sig: 1 }], sabbia: 2 }, lui: { fronte: 'ariete', retro: [] },
      ricorda: ['Ogni ora ha una legge, che vale per entrambi.', `Ricevi ${REGOLE.sabbiaTurno} sabbia per turno, fino a ${REGOLE.sabbiaMax}, e la spendi nei poteri della clessidra.`, 'Se più creature si risvegliano insieme, prima si risvegliano tutte, poi si attivano i loro effetti.'],
      passi: [
        leggiPasso(() => `Ogni ora ha una <b>legge</b> che cambia le regole per entrambi. Adesso è lo Zenit: ${minuscola(LEGGI[1].testo)}`, '.ora'),
        leggiPasso(() => `Questa è la tua <b>clessidra</b>. Il numero è la <b>sabbia</b>: ne ricevi ${REGOLE.sabbiaTurno} a ogni tuo turno e la spendi per piegare il tempo.`, '#tempo0'),
        { perche: () => `Un esempio: muovere la lancetta costa ${CLESSIDRA.lancetta.costo} sabbia e fa arrivare subito l’ora successiva, il <b>Vespro</b>.`, fai: 'Apri la clessidra, poi premi Muovi la lancetta', punta: '#tempo0', mossa: m => m.a === 'sabbia' && m.s === 'lancetta' },
        giocaDaMano(R.lenta, 'versa', 'Versa', 'La sabbia è finita, ma una volta per turno puoi <b>versare</b> una carta che non ti serve: va al cimitero e ricevi 1 sabbia.'),
        leggiPasso('Queste due creature sono in viaggio, con un solo rintocco. Al tuo prossimo turno si sveglieranno <b>insieme</b>.', () => inCampo('germoglio')),
        chiudi('Termina il turno e guarda che cosa succede.'),
        leggiPasso(() => `Prima si sono <b>risvegliate</b> tutte e due, poi si sono attivati gli <b>effetti</b>, uno alla volta: ${DB.germoglio.nome} ti ha curato, ${DB.mercante.nome} ti ha fatto pescare.`, () => inCampo('mercante'))
      ], rivale: [] },
    { nome: 'Quadrante e meridiana', riassunto: 'Accendere le ore per usare grandi poteri', ora: 2, tempo: true,
      io: { mano: [R.strategia, R.lenta], fronte: C[0], retro: [], sabbia: 1, quadrante: [1, 1, 0, 0] }, lui: { fronte: 'ariete', retro: [] },
      ricorda: ['Ogni ora ha una prova: si accende se la compi mentre quell’ora è in corso.', `Con ${REGOLE.oreMeridiana} ore accese usi un potere della meridiana, poi il quadrante si spegne.`, 'Contro il computer, il pulsante Auto gioca al posto tuo: lo accendi e lo spegni quando vuoi.'],
      passi: [
        leggiPasso('Le quattro luci alla base della clessidra sono il tuo <b>quadrante</b>, una per ora: Alba, Zenit, Vespro e Notte. Alba e Zenit sono già accese.', '#tempo0'),
        leggiPasso(() => `Ogni ora ha una <b>prova</b>: se la compi mentre è in corso, la sua luce si accende. Adesso è il Vespro, e la prova è: ${minuscola(PROVE[2])}.`, '.ora'),
        giocaDaMano(R.strategia, 'strategia', 'Usa la strategia', () => `Usiamo ${n(R.strategia)} per accendere il Vespro. Durante quest’ora puoi usare anche <b>due strategie</b> per turno.`),
        { perche: () => `Tre luci accese: la <b>meridiana</b> è pronta. Scegli uno dei quattro poteri, poi il quadrante si spegne e si ricomincia.`, fai: 'Apri la clessidra e scegli un potere', punta: '#tempo0', mossa: m => m.a === 'meridiana' },
        leggiPasso('Ora il tempo è dalla tua parte. Scegli quando muovere la lancetta e quali prove compiere: spesso è questo a decidere il duello.', '#tempo0')
      ], rivale: [] }
  ];
}
let LEZIONI = lezioniPer(1);
const TUTTE = (1 << LEZIONI.length) - 1;
const mossaTutorial = d => (LEZIONI[tut.lezione].rivale[tut.rivale++] || (() => ({ a: 'fine' })))(d);
function iniziaLezione(n) {
  LEZIONI = lezioniPer(S.base); const L = LEZIONI[n]; let u = 1; const c = id => ({ u: u++, id });
  const sveglia = x => x ? { ...unita(c(x.id || x)), ...(x.id ? x : {}) } : null; // { id, sig, bt } per partire in viaggio o con un potenziamento
  const p = ({ mano = [], fronte, retro, cielo = [], sabbia = 0, quadrante = [0, 0, 0, 0] }, mazzo) => ({ vita: REGOLE.vita, sabbia, quadrante: [...quadrante], campo: [sveglia(fronte), ...retro.map(sveglia), null, null, null].slice(0, 1 + REGOLE.retrovia), mano: mano.map(c), mazzo: mazzo.map(c), insidie: [], cimitero: [], usato: {}, cielo: cielo.map(c) });
  // primo: 0 fa cambiare l'ora nel turno del rivale; nelle lezioni brevi non succede quasi mai
  const G = { turno: 4, attivo: 0, fase: 1, primo: 1, ora: L.ora, vince: null, arena: null, semplice: !L.tempo, p: [p(L.io, mazzoIniziale(S.base).slice(0, 8)), p(L.lui, ['germoglio', 'balena', 'corvo', 'custode', 'balena', 'corvo'])] }; if (L.arena) G.arena = { ...c(L.arena[0]), i: L.arena[1], i0: L.arena[1] }; if (L.vitaRivale) G.p[1].vita = L.vitaRivale; for (const q of G.p) if (q.campo[0]) q.campo[0].vista = true;
  rivale = RIVALI[0]; livello = 1; D = new Duello(G); D.umano = 0; V = clone(G); tut = { lezione: n, passo: 0, rivale: 0, presi: 0, appena: 0 }; giro++; scelta = null; finito = false; occupato = false; diario = [`Lezione ${n + 1}: ${L.nome}.`];
  tut.intro = true; vai('duello');
}
// La voce del tutorial: chi parla ha un volto
const MAESTRO = RIVALI.find(r => r.id === 'duccio');
const INTRO = ['Ti do il benvenuto a Meridiana. Cominciamo dalle creature: le userai in ogni duello.', 'Ora si combatte. Bastano due numeri: la Forza di chi attacca e il Vigore di chi difende.', 'Il sole gira, e con lui la fortuna. Qui impari ad aspettare il momento giusto.', 'Il luogo del duello conta quanto chi combatte. Conquistiamone uno.', 'Non tutto si risolve con la spada: ci sono le strategie, e i sacrifici.', 'Il rivale crede di avere il turno tutto per sé. Prepariamogli una sorpresa.', 'Questa lezione è la più alta: guarda il cielo.', 'Ecco il segreto di Meridiana: qui il tempo non si aspetta, si muove.', 'Ultima lezione. Chi compie le prove giuste, all’ora giusta, comanda il sole.'];
const presentaLezione = n => apriFinestra(`<div class="esito lezioneI">${illustra([RUOLI[S.base].rapida, RUOLI[S.base].forte, RUOLI[S.base].coppia[0], RUOLI[S.base].arena, RUOLI[S.base].grande, RUOLI[S.base].insidia, LEZIONI[6].io.cielo[0], 'eterna', 'orologio'][n])}<p class="quale">Lezione ${n + 1} di ${LEZIONI.length}</p><h2>${LEZIONI[n].nome}</h2><div class="parla">${ritratto(MAESTRO)}<p>${INTRO[n]}</p></div><button class="tasto" data-chiudi>Comincia</button></div>`, 'introL');
// La × non fa perdere la lezione: la mette in pausa
const pausaLezione = () => apriFinestra(`<div class="guida pausaL"><h2>Lezione in pausa</h2><p>${LEZIONI[tut.lezione].nome}, passo ${Math.min(tut.passo + 1, LEZIONI[tut.lezione].passi.length)} di ${LEZIONI[tut.lezione].passi.length}. I granelli già ottenuti restano tuoi.</p><div class="tasti colonna"><button class="tasto" data-chiudi>Continua la lezione</button><button class="tasto vuoto" data-prossima="${tut.lezione}">Ricomincia la lezione</button><a class="tasto vuoto" href="#lezioni">Esci e vedi tutte le lezioni</a></div></div>`);
// Chiusa una finestra si riprende dal passo; dopo l'ultimo passo si torna all'elenco delle lezioni
finestra.addEventListener('close', () => { if (!tut || document.body.dataset.vista !== 'duello') return; if (finito && finestra.classList.contains('fineL')) return vai('lezioni'); mostraPasso() });
function chiudiTutorial() { if (tut) { tut = null; D = null; giro++; scelta = null; occupato = false } }
// Granelli del tutorial: ogni passo e ogni lezione si pagano una volta sola
const PREMIO_PASSO = 5, PREMIO_LEZIONE = 40;
function premiaPasso() {
  const n = tut.lezione, tot = LEZIONI[n].passi.length; tut.appena = 0; const l = $('#faro'), q = l && !l.hidden && l.getBoundingClientRect(); if (q) { scoppio(q.x + q.width / 2, q.y + q.height / 2, ['#ffd98a', '#fff3c9', '#e9b64f'], { n: 18, vel: 190 }); anello(q.x + q.width / 2, q.y + q.height / 2, '#ffd98a', Math.min(150, q.width * .8), .5) }
  tut.appena = (tut.passo > S.passi[n] ? PREMIO_PASSO : 0) + (tut.passo === tot && !(S.lezioni >> n & 1) ? PREMIO_LEZIONE : 0); if (!tut.appena) return; tut.presi += tut.appena; S.passi[n] = Math.max(S.passi[n], tut.passo); S.soldi += tut.appena; salva(); soldi();
}
function avantiPasso() { tut.passo++; premiaPasso(); scelta = null; suona('carta'); disegnaTavolo(); if (!passoOra()) { finito = true; fineLezione() } }
function indietroPasso() { tut.passo--; tut.appena = 0; scelta = null; suona('carta'); disegnaTavolo() }
const vale = x => typeof x === 'function' ? x() : x;
function mostraPasso() {
  const f = $('#passo'), p = passoOra(); if (!f) return;
  if (tut?.intro) { tut.intro = false; presentaLezione(tut.lezione) }
  if (!tut || !p || occupato || V.attivo || V.vince !== null || finito || finestra.open) { f.hidden = $('#faro').hidden = true; return }
  if (p.carta && idMano(scelta?.u) !== p.carta) { scelta = { k: 'mano', u: V.p[0].mano.find(c => c.id === p.carta).u, g: primoPiano() }; return disegnaTavolo() }
  const L = LEZIONI[tut.lezione], n = tut.passo, perche = vale(p.perche), fai = vale(p.fai), breve = !!(fai && scelta?.g); // con la carta in primo piano basta l'azione: la spiegazione si è già letta
  const testo = breve ? `<p class="fai">${fai}</p>` : `<header>${ritratto(MAESTRO)}<b>${L.nome}</b>${tut.appena ? `<span class="guadagno">+${tut.appena} granelli</span>` : ''}<button class="esci" data-salta aria-label="Metti in pausa la lezione">×</button></header><div class="tappe" role="img" aria-label="Passo ${n + 1} di ${L.passi.length}">${L.passi.map((_, i) => `<i class="${i < n ? 'fatta' : i === n ? 'ora' : ''}"></i>`).join('')}</div><p class="dice">${perche}</p>${vale(p.sotto) || ''}${fai ? `<p class="fai">${fai}</p>` : `<div class="azioni">${n && !L.passi[n - 1].fai ? '<button class="mini" data-indietro>Indietro</button>' : ''}<button class="tasto" data-avanti>${n === L.passi.length - 1 ? 'Concludi' : 'Continua'}</button></div>`}`;
  if (f.dataset.testo !== testo) { const nuovo = f.dataset.n !== `${tut.lezione}.${n}`; f.dataset.n = `${tut.lezione}.${n}`; f.innerHTML = testo; f.dataset.testo = testo; $('#voce').textContent = (breve ? '' : perche.replace(/<[^>]+>/g, '')) + (fai ? ' ' + fai : ''); f.classList.remove('scuoti'); f.classList.toggle('entra', nuovo); if (nuovo) parolePerVolta(f) }
  $('#faro').classList.toggle('tocca', !!fai); f.classList.toggle('breve', breve); $('#faro').classList.toggle('lieve', !!scelta?.g);
  f.hidden = $('#faro').hidden = false; illumina();
}
// Il testo compare una parola dopo l'altra; un tocco sul fumetto lo mostra tutto
function parolePerVolta(f) {
  const p = $('.dice', f); if (!p) return; let k = 0; const w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT), l = []; while (w.nextNode()) l.push(w.currentNode);
  for (const t of l) { const s = document.createDocumentFragment(); for (const x of t.data.split(/(\s+)/)) if (x.trim()) { const e = document.createElement('span'); e.textContent = x; e.style.setProperty('--k', k++); s.append(e) } else s.append(x); t.replaceWith(s) }
  f.style.setProperty('--parole', k); f.classList.add('scrive');
}
// Il faro segue il bersaglio; il fumetto gli sta accanto e non lo copre mai
function illumina() {
  const f = $('#passo'), l = $('#faro'), p = passoOra(); if (!f || f.hidden || !p) return;
  const b = $$(vale(p.punta)).map(x => x.getBoundingClientRect()).find(r => r.width && r.height); if (!b) { l.hidden = true; return }
  l.hidden = false; const m = 7, W = innerWidth, H = innerHeight, w = f.offsetWidth, h = f.offsetHeight;
  l.style.cssText = `left:${b.left - m}px;top:${b.top - m}px;width:${b.width + 2 * m}px;height:${b.height + 2 * m}px`;
  const sotto = H - b.bottom - 22, sopra = b.top - 22, dove = sotto >= h ? 'sotto' : sopra >= h ? 'sopra' : W - b.right - 22 >= w ? 'destra' : b.left - 22 >= w ? 'sinistra' : sotto > sopra ? 'sotto' : 'sopra';
  const cx = b.left + b.width / 2, x = dove === 'destra' ? b.right + 20 : dove === 'sinistra' ? b.left - w - 20 : Math.max(10, Math.min(W - w - 10, cx - w / 2)), y = dove === 'sotto' ? b.bottom + 20 : dove === 'sopra' ? b.top - h - 20 : Math.max(10, Math.min(H - h - 10, b.top + b.height / 2 - h / 2));
  f.style.left = x + 'px'; f.style.top = Math.max(6, Math.min(H - h - 6, y)) + 'px'; f.dataset.dove = dove; f.style.setProperty('--freccia', Math.max(18, Math.min(w - 18, cx - x)) + 'px');
}
setInterval(illumina, 120); addEventListener('resize', illumina);
function fineLezione() {
  const n = tut.lezione, ultima = n === LEZIONI.length - 1, prima = !S.stat.tutorial; S.lezioni |= 1 << n; if (S.lezioni === TUTTE) S.stat.tutorial = 1; const tutte = S.stat.tutorial && prima; premia(); salva(); soldi(); suona('vince'); mostraPasso();
  apriFinestra(`<div class="esito si">${illustra(INIZIALI[S.base].copertina)}<ol class="strada" aria-label="Lezioni completate">${LEZIONI.map((_, i) => `<li class="${S.lezioni >> i & 1 ? 'fatta' : ''} ${i === n ? 'qui' : ''}">${i + 1}</li>`).join('')}</ol><h2>${S.lezioni === TUTTE && ultima ? 'Tutorial completato' : 'Ben fatto!'}</h2>${tut.presi ? `<p class="preso">+${tut.presi} granelli per questa lezione</p>` : ''}${tutte ? '<p>Hai completato il tutorial e ricevi <b>200 granelli</b>, sufficienti per due bustine.</p>' : ''}<ul class="ricorda">${LEZIONI[n].ricorda.map(t => `<li>${t}</li>`).join('')}</ul>${prova && ultima ? `<p>Vuoi tenere <b>${INIZIALI[prova.h].nome}</b> o cambiare mazzo? I granelli guadagnati restano tuoi.</p>` : ''}<div class="tasti">${prova && ultima ? sceltaProva() : ultima ? '<button class="tasto" data-primo>Sfida Brina</button>' : `<button class="tasto" data-prossima="${n + 1}">Prossima lezione: ${LEZIONI[n + 1].nome}</button>`}${prova && ultima ? '' : '<a class="tasto vuoto" href="#lezioni">Tutte le lezioni</a>'}</div></div>`, 'fineL'); festeggia(ultima);
}
finestra.addEventListener('click', e => {
  const p = e.target.closest('[data-prossima]'); if (p) { finestra.close(); iniziaLezione(+p.dataset.prossima) }
  if (e.target.closest('[data-primo]')) { finestra.close(); tut = null; pronto(S.mazzi[S.scelto].carte) ? iniziaDuello('brina') : vai('mazzo') }
});
// Nelle lezioni si tocca solo ciò che è illuminato: un tocco altrove non fa nulla e richiama l'attenzione sul passo
vista.addEventListener('click', e => {
  const f = $('#passo'), p = passoOra(); if (f?.contains(e.target)) f.classList.remove('scrive'); if (!p || !f || f.hidden || f.contains(e.target) || $$(vale(p.punta)).some(x => x.contains(e.target))) return;
  if (p.carta || e.target.closest('.inMano,.pedina,.arenaA,.ins,#cimitero')) e.stopPropagation(); else if (e.target.closest('button') || scelta?.g) return;
  f.classList.remove('entra', 'scuoti'); void f.offsetWidth; f.classList.add('scuoti');
}, true);
