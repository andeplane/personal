const ikea = slug => 'https://www.ikea.com/no/no/p/' + slug + '/';
const pin = id => 'https://www.pinterest.com/pin/' + id + '/';
const pax = sku => ikea('pax-garderobeskapstamme-hvit-' + sku);
const slats = 'https://woodupp.no/products/embrace-room-divider-basic-module-2-bm2-236-252-cm';
export const fields = [
  ['wallWidth','Bredde fra vegg til vegg',215,185,275,'Foto 215 · plantegning 217'],
  ['tile','Lengde på venstre flisvegg',141,110,180,'Midt mellom 139 og 143 på foto'],
  ['run','Fra fliskant mot trappa',230,160,300,'Anslått brukbar lengde inklusive tverrveggen'],
  ['returnWidth','Karm til fliskant ved bryteren',10,2,30,'Ca. 10 ifølge beskrivelsen'],
  ['hookWall','Fra gjestedør til høyre hjørne',65,40,85,'Anslag inkl. plass til lister'],
  ['panelDepth','Dybde på det hvite skapet',35,20,65,'Anslag fra modellen'],
  ['panelLength','Bredde på det hvite skapet',80,50,115,'Anslag fra modellen'],
  ['dresserWidth','Bredde på kommoden',70,40,125,'Skisse til ny kommode'],
  ['dresserDepth','Dybde på kommoden',35,22,58,'Med skuffene lukket'],
];
export const defaults = Object.fromEntries(fields.map(([id,,v]) => [id,v]));

export const designs = [
  {
    id:'bytte', short:'Salvie', name:'En plass til hver', tagline:'Mitt førstevalg',
    width:200, depth:60, bench:120, seat:42, colors:['#939985','#d3a472','#f2eadc'],
    idea:'To dype skap på tregulvet gir plass til vinterjakkene. Den gamle skyvedørsgarderoben blir en lang eikebenk med åpen plass til våte sko.',
    cost:'Benken må tilpasses nisjen. La det være luft under setet, og vent med skuffer til dere har prøvd de høyeste støvlene.',
    wardrobe:'Gi ytterjakkene det ene skapet. Del det andre i to høyder med ekstra heng og uttrekkbare skohyller nederst.',
    benchPlan:'En pute i ull kan tas av og vaskes. Sett en kurv med tørr ull i hver ende av hylla over benken.',
    pin:['Kurver og sitteplass i én nisje','68748833996'], winter:'Sett de tørre vottene i en kurv per person. La de våte ligge luftig på en rist til neste morgen.',
    summer:'Bytt ut ullkurvene med sykkelhjelm og solhatter. Hverdagsskoene står i par under benken.',
  },
  {
    id:'vinter', short:'Midnattsblå', name:'Vintergarderoben', tagline:'Mest skapplass',
    width:200, depth:60, bench:79, seat:34, extra:true, bridge:true, colors:['#283449','#b58b58','#dcc5ad'],
    idea:'Et smalt ekstraskap deler flisveggen med en kort benk. Her får våte klær tørke ute, mens tørre dresser og de tykke jakkene bor bak blå fronter.',
    cost:'79 + 50 cm tar 129 cm før lister. Det blir en kortere sitteplass. Prøv skapdøra ved benken med noen sittende.',
    wardrobe:'Bruk det smale skapet til tørre parkdresser og ull. Tørt turutstyr går i overskapet. Begge de brede stammene kan ta store jakker.',
    benchPlan:'STEGESUND er en bredde- og dybdereferanse. Sjekk om støvlene går inn under setet før dere velger benk.',
    benchLink:['IKEA STEGESUND',ikea('stegesund-benk-lys-bambus-60632019')],
    pin:['Sittebenk med kurvplass','41728734044028682'], winter:'Ha ett tørt sett votter og lue i nederste kurv i ekstraskapet. Heng våte votter i klyper under voksenknaggene.',
    summer:'Gi ekstraskapet til tursekker. Pakk tørr ull øverst, og ha solbriller og solkrem i en boks ved døra.',
  },
  {
    id:'luft', short:'Kritt', name:'Mer albuerom', tagline:'Bredest passasje',
    width:200, depth:38, bench:100, seat:28, colors:['#e7dfcd','#baa785','#9daa97'],
    idea:'Grunne skap langs hele venstre vegg gjør det lettere å passere en som kler på seg. Furubenken har et lite rom til skokrem og reflekser.',
    cost:'Grunne skap krever frontvendt heng eller hyller. Prøv med den største dunjakka. Et skobrett på 35 cm stikker 7 cm ut fra benken.',
    wardrobe:'Bruk frontvendt heng i den første stammen og hyller til tørre sko i den andre. Flytt lange vinterfrakker til en dypere garderobe ved behov.',
    benchPlan:'PERJOHAN er bare 28 cm dyp. Prøv sittekomforten og plasseringen av skobrettet. Alternativt kan dere bygge et 38 cm dypt sete.',
    benchLink:['IKEA PERJOHAN',ikea('perjohan-benk-med-oppbevaring-furu-60485339')],
    pin:['Åpen hylle og knagger','985231162748197'], winter:'Bruk små bokser foran på hyllene til luer og votter. Sko som drypper blir på flisene.',
    summer:'Reserver nederste hylle til tørre sandaler. Bytt tykke jakker mot lette vindjakker på frontvendt heng.',
  },
  {
    id:'eik', short:'Spiler', name:'Et lett skille', tagline:'Fire eikespiler',
    width:200, depth:60, bench:105, seat:40, divider:true, colors:['#c69563','#656a51','#ede6d6'],
    idea:'Fire smale spiler på høyre side markerer overgangen til tregulvet. To korte hyller mellom spilene tar nøklene og en refleks. Benken og all ny høyskapplass ligger til venstre.',
    cost:'Ved 216 cm åpningshøyde er standardmodulen fra WoodUpp for høy. Prøv først en pappmal på 28 × 6 cm og sjekk bryteren og begge skapdørene.',
    wardrobe:'La eikefrontene fortsette fra garderoben til sitteplassen. Bruk én stamme til yttertøy og én til sko og ekstra skift.',
    benchPlan:'Olivenfarget trekk og skohylle i eik binder benken til spilene på andre siden.',
    pin:['Spiler med små, forskjøvede hyller','29062360089852892'],winter:'Hold spilehyllene fri for våte votter. Nøkler og refleks får hver sin hylle, ull får egen skuff.',
    summer:'Solbriller og nøkler på hver sin lille hylle. Sykkelhjelmen henger på en ledig høy knagg.',
  },
  {
    id:'enkelt', short:'Tegl', name:'Barnas benk', tagline:'Lav oppbevaring',
    width:150, depth:60, bench:125, seat:42, bridge:true, colors:['#9b5140','#cf996b','#e5d9c9'],
    idea:'En bred benk med barneskuff i den ene enden lar to sitte sammen. Overskap tar sesongklærne, mens den kortere skaprekken gir mer luft mot trappa.',
    cost:'Dette krever tilpasset snekkerarbeid. Behold minst 75 cm åpent under benken til brettet og prøv hvor langt barneskuffen går ut.',
    wardrobe:'En bred stamme til voksne og en smal til barnet. Flytt lette, tørre sesongplagg opp i overskapet.',
    benchPlan:'Sett en lav skuff med grep i barnets høyde i enden av benken. Resten av undersiden forblir åpen for skobrettet.',
    pin:['Benken som en del av veggen','8092474324820062'],winter:'La barnet finne tørre votter, ullhals og lue i sin egen benkeskuff. La vått tøy tørke før det legges tilbake.',
    summer:'La barnet velge sandaler og caps fra skuffen selv. Legg vekk ull og vintersko i merkede poser oppe.',
  },
];
export function makeLayout(design, dimensions, showDresser, openWall=false) {
  const {wallWidth:W,tile:T,run,hookWall,panelDepth,panelLength,dresserWidth,dresserDepth}=dimensions;
  const {width,depth,seat,bench,extra,bridge,divider,colors}=design;
  const items=[];
  const inset=openWall?3:13;
  function put(id,label,num,x,y,w,d,h,color,note,link) {
    items.push({id,label,num,x,y,w,d,h,color,note,link,shape:id});
  }
  const sy=Math.max(3, (T-bench-(extra?54:0))/2);
  const color=colors[0], wardrobeDepth=depth===60?58:35.5;
  put('wardrobe','Garderobe',1,0,T+inset,depth,width,201.2,color,
    (width===200?'To 100 cm stammer':'Én 100 og én 50 cm stamme')+' fra PAX. Stammedybde '+String(wardrobeDepth).replace('.',',')+' cm. Tegnet dybde inkluderer anslått front. '+design.wardrobe,
    ['IKEA PAX '+(depth===60?'100 × 58':'100 × 35'),pax(depth===60?'70458203':'30458196')]);
  put('bench','Sittebenk',2,0,sy,seat,bench,design.id==='vinter'?47:45,'#cd9e70', design.benchPlan,design.benchLink);
  put('hooks','To knagghøyder',3,W-hookWall+6,0,Math.min(hookWall-12,52),6,170,'#a37646',
    'Prøv to forskjøvede rader med enkeltknagger, ca. 105 og 170 cm over gulvet. Tilpass nederste rad til barnets rekkevidde og dressens lengde. Hold karm og dørslag fri.',
    ['IKEA JORDMÅNEN',ikea('jordmanen-knagg-mork-gragronn-30579023')]);
  put('tray','Skobrett',4,0,sy+4,35,71,3,'#575956','Trekk ut brettet når støvlene drypper. Sett det under den åpne delen av benken etterpå. Sjekk innvendig mål mellom beina.',
    ['IKEA BAGGMUCK',ikea('baggmuck-skomatte-inne-ute-gra-60329711')]);
  put('panel','Hvitt skap',5,W-panelDepth,T+13,panelDepth,panelLength,212,'#e8e6dc','Det eksisterende skapet med sikringsskapet blir stående. Åpne dørene helt og mål fri tilgang før dere plasserer kommode eller spiler.');
  if (showDresser) put('dresser','Lav kommode',6,W-dresserDepth,T+panelLength+21,dresserDepth,dresserWidth,78,design.id==='vinter'?color:colors[2],
    'På høyre side etter det hvite skapet, der småbordet står. Kommoden er en skisse. Sjekk panelovn, skuffedybde og tilkomst først. Hvis ovnen blir stående her, behold plassen fri.');
  else put('heater','Panelovn',6,W-5,T+124,5,82,45,'#cac2b2','Mulig plassering fra husmodellen. Mål plasseringen og sjekk ovnens krav til avstand. I denne visningen er kommoden tatt ut.');
  if (divider) put('divider','Spileskille',7,W-28,T+3,28,6,216,'#bd8959','Spesialtilpasset, på tregulvsiden av bryterfeltet. WoodUpp BM2 er en stilreferanse og trenger minst 236 cm. Prøv å åpne skapet og ytterdøra med en mal på plass.', ['WoodUpp BM2',slats]);
  if (extra) put('extra','Ekstraskap',7,0,sy+bench+2,60,50,201.2,color,'Ett smalt skap ved enden av sittebenken, på flisene. Mål plass til lister og hengsler.', ['IKEA PAX 50 × 58',pax('70458217')]);
  if (bridge) put('bridge','Overskap',extra?8:7,0,sy,32,bench,42,color,'Plassbygd med underkant ca. 160 cm over gulvet. Prøv å reise dere fra benken, og sjekk klaringen til spottene.');
  if (width===150) items[0].second=['IKEA PAX 50 × 58',pax('70458217')];
  const gap=W-depth-Math.max(panelDepth,showDresser?dresserDepth:0);
  const free=run-inset-width, spare=T-bench-(extra?52:0);
  const issues=[];
  if (free<0) issues.push('Skaprekken går '+(-free)+' cm for langt mot trappa.');
  else if(free<5) issues.push('Sjekk klaring til lister ved garderoben.');
  if (spare<6) issues.push('For lite plass til benk, skap og sideklaring på flisene.');
  if (run<panelLength+13 || (showDresser && run<panelLength+21+dresserWidth)) issues.push('Høyresiden går utenfor tegnet vegglengde.');
  if (!showDresser && run<206) issues.push('Panelovnen går utenfor tegnet vegglengde.');
  if (!showDresser && panelLength+13>124) issues.push('Det hvite skapet og panelovnen overlapper. Mål begge før dere går videre.');
  if (W-hookWall-76 < Math.max(seat,extra?60:0)+5) issues.push('Sjekk om benken eller skapet kommer i konflikt med gjestedøra.');
  if (hookWall<52) issues.push('Vurder separate knagger på benkeveggen. Dress og sekk kan komme for tett.');
  if (gap<90) issues.push('Prøv passasjen med pappmal. Det er under 90 cm mellom møblene.');
  return {...dimensions,openWall,items,gap,free,spare,issues,pin:pin(design.pin[1])};
}
