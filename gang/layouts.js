const pax = {
  name: 'PAX garderobe', store: 'IKEA',
  url: 'https://www.ikea.com/no/no/p/pax-garderobeskapstamme-hvit-30458196/',
  link: 'PAX-stamme', size: '100 × ca. 38 × 201 cm',
  note: 'Stammen er 35,5 cm dyp. Ca. 38 cm er tegnet med front. IKEA oppgir minimum 202 cm takhøyde for stående montering. Velg en stang som henger jakkene vendt ut.',
  shape: 'tall', width: 100, depth: 38, height: 201,
};
const platsa = {
  name: 'PLATSA dobbelskap', store: 'IKEA',
  url: 'https://www.ikea.com/no/no/p/platsa-stamme-hvit-50330951/',
  link: 'PLATSA-stamme', size: '120 × ca. 57 × 180 cm',
  note: 'To stammer à 60 × 55 × 180 cm. Beregn plass til front, eventuelle bein og hengsler i tillegg til stammen.',
  shape: 'tall', width: 120, depth: 57, height: 180,
};
const nipasen = {
  name: 'NIPÅSEN benk og knagger', store: 'IKEA',
  url: 'https://www.ikea.com/no/no/p/nipasen-knaggrekker-og-benk-m-skohyller-svart-50586145/',
  size: '79 × 35 × 190 cm',
  note: 'Benk med skohyller. Plasser den nedre knaggrekka i en høyde barnet rekker.',
  shape: 'rack', width: 79, depth: 35, height: 190,
};
const stall = {
  name: 'STÄLL skoskap', store: 'IKEA',
  url: 'https://www.ikea.com/no/no/p/staell-skoskap-med-4-rom-hvit-60530266/',
  size: '96 × 17 × 90 cm',
  note: 'Grunt skap til tørre sko. Sjekk om de største skoene deres passer i de vippbare rommene.',
  shape: 'shoe', width: 96, depth: 17, height: 90,
};
const trones = {
  name: 'TRONES skoskap', store: 'IKEA',
  url: 'https://www.ikea.com/no/no/p/trones-skoskap-svart-80397313/',
  size: '52 × 18 × 39 cm per skap',
  note: 'To skap montert over hverandre. Bruk nederste til barnets tørre sko og øverste til småting.',
  shape: 'shoe', width: 52, depth: 18, height: 78,
};
const terpet = {
  name: 'TERPET skoskap', store: 'JYSK',
  url: 'https://jysk.no/oppbevaring/skooppbevaring/skoskap-terpet-2-rom-hvit',
  size: '73 × 26 × 110 cm',
  note: 'To vippbare rom til tørre sko. JYSK oppgir plass til skostørrelse opptil 45.',
  shape: 'shoe', width: 73, depth: 26, height: 110,
};
const trappedal = {
  name: 'TRAPPEDAL entrémøbel', store: 'JYSK',
  url: 'https://jysk.no/inngangsparti/entremobler/garderobestativer-og-entreskap/entremobel-trappedal-beige',
  size: '90 × 40 × 178 cm',
  note: 'Åpen oppbevaring med hyller. Suppler med en egen lav knagg for sekk og en for dress.',
  shape: 'rack', width: 90, depth: 40, height: 178,
};
const tray = {
  name: 'BAGGMUCK skobrett', store: 'IKEA',
  url: 'https://www.ikea.com/no/no/p/baggmuck-skomatte-inne-ute-gra-60329711/',
  size: '71 × 35 cm',
  note: 'Ta av våte sko her. Løft ut brettet for å tømme smeltevann og grus.',
  shape: 'tray', width: 71, depth: 35, height: 2,
};
const dresser = {
  name: 'Kommoden dere har', store: 'Gjenbruk', size: '80 × 40 cm i skissen',
  note: 'Kontrollmål kommoden med håndtak. Tegn også ut en åpen skuff når dere prøver plasseringen.',
  shape: 'drawer', width: 80, depth: 40, height: 83,
};
const hooks = {
  name: 'To lave knagger og speil', store: 'Veggmontert', size: 'Ca. 62 cm vegg i skissen',
  note: 'Heng den ene knaggen til dress og den andre til sekken. Prøv høyden med barnet før montering.',
  shape: 'hooks', width: 62, depth: 6, height: 170,
};
const screen = {
  name: 'Åpen eikereol', store: 'Plassbygd', size: '64 × 25 × 130 cm i skissen',
  note: 'Hyller for kurver under og åpen øverste del. Monter mot sidevegg, med knagger på entrésiden.',
  shape: 'screen', width: 64, depth: 25, height: 130,
};
const dividerWardrobe = {
  ...pax, name: 'PAX med rolige fronter',
  note: 'En 100 cm stamme med to matte fronter og frontvendt heng. Minst 202 cm takhøyde for stående montering ifølge IKEA.',
};

export const hallWidth = 215;
export const entranceDepth = 141;
export const viewDepth = 354;
const openingLeft = 68;
const openingRight = 197;

function at(id, item, wall, offset, color) {
  const alongSide = wall === 'west' || wall === 'east';
  return {
    ...item, id, wall, color,
    x: wall === 'west' ? 0 : wall === 'east' ? hallWidth - item.depth : offset,
    y: alongSide ? offset + (offset > 122 ? entranceDepth - 122 : 0) : wall === 'return' ? entranceDepth - item.depth : 4,
    w: alongSide ? item.depth : item.width,
    d: alongSide ? item.width : item.depth,
  };
}

const wet = at('wet', tray, 'west', 23, '#738283');
const wetFree = at('wet', tray, 'north', 28, '#738283');
const wool = '#b1b49c';
const linen = '#e1d8c5';
const oak = '#cda374';
const clay = '#b97660';
const navy = '#657e80';

export const layouts = [
  {
    id: 'bytte', name: 'Bytt vegg', focus: 'Gjenbruk og lukket oppbevaring',
    palette: 'Støvet salvie, lys eik og varm hvit',
    finish: 'Gi den gamle kommoden en lys topplate eller behold treverket. En vaskbar, lys pute gjør skobenken mer innbydende.',
    imageAlt: 'Salviegrønt skap og lys kommode på hver sin side av entréen, med åpen skobenk i nisjen.',
    swatches: ['#aeb397', '#cda374', '#e9dfca'],
    description: 'Riv speilskapet. Sett et grunt garderobeskap på kommodeveggen og flytt kommoden over på motsatt side. En benk i entréen gir barna en egen plass.',
    tradeoff: 'Prøv denne først hvis kommoden passer på motsatt vegg. De tykkeste vinterjakkene tar mye plass i et grunt skap.',
    goods: [
      at('bench', nipasen, 'west', 9, navy),
      at('coats', pax, 'east', 142, wool),
      at('drawers', dresser, 'west', 153, oak),
      { ...wet, x: 42 },
    ],
    winter: [
      ['Våte sko', 'wet', 'Sett støvler på brettet ved benken. Tørre sko går på hylla under setet.'],
      ['Dress og sekk', 'bench', 'Dress på den lave ytterknaggen, sekk på den andre. Dressen kan dryppe over skobrettet.'],
      ['Jakker', 'coats', 'Bruk frontvendt heng til de voksnes hverdagsjakker. Legg ekstra yttertøy på øverste hylle eller i sesonglager.'],
      ['Luer og votter', 'drawers', 'Én kurv per person i den øverste skuffen. Legg vått til tørk før det går i skuffen.'],
    ],
    summer: [
      ['Sko', 'bench', 'Sandaler og joggesko under benken. Brettet ved siden av tar våte sko etter regnvær.'],
      ['Regntøy og sekk', 'bench', 'Regnjakka over skobrettet, sekken på den andre lave knaggen.'],
      ['Jakker', 'coats', 'Lette jakker fremst. Sett vintersko og ekstra vintertøy i esker øverst.'],
      ['Caps og småting', 'drawers', 'Bruk den øverste skuffen til caps og solkrem. Nøkler kan ligge i et fat på toppen.'],
    ],
  },
  {
    id: 'vinter', name: 'Vinterbasen', focus: 'Mest plass til vinterjakker',
    palette: 'Varm grå, dempet oliven og kull',
    finish: 'Bruk matte fronter, en benkepute med avtakbart trekk og et mørkt skobrett som går i ett med flisene.',
    imageAlt: 'Dype garderobeskap med vinterjakker, et lyst skoskap og åpen tørkeplass.',
    swatches: ['#a59580', '#68755f', '#414444'],
    description: 'To dype garderobemoduler tar voksenjakkene. Et eget skoskap rett overfor gir tørre sko fast plass, og vått tøy blir ved inngangen.',
    tradeoff: 'Her får dere vanlig sidevendt heng. Dype skap og utvippbare sko kan kreve at én venter mens den andre åpner.',
    goods: [
      at('bench', nipasen, 'west', 9, navy),
      at('coats', platsa, 'east', 144, wool),
      at('shoes', terpet, 'west', 168, linen),
      { ...wet, x: 42 },
    ],
    winter: [
      ['Våte sko', 'wet', 'Sett snø og slaps på brettet først. Flytt tørre sko til TERPET og la høye støvler stå ved benken.'],
      ['Dress og sekk', 'bench', 'Heng dressen på knaggen ved brettet og sekken noen knagger unna.'],
      ['Jakker', 'coats', 'Bruk én modul til vinterjakker på stang og én til ekstra jakker, skibukser og kasser.'],
      ['Luer og votter', 'coats', 'Sett lave, merkede kurver i skapet slik at barnet når sin egen kurv.'],
    ],
    summer: [
      ['Sko', 'shoes', 'Hver avdeling får en eier eller skotype. Bare dagens sko står framme.'],
      ['Regntøy og sekk', 'bench', 'Regntøyet får luft på knaggen. Sekken blir i samme høyde hele året.'],
      ['Jakker', 'coats', 'Én stang holder til sommerens jakker. Bruk den andre delen til pakket vintertøy.'],
      ['Caps og småting', 'coats', 'Bytt ut votteskuffa med en kurv for caps, solkrem og sykkellykter.'],
    ],
  },
  {
    id: 'luft', name: 'Åpen entré', focus: 'Mest gulvplass ved døra',
    palette: 'Varm hvit, terrakotta og lin',
    finish: 'Et høyt speil og noen få knagger gir funksjon på veggen som frigjøres. La den mørke flisa og eksisterende treverket få stå fram.',
    imageAlt: 'Åpen flislagt entré med veggspeil og lave knagger, omgitt av grunne skap.',
    swatches: ['#e8e1cc', '#b97660', '#c6b391'],
    description: 'La veggen der speilskapet sto få speil og lave knagger. Flytt oppbevaringen inn i gangen med PAX og et skoskap som bygger bare 17 cm.',
    tradeoff: 'Gir rom til å kle på seg i entréen. Dere får ingen fast sitteplass her og lite åpen tørkeplass til flere dresser samtidig.',
    goods: [
      at('hooks', hooks, 'west', 9, clay),
      at('coats', pax, 'east', 149, linen),
      at('shoes', stall, 'west', 162, wool),
      { ...wet, x: 12 },
    ],
    winter: [
      ['Våte sko', 'wet', 'Sko og støvler på brettet. Sett bare tørre, lave sko i STÄLL.'],
      ['Dress og sekk', 'hooks', 'Dress over brettet, sekk på egen lav knagg med litt avstand til dressen.'],
      ['Jakker', 'coats', 'Ha jakker i daglig bruk i PAX. Legg ekstra parkaser og skitøy i sesonglager.'],
      ['Luer og votter', 'coats', 'En grunn kurv på nederste hylle gjør det enkelt å finne begge vottene.'],
    ],
    summer: [
      ['Sko', 'shoes', 'Sett sandaler og joggesko rett i skoskapet. Brettet blir igjen til regnværsdager.'],
      ['Regntøy og sekk', 'hooks', 'Regnjakke og sekk på hver sin knagg. Plassen ved speilet holdes fri.'],
      ['Jakker', 'coats', 'Heng lette jakker på frontstangen. Bruk resten av skapet til vinteresker.'],
      ['Caps og småting', 'coats', 'En lav hylle til caps og solkrem. Legg nøkler på skoskapets topp.'],
    ],
  },
  {
    id: 'eik', name: 'Skille med hyller', focus: 'Egen barnesone ved døra',
    palette: 'Lys eik, ull og dempet grønn',
    finish: 'La den øvre delen av reolen slippe gjennom lys. Bruk to uttakbare kurver i samme materiale, og la skobrettet få bli på flisa.',
    imageAlt: 'Lav eikereol med åpne spiler, små kurver og lave barneknagger ved overgangen til gangen.',
    swatches: ['#cda374', '#dfd2b5', '#8e987b'],
    description: 'En lav, åpen reol rett inn til venstre markerer overgangen til gangen. Kurver og lave knagger vender mot flisene. En grunn garderobe tar de voksnes jakker.',
    tradeoff: 'Reolen trenger innfesting og må tilpasses åpningen. Prøv først samme fotavtrykk med papp eller en eske på gulvet.',
    goods: [
      at('divider', screen, 'return', 2, oak),
      at('coats', dividerWardrobe, 'east', 141, wool),
      at('shoes', stall, 'west', 165, linen),
      { ...wetFree, x: 12, y: 51 },
    ],
    winter: [
      ['Våte sko', 'wet', 'Brettet ligger foran reolen. Når skoene er tørre, går de i STÄLL.'],
      ['Dress og sekk', 'divider', 'Dress på entrésiden over brettet, sekk på sideknagg eller i eget rom i reolen.'],
      ['Jakker', 'coats', 'Gi hver voksen én frontvendt stang. Legg sesongreserven høyt eller et annet sted.'],
      ['Luer og votter', 'divider', 'Lave kurver til luer og votter. La våte votter tørke på et åpent brett.'],
    ],
    summer: [
      ['Sko', 'shoes', 'Tørre sko går i STÄLL. Brettet ved reolen er klart når det regner.'],
      ['Regntøy og sekk', 'divider', 'Bruk knaggen til regntøy. Sekken får samme rom i reolen hele året.'],
      ['Jakker', 'coats', 'Lette jakker i skapet. Bruk øverste hylle til esker med vintertilbehør.'],
      ['Caps og småting', 'divider', 'Caps og solkrem i de lave kurvene, nøkler i et lite fat på øverste hylle.'],
    ],
  },
  {
    id: 'enkelt', name: 'Åpent og enkelt', focus: 'Færrest nye møbler',
    palette: 'Beige stål, tre og teglrødt',
    finish: 'Ta opp fargen i benkeputen i en liten vaskbar matte. Mal kommoden bare hvis dagens overflate skurrer mot stativet.',
    imageAlt: 'Åpent entréstativ med enkle skohyller, lav kommode og mørke skobokser.',
    swatches: ['#c4b49e', '#a96e54', '#4b5352'],
    description: 'Bytt speilskapet med et åpent entrémøbel. Behold kommoden der den står, og sett to grunne skobokser rett overfor.',
    tradeoff: 'Enkel å prøve ut og god til daglig lufting. Alt yttertøyet er synlig, og dere trenger et annet sted til vinterreserven.',
    goods: [
      at('bench', trappedal, 'west', 12, clay),
      at('drawers', dresser, 'east', 143, oak),
      at('shoes', trones, 'west', 155, navy),
      { ...wet, x: 46 },
    ],
    winter: [
      ['Våte sko', 'wet', 'Brettet tar dagens våte sko. Tørre hverdagssko går i TRONES. Store støvler trenger egen plass i reolen.'],
      ['Dress og sekk', 'bench', 'Sett to lave knagger ved siden av stativet og heng dressen nærmest brettet.'],
      ['Jakker', 'bench', 'Heng bare én aktiv vinterjakke per person i stativet. Resten må ligge i sesonglager.'],
      ['Luer og votter', 'drawers', 'Bruk én kurv per person i kommoden. La vått tøy tørke ved stativet først.'],
    ],
    summer: [
      ['Sko', 'shoes', 'Sandaler i de grunne skoboksene. La joggesko til daglig bruk stå på nederste hylle.'],
      ['Regntøy og sekk', 'bench', 'Lette jakker på stativet, barnets regntøy og sekk på de lave knaggene.'],
      ['Jakker', 'bench', 'Åpent stativ holder til de lette jakkene. Vinterpakkene får plass utenfor entréen.'],
      ['Caps og småting', 'drawers', 'Bytt votteskuffa til caps, solkrem og småting til sykkelturer.'],
    ],
  },
];

export const walls = [
  [0, 0, 0, viewDepth], [0, 0, 102, 0], [173, 0, hallWidth, 0],
  [hallWidth, 0, hallWidth, 12], [hallWidth, 88, hallWidth, viewDepth],
  [0, entranceDepth, openingLeft, entranceDepth], [openingRight, entranceDepth, hallWidth, entranceDepth],
];
export const doors = [
  { x: hallWidth, y: 12, span: 76, start: Math.PI / 2, end: 0, label: 'Ytterdør' },
  { x: 102, y: 0, span: 71, start: 0, end: Math.PI / 2.8, label: 'Kontordør' },
];
