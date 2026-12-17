import { entranceDepth, hallWidth, layouts } from './layouts.js';
import { drawRoom } from './drawing.js';

const get = id => document.getElementById(id);
const layoutsNav = get('layouts');
const canvas = get('room');
const stage = get('stage');
const concept = get('concept');
const pins = get('pins');
const routine = get('routine');
const products = get('products');
const comparison = get('comparison');

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function button(text, property, value, className) {
  const node = element('button', text, className);
  node.type = 'button';
  node.dataset[property] = value;
  return node;
}

function marker(number) {
  const node = element('span', String(number), 'ordinal');
  node.setAttribute('aria-hidden', 'true');
  return node;
}

function readLocation() {
  const params = new URLSearchParams(location.search);
  const layout = layouts.find(item => item.id === params.get('forslag')) || layouts[0];
  const view = params.get('visning');
  return {
    layout,
    season: params.get('sesong') === 'sommer' ? 'summer' : 'winter',
    view: view === 'plan' ? 'plan' : view === 'rom' ? 'room' : 'interior',
  };
}

let { layout, season, view } = readLocation();
let selected = null;

function syncLocation() {
  const next = new URL(location.href);
  next.searchParams.set('forslag', layout.id);
  next.searchParams.set('sesong', season === 'summer' ? 'sommer' : 'vinter');
  next.searchParams.set('visning', { plan: 'plan', room: 'rom', interior: 'interior' }[view]);
  history.replaceState(null, '', next);
}

function clearance(option) {
  const inHall = option.goods.filter(item => item.y >= entranceDepth);
  const west = inHall.filter(item => item.wall === 'west');
  const largestUse = inHall.reduce((used, item) => {
    const opposite = item.wall === 'east'
      ? west.filter(other => item.y < other.y + other.d && other.y < item.y + item.d)
      : [];
    return Math.max(used, item.w + Math.max(0, ...opposite.map(other => other.w)));
  }, 0);
  return hallWidth - largestUse;
}

for (const [index, option] of layouts.entries()) {
  const choice = button(null, 'layout', option.id, 'layout-choice');
  choice.append(marker(index + 1), element('span', option.name));
  layoutsNav.append(choice);

  const row = element('div', null, 'compare-row');
  row.dataset.option = option.id;
  row.append(
    button(option.name + ' ↑', 'comparePick', option.id),
    element('strong', option.focus),
    element('p', option.tradeoff + ' Ca. ' + clearance(option) + ' cm mellom møblene med lukkede fronter.'),
  );
  comparison.append(row);
}

function draw() {
  if (view === 'interior') return;
  const points = drawRoom(canvas, layout, { spatial: view === 'room', selected, season });
  for (const [index, pin] of Array.from(pins.children).entries()) {
    const point = points[index];
    pin.hidden = !point;
    if (!point) continue;
    pin.style.left = `${point[0]}px`;
    pin.style.top = `${point[1]}px`;
  }
}

function updateControls() {
  stage.dataset.display = view;
  get('drawing-caption').textContent = view === 'interior'
    ? 'AI-generert interiørillustrasjon. Se plassering i plantegningen.'
    : 'Trykk på et tall for å finne møbelet og bruken.';

  for (const control of document.querySelectorAll('[data-layout], [data-season], [data-view], [data-furniture]')) {
    const { layout: layoutId, season: seasonId, view: viewId, furniture } = control.dataset;
    const pressed = layoutId === layout.id || seasonId === season || viewId === view || furniture === selected;
    control.setAttribute('aria-pressed', String(pressed));
  }
  for (const row of comparison.children) row.classList.toggle('active', row.dataset.option === layout.id);
  for (const row of products.children) row.classList.toggle('active', row.dataset.product === selected);
  draw();
}

function renderRoutine() {
  const heading = get('routine-title');
  heading.textContent = season === 'winter' ? 'En vinterdag' : 'En sommerdag';
  routine.replaceChildren();
  for (const [name, id, description] of layout[season]) {
    const row = button(null, 'furniture', id, 'routine-item');
    row.append(
      marker(layout.goods.findIndex(item => item.id === id) + 1),
      element('strong', name),
      element('span', description),
    );
    routine.append(row);
  }
}

function renderProposal() {
  get('proposal-title').textContent = layout.name;
  get('proposal-description').textContent = layout.description;
  get('clearance').textContent = 'Ca. ' + clearance(layout) + ' cm fri bredde i gangen med lukkede fronter.';
  get('tradeoff').textContent = layout.tradeoff;
  get('palette').textContent = layout.palette;
  get('finish').textContent = layout.finish;
  get('swatches').replaceChildren(...layout.swatches.map(color => {
    const swatch = element('span');
    swatch.style.backgroundColor = color;
    return swatch;
  }));
  concept.alt = layout.imageAlt;
  concept.src = `./images/${layout.id}.webp`;

  renderRoutine();
  products.replaceChildren();
  pins.replaceChildren();

  for (const [index, item] of layout.goods.entries()) {
    const pin = button(null, 'furniture', item.id, 'pin');
    pin.setAttribute('aria-label', `${index + 1}. ${item.name}`);
    pin.append(element('span', String(index + 1)));
    pins.append(pin);

    const product = element('li', null, 'product');
    product.dataset.product = item.id;
    const title = element('h3');
    title.append(marker(index + 1), element('span', item.name));
    product.append(title, element('p', item.size + ' · ' + item.store, 'product-meta'), element('p', item.note));
    if (item.url) {
      const link = element('a', `${item.link || 'Se produkt'} hos ${item.store} ↗`);
      link.href = item.url;
      link.setAttribute('aria-label', `Se ${item.name} hos ${item.store}`);
      product.append(link);
    }
    products.append(product);
  }
  updateControls();
}

document.addEventListener('click', event => {
  const control = event.target.closest('button');
  if (!control) return;
  const { layout: layoutId, comparePick, season: seasonId, view: viewId, furniture } = control.dataset;
  if (layoutId || comparePick) {
    layout = layouts.find(item => item.id === (layoutId || comparePick));
    selected = null;
    renderProposal();
    syncLocation();
    if (comparePick) {
      const choice = Array.from(layoutsNav.children).find(item => item.dataset.layout === comparePick);
      choice.focus({ preventScroll: true });
      layoutsNav.scrollIntoView({ block: 'start' });
    }
  } else if (seasonId && seasonId !== season) {
    season = seasonId;
    renderRoutine();
    updateControls();
    syncLocation();
  } else if (viewId && viewId !== view) {
    view = viewId;
    updateControls();
    syncLocation();
  } else if (furniture) {
    if (view === 'interior') {
      view = 'plan';
      syncLocation();
    }
    selected = selected === furniture ? null : furniture;
    updateControls();
  }
});

window.addEventListener('popstate', () => {
  ({ layout, season, view } = readLocation());
  selected = null;
  renderProposal();
});

new ResizeObserver(draw).observe(get('stage'));
renderProposal();
