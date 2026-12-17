import { products, fittings } from './products.js?v=20261217-5';
const pin = id => 'https://www.pinterest.com/pin/' + id + '/';
export const fields = [
  ['wallWidth','Bredde fra vegg til vegg',215,185,275,'Foto 215 · plantegning 217'],
  ['tile','Lengde på venstre flisvegg',141,110,180,'Midt mellom 139 og 143 på foto'],
  ['run','Fra fliskant mot trappa',230,160,300,'Anslått brukbar lengde inklusive tverrveggen'],
  ['wallSpan','Tverrvegg til venstre',65,20,95,'Anslag fra veggen til kanten av åpningen'],
  ['returnWidth','Karm til fliskant ved bryteren',10,2,30,'Ca. 10 ifølge beskrivelsen'],
  ['lip','Utstikk fra høyre karm',0,0,20,'Anslag 0 i forslagene · 10 i husmodellen'],
  ['hookWall','Fra gjestedør til høyre hjørne',65,40,85,'Anslag inkl. plass til lister'],
  ['panelDepth','Dybde på det hvite skapet',35,20,65,'Anslag fra modellen'],
  ['panelLength','Bredde på det hvite skapet',80,50,115,'Anslag fra modellen'],
  ['dresserWidth','Bredde på kommoden',60,40,125,'Produktmål eller eget mål'],
  ['dresserDepth','Dybde på kommoden',35,22,58,'Med skuffene lukket'],
  ['dresserHeight','Høyde på kommoden',59,35,150,'Til oversiden av topplaten'],
];
export const defaults = Object.fromEntries(fields.map(([id,,v]) => [id,v]));

export const designs = [
  {
    id:'bytte', short:'Salvie', name:'En plass til hver', tagline:'Mitt førstevalg',
    colors:['#939985','#d3a472','#f2eadc'],
    idea:'To dype skap på tregulvet gir plass til vinterjakkene. To furubenker tar plassen til speilskapet. Hver får sin skohylle.',
    cost:'De to benkene tar 120 cm til sammen. Det er bare 16 cm fritt under skohylla. La høye støvler stå på brettet ved døra.',
    wardrobe:'Bruk stanga i det ene skapet til voksenjakker. I det andre får barnet lavere heng og to hyller til tørre sko.',
    benchPlan:'To RAGGBERG på 60 cm hver. Hylla tar tørre småsko. Et avtakbart ulltrekk gir litt av uttrykket fra bildet.',
    pin:['Kurver og sitteplass i én nisje','68748833996'], winter:'Gi hver person en kurv til tørre votter i skapet. La de våte ligge luftig på en rist til neste morgen.',
    summer:'Bytt ut ullkurvene med sykkelhjelm og solhatter. Hverdagsskoene står i par under benken.',
  },
  {
    id:'vinter', short:'Midnattsblå', name:'Vintergarderoben', tagline:'Mest skapplass',
    extra:true, bridge:true, colors:['#283449','#b58b58','#dcc5ad'],
    idea:'Et smalt ekstraskap deler flisveggen med en kort benk. Heng våte klær på knaggene. De to dype skapene på tregulvet tar de tørre vinterjakkene.',
    cost:'79 + 50 cm tar 129 cm før lister. Det blir en kortere sitteplass. Prøv skapdøra ved benken med noen sittende.',
    wardrobe:'Bruk det smale skapet til tørre parkdresser og ull. Tørt turutstyr går i overskapet. Begge de brede stammene kan ta store jakker.',
    benchPlan:'STEGESUND i bambus har en hylle til tørre sko. Mål høyden til de største skoene og prøv skapdøren ved siden av.',
    pin:['Sittebenk med kurvplass','41728734044028682'], winter:'Ha ett tørt sett votter og lue i nederste kurv i ekstraskapet. Heng våte votter i klyper under voksenknaggene.',
    summer:'Gi ekstraskapet til tursekker. Pakk tørr ull øverst, og ha solbriller og solkrem i en boks ved døra.',
  },
  {
    id:'luft', short:'Kritt', name:'Mer albuerom', tagline:'Bredest passasje',
    colors:['#e7dfcd','#baa785','#9daa97'],
    idea:'Grunne skap langs hele venstre vegg gjør det lettere å passere en som kler på seg. Furubenken har et lite rom til skokrem og reflekser.',
    cost:'Grunne skap krever frontvendt heng eller hyller. Prøv med den største dunjakka. Skobrettet får egen plass ved knaggene.',
    wardrobe:'Bruk frontvendt heng i den første stammen og hyller til tørre sko i den andre. Flytt lange vinterfrakker til en dypere garderobe ved behov.',
    benchPlan:'PERJOHAN er bare 28 cm dyp. Setedybden er 25 cm. Prøv sittekomforten og bruk oppbevaringsrommet til småting.',
    pin:['Åpen hylle og knagger','985231162748197'], winter:'Bruk små bokser foran på hyllene til luer og votter. Sko som drypper blir på flisene.',
    summer:'Reserver nederste hylle til tørre sandaler. Bytt tykke jakker mot lette vindjakker på frontvendt heng.',
  },
  {
    id:'eik', short:'Spiler', name:'Et lett skille', tagline:'Sju eikespiler', slats:7,
    divider:true, colors:['#c69563','#656a51','#ede6d6'],
    idea:'Sju eikespiler til høyre skjermer ytterdøra fra trappa. To små hyller gir fast plass til nøkler og reflekser. Benk og høyskap står til venstre.',
    cost:'Teip omrisset på gulvet. Prøv å komme forbi med handleposer, åpne begge skapdørene helt og test bryteren. Mål høyden akkurat der spilene kommer.',
    wardrobe:'Bruk ett skap til yttertøy og ett til ekstra skift. Legg hverdagsplaggene på hylla nærmest benken.',
    benchPlan:'ÅLHULT er en frittstående benk uten skohylle. Et olivenfarget sete kan binde den sammen med spilene på andre siden.',
    pin:['Spiler med små, forskjøvede hyller','29062360089852892'],winter:'Hold spilehyllene fri for våte votter. Nøkler og refleks får hver sin hylle, ull får egen skuff.',
    summer:'Solbriller og nøkler på hver sin lille hylle. Sykkelhjelmen henger på en ledig høy knagg.',
  },
  {
    id:'enkelt', short:'Tegl', name:'Barnas benk', tagline:'Lav oppbevaring',
    bridge:true, colors:['#9b5140','#cf996b','#e5d9c9'],
    idea:'En barnebenk med én stor uttrekkskasse gir barnet sitt eget sted til tørre klær. Overskap tar sesongklærne, mens den kortere skaprekken gir mer luft mot trappa.',
    cost:'Benken bygger 52 cm ut i rommet før håndtak. Prøv med en pappmal både for setet og for kassen trukket ut.',
    wardrobe:'En bred stamme til voksne og en smal til barnet. Flytt lette, tørre sesongplagg opp i overskapet.',
    benchPlan:'SMÅSTAD har en uttrekkskasse. Bruk den til tørre plagg. Håndtaket kjøpes separat og stikker 2,3 cm ut.',
    pin:['Benken som en del av veggen','8092474324820062'],winter:'La barnet finne tørre votter, ullhals og lue i sin egen benkeskuff. La vått tøy tørke før det legges tilbake.',
    summer:'La barnet velge sandaler og caps fra skuffen selv. Legg vekk ull og vintersko i merkede poser oppe.',
  },
].map(d=>({...d,...fittings(d.id)}));
export function makeLayout(design, dimensions, showDresser, openWall=false) {
  const {wallWidth:W,tile:T,run,hookWall,panelDepth,panelLength} = dimensions;
  const lip=dimensions.lip??0;
  const entryEnd=T-dimensions.returnWidth;
  const architecture={
    ceiling:238, header:216, lip,
    guest:{start:W-hookWall-76, end:W-hookWall},
    entry:{start:Math.max(5,entryEnd-114),end:entryEnd-5},
  };
  const {width,depth,height,seat,bench,seatHeight,extra,bridge,divider,colors} = design;
  const {dresserWidth,dresserDepth,dresserHeight} = dimensions.custom ? dimensions : design;
  const custom = ['dresserWidth','dresserDepth','dresserHeight'].some(k=>dimensions.custom && dimensions[k]!==design[k]);
  const items=[];
  const inset=openWall?3:13;
  function put(id,label,num,x,y,w,d,h,color,note,sku) {
    items.push({id,label,num,x,y,w,d,h,color,note,sku,shape:id});
  }
  const [extraW,extraD,extraH]=products.extra.dimensions;
  const spare=T-bench-(extra?extraW+2:0), sy=Math.max(3, spare/2);
  const color=colors[0];
  put('wardrobe','Garderobe',1,0,T+inset,depth,width,height,color,
    (width===200?'To kombinasjoner à 100 cm':'Én kombinasjon på 150 cm')+' med dører. IKEA oppgir minst 202 cm takhøyde ved stående montering. Mål under lampene. '+design.wardrobe,design.wardrobeSKU);
  put('bench','Sittebenk',2,0,sy,seat,bench,seatHeight,'#cd9e70', design.benchPlan,design.seatSKU);
  const hookSKU=hookWall>=65?'rail':'single';
  const [hw,hd]=products[hookSKU].dimensions;
  const railWidth=hookSKU==='rail'?hw:Math.min(hookWall-8,48);
  put('hooks','To knagghøyder',3,W-(hookWall+railWidth)/2,0,railWidth,hd,170,'#a37646',
    (hookSKU==='rail'?'To 57 cm lange knaggrekker.':'Her er det lite plass til hele knaggrekker. Prøv fire enkeltknagger i to par.')+
    ' Test ca. 105 og 170 cm over gulvet. Tilpass nederste rad til barnets rekkevidde og dressens lengde. Sjekk listene og dørslaget.',hookSKU);
  const [tw,td,th]=products.tray.dimensions;
  put('tray','Skobrett',4,Math.min(W-hookWall+4,W-tw-2),7,tw,td,th,'#575956','På flisene under knaggene. Kontroller med døra åpen og støvlene på brettet. Hold våte sko unna skohyller og treverk.','tray');
  put('panel','Hvitt skap',5,W-panelDepth,T+13,panelDepth,panelLength,212,'#e8e6dc','Det eksisterende skapet med sikringsskapet blir stående. Åpne dørene helt og mål fri tilgang før dere plasserer kommode eller spiler.');
  if(showDresser) put('dresser','Lav kommode',6,W-dresserDepth,T+panelLength+21,dresserDepth,dresserWidth,dresserHeight,design.id==='vinter'?color:colors[2],
    'Der småbordet står på høyre side. Kontroller panelovn, knottutstikk og skuffer. '+(custom?'Du har satt egne mål, og standardkommoden er tatt ut av produktlisten.':design.chest==='rast'?'RAST har 15,2 cm skuffeuttrekk i tillegg til de 35 cm, før knotter.':'Prøv en full skuff trukket ut mot skapdørene.'),custom?null:design.chest);
  else put('heater','Panelovn',6,W-5,T+124,5,82,45,'#cac2b2','Mulig plassering fra husmodellen. Mål plasseringen og sjekk ovnens krav til avstand. I denne visningen er kommoden tatt ut.');
  const screenWidth=dimensions.narrow ? 60 : 71.6;
  const opposite=openWall ? depth : dimensions.wallSpan;
  const opening=+(W-opposite-lip-(divider?screenWidth:0)).toFixed(1);
  if (divider) {
    put('divider','Spileskille',7,W-lip-screenWidth,T+2,screenWidth,8,216,'#bd8959',
      'Måltilpasset skille på tvers av gangen, ved fliskanten. To korte nøkkelhyller inngår i dybden på 8 cm. Hold feltet ved bryteren fritt. WoodUpp Embrace krever minst 236 cm. Her er høyden ved åpningen målt til 216 cm.','slats');
    items.at(-1).slats=design.slats;
  }
  if(extra) put('extra','Ekstraskap',7,0,sy+bench+2,extraD,extraW,extraH,color,'En 50 cm bred PAX med speildør ved benken. Vi har satt av 2 cm mellom dem i tillegg til endeklaring.','extra');
  if(bridge){
    const [bw,bd,bh]=products.bridge.dimensions;
    put('bridge','Overskap',extra?8:7,0,sy+(bench-2*bw)/2,bd,2*bw,bh,color,'To vegghengte EKET med underkant 160 cm og overkant 195 cm. Hvert skap trenger sin egen skinne og minst 5 cm fri høyde over skapet for montering. Sjekk klaringen til hodet og spottene.','bridge');
  }
  const gap=+(W-depth-Math.max(panelDepth,showDresser?dresserDepth:0)).toFixed(1);
  const free=run-inset-width;
  const issues=[];
  if (T-dimensions.returnWidth<119) issues.push('For lite plass til ytterdøra med anslått 109 cm karmmål. Kontroller lengden på flisveggen.');
  if (hookWall<53) issues.push('Lite plass ved døra. Sekken er flyttet opp i 3D, og skobrettet kan gå foran gjestedøra.');
  if (opening<90) issues.push('Ved '+(divider?'spilene':'fliskanten')+' er det '+String(opening).replace('.',',')+' cm å gå på. Prøv bredden med teip på gulvet.');
  if (free<0) issues.push('Skaprekken går '+(-free)+' cm for langt mot trappa.');
  else if(free<5) issues.push('Sjekk klaring til lister ved garderoben.');
  if (spare<6) issues.push('For lite plass til benk, skap og sideklaring på flisene.');
  if (run<panelLength+13 || (showDresser && run<panelLength+21+dresserWidth)) issues.push('Høyresiden går utenfor tegnet vegglengde.');
  if (!showDresser && run<206) issues.push('Panelovnen går utenfor tegnet vegglengde.');
  if (!showDresser && panelLength+13>124) issues.push('Det hvite skapet og panelovnen overlapper. Mål begge før dere går videre.');
  if (W-hookWall-76 < Math.max(seat,extra?extraD:0)+5) issues.push('Sjekk om benken eller skapet kommer i konflikt med gjestedøra.');
  if (hookWall<tw+8) issues.push('For lite vegg til skobrettet med 4 cm på hver side. Prøv brettet ved benken og mål på nytt.');
  if (gap<90) issues.push('Prøv passasjen med pappmal. Det er under 90 cm mellom møblene.');
  return {...dimensions,architecture,custom,openWall,items,hookSKU,gap,opening,opposite,screenWidth,free,spare,issues,pin:pin(design.pin[1])};
}
