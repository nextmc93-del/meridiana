/* Modalità storia. In alto la trama e i duelli, sotto la mappa, le scene e i premi.
   Una scena è un elenco di battute [chi, testo]; chi vuoto = voce narrante. testo può essere un oggetto: una versione per ogni alleato o finale scelto. */
const FIGURE = {
  branco: { nome: 'Il Capobranco', fuoco: 20, casa: 3, mazzo: 'lupo3 rovine2 topo3 cornacchia2 ossolino2 segugio2 avvoltoio2 rospo2 lince2 civetta2 chirottero2 bambola2 cenere2 cripta2' },
  latta: { nome: 'La Guardia', fuoco: 27, casa: 1, mazzo: 'soldatino3 scarabeo3 trombettiere3 trottola2 petardo2 minatore3 cannone2 vipera2 fante2 geco2 colpo2 fucina2 spadaccino2' },
  compagnia: { nome: 'Il Capocomico', fuoco: 24, casa: 2, mazzo: 'marionetta3 giocoliere3 cucu2 gattomolla2 ventriloquo2 sosia2 sicario2 chiavetta2 gatto2 volpe2 aquilone2 spinta2 teatro2 lanterna2 croupier' },
  traghettatore: { nome: 'Il Traghettatore', fuoco: 21, casa: 3, mazzo: 'traghettatore2 mozzo3 vedetta2 lanternaio2 riccio2 verme2 anguilla2 medusa2 caravella2 spettrale2 lucciola2 mummia2 cenere2 cripta2 fossa nebbia2' },
  carceriere: { nome: 'Il Carceriere', fuoco: 16, casa: 3, mazzo: 'carceriere2 meccanica2 becchino3 manovella2 chirottero3 corvomolla2 funebre2 gufo2 chirurgo2 ramato2 sposa2 topo2 rintocco cripta2 cenere2 fossa' },
  orazero: { nome: 'L’Ora Zero', fuoco: 15, casa: 3, mazzo: 'orazero mietitore2 carceriere2 sposa2 meccanica2 becchino2 chirottero2 chirurgo2 ramato2 corvomolla2 topo2 lupo2 gufo2 cavaliere2 rintocco patto cenere2 abisso fossa vendetta' }
};
// Chi può salire con te sulla Torre, e la creatura che apre in prima linea al tuo fianco
const ALLEATI = { brina: ['monaca', 'Resiste a lungo'], rocco: ['gladiatore', 'Colpisce forte'], calante: ['spadaccina', 'Equilibrio e inganno'], campanaro: ['lince', 'Rapida e letale'] };
/* regole di una tappa: vita (del rivale), errore (quanto sbaglia), mz (0 mazzo semplificato, 1 abituale), ora iniziale, fissa (ora che non cambia),
   arena (già in campo, del rivale), campo (creature del rivale già risvegliate, la prima in prima linea), insidie (già preparate) */
const STORIA = [
  { nome: 'Il tredicesimo rintocco', casa: 0, sfondo: 'chiostro', dono: 'cervo', serie: 1, tappe: [
    { con: 'brina', nome: 'Prima della veglia', vita: 500, errore: 20, premio: 80, regole: { ora: 0 },
      prima: [['', 'Nella città di Quadrante il tempo non scorre da solo. Lo muovono quattro Case, un’ora ciascuna: Alba, Zenit, Vespro e Notte.'], ['', 'Al centro della piazza, la grande meridiana le tiene in equilibrio. Chi impara a leggerla può richiamare creature e luoghi, e farli duellare.'], ['brina', 'Eccoti, finalmente! Il Priore ci aspetta per la veglia, ma c’è ancora luce. Un duello veloce?'], ['brina', 'È il tuo primo giorno da apprendista, quindi ci andrò piano. Quasi.']],
      dopo: [['brina', 'Niente male davvero! Adesso corriamo, sta per suonare mezzanotte.'], ['', 'La campana batte dodici rintocchi. Poi, dopo un lungo silenzio, un altro.'], ['brina', 'Tredici? La campana non può battere tredici volte.'], ['', 'Sulla meridiana l’ombra si ferma. Da qualche parte, nel chiostro, qualcosa ulula.']] },
    { con: 'branco', nome: 'Lupi nel chiostro', vita: 500, errore: 14, premio: 90, regole: { ora: 3, campo: ['topo'] },
      prima: [['brina', 'Lupi, dentro le mura! Sono creature della Notte, ma non obbediscono a nessuno.'], ['', 'I loro occhi sono vuoti, come se avessero perso qualcosa.'], ['brina', 'Io porto al sicuro i novizi. Tu tieni l’ingresso!']],
      dopo: [['', 'Il branco svanisce all’improvviso. Sulla pietra resta una polvere nera, fredda come il ferro.'], ['brina', 'Non sembravano feroci. Sembravano in fuga.'], ['', 'Dal fondo del chiostro arriva il Priore Duccio, con la lanterna accesa.']] },
    { con: 'duccio', nome: 'Il divieto del Priore', vita: 500, errore: 18, premio: 110, regole: { ora: 0, arena: 'chiostro' },
      prima: [['duccio', 'Un rintocco di troppo e la Notte è già alle nostre porte. Nessuno uscirà finché non torna il sole.'], ['brina', 'Priore, qualcuno deve scoprire chi ha suonato quella campana!'], ['duccio', 'Le domande sono pericolose, novizia. Chi vuole partire dovrà passare davanti a me.']],
      dopo: [['duccio', 'Hai talento. Peccato usarlo per cercare guai.'], ['duccio', 'Va’, allora. Comincia da Zenit: scrivono che il loro sole non tramonta più.'], ['brina', 'Prendi questa carta. Ti terrà compagnia finché non potrò raggiungerti.'], ['', 'Mentre ti allontani, la lanterna del Priore resta accesa sulla soglia. Accanto a lui, sul muro, non c’è nessuna ombra.']] }
  ] },
  { nome: 'Il mezzogiorno infinito', casa: 1, sfondo: 'fucina', dono: 'condottiera', serie: 2, tappe: [
    { con: 'latta', nome: 'Il turno che non finisce', vita: 650, errore: 9, premio: 110, regole: { ora: 1 },
      prima: [['', 'A Zenit è mezzogiorno da ore. Le fornaci ruggiscono e nelle strade non c’è un filo d’ombra.'], ['latta', 'ALT! TURNO NON FINITO. IL TURNO NON FINISCE MAI.'], ['', 'Le guardie marciano in cerchio, con le molle roventi. La più grande ti sbarra la strada.']],
      dopo: [['latta', 'TURNO… FINITO. GRAZIE.'], ['', 'Sulla molla è inciso lo stesso marchio: una O dentro un ingranaggio.']] },
    { con: 'salmastra', nome: 'Navi in secca', vita: 500, errore: 17, premio: 120, regole: { arena: 'scogliera' },
      prima: [['salmastra', 'Quel marchio lo conosco. Ho trasportato io le casse, dalla Corte degli Ingranaggi fino al chiostro di Alba.'], ['salmastra', 'Se il sole non si muove, non si muove nemmeno la marea. Ho dodici navi in secca e nessuna pazienza.'], ['salmastra', 'Vuoi sapere chi ha pagato il carico? Le informazioni si vincono.']],
      dopo: [['salmastra', 'Ha pagato un uomo incappucciato, in pieno giorno. Una cosa mi è rimasta impressa: non aveva ombra.'], ['salmastra', 'Parla con Rocco Solleone. È lui che tiene accese le fornaci.']] },
    { con: 'rocco', nome: 'Il fuoco che non riposa', vita: 700, errore: 6, premio: 140, regole: { fissa: 1 },
      prima: [['rocco', 'Un mezzogiorno senza fine! Le mie fornaci non hanno mai reso tanto.'], ['rocco', 'So che la città soffre. Ma se spengo il fuoco adesso, chi mi assicura che il sole tornerà?'], ['rocco', 'Convincimi. Qui si discute così.']],
      dopo: [['rocco', 'Hai ragione tu. Un fuoco che non riposa consuma chi lo accende.'], ['', 'Rocco chiude la grande valvola. Per la prima volta da ore, un’ombra si allunga sulla piazza.'], ['rocco', 'Le casse con quel marchio sono di Mastro Ottone. Lavora a Vespro, sotto il teatro. E prendi questa: combatte bene quanto me.']] }
  ] },
  { nome: 'Lo spettacolo interrotto', casa: 2, sfondo: 'teatro', dono: 'baronessa', serie: 4, tappe: [
    { con: 'compagnia', nome: 'Fuori copione', vita: 650, errore: 10, premio: 130, regole: { ora: 2, insidie: ['lanterna'] },
      prima: [['', 'A Vespro lo spettacolo è cominciato e non riesce a finire. Il pubblico applaude da ore, con le mani stanche.'], ['compagnia', 'Un volto nuovo! Vieni, vieni in scena. Il copione dice che devi perdere.']],
      dopo: [['compagnia', 'Questo non era nel copione… Che sollievo.'], ['compagnia', 'La Signora è nel palco reale. Fa’ attenzione: non mente mai, ma non dice mai tutto.']] },
    { con: 'calante', nome: 'Un’ora in pegno', vita: 700, errore: 8, premio: 150, regole: { arena: 'teatro' },
      prima: [['calante', 'Cerchi Ottone. Tutti cercano Ottone, quando il tempo si rompe.'], ['calante', 'Ti dirò dove si nasconde. In cambio prenderò un’ora della tua vita, a meno che tu non vinca.']],
      dopo: [['calante', 'Che eleganza. Tieni pure la tua ora.'], ['calante', 'Ottone non ha rotto il tempo per cattiveria. Gli hanno promesso ciò che ogni orologiaio desidera: un meccanismo che non si ferma mai.'], ['calante', 'L’officina è sotto il palco. Scendi piano: le scale contano i passi.']] },
    { con: 'rotella', nome: 'L’errore di calcolo', vita: 540, errore: 16, premio: 170, regole: { campo: ['cucu'] },
      prima: [['rotella', 'Quarantuno secondi di ritardo. Ti aspettavo prima.'], ['rotella', 'La macchina è mia, sì. Trattiene le ore della Notte, così l’Alba non finirà mai. Un’opera perfetta.'], ['rotella', 'Che cosa resta fuori dai miei calcoli? Soltanto tu. Correggiamo l’errore.']],
      dopo: [['rotella', 'Impossibile. Eppure è successo… quindi era possibile.'], ['rotella', 'Allora ho sbagliato anche il resto. Le ore trattenute non spariscono: si accumulano dietro il quadrante. Ogni rintocco in più è una crepa.'], ['rotella', 'Vuoi sapere chi mi ha pagato? Chiedilo a chi ha suonato la campana. Abita nella Casa Notte.']] }
  ] },
  { nome: 'La Casa senza stelle', casa: 3, sfondo: 'cripta', dono: 'banshee', serie: 3, tappe: [
    { con: 'traghettatore', nome: 'Il fiume senza riflessi', vita: 550, errore: 12, premio: 150, regole: { ora: 3 },
      prima: [['', 'La Casa Notte è quasi vuota. Dove c’erano strade e lumi ora scorre un fiume nero, senza riflessi.'], ['traghettatore', '…'], ['', 'Il Traghettatore tende la mano. Non vuole monete: vuole vedere quanto vali.']],
      dopo: [['', 'Il Traghettatore china il capo e ti porta sull’altra riva. Per un istante, nell’acqua, vedi brillare una stella.']] },
    { con: 'campanaro', nome: 'Chi ha suonato la campana', vita: 700, errore: 8, premio: 170, regole: { arena: 'cripta' },
      prima: [['campanaro', 'Sì, il tredicesimo rintocco è opera mia. E lo suonerei ancora.'], ['campanaro', 'Non era una minaccia. Era una richiesta d’aiuto, e a Quadrante nessuno l’ha capita.'], ['campanaro', 'Tu hai risposto. Ma vieni dal chiostro di Alba: mostrami da che parte stai.']],
      dopo: [['campanaro', 'Ascolta bene. È stato il Priore Duccio a far trattenere la Notte.'], ['campanaro', 'Tanti anni fa perse una persona cara al calare del buio. Da allora sogna un’alba che non tramonti mai.'], ['campanaro', 'La Prima Ombra è rimasta sola a reggere il peso delle ore rubate. Non le restano molte forze.']] },
    { con: 'custodessa', nome: 'Prima del sole', vita: 450, errore: 40, premio: 200, regole: { fissa: 3 },
      prima: [['custodessa', 'Esistevo prima del sole. L’ho visto nascere, e ne fui felice.'], ['custodessa', 'Ora le ore che non posso spendere premono su di me. Hanno preso forma. Hanno fame.'], ['custodessa', 'Se vuoi affrontarle, devo sapere che il buio non ti spaventa.']],
      dopo: [['custodessa', 'Bene. Dietro il quadrante si è svegliata L’Ora Zero. È fatta di tutto il tempo rubato.'], ['custodessa', 'Ferma la macchina, in cima alla Torre dell’Orologio. Io terrò chiusa la porta finché posso.'], ['custodessa', 'Ti affido una delle mie voci. E un consiglio: non salire senza compagnia.']] }
  ] },
  { nome: 'L’Ora Zero', casa: 3, sfondo: 'torre', dono: 'orazero', serie: 4, buste: 3, tappe: [
    { con: 'carceriere', nome: 'La base della Torre', vita: 650, errore: 12, premio: 180, regole: { alleato: true, campo: ['corvomolla'] },
      prima: [['', 'Ai piedi della Torre ti aspettano quattro volti conosciuti.'], ['brina', 'Il Priore è lassù. Mi ha insegnato tutto quello che so… Devo capire perché.'], ['rocco', 'Le scale sono strette. Con te può salire soltanto uno di noi.'], { scelta: 'alleato', domanda: 'Chi sale con te?' }, ['@', { brina: 'Grazie. Qualunque cosa ci sia lassù, la affrontiamo insieme.', rocco: 'Ottima scelta! Era ora di scaldare un po’ questa Torre.', calante: 'Lo sapevo già, naturalmente. Dopo di te.', campanaro: 'Conosco ogni gradino. Li ho saliti per avvertirvi.' }], ['carceriere', 'LE ORE RESTANO DENTRO. VOI RESTATE FUORI.']],
      dopo: [['', 'Il Carceriere cade in ginocchio e le sue chiavi si spezzano. Dalle celle escono minuti a migliaia, leggeri come falene.'], ['@', { brina: 'Quanti sono… Li hanno portati via alle persone, uno per uno.', rocco: 'E io che mi lamentavo per un mezzogiorno di troppo.', calante: 'Che spreco. Alcuni erano bellissimi.', campanaro: 'Tornate a casa, piccoli. La strada è aperta.' }]] },
    { con: 'duccio', nome: 'L’alba eterna', vita: 750, errore: 7, premio: 220, regole: { alleato: true, fissa: 0, arena: 'giardino' },
      prima: [['duccio', 'Guarda che luce. Nessuno avrà più paura del buio. Nessuno perderà più nessuno.'], ['@', { brina: 'Priore, là sotto le persone non dormono più. Non è luce, questa: è una gabbia.', rocco: 'Ci sono passato anch’io, vecchio mio. Un fuoco sempre acceso brucia la casa.', calante: 'Uno spettacolo senza sipario non commuove nessuno, Priore.', campanaro: 'Lei non vorrebbe questo, Duccio. Amava le stelle.' }], ['duccio', 'Se è un errore, è il più bello che io abbia mai commesso. Non te lo lascerò disfare.']],
      dopo: [['duccio', 'Da quassù si vedono le stelle… Avevo dimenticato che fossero così tante.'], ['', 'Il Priore posa la mano sulla leva e spegne la macchina. È troppo tardi: il quadrante si spacca da parte a parte.']] },
    { con: 'orazero', nome: 'Il tempo rubato', vita: 720, errore: 18, premio: 400, regole: { alleato: true, ora: 3, campo: ['corvomolla'] },
      prima: [['orazero', 'IO SONO OGNI ORA CHE AVETE CHIUSO FUORI.'], ['', 'Le lancette girano all’indietro. Sotto di voi la città trattiene il respiro.'], ['duccio', 'È colpa mia. Reggerò la luce finché posso: voi pensate a lei.'], ['orazero', 'NON ESISTE UN DOPO.']],
      dopo: [['', 'L’Ora Zero si ferma. Al suo posto resta un’ora soltanto, piccola e silenziosa, che aspetta.'], ['custodessa', 'La tredicesima ora. Non appartiene a nessuno. Decidi tu che cosa farne.'], { scelta: 'finale', domanda: 'A chi va la tredicesima ora?' }, ['', { notte: 'La Notte riprende il suo posto. Quella sera, a Quadrante, le stelle restano un’ora in più e nessuno ha paura.', tutti: 'L’ora si divide in tanti minuti e ogni casa della città ne riceve uno. C’è chi lo usa per dormire, chi per chiedere scusa.' }], ['duccio', { notte: 'Stanotte la passerò alla finestra. Ho molto cielo da recuperare.', tutti: 'Il mio minuto lo passerò a guardare il buio. Credo che basti, per cominciare.' }], ['custodessa', { notte: 'Hai restituito ciò che era mio. Quando ti servirà un po’ d’ombra, l’avrai.', tutti: 'Non l’hai tenuta per te e non l’hai data a me. È la scelta che avrei fatto io.' }], ['brina', 'E così è finito il tuo primo giorno da apprendista. Un duello veloce?']] }
  ] }
];
const SCELTE = {
  alleato: Object.entries(ALLEATI).map(([k, [id, t]]) => ({ k, id, testo: t })),
  finale: [{ k: 'notte', testo: 'Restituiscila alla Notte' }, { k: 'tutti', testo: 'Dividila fra tutti' }]
};
const TAPPE_STORIA = STORIA.flatMap((c, i) => c.tappe.map((t, j) => ({ ...t, cap: i, j, ultima: j === c.tappe.length - 1 })));
const AIUTO = { sconfitte: 2, vita: 200 }; // dopo due sconfitte di fila si può accettare un aiuto
// Il rivale di una tappa: un personaggio noto o una figura della storia, con vita ed errore propri
function rivaleStoria(n) {
  const t = TAPPE_STORIA[n]; if (!t) return null; const r = FIGURE[t.con] ? { ...FIGURE[t.con], id: t.con, liv: 1 } : RIVALI.find(r => r.id === t.con);
  return { ...r, vita: t.vita, errore: t.errore, tappa: n };
}
function duelloStoria(n, mazzo, alleato, aiuto, cielo = cieloDi(mazzo)) {
  const t = TAPPE_STORIA[n], R = t.regole, r = rivaleStoria(n);
  const liv = FIGURE[t.con] ? 1 : t.mz || 0, suo = mazzoRivale(FIGURE[t.con] ? r : RIVALI.find(x => x.id === t.con), liv);
  return Duello.nuovo(mazzo, suo, Math.random() * 2 | 0, t.vita, (G, crea) => {
    const sveglia = id => ({ ...unita(crea(id)), vista: true });
    if (R.fissa !== undefined) G.ora = G.fissa = R.fissa; else if (R.ora !== undefined) G.ora = R.ora;
    if (R.arena) G.arena = { ...crea(R.arena), i: 1, i0: 1 };
    (R.campo || []).forEach((id, k) => { G.p[1].campo[k] = sveglia(id) });
    for (const id of R.insidie || []) G.p[1].insidie.push(crea(id));
    if (R.alleato) G.p[0].campo[0] = sveglia(ALLEATI[alleato || 'brina'][0]);
    if (aiuto) G.p[0].vita += AIUTO.vita;
  }, [cielo, n > 2 ? cieloRivale(suo, liv) : []]); // nel primo capitolo i rivali non uniscono creature
}
// Le condizioni speciali, dette al giocatore prima del duello
function condizioni(n) {
  const t = TAPPE_STORIA[n], R = t.regole, l = [], nome = id => DB[id].nome;
  if (R.fissa !== undefined) l.push(`L’ora resta sempre ${CASE[R.fissa].nome}: nulla può cambiarla.`); else if (R.ora !== undefined) l.push(`Il duello comincia nell’ora ${CASE[R.ora].nome}.`);
  if (R.arena) l.push(`In campo c’è già un’arena del rivale: ${nome(R.arena)}.`);
  if (R.campo) l.push(`Il rivale comincia con ${nome(R.campo[0])} in prima linea.`);
  if (R.insidie) l.push('Il rivale ha già preparato un’insidia.');
  if (R.alleato) l.push(`Al tuo fianco: ${nome(ALLEATI[S.storia.alleato || 'brina'][0])} in prima linea.`);
  return l;
}
if (typeof module !== 'undefined') Object.assign(globalThis, { STORIA, TAPPE_STORIA, FIGURE, ALLEATI, SCELTE, rivaleStoria, duelloStoria, AIUTO });

/* ---- Interfaccia ---- */
const figura = chi => FIGURE[chi] ? { ...FIGURE[chi], id: chi } : RIVALI.find(r => r.id === chi);
let scena = null; // { battute, k, poi, sfondo }
function vistaStoria() {
  if (!S) return vai('gioca');
  const p = S.storia.passo, tot = TAPPE_STORIA.length, sospeso = leggiLocale('meridiana-duello'); let n = 0; scena = null;
  vista.innerHTML = `<section class="storiaV"><h1>Storia</h1><p>${p >= tot ? 'Hai completato la storia. Puoi rivedere le scene, rigiocare i duelli e cambiare le tue scelte.' : 'Quadrante, la città che misura il tempo, si è fermata. Segui il mistero del tredicesimo rintocco.'}</p>
    <div class="avanzo"><i><u style="width:${p / tot * 100}%"></u></i><b>${p} di ${tot}</b></div>${sospeso?.s !== undefined && sospeso?.s !== null ? '<a class="tasto grosso" href="#duello">Riprendi il duello</a>' : p < tot ? `<button class="tasto grosso" data-tappa="${p}">${p ? 'Continua' : 'Inizia'}: ${TAPPE_STORIA[p].nome}</button>` : ''}
    ${STORIA.map((c, i) => {
    const da = n; n += c.tappe.length; const aperto = p >= da, finito = p >= n;
    return `<article class="capitolo k${c.casa} ${aperto ? '' : 'chiuso'}"><header>${illustra(c.sfondo, true)}<div><small>Capitolo ${i + 1}${finito ? ', completato' : ''}</small><h2>${c.nome}</h2></div>${stemma(c.casa)}</header>${aperto ? `<ol>${c.tappe.map((t, j) => { const q = da + j, f = figura(t.con), stato = q < p ? 'fatta' : q === p ? 'corrente' : 'poi'; return `<li class="${stato}"><button data-tappa="${q}" ${stato === 'poi' ? 'disabled' : ''}>${stato === 'poi' ? '<span class="volto ignoto">?</span>' : ritratto(f)}<span><b>${stato === 'poi' ? 'Da scoprire' : t.nome}</b><small>${stato === 'poi' ? 'Vinci il duello precedente' : `Contro ${minuscolaArt(f.nome)}`}</small></span><em>${stato === 'fatta' ? 'Vinto' : stato === 'corrente' ? `+${t.premio}` : ''}</em></button></li>` }).join('')}</ol><p class="dono">Premio del capitolo: ${finito ? 'ottenuto' : `una carta ${RARITA[DB[c.dono].rar].toLowerCase()} e ${n1(c.buste || 1, 'bustina', 'bustine')}`}</p>` : '<p class="dono">Si apre completando il capitolo precedente.</p>'}</article>`;
  }).join('')}</section>`;
  // Una scena finale non ancora vista parte da sola, anche dopo aver chiuso il gioco
  if (S.storia.viste < p) recita(p - 1, 'dopo', () => { S.storia.viste = p; salva(); vistaStoria(); if (p === tot) fineStoria(); else if (TAPPE_STORIA[p - 1].ultima) avvisa(`Si apre il capitolo ${TAPPE_STORIA[p].cap + 1}: ${STORIA[TAPPE_STORIA[p].cap].nome}.`) });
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
  const chi = b[0] === '@' ? S.storia.alleato || 'brina' : b[0], f = chi && figura(chi), testo = typeof b[1] === 'string' ? b[1] : b[1][S.storia.alleato in b[1] ? S.storia.alleato : S.storia.finale in b[1] ? S.storia.finale : Object.keys(b[1])[0]];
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
  apriFinestra(`<div class="esito scheda">${ritratto(r)}<h2>${t.nome}</h2><p>Contro <b>${minuscolaArt(r.nome)}</b>, ${t.vita} punti Vita</p>${l.length ? `<ul class="ricorda">${l.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}<p class="preso">${fatta ? `Premio: ${premioRipetuto(t)} granelli` : `Premio: ${t.premio} granelli${t.ultima ? ' e il dono del capitolo' : ''}`}</p>${ok ? '' : `<p>Il mazzo ${S.scelto + 1} ha ${m.length} carte: ne servono da ${REGOLE.mazzoMin} a ${REGOLE.mazzoMax}.</p>`}<div class="tasti">${ok ? `<button class="tasto" data-sfida="${n}">${fatta ? 'Rigioca il duello' : 'Inizia il duello'}</button>${aiuto ? `<button class="tasto vuoto" data-sfida="${n}" data-aiuto>Accetta un aiuto: +${AIUTO.vita} Vita</button>` : ''}` : ''}${fatta ? `<button class="tasto vuoto" data-rivedi="${n}">Rivedi le scene</button>` : ''}<a class="tasto vuoto" href="#mazzo">${ok ? `Cambia mazzo (${S.scelto + 1})` : 'Vai al mazzo'}</a></div></div>`);
}
const premioRipetuto = t => Math.round(t.premio * .3 / 5) * 5;
function iniziaStoria(n, aiuto) {
  rivale = rivaleStoria(n); livello = 1; D = duelloStoria(n, S.mazzi[S.scelto].carte, S.storia.alleato, aiuto, cieloMazzo()); D.umano = 0; tut = null;
  V = D.ev[0]?.s || clone(D.G); scelta = null; diario = [`Storia: ${TAPPE_STORIA[n].nome}.`, `${V.primo ? rivale.nome + ' gioca per primo' : 'Giochi per primo'}.`]; finito = false; occupato = false; conto = contoVuoto(); salvaDuello(); vai('duello');
}
function concludiStoria(vinto) {
  const n = rivale.tappa, t = TAPPE_STORIA[n], c = STORIA[t.cap], nuova = vinto && n === S.storia.passo; let g = vinto ? nuova ? t.premio : premioRipetuto(t) : 30, dono = '';
  finito = true; disegnaTavolo(); S.partite++;
  if (vinto) S.stat.vittorie++; if (n === S.storia.passo) S.storia.perse = vinto ? 0 : S.storia.perse + 1;
  if (nuova) { S.storia.passo++; if (t.ultima) { dono = c.dono; S.coll[dono] = (S.coll[dono] || 0) + 1; S.omaggi[c.serie - 1] += c.buste || 1 } }
  S.soldi += g; const tr = controllaTraguardi(); salva(); salvaDuello(); soldi(); suona(vinto ? 'vince' : 'perde');
  apriFinestra(`<div class="esito ${vinto ? 'si' : 'no'}">${ritratto(rivale)}<h2>${vinto ? 'Vittoria' : 'Sconfitta'}</h2><p>${t.nome}, turno ${D.G.turno}</p><p class="guadagnati"><b>+${g + tr.reduce((a, x) => a + x[2], 0)}</b> granelli</p>${tr.length ? `<ul class="voci">${tr.map(x => `<li>${x[3]}<b>+${x[2]}</b></li>`).join('')}</ul>` : ''}${dono ? `<div class="donoCap"><button data-carta="${dono}" aria-label="Vedi ${DB[dono].nome}">${cartina(dono)}</button><p>Dono del capitolo: <b>${DB[dono].nome}</b> e ${n1(c.buste || 1, 'bustina gratuita', 'bustine gratuite')} ${ESPANSIONI[c.serie - 1].nome}</p></div>` : ''}${!vinto && n === S.storia.passo ? `<p>${S.storia.perse >= AIUTO.sconfitte ? `Puoi riprovare con ${AIUTO.vita} punti Vita in più.` : 'Puoi riprovare subito o migliorare il mazzo.'}</p>` : ''}<div class="tasti">${vinto ? '<a class="tasto" href="#storia">Continua la storia</a>' : `<button class="tasto" data-sfida="${n}">Riprova</button>${n === S.storia.passo && S.storia.perse >= AIUTO.sconfitte ? `<button class="tasto vuoto" data-sfida="${n}" data-aiuto>Riprova con l’aiuto</button>` : ''}<a class="tasto vuoto" href="#mazzo">Mazzo</a><a class="tasto vuoto" href="#storia">Storia</a>`}</div></div>`); if (vinto) festeggia();
}
function fineStoria() { suona('vince'); apriFinestra(`<div class="esito si">${illustra('torre')}<h2>Fine</h2><p>Hai completato la storia del tredicesimo rintocco.</p><p>Puoi rivedere le scene, rigiocare i duelli e scoprire l’altro finale.</p><div class="tasti"><button class="tasto" data-chiudi>Torna ai capitoli</button><a class="tasto vuoto" href="#gioca">Sfida gli altri rivali</a></div></div>`); festeggia() }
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
