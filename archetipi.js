// Archetipi e Costellazioni. Ogni creatura appartiene al massimo a un archetipo (c.arc); due creature risvegliate dello stesso archetipo ne attivano il Legame.
// Le Costellazioni non stanno nel mazzo: aspettano nel Firmamento ed entrano unendo le creature indicate in "unione" ('@x' = una creatura qualsiasi dell'archetipo x).
const ARCHETIPI = {
  custodi: { nome: 'Custodi', casa: 0, legame: 'I tuoi Custodi ottengono +20 Vigore.', fisso: { t: 20 }, stile: 'Difesa',
    di: 'custode sentinella scudiera monaca badessa araldo quercia orsa chiocciola tartaruga tritone germoglio arborea' },
  stormo: { nome: 'Stormo', casa: 0, legame: 'All’inizio del tuo turno recuperi 30 punti Vita.', inizio: [['heal', 30]], stile: 'Guarigione',
    di: 'allodola passerotto cardellino cigno gru cicogna pellicano airone pegaso eos gabbiano rondine nibbio upupa falco aquila' },
  legione: { nome: 'Legione', casa: 1, legame: 'Le tue creature della Legione ottengono +20 Forza.', fisso: { f: 20 }, stile: 'Attacco',
    di: 'fante soldatino gladiatore lottatore arciera mercenario predone domatrice trombettiere campionessa condottiera tauron bellator' },
  braci: { nome: 'Braci', casa: 1, legame: 'Quando una tua creatura delle Braci attacca, infliggi 20 danni al rivale.', attacco: [['dmg', 20]], stile: 'Danni diretti',
    di: 'vipera galletto geco grillo brace scorpione cinghiale mantide iguana toro bisonte coccodrillo leone pantera tigre minotauro fenice vulcana pyraxis' },
  compagnia: { nome: 'Compagnia', casa: 2, legame: 'All’inizio del tuo turno la creatura nemica più forte perde 20 Vigore.', inizio: [['buff', 'eStrong', 0, -20]], stile: 'Indebolimento',
    di: 'marionetta chiavetta giocoliere sosia camaleonte ballerina spadaccina arlecchino funambolo illusionista ventriloquo prestigiatore croupier burattinaia scacco arcanum' },
  ladri: { nome: 'Ladri', casa: 2, legame: 'La prima volta in ogni turno in cui un tuo Ladro infligge danni al rivale, peschi una carta.', danni: [['draw', 1]], stile: 'Pesca',
    di: 'gatto volpe gazza donnola ladruncolo scimmia fennec banditore mercante argento spia usurpatore sibillo' },
  branco: { nome: 'Branco', casa: 3, legame: 'Ogni tua creatura del Branco ottiene +10 Forza per ogni altra creatura del Branco risvegliata.', altri: 10, stile: 'Numero',
    di: 'lupo lince rovine segugio iena sciacallo cerbero ombrano' },
  defunti: { nome: 'Defunti', casa: 3, legame: 'Quando un tuo Defunto viene distrutto, infliggi 30 danni al rivale.', morte: [['dmg', 30]], stile: 'Sacrificio',
    di: 'topo ossolino lucciola tombarolo bambola mummia becchino cavaliere strega scheletrico sacerdotessa vedova negromante mietitrice conte sepolcro peste banshee moros necrovar noctis' },
  automi: { nome: 'Automi', casa: 3, legame: 'All’inizio del tuo turno le tue creature in viaggio perdono un rintocco in più.', inizio: [['tick', 1]], stile: 'Velocità',
    di: 'gufo orsetto fatina cagnolino violinista lampionaia elefantino dondolo sarta carosello paladino celeste oriel scarabeo petardo trottola minatore cannone locomotiva rinoceronte fabbro lanciafiamme vaporeo ferragosto ferragor cucu gattomolla sicario aquilone corvomolla funebre chirottero manovella ramato chirurgo meccanica carceriere sposa mietitore orazero obliton' },
  ciurma: { nome: 'Ciurma', casa: 1, legame: 'Quando una tua creatura della Ciurma distrugge un difensore attaccandolo, ottiene +20 Forza.', preda: [['buff', 'self', 20, 0]], stile: 'Crescita',
    di: 'spadaccino granchio gambero corsaro piranha martello artigliere bucaniera tizzone ramiro mozzo vedetta spettrale nocchiera ammiraglio traghettatore contrabbandiere calipsa' }
};
for (const [k, a] of Object.entries(ARCHETIPI)) { a.id = k; a.carte = a.di.split(' '); for (const id of a.carte) DB[id].arc = k }
// "una creatura della Legione", "due Ladri": come si nomina chi appartiene a un archetipo
const DEGLI = { custodi: 'dei Custodi', stormo: 'dello Stormo', legione: 'della Legione', braci: 'delle Braci', compagnia: 'della Compagnia', ladri: 'dei Ladri', branco: 'del Branco', defunti: 'dei Defunti', automi: 'degli Automi', ciurma: 'della Ciurma' };
const K = (id, arc, casa, rar, el, nome, unione, f, t, storia, x = {}) => ({ id, arc, casa, rar, el, nome, tipo: 'creatura', stella: true, unione: unione.split(' '), r: 0, f, t, storia, ...x });
const COSTELLAZIONI = [
  K('bastione', 'custodi', 0, 4, 'terra', 'Bastione Errante', 'custode @custodi', 190, 330, 'Due guardiani, una sola porta. E ora la porta cammina.', { kw: 'guardia', open: [['shield', 'self']] }),
  K('polaris', 'custodi', 0, 5, 'luce', 'Polaris, Guardiana Immobile', '@custodi @custodi @custodi', 280, 430, 'Il cielo le gira attorno da sempre.', { kw: 'guardia', open: [['heal', 80], ['shield', 'aAll']] }),
  K('alagemella', 'stormo', 0, 4, 'aria', 'Ali Gemelle', 'allodola @stormo', 230, 220, 'Volano così vicine da avere un’ombra sola.', { kw: 'elusiva', open: [['tick', 1]] }),
  K('altair', 'stormo', 0, 5, 'aria', 'Altair, Volo del Mattino', '@stormo @stormo @stormo', 340, 330, 'Mille ali, e il cielo intero per bersaglio.', { kw: 'elusiva', open: [['heal', 60], ['draw', 1]] }),
  K('stendardo', 'legione', 1, 4, 'fuoco', 'Stendardo Vivente', 'fante @legione', 280, 220, 'Finché avanza, avanzano tutti.', { open: [['temp', 'aAll', 40]] }),
  K('arturo', 'legione', 1, 5, 'fuoco', 'Arturo, Generale d’Oro', '@legione @legione @legione', 400, 320, 'Ha vinto la prima guerra e non ha mai smesso.', { kw: 'furia' }),
  K('chimera', 'braci', 1, 4, 'fuoco', 'Chimera di Magma', 'toro @braci', 290, 220, 'La coda morde ciò che le corna hanno mancato.', { open: [['hit', 'eWeak', 150]] }),
  K('antares', 'braci', 1, 5, 'fuoco', 'Antares, Cuore di Brace', '@braci @braci @braci', 410, 310, 'La stella rossa punge una volta sola.', { open: [['hit', 'eAll', 150]], atk: [['dmg', 30]] }),
  K('bifronte', 'compagnia', 2, 4, 'ombra', 'Maschera Bifronte', 'marionetta @compagnia', 230, 230, 'Un volto ride, l’altro dà la carica.', { open: [['buff', 'eStrong', -60, -60]] }),
  K('mira', 'compagnia', 2, 5, 'ombra', 'Mira, Stella della Commedia', '@compagnia @compagnia @compagnia', 340, 340, 'Appare, scompare, e il pubblico applaude.', { kw: 'elusiva', open: [['reseal', 'eStrong', 2]] }),
  K('ombratetti', 'ladri', 2, 4, 'ombra', 'Ombra dei Tetti', 'volpe @ladri', 230, 200, 'Quattro occhi nel buio, e una borsa in meno.', { kw: 'elusiva', open: [['discard', 1]] }),
  K('rigel', 'ladri', 2, 5, 'aria', 'Rigel, Principe dei Ladri', '@ladri @ladri @ladri', 350, 330, 'Ha rubato una stella e la porta al dito.', { kw: 'elusiva', open: [['draw', 2]] }),
  K('duelune', 'branco', 3, 4, 'ombra', 'Lupo delle Due Lune', 'lupo @branco', 290, 220, 'Una luna per cacciare, una per tornare.', { open: [['hit', 'eWeak', 150]] }),
  K('sirio', 'branco', 3, 5, 'ombra', 'Sirio, Ululato Eterno', '@branco @branco @branco', 390, 330, 'Quando chiama, il branco risponde anche dal cielo.', { kw: 'furia' }),
  K('retopo', 'defunti', 3, 4, 'terra', 'Re dell’Ossario', 'topo @defunti', 240, 250, 'Il suo trono è fatto di chi c’era prima.', { kw: 'vampira' }),
  K('algol', 'defunti', 3, 5, 'ombra', 'Algol, Occhio della Morte', '@defunti @defunti @defunti', 370, 370, 'Batte la palpebra ogni tre notti. Nessuno le ha contate due volte.', { kw: 'vampira', open: [['revive', 1]] }),
  K('caldaione', 'automi', 3, 4, 'fuoco', 'Colosso a Scoppio', 'gufo @automi', 230, 200, 'Funziona benissimo, per pochi istanti alla volta.', { open: [['dmg', 60]] }),
  K('deneb', 'automi', 3, 5, 'terra', 'Deneb, Motore del Cielo', '@automi @automi @automi', 370, 390, 'È lui che fa girare le stelle, un dente alla volta.', { kw: 'guardia', start: [['buff', 'self', 20, 20]] }),
  K('polena', 'ciurma', 3, 4, 'acqua', 'Polena Maledetta', 'mozzo @ciurma', 260, 230, 'La nave è affondata. Lei no.', { open: [['bounce', 'eWeak']] }),
  K('canopo', 'ciurma', 1, 5, 'acqua', 'Canopo, Vascello di Stelle', '@ciurma @ciurma @ciurma', 400, 330, 'Salpa quando il mare e il cielo sono la stessa cosa.', { open: [['dmg', 60]], atk: [['dmg', 30]] })
];
const nomeUnione = m => m[0] === '@' ? `una creatura ${DEGLI[m.slice(1)]}` : DB[m].nome;
const testoUnione = c => { const v = []; for (const m of c.unione) { const u = v.find(x => x[0] === m); u ? u[1]++ : v.push([m, 1]) } return v.map(([m, n]) => m[0] === '@' ? n > 1 ? `${['', '', 'due', 'tre'][n]} creature ${DEGLI[m.slice(1)]}` : nomeUnione(m).replace('una creatura', c.unione.length > 1 ? 'un’altra creatura' : 'una creatura') : n > 1 ? `${['', '', 'due', 'tre'][n]} ${DB[m].nome}` : DB[m].nome).join(' + ') };
COSTELLAZIONI.forEach((c, i) => { c.testo = descrivi(c); c.materiali = testoUnione(c); c.numero = i + 1; c.serie = 0; DB[c.id] = c });
const FIRMAMENTO = 3; // quante Costellazioni si portano in duello
const vaBene = (m, id) => m[0] === '@' ? DB[id].arc === m.slice(1) : m === id;
// Ciò che manca, tra le carte indicate, per formare una Costellazione: prima i nomi precisi, poi gli archetipi
function mancanti(c, carte) { const l = [...carte], no = []; for (const m of [...c.unione].sort((a, b) => (a[0] === '@') - (b[0] === '@'))) { const k = l.findIndex(id => vaBene(m, id)); k < 0 ? no.push(m) : l.splice(k, 1) } return no }
// Quanto è facile formarla con questo mazzo: copie utili, contando meno le creature lente
const facilita = (c, m) => c.unione.reduce((t, x) => t + Math.log(m.filter(id => vaBene(x, id)).reduce((n, id) => n + 1 / (1 + DB[id].r * .4), 0) + .01), 0);
// Firmamento automatico: le Costellazioni possibili con il mazzo, le più facili per prime
const cieloDi = (mazzo, n = FIRMAMENTO) => COSTELLAZIONI.filter(c => !mancanti(c, mazzo).length).sort((a, b) => facilita(b, mazzo) + (b.rar - a.rar) * .5 - facilita(a, mazzo)).slice(0, n).map(c => c.id);
// I rivali: nessuna a Facile, poi sempre di più
const cieloRivale = (mazzo, liv) => liv ? cieloDi(mazzo, [0, 1, 2, 3][liv]) : [];
const creatureLegate = (G, i, a) => G.p[i].campo.filter(c => c && !c.sig && DB[c.id].arc === a).length;
const legameAttivo = (G, i, a) => !!a && !G.semplice && creatureLegate(G, i, a) > 1;
if (typeof module !== 'undefined') Object.assign(globalThis, { ARCHETIPI, COSTELLAZIONI, FIRMAMENTO, DEGLI, mancanti, vaBene, cieloDi, cieloRivale, nomeUnione, legameAttivo, creatureLegate });
