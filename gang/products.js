// Norwegian product measurements, 17 December 2026. Dimensions are cm, never packaging.
// Nominal cabinet widths differ from the dimensions of individual frames.
function product(name, dimensions, url, store='IKEA', unit='stk.') {
  return {name, dimensions, url, store, unit};
}
export const products = {
  full: product('PAX / FORSAND · hvit', [100,60,201.2], 'https://www.ikea.com/no/no/p/pax-forsand-garderobeskap-hvit-hvit-s79503017/'),
  half: product('PAX / FORSAND · hvit', [150,60,201.2], 'https://www.ikea.com/no/no/p/pax-forsand-garderobekombinasjon-hvit-hvit-s59502764/'),
  slim: product('PAX / TYSSEDAL · gråbeige', [100,37.7,201.2], 'https://www.ikea.com/no/no/p/pax-tyssedal-garderobekombinasjon-hvit-grabeige-s39603660/'),
  extra: product('PAX / ÅHEIM · speil', [50,60,201.2], 'https://www.ikea.com/no/no/p/pax-aheim-garderobekombinasjon-hvit-speil-s49502321/'),
  knob: product('BAGGANÄS · messing', 'Ø 2,1 cm · dybde 2,4 cm', 'https://www.ikea.com/no/no/p/bagganaes-knotter-messingfarget-00338412/', 'IKEA','topakninger'),
  ragg: product('RAGGBERG · furu', [60,35,45], 'https://www.ikea.com/no/no/p/raggberg-entrebenk-med-skoplass-furu-20611127/'),
  stege: product('STEGESUND · bambus', [79,34,47], 'https://www.ikea.com/no/no/p/stegesund-benk-lys-bambus-60632019/'),
  per: product('PERJOHAN · furu', [100,28,45], 'https://www.ikea.com/no/no/p/perjohan-benk-med-oppbevaring-furu-60485339/'),
  alh: product('ÅLHULT · beige og brun', [103,36,45], 'https://www.ikea.com/no/no/p/alhult-benk-beige-brun-60603093/'),
  smastad: product('SMÅSTAD · hvit med uttrekkskasse', [90,52,48], 'https://www.ikea.com/no/no/p/smastad-benk-med-lekeoppbevaring-hvit-hvit-s19389152/'),
  handle: product('BEGRIPA · hvitt håndtak', '13 × 6,5 cm · dybde 2,3 cm', 'https://www.ikea.com/no/no/p/begripa-handtak-hvit-halvrund-70540081/', 'IKEA','topakning'),
  rail: product('HÖVOLM · eik', [57,5,5], 'https://www.ikea.com/no/no/p/hoevolm-knaggrekke-med-6-knotter-eik-10500059/'),
  single: product('JORDMÅNEN · knagg', [10,3,6], 'https://www.ikea.com/no/no/p/jordmanen-knagg-mork-gragronn-30579023/', 'IKEA','topakninger'),
  tray: product('LAKO skobrett', [49,35,2], 'https://www.megaflis.no/hus--hage/inngangsparti/dormatter-og-trinnrister/lako-skomatte-49x35x2', 'Megaflis'),
  rast: product('RAST · ubehandlet furu', [60,35,59], 'https://www.ikea.com/no/no/p/rast-kommode-med-3-skuffer-furu-20609860/'),
  god: product('GODISHUS · hvit', [60,40,60], 'https://www.ikea.com/no/no/p/godishus-kommode-med-3-skuffer-hvit-80598095/'),
  bodo: product('Bodø · røykfarget eikefiner', [80,40,80], 'https://www.bohus.no/oppbevaring/kommode/bodo-kommode-80x40-1', 'Bohus'),
  bridge: product('EKET · hvitt skap med dør', [35,35,35], 'https://www.ikea.com/no/no/p/eket-skap-med-dor-hvit-80332114/'),
  mount: product('EKET · skinne til 35 cm skap', [29.5,1.5,4], 'https://www.ikea.com/no/no/p/eket-veggskinne-00340047/'),
  slats: product('Spile i ubehandlet eik', '2,1 × 4,5 cm · lengde 240 cm', 'https://www.byggmakker.no/produkt/eik-21x45x2400-spile-ubh/7070756055350', 'Byggmakker'),
};

// Identical data feeds product links, unit quantities and the drawing.
const sets = {
  bytte: ['full','ragg','rast'],
  vinter: ['full','stege','bodo'],
  luft: ['slim','per','rast'],
  eik: ['full','alh','bodo'],
  enkelt: ['half','smastad','god'],
};
export function fittings(id) {
  const [wardrobe,seatSKU,chest] = sets[id];
  const cabinets = wardrobe==='half' ? 1 : 2;
  const benches = seatSKU==='ragg' ? 2 : 1;
  const [width,depth,height] = products[wardrobe].dimensions;
  const [bench,seat,seatHeight] = products[seatSKU].dimensions;
  const [dresserWidth,dresserDepth,dresserHeight] = products[chest].dimensions;
  return {
    wardrobeSKU:wardrobe,cabinets,width:width*cabinets,depth,height,seatSKU,benches,
    bench:bench*benches,seat,seatHeight,chest,dresserWidth,dresserDepth,dresserHeight,
  };
}
export function pack(design, layout) {
  const goods=[];
  function add(id, sku, n=1) { goods.push({id,sku,n,...products[sku]}); }
  add('wardrobe',design.wardrobeSKU,design.cabinets);
  add('wardrobe','knob',2);
  if (design.extra) add('extra','extra');
  add('bench',design.seatSKU,design.benches);
  if (design.seatSKU==='smastad') add('bench','handle');
  add('hooks',layout.hookSKU,2);
  add('tray','tray');
  if (layout.items.some(i=>i.id==='dresser') && !layout.custom) add('dresser',design.chest);
  if (design.bridge) { add('bridge','bridge',2); add('bridge','mount',2); }
  if (design.divider) add('divider','slats',design.slats);
  return goods;
}
