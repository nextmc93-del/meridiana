/* Modalità storia. In alto la trama e i duelli, sotto la mappa, le scene e i premi.
   Una scena è un elenco di battute [chi, testo]; chi vuoto = voce narrante. testo può essere un oggetto: una versione per ogni alleato o finale scelto. */
const FIGURE = {
  branco: { nome: 'Il Capobranco', fuoco: 20, casa: 3, mazzo: 'lupo3 rovine2 topo3 cornacchia2 ossolino2 segugio2 avvoltoio2 rospo2 lince2 civetta2 chirottero2 bambola2 cenere2 cripta2' },
  latta: { nome: 'La Guardia', fuoco: 27, casa: 1, mazzo: 'soldatino3 scarabeo3 trombettiere3 trottola2 petardo2 minatore3 cannone2 vipera2 fante2 geco2 colpo2 fucina2 spadaccino2' },
  compagnia: { nome: 'Il Capocomico', fuoco: 24, casa: 2, mazzo: 'marionetta3 giocoliere3 cucu2 gattomolla2 ventriloquo2 sosia2 sicario2 chiavetta2 gatto2 volpe2 aquilone2 spinta2 teatro2 lanterna2 croupier' },
  traghettatore: { nome: 'Il Traghettatore', fuoco: 21, casa: 3, mazzo: 'traghettatore2 mozzo3 vedetta2 lanternaio2 riccio2 verme2 anguilla2 medusa2 caravella2 spettrale2 lucciola2 mummia2 cenere2 cripta2 fossa nebbia2' },
  carceriere: { nome: 'Il Carceriere', fuoco: 16, casa: 3, mazzo: 'carceriere2 meccanica2 becchino3 manovella2 chirottero3 corvomolla2 funebre2 gufo2 chirurgo2 ramato2 sposa2 topo2 rintocco cripta2 cenere2 fossa' },
  orazero: { nome: 'L’Ora Zero', fuoco: 15, casa: 3, mazzo: 'orazero mietitore2 carceriere2 sposa2 meccanica2 becchino2 chirottero2 chirurgo2 ramato2 corvomolla2 topo2 lupo2 gufo2 cavaliere2 rintocco patto cenere2 abisso fossa vendetta' },
  // Seconda parte: volto è l'illustrazione della carta da cui nasce il personaggio
  campionessa: { nome: 'La Campionessa', volto: 'campionessa', fuoco: 6, casa: 1, mazzo: 'campionessa2 domatrice2 trombettiere3 gladiatore lottatore2 arciera2 caldera fucina2 mammut2 brace3 arrembaggio azzardo fuoco2 tamburi sciacallo controfiamma polvere sabotaggio molla' },
  usurpatore: { nome: 'L’Usurpatore', volto: 'usurpatore', fuoco: 14, casa: 2, mazzo: 'usurpatore2 ladruncolo3 spia argento arlecchino banditore3 volpe3 scriba mercante gatto gazza donnola picco labirinto maschere minuti contrattempo2 voci bottiglia banco teatro pista' },
  capitanfracassa: { nome: 'Capitan Spaccamonti', volto: 'capitanfracassa', fuoco: 10, casa: 1, mazzo: 'capitanfracassa2 salamandrina sbandieratore3 mangiafiamme cannoncoriandoli petardista3 pulcinella giostraio3 viadeicarri cinghialoro arrembaggio gallomatto3 controballo azzardo caldera fuoco tamburi costumebruciato controfiamma sabotaggio polvere' },
  medicopeste: { nome: 'Il Dottore dal Becco d’Oro', volto: 'medicopeste', fuoco: 10, casa: 0, mazzo: 'medicopeste2 dogaressa contessamaschere piazza2 pavonessa2 gigantone2 civettadama2 ragnomerletto2 servetta2 fenicottera strillone corvomaschera giulamaschera3 lanternina egida coriandola invito onda guscio controfigura promessa' },
  larvata: { nome: 'Donna Larvata', volto: 'larvata', fuoco: 8, casa: 2, mazzo: 'larvata servetta corvomaschera ragnomerletto teatrino bautta3 strillone civettadama sosiaspecchio cimiteromaschere lupocarnevale caronte gattonero3 gigantone pavonessa scambiovolti3 zanni2 banco contrattempo voci nodo ammaliatore ingranaggio' },
  contrabbandiera: { nome: 'La Contrabbandiera', volto: 'contrabbandiera', fuoco: 8, casa: 2, mazzo: 'contrabbandiera2 ladrameridiana3 gattostella3 volpecielo banditore3 volpe3 gattonero3 mercante ponteastri teatrino gatto2 contrattempo voci bottiglia banco esilio voltaceleste giocolierelune' },
  sagittaria: { nome: 'Sagittaria', volto: 'sagittaria', fuoco: 14, casa: 1, mazzo: 'sagittaria campionessa centurioneastro lancierestella3 domatrice gladiatore trombettiere3 lottatore3 viadeicarri toroastro scintillastro3 forgiastelle caldera bagliore arrembaggio costumebruciato esplosionestellare azzardo fuoco tamburi molla controfiamma' },
  aurigastra: { nome: 'Auriga', volto: 'aurigastra', fuoco: 6, casa: 0, mazzo: 'aurigastra specchioastrale2 astrologo2 cartografa2 strolaga2 arcangela2 astronoma3 indovina stellina3 lumecosmico3 fenicealba2 osservatorio2 marcia2 mappastellare2 egida' },
  robin: { nome: 'Il Principe dei Banditi', volto: 'robin', fuoco: 10, casa: 2, mazzo: 'robin2 contrabbandiera2 lincefantasma2 ladrameridiana3 gattostella3 usurpatore argento gazzabosco3 gattonero2 boscostregato2 labirintoverde porta labirinto botola buconero ballomascherato sipario sospensione eclissitotale' },
  babamorta: { nome: 'Nonna Radicenera', volto: 'babamorta', fuoco: 22, casa: 3, mazzo: 'babamorta sepolcro2 fantasmaastro2 topoluna3 danzamacabra2 marchesamorte scarabeonecro3 becchinobosco2 banshee scheletrino strigedelbosco abisso nottedeilupi paludenera relitto testamentomaschera ritornoastri appello ghigliottina tombarolo ossolino sepolturaviva' },
  fauna: { nome: 'Faunia', volto: 'fauna', fuoco: 10, casa: 0, mazzo: 'fauna unicornobosco2 querciamadre picchio3 oberonte entelder2 naiade3 spiritello3 riccioselva2 risvegliobosco coroceleste folletto olio santuario cerchiofate2 perla guscio faro2 foresta' },
  sfingebianca: { nome: 'La Sfinge', volto: 'sfingebianca', fuoco: 4, casa: 0, mazzo: 'sfingebianca ramose nefti sekhmira faraonemorto2 ushabti3 sacerdotesole2 tessitricebende3 anubita cobrare2 ibis3 mummietta3 bibliotecasabbia2 santuario2 coroceleste carroaurora soffiodeserto' },
  scheraza: { nome: 'Sherade', volto: 'scheraza', fuoco: 12, casa: 2, mazzo: 'scheraza illusionistad2 sciacallodorato3 sfingeviola venditoretappeti3 fatamira3 danzatricevento2 djinnfuoco2 gerboa2 cittaperduta picco2 svanire porta sipario gorgo sospensione ballomascherato labirinto botola' },
  faraonemorto: { nome: 'Il Faraone Dimenticato', volto: 'faraonemorto', fuoco: 8, casa: 3, mazzo: 'faraonemorto2 anubita sacerdotesole ushabti2 tessitricebende2 barcasolare cobrare2 mummietta3 scarabeofuoco3 leonessaoasi obeliscoguardia paludenera necropoli ritonecropoli3 appello proibito sepolturaviva ancora vendetta invitofatale' },
  // Personaggi delle espansioni 10 e 11, per la Spedizione
  cacciatorebianco: { nome: 'Il Cacciatore Bianco', casa: 3, mazzo: 'wendigo lupobianco3 lince2 lupo2 segugio fondale2 sepolcro2 carceriere2 cimiteronavi2 caronteslitta2 balena rovine appello2 proibito2 vendetta2 patto ultimorespiro2' },
  mastrabrina: { nome: 'Madama Brina', casa: 2, mazzo: 'reginacristalli pattinatrice3 conteghiaccio3 stregabufera3 specchiomaestro3 picco2 manta2 corvo2 spadaccina volpebianca maschere2 minuti2 labirinto2 congelamento2 doppiogioco' },
  piumino: { nome: 'Re Piumino', casa: 1, mazzo: 'titanogiochi aviatrice3 leonecarta3 campionessa2 eroinafiaba3 domatricedraghi3 leone2 parcogiochi2 locomotiva domatrice arrembaggio2 fuoco2 tamburi controfiamma2 polvere sabotaggio' },
  sognantica: { nome: 'Nonna Trapunta', casa: 0, mazzo: 'gigantebuono ninnananna3 balenanuvola3 unicornosogno3 orsettoveglia3 germoglio2 pecorella3 elefantino camerabimbi2 egida2 eraunsogno2 onda2 semina2 faro' },
  paleontologa: { nome: 'Dottoressa Stratia', casa: 0, mazzo: 'sciamanadellealbe medicapiume3 corazzamuschio3 guardianovalle3 levatrice3 tessitriceambra3 uovodorato3 germoglio2 valledeinidi2 schiusa3 egida2 onda2' },
  custodemausoleo: { nome: 'Il Dissepolto', casa: 3, mazzo: 'colossosepolto generaleterracotta3 boiaossidiana3 necroartefice3 vampiracircuito3 vegliantemorti2 manocammina3 lumicinotomba necropolibronzo2 appello2 proibito2 fondale2 ancora2 cuorericambio' },
  ostessa: { nome: 'Ostessa Fumika', casa: 0, mazzo: 'generaleairone medicaloto3 lancieraciliegi3 veteranaponte3 maestrapennello3 capitanastendardi3 germoglio2 allievadojo3 pietraaffilare3 semina2 egida2 giardinosabbia guscio' },
  madrecorvina: { nome: 'Madre Corvina', casa: 3, mazzo: 'capoclan signoracorvi3 sicariapioggia3 lamaassetata3 evocatriceantenate3 mascheravolpe2 cerbottana lanternaspenta2 fondale2 lamacanneto ombraalleata3 scogliera2 necrologio appello ultimatecnica vendetta' }
};
// Chi può salire con te sulla Torre, e la creatura che apre in prima linea al tuo fianco
const ALLEATI = { brina: ['monaca', 'Resiste a lungo'], rocco: ['gladiatore', 'Colpisce forte'], calante: ['spadaccina', 'Equilibrio e inganno'], campanaro: ['lince', 'Rapida e letale'] };
// Chi attraversa con te la Selva e il deserto, nella seconda parte
const COMPAGNI = { nino: ['campionessa', 'Tiene la strada'], salmastra: ['nocchiera', 'Conosce ogni corrente'], rotella: ['fabbro', 'Ha calcolato tutto'], duccio: ['araldo', 'Vuole rimediare'] };
/* regole di una tappa: errore (quanto sbaglia), mz (0 mazzo semplificato, 1 abituale), ora iniziale, fissa (ora che non cambia),
   arena (già in campo, del rivale), campo (creature del rivale già risvegliate, la prima in prima linea), insidie (già preparate),
   alleato ('torre' o 'compagno': la sua creatura apre in prima linea per te), mano (carte in più per il rivale), cimitero (carte del rivale già cadute),
   scambio (ognuno gioca con il mazzo dell'altro), specchio (il rivale usa una copia del tuo mazzo).
   Chi parla: un personaggio, '' la voce narrante, '@' chi sale sulla Torre, '&' chi accompagna nella seconda parte */
const STORIA = [
  { nome: 'Il tredicesimo rintocco', casa: 0, sfondo: 'chiostro', dono: 'cervo', serie: 1, tappe: [
    { con: 'brina', nome: 'Prima della veglia', errore: 20, premio: 80, regole: { ora: 0 },
      prima: [['', 'Nella città di Quadrante il tempo non scorre da solo. Lo muovono quattro Case, un’ora ciascuna: Alba, Zenit, Vespro e Notte.'], ['', 'Al centro della piazza, la grande meridiana le tiene in equilibrio. Chi impara a leggerla può richiamare creature e luoghi, e farli duellare.'], ['brina', 'Eccoti, finalmente! Il Priore ci aspetta per la veglia, ma c’è ancora luce. Un duello veloce?'], ['brina', 'È il tuo primo giorno da apprendista, quindi ci andrò piano. Quasi.']],
      dopo: [['brina', 'Niente male davvero! Adesso corriamo, sta per suonare mezzanotte.'], ['', 'La campana batte dodici rintocchi. Poi, dopo un lungo silenzio, un altro.'], ['brina', 'Tredici? La campana non può battere tredici volte.'], ['', 'Sulla meridiana l’ombra si ferma. Da qualche parte, nel chiostro, qualcosa ulula.']] },
    { con: 'branco', nome: 'Lupi nel chiostro', errore: 14, premio: 90, regole: { ora: 3, campo: ['topo'] },
      prima: [['brina', 'Lupi, dentro le mura! Sono creature della Notte, ma non obbediscono a nessuno.'], ['', 'I loro occhi sono vuoti, come se avessero perso qualcosa.'], ['brina', 'Io porto al sicuro i novizi. Tu tieni l’ingresso!']],
      dopo: [['', 'Il branco svanisce all’improvviso. Sulla pietra resta una polvere nera, fredda come il ferro.'], ['brina', 'Non sembravano feroci. Sembravano in fuga.'], ['', 'Dal fondo del chiostro arriva il Priore Duccio, con la lanterna accesa.']] },
    { con: 'duccio', nome: 'Il divieto del Priore', errore: 18, premio: 110, regole: { ora: 0, arena: 'chiostro' },
      prima: [['duccio', 'Un rintocco di troppo e la Notte è già alle nostre porte. Nessuno uscirà finché non torna il sole.'], ['brina', 'Priore, qualcuno deve scoprire chi ha suonato quella campana!'], ['duccio', 'Le domande sono pericolose, novizia. Chi vuole partire dovrà passare davanti a me.']],
      dopo: [['duccio', 'Hai talento. Peccato usarlo per cercare guai.'], ['duccio', 'Va’, allora. Comincia da Zenit: scrivono che il loro sole non tramonta più.'], ['brina', 'Prendi questa carta. Ti terrà compagnia finché non potrò raggiungerti.'], ['', 'Mentre ti allontani, la lanterna del Priore resta accesa sulla soglia. Accanto a lui, sul muro, non c’è nessuna ombra.']] }
  ] },
  { nome: 'Il mezzogiorno infinito', casa: 1, sfondo: 'fucina', dono: 'condottiera', serie: 2, tappe: [
    { con: 'latta', nome: 'Il turno che non finisce', errore: 9, premio: 110, regole: { ora: 1 },
      prima: [['', 'A Zenit è mezzogiorno da ore. Le fornaci ruggiscono e nelle strade non c’è un filo d’ombra.'], ['latta', 'ALT! TURNO NON FINITO. IL TURNO NON FINISCE MAI.'], ['', 'Le guardie marciano in cerchio, con le molle roventi. La più grande ti sbarra la strada.']],
      dopo: [['latta', 'TURNO… FINITO. GRAZIE.'], ['', 'Sulla molla è inciso lo stesso marchio: una O dentro un ingranaggio.']] },
    { con: 'salmastra', nome: 'Navi in secca', errore: 17, premio: 120, regole: { arena: 'scogliera' },
      prima: [['salmastra', 'Quel marchio lo conosco. Ho trasportato io le casse, dalla Corte degli Ingranaggi fino al chiostro di Alba.'], ['salmastra', 'Se il sole non si muove, non si muove nemmeno la marea. Ho dodici navi in secca e nessuna pazienza.'], ['salmastra', 'Vuoi sapere chi ha pagato il carico? Le informazioni si vincono.']],
      dopo: [['salmastra', 'Ha pagato un uomo incappucciato, in pieno giorno. Una cosa mi è rimasta impressa: non aveva ombra.'], ['salmastra', 'Parla con Rocco Solleone. È lui che tiene accese le fornaci.']] },
    { con: 'rocco', nome: 'Il fuoco che non riposa', errore: 6, premio: 140, regole: { fissa: 1 },
      prima: [['rocco', 'Un mezzogiorno senza fine! Le mie fornaci non hanno mai reso tanto.'], ['rocco', 'So che la città soffre. Ma se spengo il fuoco adesso, chi mi assicura che il sole tornerà?'], ['rocco', 'Convincimi. Qui si discute così.']],
      dopo: [['rocco', 'Hai ragione tu. Un fuoco che non riposa consuma chi lo accende.'], ['', 'Rocco chiude la grande valvola. Per la prima volta da ore, un’ombra si allunga sulla piazza.'], ['rocco', 'Le casse con quel marchio sono di Mastro Ottone. Lavora a Vespro, sotto il teatro. E prendi questa: combatte bene quanto me.']] }
  ] },
  { nome: 'Lo spettacolo interrotto', casa: 2, sfondo: 'teatro', dono: 'baronessa', serie: 4, tappe: [
    { con: 'compagnia', nome: 'Fuori copione', errore: 10, premio: 130, regole: { ora: 2, insidie: ['lanterna'] },
      prima: [['', 'A Vespro lo spettacolo è cominciato e non riesce a finire. Il pubblico applaude da ore, con le mani stanche.'], ['compagnia', 'Un volto nuovo! Vieni, vieni in scena. Il copione dice che devi perdere.']],
      dopo: [['compagnia', 'Questo non era nel copione… Che sollievo.'], ['compagnia', 'La Signora è nel palco reale. Fa’ attenzione: non mente mai, ma non dice mai tutto.']] },
    { con: 'calante', nome: 'Un’ora in pegno', errore: 8, premio: 150, regole: { arena: 'teatro' },
      prima: [['calante', 'Cerchi Ottone. Tutti cercano Ottone, quando il tempo si rompe.'], ['calante', 'Ti dirò dove si nasconde. In cambio prenderò un’ora della tua vita, a meno che tu non vinca.']],
      dopo: [['calante', 'Che eleganza. Tieni pure la tua ora.'], ['calante', 'Ottone non ha rotto il tempo per cattiveria. Gli hanno promesso ciò che ogni orologiaio desidera: un meccanismo che non si ferma mai.'], ['calante', 'L’officina è sotto il palco. Scendi piano: le scale contano i passi.']] },
    { con: 'rotella', nome: 'L’errore di calcolo', errore: 16, premio: 170, regole: { campo: ['cucu'] },
      prima: [['rotella', 'Quarantuno secondi di ritardo. Ti aspettavo prima.'], ['rotella', 'La macchina è mia, sì. Trattiene le ore della Notte, così l’Alba non finirà mai. Un’opera perfetta.'], ['rotella', 'Che cosa resta fuori dai miei calcoli? Soltanto tu. Correggiamo l’errore.']],
      dopo: [['rotella', 'Impossibile. Eppure è successo… quindi era possibile.'], ['rotella', 'Allora ho sbagliato anche il resto. Le ore trattenute non spariscono: si accumulano dietro il quadrante. Ogni rintocco in più è una crepa.'], ['rotella', 'Vuoi sapere chi mi ha pagato? Chiedilo a chi ha suonato la campana. Abita nella Casa Notte.']] }
  ] },
  { nome: 'La Casa senza stelle', casa: 3, sfondo: 'cripta', dono: 'banshee', serie: 3, tappe: [
    { con: 'traghettatore', nome: 'Il fiume senza riflessi', errore: 12, premio: 150, regole: { ora: 3 },
      prima: [['', 'La Casa Notte è quasi vuota. Dove c’erano strade e lumi ora scorre un fiume nero, senza riflessi.'], ['traghettatore', '…'], ['', 'Il Traghettatore tende la mano. Non vuole monete: vuole vedere quanto vali.']],
      dopo: [['', 'Il Traghettatore china il capo e ti porta sull’altra riva. Per un istante, nell’acqua, vedi brillare una stella.']] },
    { con: 'campanaro', nome: 'Chi ha suonato la campana', errore: 8, premio: 170, regole: { arena: 'cripta' },
      prima: [['campanaro', 'Sì, il tredicesimo rintocco è opera mia. E lo suonerei ancora.'], ['campanaro', 'Non era una minaccia. Era una richiesta d’aiuto, e a Quadrante nessuno l’ha capita.'], ['campanaro', 'Tu hai risposto. Ma vieni dal chiostro di Alba: mostrami da che parte stai.']],
      dopo: [['campanaro', 'Ascolta bene. È stato il Priore Duccio a far trattenere la Notte.'], ['campanaro', 'Tanti anni fa perse una persona cara al calare del buio. Da allora sogna un’alba che non tramonti mai.'], ['campanaro', 'La Prima Ombra è rimasta sola a reggere il peso delle ore rubate. Non le restano molte forze.']] },
    { con: 'custodessa', nome: 'Prima del sole', errore: 40, premio: 200, regole: { fissa: 3 },
      prima: [['custodessa', 'Esistevo prima del sole. L’ho visto nascere, e ne fui felice.'], ['custodessa', 'Ora le ore che non posso spendere premono su di me. Hanno preso forma. Hanno fame.'], ['custodessa', 'Se vuoi affrontarle, devo sapere che il buio non ti spaventa.']],
      dopo: [['custodessa', 'Bene. Dietro il quadrante si è svegliata L’Ora Zero. È fatta di tutto il tempo rubato.'], ['custodessa', 'Ferma la macchina, in cima alla Torre dell’Orologio. Io terrò chiusa la porta finché posso.'], ['custodessa', 'Ti affido una delle mie voci. E un consiglio: non salire senza compagnia.']] }
  ] },
  { nome: 'L’Ora Zero', casa: 3, sfondo: 'torre', dono: 'orazero', serie: 4, buste: 3, tappe: [
    { con: 'carceriere', nome: 'La base della Torre', errore: 12, premio: 180, regole: { alleato: 'torre', campo: ['corvomolla'] },
      prima: [['', 'Ai piedi della Torre ti aspettano quattro volti conosciuti.'], ['brina', 'Il Priore è lassù. Mi ha insegnato tutto quello che so… Devo capire perché.'], ['rocco', 'Le scale sono strette. Con te può salire soltanto uno di noi.'], { scelta: 'alleato', domanda: 'Chi sale con te?' }, ['@', { brina: 'Grazie. Qualunque cosa ci sia lassù, la affrontiamo insieme.', rocco: 'Ottima scelta! Era ora di scaldare un po’ questa Torre.', calante: 'Lo sapevo già, naturalmente. Dopo di te.', campanaro: 'Conosco ogni gradino. Li ho saliti per avvertirvi.' }], ['carceriere', 'LE ORE RESTANO DENTRO. VOI RESTATE FUORI.']],
      dopo: [['', 'Il Carceriere cade in ginocchio e le sue chiavi si spezzano. Dalle celle escono minuti a migliaia, leggeri come falene.'], ['@', { brina: 'Quanti sono… Li hanno portati via alle persone, uno per uno.', rocco: 'E io che mi lamentavo per un mezzogiorno di troppo.', calante: 'Che spreco. Alcuni erano bellissimi.', campanaro: 'Tornate a casa, piccoli. La strada è aperta.' }]] },
    { con: 'duccio', nome: 'L’alba eterna', errore: 7, premio: 220, regole: { alleato: 'torre', fissa: 0, arena: 'giardino' },
      prima: [['duccio', 'Guarda che luce. Nessuno avrà più paura del buio. Nessuno perderà più nessuno.'], ['@', { brina: 'Priore, là sotto le persone non dormono più. Non è luce, questa: è una gabbia.', rocco: 'Ci sono passato anch’io, vecchio mio. Un fuoco sempre acceso brucia la casa.', calante: 'Uno spettacolo senza sipario non commuove nessuno, Priore.', campanaro: 'Lei non vorrebbe questo, Duccio. Amava le stelle.' }], ['duccio', 'Se è un errore, è il più bello che io abbia mai commesso. Non te lo lascerò disfare.']],
      dopo: [['duccio', 'Da quassù si vedono le stelle… Avevo dimenticato che fossero così tante.'], ['', 'Il Priore posa la mano sulla leva e spegne la macchina. È troppo tardi: il quadrante si spacca da parte a parte.']] },
    { con: 'orazero', nome: 'Il tempo rubato', errore: 18, premio: 400, regole: { alleato: 'torre', ora: 3, campo: ['corvomolla'] },
      prima: [['orazero', 'IO SONO OGNI ORA CHE AVETE CHIUSO FUORI.'], ['', 'Le lancette girano all’indietro. Sotto di voi la città trattiene il respiro.'], ['duccio', 'È colpa mia. Reggerò la luce finché posso: voi pensate a lei.'], ['orazero', 'NON ESISTE UN DOPO.']],
      dopo: [['', 'L’Ora Zero si ferma. Al suo posto resta un’ora soltanto, piccola e silenziosa, che aspetta.'], ['custodessa', 'La tredicesima ora. Non appartiene a nessuno. Decidi tu che cosa farne.'], { scelta: 'finale', domanda: 'A chi va la tredicesima ora?' }, ['', { notte: 'La Notte riprende il suo posto. Quella sera, a Quadrante, le stelle restano un’ora in più e nessuno ha paura.', tutti: 'L’ora si divide in tanti minuti e ogni casa della città ne riceve uno. C’è chi lo usa per dormire, chi per chiedere scusa.' }], ['duccio', { notte: 'Stanotte la passerò alla finestra. Ho molto cielo da recuperare.', tutti: 'Il mio minuto lo passerò a guardare il buio. Credo che basti, per cominciare.' }], ['custodessa', { notte: 'Hai restituito ciò che era mio. Quando ti servirà un po’ d’ombra, l’avrai.', tutti: 'Non l’hai tenuta per te e non l’hai data a me. È la scelta che avrei fatto io.' }], ['brina', 'E così è finito il tuo primo giorno da apprendista. Un duello veloce?'], ['', 'Ma sul quadrante spaccato, in cima alla Torre, qualcosa brilla ancora. E mancano cinque schegge.']] }
  ] },
  { nome: 'Le terre contese', casa: 1, sfondo: 'colosseo', dono: 'manticora', serie: 5, tappe: [
    { con: 'campionessa', nome: 'La guerra delle due ore', errore: 0, premio: 220, regole: { ora: 1, arena: 'colosseo' },
      prima: [['', 'La mattina dopo, Mastro Ottone sale sulla Torre con una lente e scende pallido.'], ['rotella', 'Il quadrante si è spezzato in sei. Un pezzo è qui. Gli altri cinque sono volati via, e senza di loro la meridiana si fermerà.'], ['', 'Dove sono cadute le schegge, l’orizzonte è cambiato. Oltre le mura si vedono terre che nessuna mappa ricorda.'], ['@', { brina: 'Ho già preparato lo zaino. Anche il tuo.', rocco: 'Terre nuove! Finalmente qualcosa che non ho ancora bruciacchiato.', calante: 'Posti dimenticati, segreti intatti. Vengo volentieri.', campanaro: 'Dalla campana le ho viste cadere. La prima è a est, oltre le colline.' }], ['', 'A est c’è un colosseo grande come una città. Sugli spalti, due eserciti si affrontano senza riposo.'], ['campionessa', 'Per noi è mezzogiorno, per loro è già sera. Nessuno sa più quando la battaglia dovrebbe finire. Combatti, o togliti dal campo.']],
      dopo: [['campionessa', 'Bel colpo. Era da tempo che non perdevo contro qualcuno che poi mi dà la mano.'], ['campionessa', 'Combattiamo da quando è caduta quella pietra di luce. Un ladro l’ha portata tra le rovine. Tu puoi seguirlo: io ho un esercito da calmare.']] },
    { con: 'usurpatore', nome: 'Il trono di nessuno', errore: 0, premio: 230, regole: { alleato: 'torre', ora: 2, insidie: ['smarriti', 'palizzata'] },
      prima: [['usurpatore', 'Shhh. Senti? Due eserciti si distruggono per un trono, e io ci sto già seduto.'], ['@', { brina: 'Tieni accesa una guerra solo per questo?', rocco: 'Scendi di lì, ragazzo. Quella sedia scotta.', calante: 'Il colpo è elegante. Il motivo, molto meno.', campanaro: 'Ho sentito battere cuori più onesti in un cimitero.' }], ['usurpatore', 'La scheggia ferma l’ora di chi la impugna. Finché la tengo io, nessuno vince. E chi non vince obbedisce a chi resta.']],
      dopo: [['usurpatore', 'Prendila, allora. Tanto non sarai tu a tenerla.'], ['', 'Un corno risuona tra le colonne. In fondo alla strada una figura in armatura alza una mano, e due eserciti si fermano.']] },
    { con: 'nino', nome: 'La Voce della Legione', errore: 0, premio: 250, regole: { ora: 1 },
      prima: [['nino', 'Ascolta bene. Mi chiamo Nino, e quando parlo io la Legione si ferma. Funziona da vent’anni.'], ['nino', 'La pietra che porti ha fatto male alla mia gente. Prima di lasciarla andare, devo sapere chi se la porta via.'], ['nino', 'Niente trucchi. Una strada, due persone, un duello.']],
      dopo: [['nino', 'Bene così. Hai combattuto senza mai guardare la scheggia: guardavi me.'], ['', 'Il Cavaliere si volta verso gli spalti. Dice soltanto “A casa”, e nessuno discute.'], ['nino', 'La prossima è caduta a ovest, dove si sente la musica. Se la strada si fa brutta, chiamami.']] }
  ] },
  { nome: 'Il ballo senza volto', casa: 2, sfondo: 'viadeicarri', dono: 'arlequin', serie: 6, tappe: [
    { con: 'capitanfracassa', nome: 'Tutto si scambia', errore: 0, premio: 240, regole: { scambio: true },
      prima: [['', 'Coriandoli, tamburi, carri alti come palazzi. Il Gran Carnevale dura da così tanto che nessuno ricorda il primo ballo.'], ['capitanfracassa', 'Largo al terribile Capitan Spaccamonti! Ho sconfitto draghi, giganti e una volta anche un raffreddore!'], ['capitanfracassa', 'Qui la regola è una: ci si scambia tutto. Cappelli, nomi, mazzi. Tu prendi il mio, io il tuo. En garde!']],
      dopo: [['capitanfracassa', 'Accidenti, con le mie carte sembri perfino più terribile di me!'], ['capitanfracassa', 'Vuoi sapere una cosa? Io non ricordo più che cosa facevo prima di essere il Capitano. Nessuno lo ricorda, qui. Chiedi al Dottore.']] },
    { con: 'medicopeste', nome: 'Una cura per i nomi', errore: 0, premio: 250, regole: { alleato: 'torre', fissa: 2, arena: 'cimiteromaschere' },
      prima: [['medicopeste', 'Avvicinati, fammi vedere il viso. Bene, ne hai ancora uno.'], ['medicopeste', 'La festa si è fermata sul momento più bello, e la gente non si toglie più la maschera. Dopo un po’, sotto non rimane nessuno.'], ['medicopeste', 'La mia medicina è semplice: chi perde contro di me va a dormire. Vediamo se ne hai bisogno.']],
      dopo: [['medicopeste', 'Sonno regolare, polso fermo, ottimo carattere. Nessuna cura necessaria.'], ['medicopeste', 'La scheggia è cucita in una maschera bianca. La porta Donna Larvata, che apre le danze ogni sera. La stessa sera.']] },
    { con: 'larvata', nome: 'Donna Larvata', errore: 0, premio: 270, regole: { alleato: 'torre', insidie: ['botola'] },
      prima: [['larvata', 'Che viso interessante. Lo indosserei volentieri.'], ['@', { brina: 'Non puoi tenerli tutti qui. C’è chi li aspetta a casa.', rocco: 'Signora, la festa è bella perché poi si va a dormire.', calante: 'Ho conosciuto molte maschere, cara. La tua è l’unica che ha paura.', campanaro: 'Sotto quella maschera c’è silenzio. Lo riconosco.' }], ['larvata', 'Quando la musica finisce tornerò a essere nessuno. Tu non sai che cosa significhi. Balliamo.']],
      dopo: [['', 'La maschera bianca cade. Sotto c’è un volto stanco, comune, con le lentiggini.'], ['larvata', 'Mi… mi chiamo Agnese. Facevo la sarta. L’avevo dimenticato.'], ['', 'Una dopo l’altra, in tutta la piazza, le maschere si abbassano. Qualcuno ride, qualcuno piange, tutti si chiamano per nome.'], ['larvata', 'Prendi la scheggia. Di notte sussurrava sempre la stessa domanda: “Chi si ricorda di me?”. Non era la mia voce.']] }
  ] },
  { nome: 'La stella senza nome', casa: 0, sfondo: 'osservatorio', dono: 'planetario', serie: 7, tappe: [
    { con: 'contrabbandiera', nome: 'Luce in barattolo', errore: 0, premio: 260, regole: { alleato: 'torre', ora: 3, mano: 1 },
      prima: [['', 'La terza terra non è a terra. Una scala di vetro sale fra le nuvole, fino a un porto dove attraccano le comete.'], ['', { notte: 'Da quando la Notte ha riavuto la sua ora, lassù le stelle sono di più. Alcune, per l’emozione, cadono.', tutti: 'Da quando ogni casa ha il suo minuto di buio, lassù le stelle si affollano per farsi guardare. Alcune cadono.' }], ['contrabbandiera', 'Stelle fresche, appena cadute! Una scalda la stanza, due esaudiscono un desiderio. Tre non te le puoi permettere.'], ['contrabbandiera', 'La scheggia? Ce l’avevo. Forse ce l’ho. Gioca, e magari mi torna la memoria.']],
      dopo: [['contrabbandiera', 'Va bene, va bene. L’ho venduta all’Osservatorio. Mi hanno pagata con una mappa del cielo, e ha pure un errore.'], ['', 'Sulla mappa, tra due costellazioni, c’è un cerchio vuoto. Accanto, una scritta: “Qui c’era qualcuno”.']] },
    { con: 'sagittaria', nome: 'L’arco del sole', errore: 0, premio: 270, regole: { fissa: 1 },
      prima: [['sagittaria', 'Fermi. Chi porta schegge di tempo porta crepe. Il mio cielo ne ha già una.'], ['@', { brina: 'Vogliamo richiuderla, non allargarla. Lo giuro sul chiostro.', rocco: 'Bella mira, bel fuoco. Ne parliamo prima di scoccare?', calante: 'Che accoglienza luminosa. Abbassa l’arco, tesoro: siamo gli eleganti, non i cattivi.', campanaro: 'La crepa la sento anch’io. Suona come una campana senza batacchio.' }], ['sagittaria', 'Le parole non fermano una freccia. Mostrami che sai farlo tu.']],
      dopo: [['sagittaria', 'Hai retto il mezzogiorno senza abbassare gli occhi. Puoi salire.'], ['sagittaria', 'Auriga guida il carro delle stelle. Chiedigli del posto vuoto. A noi non risponde mai.']] },
    { con: 'aurigastra', nome: 'Il posto vuoto', errore: 0, premio: 300, regole: { arena: 'osservatorio', campo: ['stellina'] },
      prima: [['aurigastra', 'Ogni notte conto le stelle, e ogni notte ne manca una. So dov’era. Non so più come si chiamava.'], ['aurigastra', 'Una stella senza nome non può brillare. Nella scheggia, a volte, la vedo riflessa. Per questo non te la darò facilmente.']],
      dopo: [['aurigastra', 'Portala con te, allora. Se la ritrovi, chiamala forte: ti sentirò.'], ['', 'Nella scheggia, per un attimo, compare un re seduto da solo in una sala verde. Alza gli occhi e ti guarda.'], ['aurigastra', 'Ti dono un pezzo del mio cielo. Le stelle insegnano una cosa sola: chi resta vicino diventa figura.'], ['', 'Tre schegge su cinque. A Quadrante, intanto, gli orologi cominciano a perdere un minuto ogni ora.']] }
  ] },
  { nome: 'La selva che ricorda', casa: 2, sfondo: 'boscostregato', dono: 'oberonte', serie: 8, tappe: [
    { con: 'robin', nome: 'Il pedaggio della selva', errore: 0, premio: 280, regole: { alleato: 'compagno', arena: 'boscostregato' },
      prima: [['', 'La quarta scheggia è caduta in un bosco, e il bosco è cresciuto. In una notte ha coperto strade, ponti e tre villaggi.'], ['@', { brina: 'A casa gli orologi rallentano e i novizi hanno paura. Io torno da loro. Tu, però, non entrare lì senza compagnia.', rocco: 'Senza fuoco la città si ferma, e io devo tornare alle fornaci. Non entrare lì senza compagnia, intesi?', calante: 'Quadrante ha bisogno di qualcuno che la distragga dal panico. Torno indietro. Ma scegli bene chi ti accompagna.', campanaro: 'Se gli orologi si fermano, resta solo la mia campana. Devo tornare. Tu non proseguire senza compagnia.' }], ['', 'Al limite degli alberi quattro persone hanno risposto alla chiamata.'], { scelta: 'compagno', domanda: 'Chi attraversa la selva con te?' }, ['&', { nino: 'Hai chiamato, eccomi. Tu guardi avanti, io guardo intorno.', salmastra: 'Un mare di foglie è pur sempre un mare. Tieni la rotta e non toccare niente.', rotella: 'Probabilità di perderci: ottantotto per cento. Con me, ottantasette.', duccio: 'Ho rotto io quel quadrante. Lasciami almeno raccogliere i pezzi.' }], ['robin', 'Fermi lì! Chi entra nella selva paga il pedaggio. Accetto oro, storie o una bella sconfitta.']],
      dopo: [['robin', 'E va bene, stavolta pago io. Con un consiglio: non rispondete alle voci.'], ['robin', 'Gli alberi hanno ascoltato tutto quello che si è detto sotto di loro, per mille anni. Ora lo ripetono. Tutto insieme.']] },
    { con: 'babamorta', nome: 'La memoria nelle radici', errore: 0, premio: 290, regole: { alleato: 'compagno', ora: 3, cimitero: ['becchinobosco', 'scarabeonecro', 'topoluna'] },
      prima: [['', 'I sussurri crescono a ogni passo. Sono ninne nanne, litigi, promesse. Uno chiama proprio te.'], ['&', { nino: 'Non voltarti. Ascolta la mia voce e basta: un passo, poi un altro.', salmastra: 'Ho conosciuto sirene più discrete. Avanti tutta.', rotella: 'Curioso. Quella voce ha la mia età di quando ho smesso di giocare.', duccio: 'La sento anch’io. È lei. Diceva sempre di lasciare aperta la finestra… Andiamo avanti, ti prego.' }], ['babamorta', 'Eh, le mie radici arrivano dove finiscono i dimenticati. Li tengo al caldo, nel pentolone.'], ['babamorta', 'C’è un nome che bolle da più tempo di tutti. Lo vuoi? Prima ti assaggio un pochino.']],
      dopo: [['babamorta', 'Troppo sapore per la mia zuppa. Il nome, allora: comincia con “Men”. Il resto se l’è mangiato la sabbia.'], ['babamorta', 'Costruì qualcosa di grande e qualcun altro ci scrisse sopra il proprio nome. Succede spesso, bambina mia. O bambino. Ci vedo poco.']] },
    { con: 'fauna', nome: 'Il cuore verde', errore: 0, premio: 320, regole: { alleato: 'compagno', campo: ['folletto'], ora: 0 },
      prima: [['fauna', 'Hai camminato piano. Il bosco se ne è accorto.'], ['fauna', 'La scheggia è finita nel mio giardino e tutto è fiorito insieme. Primavera, sempre primavera. I semi non riposano più, e nemmeno io.'], ['&', { nino: 'Con rispetto, signora: anche una sentinella ha bisogno del cambio.', salmastra: 'Pure la marea si ritira, ogni tanto. È così che torna.', rotella: 'Una molla sempre tesa si spezza. L’ho imparato tardi.', duccio: 'Anch’io volevo una stagione sola. Mi creda: non è una vita, è un quadro.' }], ['fauna', 'Lo so. Ma le radici si sono strette intorno al cristallo. Dovrai convincere loro, non me.']],
      dopo: [['', 'Le radici si aprono. Una foglia ingiallisce, si stacca, cade. È la prima da giorni, e Faunia sorride.'], ['fauna', 'Autunno. Mi era mancato.'], ['fauna', 'L’ultima scheggia non è caduta: è stata chiamata. Sotto le dune c’è un quadrante più antico del vostro. Qualcuno vuole rimetterlo in moto.']] }
  ] },
  { nome: 'Il primo quadrante', casa: 3, sfondo: 'piramide', dono: 'ramose', serie: 9, buste: 3, tappe: [
    { con: 'sfingebianca', nome: 'Il quarto indovinello', errore: 0, premio: 320, regole: { alleato: 'compagno', arena: 'piramide' },
      prima: [['', 'Il deserto comincia dove finiscono le impronte. In mezzo alle dune una piramide segna l’ora con la sua ombra, e l’ombra gira al contrario.'], ['sfingebianca', 'Che cosa cammina senza piedi, cura senza mani e ruba senza volerlo?'], ['&', { nino: 'Il tempo. Ce l’hai scritto in faccia da tremila anni.', salmastra: 'Il tempo. Oppure il mio vecchio nostromo.', rotella: 'Il tempo. Domanda facile, la formula è nota.', duccio: 'Il tempo. Ho impiegato una vita a capire la seconda parte.' }], ['sfingebianca', 'Giusto. Peccato che gli indovinelli siano quattro, e che l’ultimo sia io.']],
      dopo: [['sfingebianca', 'Passate. Un avvertimento, gratis: la sabbia mostra a ciascuno ciò che gli manca.'], ['sfingebianca', 'E quando arriverete davanti a lui, non chiedetegli che cosa vuole. Chiedetegli chi è.']] },
    { con: 'scheraza', nome: 'Il miraggio di te', errore: 0, premio: 340, regole: { specchio: true },
      prima: [['scheraza', 'Benvenuti alla milleduesima notte. Racconto storie, e le mie storie si alzano e camminano.'], ['', 'Dal fumo esce una figura. Ha i tuoi occhi, il tuo passo e in mano il tuo mazzo.'], ['&', { nino: 'Questa strada la devi fare senza di me. Io resto qui e non mi muovo.', salmastra: 'Due capitani uguali e una nave sola. Tocca a te, qui non posso aiutarti.', rotella: 'Affascinante: stesse carte, stesse mosse. L’unica variabile è la tua volontà.', duccio: 'Io ho visto lei, nel fumo. L’ho salutata e l’ho lasciata andare. Ora tocca a te.' }], ['scheraza', 'Questa è la storia di chi non ha mai lasciato il chiostro, quella notte. Vuole il tuo posto. Come finisce?']],
      dopo: [['', 'La figura ti restituisce un sorriso, il tuo, e torna fumo.'], ['scheraza', 'Ah, un finale che non avevo previsto. I migliori sono così.'], ['scheraza', 'Lui è in fondo alla scala. Sa tutte le mie storie, tranne la propria. È l’unica che non sono mai riuscita a finire.']] },
    { con: 'faraonemorto', nome: 'Il Faraone Dimenticato', errore: 0, premio: 600, regole: { alleato: 'compagno', ora: 3, campo: ['tessitricebende'] },
      prima: [['', 'Una sala verde, e al centro un quadrante di pietra. Attorno, quattro posti vuoti a forma di scheggia. Il quinto è già pieno.'], ['faraonemorto', 'HO DISEGNATO IO LA PRIMA MERIDIANA. HO INSEGNATO IO ALLE CASE A DIVIDERSI IL GIORNO.'], ['faraonemorto', 'Poi hanno copiato l’opera e cancellato il nome. Ho aspettato, sotto la sabbia, che la vostra si rompesse.'], ['faraonemorto', 'Con le cinque schegge farò ripartire il tempo dal primo giorno. Quadrante non sarà mai esistita. E nessuno mi avrà dimenticato.'], ['&', { nino: 'Io do voce a chi non ne ha. La darei anche a te, se mettessi giù quella pietra.', salmastra: 'Affondare una città per un torto? Ho visto pirati più ragionevoli.', rotella: 'Ho firmato opere rubate anch’io, Maestro. Non sapevo di chi fossero. Mi dispiace.', duccio: 'Anch’io volevo riscrivere il giorno peggiore. Mi ascolti: il tempo non restituisce. Però ricomincia.' }], ['faraonemorto', 'BASTA PAROLE. IL PRIMO GIORNO COMINCIA ADESSO.']],
      dopo: [['', 'Il quadrante di pietra si ferma. Il Faraone resta seduto, più piccolo di prima. Ricordi il consiglio della Sfinge, e glielo chiedi: “Chi sei?”'], ['faraonemorto', 'Io… Nessuno me lo chiede da tremila anni. Men… Menkar. Mi chiamavo Menkar.'], ['', 'Lo ripeti ad alta voce. Molto lontano, sopra le nuvole, Auriga ti sente. E nel posto vuoto del cielo si accende una stella.'], ['aurigastra', 'Eccola. Bentornata, Menkar.'], ['faraonemorto', 'Allora qualcuno contava anche me… Prendete le schegge. Il quadrante si può riparare. Decidi tu come.'], { scelta: 'strada', domanda: 'Come ripari il quadrante?' }, ['rotella', { aperta: 'Una fessura larga un dito, calcolata al millimetro. Il tempo scorre, e le cinque terre restano a un passo da casa.', chiusa: 'Combacia tutto. Le cinque terre tornano a dormire, e di loro resta una mappa che adesso tutti conoscono.' }], ['', { aperta: 'Da quel giorno, a Quadrante, arrivano carri di maschere, mercanti di stelle e un Capitano che racconta di averti battuto. Due volte.', chiusa: 'La sera, chi passa in piazza può leggere cinque nomi incisi nella pietra. Il primo in alto è quello di Menkar.' }], ['', { notte: 'E ogni notte, nell’ora in più, la stella nuova brilla proprio sopra la Torre.', tutti: 'E ogni sera, nel suo minuto, qualcuno alza gli occhi verso la stella nuova e la chiama per nome.' }], ['duccio', 'Il chiostro ha bisogno di qualcuno che insegni a leggere la meridiana. Io ho ancora troppo da imparare. Avevo pensato a te.'], ['brina', 'Quindi adesso dovrei chiamarti Maestro? Maestra? Facciamo che lo decide un duello. Veloce, eh!']] }
  ] }
];
// Le parti della storia: titolo, trama e primo capitolo
const PARTI = [
  { nome: 'Il tredicesimo rintocco', da: 0, trama: 'Quadrante, la città che misura il tempo, si è fermata. Una campana ha suonato un’ora che non esiste.' },
  { nome: 'Le schegge del quadrante', da: 5, trama: 'La meridiana è rotta e cinque schegge sono cadute in terre che nessuna mappa ricorda. Vanno ritrovate prima che il tempo si fermi per sempre.' }
];
const SCELTE = {
  alleato: Object.entries(ALLEATI).map(([k, [id, t]]) => ({ k, id, testo: t })),
  compagno: Object.entries(COMPAGNI).map(([k, [id, t]]) => ({ k, id, testo: t })),
  strada: [{ k: 'aperta', testo: 'Lascia un varco aperto verso le cinque terre' }, { k: 'chiusa', testo: 'Richiudi il quadrante e lascia che riposino' }],
  finale: [{ k: 'notte', testo: 'Restituiscila alla Notte' }, { k: 'tutti', testo: 'Dividila fra tutti' }]
};
const TAPPE_STORIA = STORIA.flatMap((c, i) => c.tappe.map((t, j) => ({ ...t, cap: i, j, ultima: j === c.tappe.length - 1 })));
const AIUTO = { sconfitte: 2, carte: 2 }; // dopo due sconfitte di fila si può accettare un aiuto
// Il rivale di una tappa: un personaggio noto o una figura della storia, con un errore proprio
function rivaleStoria(n) {
  const t = TAPPE_STORIA[n]; if (!t) return null; const r = FIGURE[t.con] ? { ...FIGURE[t.con], id: t.con, liv: 1 } : RIVALI.find(r => r.id === t.con);
  return { ...r, errore: t.errore, tappa: n };
}
const mazzoTappa = t => mazzoStoria(FIGURE[t.con] ? { ...FIGURE[t.con], id: t.con } : RIVALI.find(x => x.id === t.con), FIGURE[t.con] ? 1 : t.mz || 0);
// La creatura che apre al fianco di chi gioca
const alFianco = (R, st = {}) => R.alleato === 'torre' ? ALLEATI[st.alleato || 'brina'][0] : R.alleato ? COMPAGNI[st.compagno || 'nino'][0] : null;
function duelloStoria(n, mazzo, st, aiuto, cielo = cieloDi(mazzo)) {
  const t = TAPPE_STORIA[n], R = t.regole, liv = FIGURE[t.con] ? 1 : t.mz || 0, amica = alFianco(R, st);
  let suo = R.specchio ? [...mazzo] : mazzoTappa(t), cieloSuo = R.specchio ? [...cielo] : n > 2 ? cieloRivale(suo, liv) : []; // nel primo capitolo i rivali non uniscono creature
  if (R.scambio) { [mazzo, suo] = [suo, mazzo];[cielo, cieloSuo] = [cieloSuo, cielo] }
  return Duello.nuovo(mazzo, suo, Math.random() * 2 | 0, REGOLE.vita, (G, crea) => {
    const sveglia = id => ({ ...unita(crea(id)), vista: true });
    if (R.fissa !== undefined) G.ora = G.fissa = R.fissa; else if (R.ora !== undefined) G.ora = R.ora;
    if (R.arena) G.arena = { ...crea(R.arena), i: 1, i0: 1 };
    (R.campo || []).forEach((id, k) => { G.p[1].campo[k] = sveglia(id) });
    for (const id of R.insidie || []) G.p[1].insidie.push(crea(id));
    if (amica) G.p[0].campo[0] = sveglia(amica);
    for (let k = 0; k < (R.mano || 0) && G.p[1].mazzo.length; k++) G.p[1].mano.push(G.p[1].mazzo.pop());
    for (const id of R.cimitero || []) G.p[1].cimitero.push(crea(id));
    if (aiuto) for (let k = 0; k < AIUTO.carte && G.p[0].mazzo.length; k++) G.p[0].mano.push(G.p[0].mazzo.pop());
  }, [cielo, cieloSuo]);
}
// Le condizioni speciali, dette al giocatore prima del duello
function condizioni(n) {
  const t = TAPPE_STORIA[n], R = t.regole, l = [], nome = id => DB[id].nome;
  if (R.fissa !== undefined) l.push(`L’ora resta sempre ${CASE[R.fissa].nome}: nulla può cambiarla.`); else if (R.ora !== undefined) l.push(`Il duello comincia nell’ora ${CASE[R.ora].nome}.`);
  if (R.arena) l.push(`In campo c’è già un’arena del rivale: ${nome(R.arena)}.`);
  if (R.campo) l.push(`Il rivale comincia con ${nome(R.campo[0])} in prima linea.`);
  if (R.insidie) l.push(R.insidie.length > 1 ? `Il rivale ha già preparato ${R.insidie.length} insidie.` : 'Il rivale ha già preparato un’insidia.');
  if (R.mano) l.push(`Il rivale comincia con ${n1(R.mano, 'carta', 'carte')} in più in mano.`);
  if (R.cimitero) l.push(`Nel cimitero del rivale ci sono già ${R.cimitero.length} creature.`);
  if (R.scambio) l.push('I mazzi si scambiano: tu giochi con quello del rivale, il rivale con il tuo.');
  if (R.specchio) l.push('Il rivale usa una copia del tuo mazzo.');
  if (R.alleato) l.push(`Al tuo fianco: ${nome(alFianco(R, S.storia))} in prima linea.`);
  return l;
}
if (typeof module !== 'undefined') Object.assign(globalThis, { STORIA, TAPPE_STORIA, FIGURE, ALLEATI, COMPAGNI, PARTI, SCELTE, rivaleStoria, duelloStoria, AIUTO });

/* ---- Interfaccia ---- */
const figura = chi => FIGURE[chi] ? { ...FIGURE[chi], id: chi } : RIVALI.find(r => r.id === chi);
let scena = null; // { battute, k, poi, sfondo }
function vistaStoria() {
  if (!S) return vai('gioca');
  const p = S.storia.passo, tot = TAPPE_STORIA.length, sospeso = leggiLocale('meridiana-duello'); let n = 0; scena = null;
  vista.innerHTML = `<section class="storiaV"><h1>Storia</h1><p>${p >= tot ? 'Hai completato la storia. Puoi rivedere le scene, rigiocare i duelli e cambiare le tue scelte.' : PARTI[TAPPE_STORIA[p].cap >= PARTI[1].da ? 1 : 0].trama}</p>
    <div class="avanzo"><i><u style="width:${p / tot * 100}%"></u></i><b>${p} di ${tot}</b></div>${sospeso?.s !== undefined && sospeso?.s !== null ? '<a class="tasto grosso" href="#duello">Riprendi il duello</a>' : p < tot ? `<button class="tasto grosso" data-tappa="${p}">${p ? 'Continua' : 'Inizia'}: ${TAPPE_STORIA[p].nome}</button>` : ''}
    ${ordinaParti(STORIA.map((c, i) => {
    const da = n; n += c.tappe.length; const aperto = p >= da, finito = p >= n;
    const parte = PARTI.findIndex(x => x.da === i), ora = aperto && (!finito || p >= tot && i === STORIA.length - 1);
    return `${parte < 0 ? '' : `<h2 class="parte"><small>${['Prima', 'Seconda'][parte]} parte</small>${PARTI[parte].nome}</h2>`}<details class="capitolo k${c.casa} ${aperto ? '' : 'chiuso'}" ${ora ? 'open' : ''}><summary>${illustra(c.sfondo, true)}<div><small>Capitolo ${i + 1}${finito ? ', completato' : ''}</small><h2>${c.nome}</h2></div>${stemma(c.casa)}</summary>${aperto ? `<ol>${c.tappe.map((t, j) => { const q = da + j, f = figura(t.con), stato = q < p ? 'fatta' : q === p ? 'corrente' : 'poi'; return `<li class="${stato}"><button data-tappa="${q}" ${stato === 'poi' ? 'disabled' : ''}>${stato === 'poi' ? '<span class="volto ignoto">?</span>' : ritratto(f)}<span><b>${stato === 'poi' ? 'Da scoprire' : t.nome}</b><small>${stato === 'poi' ? 'Vinci il duello precedente' : `Contro ${minuscolaArt(f.nome)}`}</small></span><em>${stato === 'fatta' ? 'Vinto' : stato === 'corrente' ? `+${t.premio}` : ''}</em></button></li>` }).join('')}</ol><p class="dono">Premio del capitolo: ${finito ? 'ottenuto' : `una carta ${RARITA[DB[c.dono].rar].toLowerCase()} e ${n1(c.buste || 1, 'bustina', 'bustine')}`}</p>` : '<p class="dono">Si apre completando il capitolo precedente.</p>'}</details>`;
  }), p)}</section>`;
  // Una scena finale non ancora vista parte da sola, anche dopo aver chiuso il gioco
  if (S.storia.viste < p) recita(p - 1, 'dopo', () => { S.storia.viste = p; salva(); vistaStoria(); if (p === tot) fineStoria(); else if (TAPPE_STORIA[p - 1].ultima) avvisa(`Si apre il capitolo ${TAPPE_STORIA[p].cap + 1}: ${STORIA[TAPPE_STORIA[p].cap].nome}.`) });
}
// La parte in corso sta in cima, quella già finita sotto
function ordinaParti(capitoli, p) {
  const k = PARTI[1].da, parti = [capitoli.slice(0, k).join(''), capitoli.slice(k).join('')];
  return (p < TAPPE_STORIA.length && TAPPE_STORIA[p].cap >= k ? parti.reverse() : parti).join('');
}
const minuscolaArt = t => t.replace(/^(Il|La|Le|L’)(?=\s|[A-Z])/, x => x.toLowerCase());
function recita(n, quando, poi) {
  const t = TAPPE_STORIA[n], c = STORIA[t.cap];
  scena = { battute: t[quando], k: 0, poi, c, titolo: quando === 'prima' && !t.j };
  let s = $('#scena'); if (!s) { s = document.createElement('div'); s.id = 'scena'; s.setAttribute('role', 'dialog'); s.setAttribute('aria-label', 'Scena della storia'); $('.storiaV').append(s) }
  document.body.classList.add('inScena'); s.className = `k${c.casa}`; impostaClima(c.casa); battuta();
}
function chiudiScena() { const p = scena?.poi; scena = null; $('#scena')?.remove(); document.body.classList.remove('inScena'); impostaClima(-1); p?.() }
function battuta() {
  const s = $('#scena'), b = scena.battute[scena.k]; if (!b) return chiudiScena();
  const cima = `<div class="fondale">${illustra(scena.c.sfondo)}</div><button class="mini salta" data-saltascena>Salta</button>`, passi = `<div class="tappe" aria-hidden="true">${scena.battute.map((_, i) => `<i class="${i < scena.k ? 'fatta' : i === scena.k ? 'ora' : ''}"></i>`).join('')}</div>`;
  if (scena.titolo) { s.innerHTML = `${cima}<div class="titoloCap"><small>Capitolo ${STORIA.indexOf(scena.c) + 1}</small><h2>${scena.c.nome}</h2><button class="tasto grosso" data-battuta>Inizia</button></div>`; $('#voce').textContent = `Capitolo ${STORIA.indexOf(scena.c) + 1}. ${scena.c.nome}`; $('[data-battuta]', s).focus({ preventScroll: true }); return }
  if (b.scelta) {
    s.innerHTML = `${cima}<div class="bivio"><h2>${b.domanda}</h2><div>${SCELTE[b.scelta].map(o => `<button data-scelta="${o.k}">${o.id ? `${ritratto(figura(o.k))}<span><b>${figura(o.k).nome}</b><small>${o.testo}: porta ${DB[o.id].nome} (${DB[o.id].f} Forza, ${DB[o.id].t} Vigore)</small></span>` : `<span><b>${o.testo}</b></span>`}</button>`).join('')}</div></div>`; $('#voce').textContent = b.domanda; return;
  }
  const st = S.storia, chi = b[0] === '@' ? st.alleato || 'brina' : b[0] === '&' ? st.compagno || 'nino' : b[0], f = chi && figura(chi);
  const testo = typeof b[1] === 'string' ? b[1] : b[1][[b[0] === '&' ? st.compagno : st.alleato, st.finale, st.strada].find(x => x in b[1]) || Object.keys(b[1])[0]];
  const stesso = scena.chi === chi; scena.chi = chi;
  s.innerHTML = `${cima}${f ? `<div class="attore ${stesso ? '' : 'nuovo'}">${ritratto(f)}</div>` : ''}<button class="battuta ${f ? '' : 'narra'}" data-battuta>${f ? `<b>${f.nome}</b>` : ''}<p>${testo}</p>${passi}<i class="segue">${scena.k === scena.battute.length - 1 ? 'Concludi' : 'Tocca per continuare'}</i></button>`;
  $('#voce').textContent = `${f ? f.nome + ': ' : ''}${testo}`; $('.battuta', s).focus({ preventScroll: true });
}
function avantiScena() { if (scena.titolo) scena.titolo = false; else scena.k++; suona('carta'); battuta() }
// Saltare porta alla prossima scelta, o alla fine: una scelta non si salta mai
function saltaScena() { scena.titolo = false; const da = scena.battute[scena.k]?.scelta ? scena.k : scena.battute.findIndex((b, i) => i >= scena.k && b.scelta); if (da === scena.k) return avvisa('Scegli una risposta per continuare.'), battuta(); scena.k = da < 0 ? scena.battute.length : da; battuta() }
function apriTappa(n) {
  const fatta = n < S.storia.passo;
  if (!fatta) return recita(n, 'prima', () => schedaTappa(n));
  schedaTappa(n);
}
function schedaTappa(n) {
  const t = TAPPE_STORIA[n], r = rivaleStoria(n), fatta = n < S.storia.passo, m = S.mazzi[S.scelto].carte, ok = pronto(m), l = condizioni(n), aiuto = !fatta && S.storia.perse >= AIUTO.sconfitte;
  apriFinestra(`<div class="esito scheda">${ritratto(r)}<h2>${t.nome}</h2><p>Contro <b>${minuscolaArt(r.nome)}</b></p>${l.length ? `<ul class="ricorda">${l.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}<p class="preso">${fatta ? `Premio: ${premioRipetuto(t)} granelli` : `Premio: ${t.premio} granelli${t.ultima ? ' e il dono del capitolo' : ''}`}</p>${ok ? '' : `<p>Il mazzo ${S.scelto + 1} ha ${m.length} carte: ne servono da ${REGOLE.mazzoMin} a ${REGOLE.mazzoMax}.</p>`}<div class="tasti">${ok ? `<button class="tasto" data-sfida="${n}">${fatta ? 'Rigioca il duello' : 'Inizia il duello'}</button>${aiuto ? `<button class="tasto vuoto" data-sfida="${n}" data-aiuto>Accetta un aiuto: ${AIUTO.carte} carte in più</button>` : ''}` : ''}${fatta ? `<button class="tasto vuoto" data-rivedi="${n}">Rivedi le scene</button>` : ''}<a class="tasto vuoto" href="#mazzo">${ok ? `Cambia mazzo (${S.scelto + 1})` : 'Vai al mazzo'}</a></div></div>`);
}
const premioRipetuto = t => Math.round(t.premio * .3 / 5) * 5;
function iniziaStoria(n, aiuto) {
  rivale = rivaleStoria(n); livello = 1; D = duelloStoria(n, S.mazzi[S.scelto].carte, S.storia, aiuto, cieloMazzo()); D.umano = 0; tut = null;
  V = D.ev[0]?.s || clone(D.G); scelta = null; diario = [`Storia: ${TAPPE_STORIA[n].nome}.`, `${V.primo ? rivale.nome + ' gioca per primo' : 'Giochi per primo'}.`]; finito = false; occupato = false; conto = contoVuoto(); salvaDuello(); vai('duello');
}
function concludiStoria(vinto) {
  const n = rivale.tappa, t = TAPPE_STORIA[n], c = STORIA[t.cap], nuova = vinto && n === S.storia.passo; let g = vinto ? nuova ? t.premio : premioRipetuto(t) : 30, dono = '';
  finito = true; disegnaTavolo(); S.partite++;
  if (vinto) S.stat.vittorie++; if (n === S.storia.passo) S.storia.perse = vinto ? 0 : S.storia.perse + 1;
  if (nuova) { S.storia.passo++; if (t.ultima) { dono = c.dono; S.coll[dono] = (S.coll[dono] || 0) + 1; S.omaggi[c.serie - 1] += c.buste || 1 } }
  S.soldi += g; const tr = controllaTraguardi(); salva(); salvaDuello(); soldi(); suona(vinto ? 'vince' : 'perde');
  apriFinestra(`<div class="esito ${vinto ? 'si' : 'no'}">${ritratto(rivale)}<h2>${vinto ? 'Vittoria' : 'Sconfitta'}</h2><p>${t.nome}, turno ${D.G.turno}</p><p class="guadagnati"><b>+${g + tr.reduce((a, x) => a + x[2], 0)}</b> granelli</p>${tr.length ? `<ul class="voci">${tr.map(x => `<li>${x[3]}<b>+${x[2]}</b></li>`).join('')}</ul>` : ''}${dono ? `<div class="donoCap"><button data-carta="${dono}" aria-label="Vedi ${DB[dono].nome}">${cartina(dono)}</button><p>Dono del capitolo: <b>${DB[dono].nome}</b> e ${n1(c.buste || 1, 'bustina gratuita', 'bustine gratuite')} ${ESPANSIONI[c.serie - 1].nome}</p></div>` : ''}${!vinto && n === S.storia.passo ? `<p>${S.storia.perse >= AIUTO.sconfitte ? `Puoi riprovare con ${AIUTO.carte} carte in più nella mano iniziale.` : 'Puoi riprovare subito o migliorare il mazzo.'}</p>` : ''}<div class="tasti">${vinto ? '<a class="tasto" href="#storia">Continua la storia</a>' : `<button class="tasto" data-sfida="${n}">Riprova</button>${n === S.storia.passo && S.storia.perse >= AIUTO.sconfitte ? `<button class="tasto vuoto" data-sfida="${n}" data-aiuto>Riprova con l’aiuto</button>` : ''}<a class="tasto vuoto" href="#mazzo">Mazzo</a><a class="tasto vuoto" href="#storia">Storia</a>`}</div></div>`); if (vinto) festeggia();
}
function fineStoria() { suona('vince'); apriFinestra(`<div class="esito si">${illustra('torre')}<h2>Fine</h2><p>Quadrante ha di nuovo il suo tempo, e tu non sei più soltanto apprendista.</p><p>Puoi rivedere le scene, rigiocare i duelli e scoprire gli altri finali.</p><div class="tasti"><button class="tasto" data-chiudi>Torna ai capitoli</button><a class="tasto vuoto" href="#avversari">Sfida gli altri rivali</a></div></div>`); festeggia() }
if (typeof document !== 'undefined') {
  vista.addEventListener('click', e => {
    if (document.body.dataset.vista !== 'storia') return; const b = e.target.closest('button'), d = b?.dataset;
    if (scena) { e.stopPropagation(); if (!d) { if (!scena.titolo && !scena.battute[scena.k]?.scelta) avantiScena(); return } if ('saltascena' in d) return saltaScena(); if (d.scelta) { const q = scena.battute[scena.k].scelta; S.storia[q] = d.scelta; if (q === 'finale') S.storia.alleato = S.storia.alleato || 'brina'; salva(); return avantiScena() } if ('battuta' in d) avantiScena(); return }
    if (d?.tappa) { suona('carta'); apriTappa(+d.tappa) }
  });
  finestra.addEventListener('click', e => {
    const s = e.target.closest('[data-sfida]'); if (s) { finestra.close(); return iniziaStoria(+s.dataset.sfida, 'aiuto' in s.dataset) }
    const r = e.target.closest('[data-rivedi]'); if (r) { const n = +r.dataset.rivedi; finestra.close(); recita(n, 'prima', () => recita(n, 'dopo', () => vistaStoria())) }
  });
}
