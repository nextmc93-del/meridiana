// Archetipi e Costellazioni. Ogni creatura appartiene al massimo a un archetipo (c.arc); due creature risvegliate dello stesso archetipo ne attivano il Legame.
// Le Costellazioni non stanno nel mazzo: aspettano nel Firmamento ed entrano unendo le creature indicate in "unione" ('@x' = una creatura qualsiasi dell'archetipo x).
const ARCHETIPI = {
  custodi: { nome: 'Custodi', casa: 0, legame: 'I tuoi Custodi ottengono +40 Vigore.', fisso: { t: 40 }, stile: 'Difesa',
    di: 'custode sentinella scudiera monaca badessa araldo quercia orsa chiocciola tartaruga tritone germoglio arborea' },
  stormo: { nome: 'Stormo', casa: 0, legame: 'All’inizio del tuo turno recuperi 50 punti Vita.', inizio: [['heal', 50]], stile: 'Guarigione',
    di: 'allodola passerotto cardellino cigno gru cicogna pellicano airone pegaso eos gabbiano rondine nibbio upupa falco aquila' },
  legione: { nome: 'Legione', casa: 1, legame: 'Le tue creature della Legione ottengono +10 Forza.', fisso: { f: 10 }, stile: 'Attacco',
    di: 'fante soldatino gladiatore lottatore arciera mercenario predone domatrice trombettiere campionessa condottiera tauron bellator' },
  braci: { nome: 'Braci', casa: 1, legame: 'Quando una tua creatura delle Braci attacca, infliggi 30 danni al rivale.', attacco: [['dmg', 30]], stile: 'Danni diretti',
    di: 'vipera galletto geco grillo brace scorpione cinghiale mantide iguana toro bisonte coccodrillo leone pantera tigre minotauro fenice vulcana pyraxis' },
  compagnia: { nome: 'Compagnia', casa: 2, legame: 'All’inizio del tuo turno la creatura nemica più forte perde 10 Vigore.', inizio: [['buff', 'eStrong', 0, -10]], stile: 'Indebolimento',
    di: 'marionetta chiavetta giocoliere sosia camaleonte ballerina spadaccina arlecchino funambolo illusionista ventriloquo prestigiatore croupier burattinaia scacco arcanum' },
  ladri: { nome: 'Ladri', casa: 2, legame: 'La prima volta in ogni turno in cui un tuo Ladro infligge danni al rivale, gli rubi il tempo: peschi una carta e ricevi 1 sabbia.', danni: [['draw', 1], ['sabbia', 1]], stile: 'Pesca',
    di: 'gatto volpe gazza donnola ladruncolo scimmia fennec banditore mercante argento spia usurpatore sibillo' },
  branco: { nome: 'Branco', casa: 3, legame: 'Ogni tua creatura del Branco ottiene +10 Forza per ogni altra creatura del Branco risvegliata.', altri: 10, stile: 'Numero',
    di: 'lupo lince rovine segugio iena sciacallo cerbero ombrano' },
  defunti: { nome: 'Defunti', casa: 3, legame: 'Quando un tuo Defunto viene distrutto, infliggi 30 danni al rivale.', morte: [['dmg', 30]], stile: 'Sacrificio',
    di: 'topo ossolino lucciola tombarolo bambola mummia becchino cavaliere strega scheletrico sacerdotessa vedova negromante mietitrice conte sepolcro peste banshee moros necrovar noctis' },
  automi: { nome: 'Automi', casa: 3, legame: 'All’inizio del tuo turno le tue creature in viaggio perdono un rintocco in più.', inizio: [['tick', 1]], stile: 'Velocità',
    di: 'gufo orsetto fatina cagnolino violinista lampionaia elefantino dondolo sarta carosello paladino celeste oriel scarabeo petardo trottola minatore cannone locomotiva rinoceronte fabbro lanciafiamme vaporeo ferragosto ferragor cucu gattomolla sicario aquilone corvomolla funebre chirottero manovella ramato chirurgo meccanica carceriere sposa mietitore orazero obliton' },
  ciurma: { nome: 'Ciurma', casa: 1, legame: 'Quando una tua creatura della Ciurma distrugge un difensore attaccandolo, ottiene +20 Forza.', preda: [['buff', 'self', 20, 0]], stile: 'Crescita',
    di: 'spadaccino granchio gambero corsaro piranha martello artigliere bucaniera tizzone ramiro mozzo vedetta spettrale nocchiera ammiraglio traghettatore contrabbandiere calipsa' },
  // Archetipi nati con le espansioni 6-9: le loro carte si riconoscono dal campo arc in cards.js
  maschere: { nome: 'Mascherati', casa: 2, legame: 'Quando una tua creatura coperta viene scoperta, infliggi 20 danni al rivale.', scoperta: [['dmg', 20]], stile: 'Sorpresa' },
  saltimbanchi: { nome: 'Saltimbanchi', casa: 1, legame: 'Quando un tuo Saltimbanco attacca, le tue creature ottengono +10 Forza fino a fine turno.', attacco: [['temp', 'aAll', 10]], stile: 'Slancio' },
  astrali: { nome: 'Astrali', casa: 0, legame: 'Quando formi una Costellazione, peschi una carta e recuperi 50 punti Vita.', unione: [['draw', 1], ['heal', 50]], stile: 'Costellazioni' },
  meteore: { nome: 'Meteore', casa: 1, legame: 'Quando una tua creatura si risveglia, infliggi 20 danni al rivale.', risveglio: [['dmg', 20]], stile: 'Pioggia di danni' },
  silvani: { nome: 'Silvani', casa: 0, legame: 'Alla fine del tuo turno le tue creature risvegliate ottengono +10 Vigore.', fine: [['buff', 'aAll', 0, 10]], stile: 'Attesa' },
  fatati: { nome: 'Fatati', casa: 2, legame: 'Quando un tuo Fatato viene attaccato, chi attacca perde 30 Forza.', difesa: [['buff', 'ctx', -30, 0]], stile: 'Inganno' },
  miraggi: { nome: 'Miraggi', casa: 2, legame: 'Quando una tua creatura torna in mano, recuperi 40 punti Vita.', rientro: [['heal', 40]], stile: 'Ritorno' },
  dinastia: { nome: 'Dinastia', casa: 3, legame: 'Le tue creature della Dinastia ottengono +10 Forza e +10 Vigore.', fisso: { f: 10, t: 10 }, stile: 'Equilibrio' },
  // Archetipi delle espansioni 10 e 11
  glaciali: { nome: 'Glaciali', casa: 2, legame: 'La prima volta in ogni tuo turno in cui usi un potere della clessidra, la creatura nemica più forte perde 20 Forza.', potere: [['buff', 'eStrong', -20, 0]], stile: 'Rallentamento' },
  norreni: { nome: 'Norreni', casa: 1, legame: 'All’inizio del tuo turno ricevi 1 sabbia in più.', inizio: [['sabbia', 1]], stile: 'Clessidra' },
  sognatori: { nome: 'Sognatori', casa: 0, legame: 'Quando una tua creatura si risveglia, recuperi 30 punti Vita.', risveglio: [['heal', 30]], stile: 'Viaggio' },
  incubi: { nome: 'Incubi', casa: 3, legame: 'Alla fine del tuo turno infliggi 20 danni al rivale.', fine: [['dmg', 20]], stile: 'Logoramento' },
  // Archetipi dell'espansione 12
  sauriani: { nome: 'Sauriani', casa: 1, legame: 'Quando un tuo Sauriano distrugge un difensore attaccandolo, recuperi 40 punti Vita.', preda: [['heal', 40]], stile: 'Predazione' },
  simulacri: { nome: 'Simulacri', casa: 2, legame: 'Quando un tuo Simulacro viene distrutto, ricevi 1 sabbia e le tue creature in viaggio perdono un rintocco.', morte: [['sabbia', 1], ['tick', 1]], stile: 'Ricostruzione' },
  // Archetipi dell'espansione 13
  samurai: { nome: 'Samurai', casa: 1, legame: 'Quando una tua Samurai attacca, ottiene +10 Forza e +10 Vigore.', attacco: [['buff', 'self', 10, 10]], stile: 'Disciplina' },
  ninja: { nome: 'Ninja', casa: 3, legame: 'Quando una tua Ninja distrugge un difensore attaccandolo, infliggi 30 danni al rivale e, se è nella retrovia, torna coperta.', preda: [['dmg', 30], ['copri', 'self']], stile: 'Agguato' }
};
for (const [k, a] of Object.entries(ARCHETIPI)) { a.id = k; a.carte = a.di ? a.di.split(' ') : []; for (const id of a.carte) DB[id].arc = k; a.carte.push(...CARTE.filter(c => c.arc === k && !a.carte.includes(c.id)).map(c => c.id)) }
// "una creatura della Legione", "due Ladri": come si nomina chi appartiene a un archetipo
const DEGLI = { custodi: 'dei Custodi', stormo: 'dello Stormo', legione: 'della Legione', braci: 'delle Braci', compagnia: 'della Compagnia', ladri: 'dei Ladri', branco: 'del Branco', defunti: 'dei Defunti', automi: 'degli Automi', ciurma: 'della Ciurma', maschere: 'dei Mascherati', saltimbanchi: 'dei Saltimbanchi', astrali: 'degli Astrali', meteore: 'delle Meteore', silvani: 'dei Silvani', fatati: 'dei Fatati', miraggi: 'dei Miraggi', dinastia: 'della Dinastia', glaciali: 'dei Glaciali', norreni: 'dei Norreni', sognatori: 'dei Sognatori', incubi: 'degli Incubi', sauriani: 'dei Sauriani', simulacri: 'dei Simulacri', samurai: 'delle Samurai', ninja: 'delle Ninja' };
const K = (id, arc, casa, rar, el, nome, unione, f, t, storia, x = {}) => ({ id, arc, casa, rar, el, nome, tipo: 'creatura', stella: true, unione: unione.split(' '), r: 0, f, t, storia, ...x });
const COSTELLAZIONI = [
  K('bastione', 'custodi', 0, 4, 'terra', 'Bastione Errante', 'custode @custodi', 190, 330, 'Due guardiani, una sola porta. E ora la porta cammina.', { kw: 'guardia', open: [['shield', 'self']] }),
  K('polaris', 'custodi', 0, 5, 'luce', 'Polaris, Guardiana Immobile', '@custodi @custodi @custodi', 280, 430, 'Il cielo le gira attorno da sempre.', { kw: 'guardia', open: [['heal', 80], ['shield', 'aAll']] }),
  K('alagemella', 'stormo', 0, 4, 'aria', 'Ali Gemelle', 'allodola @stormo', 230, 220, 'Volano così vicine da avere un’ombra sola.', { kw: 'elusiva', open: [['tick', 1]] }),
  K('altair', 'stormo', 0, 5, 'aria', 'Altair, Volo del Mattino', '@stormo @stormo @stormo', 340, 330, 'Mille ali, e il cielo intero per bersaglio.', { kw: 'elusiva', open: [['heal', 60], ['draw', 1]] }),
  K('stendardo', 'legione', 1, 4, 'fuoco', 'Stendardo Vivente', 'fante @legione', 280, 220, 'Finché avanza, avanzano tutti.', { open: [['temp', 'aAll', 40]] }),
  K('arturo', 'legione', 1, 5, 'fuoco', 'Arturo, Generale d’Oro', '@legione @legione @legione', 380, 300, 'Ha vinto la prima guerra e non ha mai smesso.', { kw: 'furia' }),
  K('chimera', 'braci', 1, 4, 'fuoco', 'Chimera di Magma', 'toro @braci', 290, 220, 'La coda morde ciò che le corna hanno mancato.', { open: [['hit', 'eWeak', 150]] }),
  K('antares', 'braci', 1, 5, 'fuoco', 'Antares, Cuore di Brace', '@braci @braci @braci', 420, 330, 'La stella rossa punge una volta sola.', { open: [['hit', 'eAll', 150]], atk: [['dmg', 30]] }),
  K('bifronte', 'compagnia', 2, 4, 'ombra', 'Maschera Bifronte', 'marionetta @compagnia', 230, 230, 'Un volto ride, l’altro dà la carica.', { open: [['buff', 'eStrong', -60, -60]] }),
  K('mira', 'compagnia', 2, 5, 'ombra', 'Mira, Stella della Commedia', '@compagnia @compagnia @compagnia', 340, 340, 'Appare, scompare, e il pubblico applaude.', { kw: 'elusiva', open: [['reseal', 'eStrong', 2]] }),
  K('ombratetti', 'ladri', 2, 4, 'ombra', 'Ombra dei Tetti', 'volpe @ladri', 230, 200, 'Quattro occhi nel buio, e una borsa in meno.', { kw: 'elusiva', open: [['discard', 1]] }),
  K('rigel', 'ladri', 2, 5, 'aria', 'Rigel, Principe dei Ladri', '@ladri @ladri @ladri', 350, 330, 'Ha rubato una stella e la porta al dito.', { kw: 'elusiva', open: [['draw', 2]] }),
  K('duelune', 'branco', 3, 4, 'ombra', 'Lupo delle Due Lune', 'lupo @branco', 290, 220, 'Una luna per cacciare, una per tornare.', { open: [['hit', 'eWeak', 150]] }),
  K('sirio', 'branco', 3, 5, 'ombra', 'Sirio, Ululato Eterno', '@branco @branco @branco', 370, 310, 'Quando chiama, il branco risponde anche dal cielo.', { kw: 'furia' }),
  K('retopo', 'defunti', 3, 4, 'terra', 'Re dell’Ossario', 'topo @defunti', 240, 250, 'Il suo trono è fatto di chi c’era prima.', { kw: 'vampira' }),
  K('algol', 'defunti', 3, 5, 'ombra', 'Algol, Occhio della Morte', '@defunti @defunti @defunti', 370, 370, 'Batte la palpebra ogni tre notti. Nessuno le ha contate due volte.', { kw: 'vampira', open: [['revive', 1]] }),
  K('caldaione', 'automi', 3, 4, 'fuoco', 'Colosso a Scoppio', 'gufo @automi', 230, 200, 'Funziona benissimo, per pochi istanti alla volta.', { open: [['dmg', 60]] }),
  K('deneb', 'automi', 3, 5, 'terra', 'Deneb, Motore del Cielo', '@automi @automi @automi', 370, 390, 'È lui che fa girare le stelle, un dente alla volta.', { kw: 'guardia', start: [['buff', 'self', 20, 20]] }),
  K('polena', 'ciurma', 3, 4, 'acqua', 'Polena Maledetta', 'mozzo @ciurma', 260, 230, 'La nave è affondata. Lei no.', { open: [['bounce', 'eWeak']] }),
  K('canopo', 'ciurma', 1, 5, 'acqua', 'Canopo, Vascello di Stelle', '@ciurma @ciurma @ciurma', 400, 330, 'Salpa quando il mare e il cielo sono la stessa cosa.', { open: [['dmg', 60]], atk: [['dmg', 30]] }),
  // Archetipi delle espansioni 6-9
  K('millevolti', 'maschere', 2, 4, 'aria', 'Ballo dei Mille Volti', 'bautta @maschere', 240, 220, 'Cambiano maschera a ogni giro. L’orchestra non se ne accorge.', { open: [['buff', 'eStrong', -40, -40], ['draw', 1]] }),
  K('mirach', 'maschere', 2, 5, 'ombra', 'Mirach, la Dama Velata', '@maschere @maschere @maschere', 350, 330, 'Sotto il velo ce n’è un altro. E poi un altro.', { kw: 'elusiva', open: [['reseal', 'eStrong', 2], ['dmg', 40]] }),
  K('piramideumana', 'saltimbanchi', 1, 4, 'terra', 'Torre dei Saltimbanchi', 'zanni @saltimbanchi', 270, 230, 'Chi sta sotto conta i secondi. Chi sta sopra, le stelle.', { open: [['temp', 'aAll', 30], ['dmg', 20]] }),
  K('castore', 'saltimbanchi', 1, 5, 'fuoco', 'Castore, Acrobata Celeste', '@saltimbanchi @saltimbanchi @saltimbanchi', 400, 310, 'Salta da una stella all’altra, e non guarda mai giù.', { kw: 'furia', open: [['temp', 'aAll', 40]] }),
  K('planetario', 'astrali', 0, 4, 'luce', 'Planetario Vivente', 'stellina @astrali', 220, 260, 'Ogni sera ripassa il cielo, per non dimenticarne neanche un pezzo.', { open: [['draw', 1], ['tick', 1]] }),
  K('alphecca', 'astrali', 0, 5, 'luce', 'Alphecca, Corona Boreale', '@astrali @astrali @astrali', 330, 390, 'La corona più antica non sta sulla testa di nessun re.', { open: [['draw', 2], ['heal', 60]] }),
  K('sciame', 'meteore', 1, 4, 'fuoco', 'Sciame Ardente', 'scintillastro @meteore', 290, 200, 'Un desiderio per ognuna. Fate in fretta.', { open: [['dmg', 50], ['hit', 'eWeak', 120]] }),
  K('aldebaran', 'meteore', 1, 5, 'fuoco', 'Aldebaran, Occhio Ardente', '@meteore @meteore @meteore', 420, 290, 'Guarda la terra da lontano, e la terra si scalda.', { open: [['dmg', 80], ['hit', 'eWeak', 200]] }),
  K('boscocammina', 'silvani', 0, 4, 'terra', 'Bosco che Cammina', 'ghiandino @silvani', 200, 310, 'Nessuno l’ha visto muoversi. Ieri, però, era più in là.', { kw: 'guardia', open: [['buff', 'aAll', 0, 30]] }),
  K('capella', 'silvani', 0, 5, 'terra', 'Capella, Madre dei Germogli', '@silvani @silvani @silvani', 300, 430, 'Dove posa lo zoccolo, la stella torna a essere seme.', { kw: 'guardia', start: [['buff', 'aAll', 10, 10], ['heal', 30]] }),
  K('lucciole', 'fatati', 2, 4, 'aria', 'Cerchio di Lucciole', 'folletto @fatati', 220, 230, 'Seguitele pure. Loro sanno dove vanno, voi no.', { kw: 'elusiva', open: [['delay', 1], ['heal', 30]] }),
  K('alhena', 'fatati', 2, 5, 'aria', 'Alhena, Sposa delle Fate', '@fatati @fatati @fatati', 320, 370, 'Il suo strascico è la nebbia del mattino, e guai a chi lo calpesta.', { open: [['bounce', 'eStrong'], ['buff', 'eAll', -20, -20]] }),
  K('carovana', 'miraggi', 2, 4, 'aria', 'Carovana Fantasma', 'cammelliere @miraggi', 240, 220, 'Passa ogni cent’anni, e ha sempre un posto libero.', { open: [['draw', 1], ['heal', 40]] }),
  K('fomalhaut', 'miraggi', 2, 5, 'acqua', 'Fomalhaut, Stella Solitaria', '@miraggi @miraggi @miraggi', 350, 340, 'Brilla da sola in fondo al deserto. Avvicinarsi non serve.', { kw: 'elusiva', open: [['bounce', 'eStrong'], ['heal', 60]] }),
  K('sfingedoppia', 'dinastia', 3, 4, 'terra', 'Sfinge dei Due Regni', 'mummietta @dinastia', 250, 260, 'Una testa fa la domanda, l’altra suggerisce la risposta sbagliata.', { kw: 'guardia', open: [['hit', 'eWeak', 120]] }),
  K('thuban', 'dinastia', 3, 5, 'ombra', 'Thuban, Stella dei Faraoni', '@dinastia @dinastia @dinastia', 380, 380, 'Le piramidi puntavano a lei. Lei non ha mai distolto lo sguardo.', { open: [['revive', 2], ['heal', 40]] }),
  // Archetipi delle espansioni 10 e 11
  K('slittaalbe', 'glaciali', 0, 4, 'acqua', 'Slitta delle Due Albe', 'renna @glaciali', 220, 270, 'Parte al tramonto e arriva prima.', { open: [['heal', 50], ['delay', 1]] }),
  K('kochab', 'glaciali', 0, 5, 'luce', 'Kochab, Custode del Polo', '@glaciali @glaciali @glaciali', 330, 390, 'Il polo si sposta. Lui lo rimette a posto.', { kw: 'guardia', open: [['reseal', 'eStrong', 2], ['heal', 60]] }),
  K('dracoprua', 'norreni', 1, 4, 'fuoco', 'Prua di Drago', 'razziatorenord @norreni', 290, 210, 'La nave l’hanno costruita dopo, attorno a lei.', { open: [['dmg', 40], ['temp', 'aAll', 20]] }),
  K('mizar', 'norreni', 1, 5, 'fuoco', 'Mizar, Carro del Nord', '@norreni @norreni @norreni', 400, 310, 'Sette ruote di fuoco, e nessuno che chieda strada.', { kw: 'furia', open: [['sabbia', 2]] }),
  K('greggeluna', 'sognatori', 0, 4, 'aria', 'Gregge della Buonanotte', 'pecorella @sognatori', 210, 270, 'Contatele pure. Loro stanno contando voi.', { open: [['heal', 50], ['tick', 1]] }),
  K('alcione', 'sognatori', 0, 5, 'luce', 'Alcione, Custode dei Sogni', '@sognatori @sognatori @sognatori', 340, 380, 'Cova i sogni finché non sono pronti a volare.', { open: [['heal', 60], ['draw', 1], ['tick', 1]] }),
  K('buiocorridoio', 'incubi', 3, 4, 'ombra', 'Il Buio in Fondo al Corridoio', 'ombraletto @incubi', 270, 230, 'L’interruttore era proprio lì.', { open: [['dmg', 40], ['hit', 'eWeak', 120]] }),
  K('zaurak', 'incubi', 3, 5, 'ombra', 'Zaurak, Barca degli Incubi', '@incubi @incubi @incubi', 390, 350, 'Passa a prendere chi si gira nel letto.', { kw: 'vampira', open: [['hit', 'eStrong', 300]] }),
  // Archetipi dell'espansione 12
  K('scheletrostelle', 'sauriani', 1, 4, 'terra', 'Scheletro di Stelle', 'artigliorosso @sauriani', 290, 220, 'Gli manca un osso. Brilla in un’altra galassia.', { open: [['dmg', 40], ['hit', 'eWeak', 120]] }),
  K('etamin', 'sauriani', 1, 5, 'fuoco', 'Etamin, Occhio del Drago Antico', '@sauriani @sauriani @sauriani', 410, 320, 'L’ultima cosa che videro i Sauriani. La prima che vedrai tu.', { kw: 'furia', open: [['reperto'], ['dmg', 40]] }),
  K('statuacielo', 'simulacri', 2, 4, 'luce', 'Statua del Cielo Spezzato', 'danzatricegiada @simulacri', 240, 240, 'Tra una crepa e l’altra si vede la notte.', { open: [['buff', 'eStrong', -40, -40], ['draw', 1]] }),
  K('mirfak', 'simulacri', 3, 5, 'ombra', 'Mirfak, Gigante Riacceso', '@simulacri @simulacri @simulacri', 380, 380, 'Spento per un’era. Ripartito con un sospiro.', { kw: 'guardia', open: [['revive', 2], ['reperto']] }),
  // Archetipi dell'espansione 13
  K('sentinellacielo', 'samurai', 0, 4, 'luce', 'Sentinella del Cancello Celeste', 'guardiacancello @samurai', 230, 290, 'Il cielo ha una porta. Lei ha la chiave e un’opinione su di te.', { kw: 'guardia', open: [['heal', 60], ['shield', 'self']] }),
  K('alnair', 'samurai', 1, 5, 'fuoco', 'Alnair, Armatura di Stelle', '@samurai @samurai @samurai', 400, 320, 'Ogni piastra è una stella caduta in battaglia.', { open: [['rinfodera'], ['dmg', 50]], pri: [['temp', 'aAll', 30]] }),
  K('danzalunanuova', 'ninja', 2, 4, 'ombra', 'Danza della Luna Nuova', 'danzaventagli @ninja', 240, 240, 'Nessuno l’ha vista danzare. Tutti ricordano la musica.', { open: [['buff', 'eStrong', -40, -40], ['draw', 1]] }),
  K('shaula', 'ninja', 3, 5, 'ombra', 'Shaula, Ago dello Scorpione', '@ninja @ninja @ninja', 380, 330, 'Una sola puntura, dall’altra parte del cielo.', { kw: 'elusiva', open: [['hit', 'eStrong', 300]], pri: [['dmg', 50]] }),
  // Mitiche: quattro creature di due archetipi
  K('vega', 'custodi', 0, 6, 'luce', 'Vega, Corona dell’Alba', '@custodi @custodi @stormo @stormo', 420, 520, 'Quando si accese, la notte chiese scusa e se ne andò.', { kw: 'guardia', open: [['heal', 150], ['shield', 'aAll']], start: [['heal', 50]] }),
  K('betelgeuse', 'legione', 1, 6, 'fuoco', 'Betelgeuse, Gigante Rossa', '@legione @legione @braci @braci', 540, 420, 'Sta per esplodere da mille anni. Oggi le sembra un buon giorno.', { kw: 'furia', open: [['dmg', 100]] }),
  K('spica', 'compagnia', 2, 6, 'aria', 'Spica, Trama del Vespro', '@compagnia @compagnia @ladri @ladri', 450, 450, 'Ha scritto il finale prima dell’inizio, e ci ha messo la firma.', { kw: 'elusiva', open: [['bounce', 'eStrong'], ['discard', 1], ['draw', 2]] }),
  K('achernar', 'branco', 3, 6, 'ombra', 'Achernar, Foce della Notte', '@branco @branco @defunti @defunti', 490, 440, 'Il fiume delle stelle finisce qui. Tutto finisce qui.', { kw: 'vampira', open: [['kill', 'eStrong'], ['revive', 2]] })
];
const nomeUnione = m => m[0] === '@' ? `una creatura ${DEGLI[m.slice(1)]}` : DB[m].nome;
const testoUnione = c => { const v = []; for (const m of c.unione) { const u = v.find(x => x[0] === m); u ? u[1]++ : v.push([m, 1]) } return v.map(([m, n]) => m[0] === '@' ? n > 1 ? `${['', '', 'due', 'tre'][n]} creature ${DEGLI[m.slice(1)]}` : nomeUnione(m).replace('una creatura', c.unione.length > 1 ? 'un’altra creatura' : 'una creatura') : n > 1 ? `${['', '', 'due', 'tre'][n]} ${DB[m].nome}` : DB[m].nome).join(' + ') };
// Le Costellazioni si trovano nelle bustine: ognuna sta in un'espansione che contiene il suo archetipo, o in una successiva
const CIELO_SERIE = ['bastione stendardo bifronte duelune polaris', 'alagemella chimera ombratetti retopo algol achernar', 'polena altair canopo vega', 'caldaione mira rigel deneb spica', 'arturo antares sirio betelgeuse', 'piramideumana millevolti castore mirach', 'planetario sciame alphecca aldebaran', 'boscocammina lucciole capella alhena', 'carovana sfingedoppia fomalhaut thuban', 'slittaalbe dracoprua kochab mizar', 'greggeluna buiocorridoio alcione zaurak', 'scheletrostelle statuacielo etamin mirfak', 'sentinellacielo danzalunanuova alnair shaula'].map(t => t.split(' '));
COSTELLAZIONI.forEach((c, i) => { c.testo = descrivi(c); c.materiali = testoUnione(c); c.indice = i + 1; c.serie = CIELO_SERIE.findIndex(l => l.includes(c.id)) + 1; c.numero = CARTE.filter(x => x.serie === c.serie).length + CIELO_SERIE[c.serie - 1].indexOf(c.id) + 1; DB[c.id] = c });
const RACCOLTA = [...CARTE, ...COSTELLAZIONI]; // tutto ciò che si può collezionare
TRAGUARDI.find(t => t[0] === 'carte' && t[1] === CARTE.length)[1] = RACCOLTA.length;
const FIRMAMENTO = 3, STELLE_MITICHE = 1; // quante Costellazioni si portano in duello, e quante di queste possono essere mitiche. Il limite è separato da quello del mazzo
const cieloValido = l => l.length <= FIRMAMENTO && l.filter(id => DB[id].rar === 6).length <= STELLE_MITICHE;
const vaBene = (m, id) => m[0] === '@' ? DB[id].arc === m.slice(1) || DB[id].kw === 'errante' : m === id;
// Ciò che manca, tra le carte indicate, per formare una Costellazione: prima i nomi precisi, poi gli archetipi
function mancanti(c, carte) { const l = [...carte], no = []; for (const m of [...c.unione].sort((a, b) => (a[0] === '@') - (b[0] === '@'))) { const k = l.findIndex(id => vaBene(m, id)); k < 0 ? no.push(m) : l.splice(k, 1) } return no }
// Quanto è facile formarla con questo mazzo: copie utili, contando meno le creature lente
const facilita = (c, m) => c.unione.reduce((t, x) => t + Math.log(m.filter(id => vaBene(x, id)).reduce((n, id) => n + 1 / (1 + DB[id].r * .4), 0) + .01), 0);
// Firmamento automatico: le Costellazioni possibili con il mazzo, le più facili per prime. coll = solo quelle possedute
const cieloDi = (mazzo, n = FIRMAMENTO, coll) => COSTELLAZIONI.filter(c => (!coll || coll[c.id]) && !mancanti(c, mazzo).length).sort((a, b) => facilita(b, mazzo) + (b.rar - a.rar) * .5 - facilita(a, mazzo)).filter((c, i, l) => c.rar < 6 || l.slice(0, i).filter(x => x.rar === 6).length < STELLE_MITICHE).slice(0, n).map(c => c.id);
// I rivali: nessuna a Facile, poi sempre di più
const cieloRivale = (mazzo, liv) => liv ? cieloDi(mazzo, [0, 1, 2, 3][liv]) : [];
const creatureLegate = (G, i, a) => G.p[i].campo.filter(c => c && !c.sig && DB[c.id].arc === a).length;
const legameAttivo = (G, i, a) => !!a && !G.semplice && creatureLegate(G, i, a) > 1;
if (typeof module !== 'undefined') Object.assign(globalThis, { ARCHETIPI, COSTELLAZIONI, RACCOLTA, FIRMAMENTO, STELLE_MITICHE, cieloValido, DEGLI, mancanti, vaBene, cieloDi, cieloRivale, nomeUnione, legameAttivo, creatureLegate });
