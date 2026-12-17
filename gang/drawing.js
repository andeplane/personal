import { doors, entranceDepth, hallWidth, viewDepth, walls } from './layouts.js';

const ink = '#243f3e';
const wall = '#495f5c';
const floor = '#e9d2b3';
const diagramText = '#314d49';

const rect = (x, y, w, d, z = 0) => [
  [x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z],
];

function mix(hex, color, amount) {
  const rgb = [1, 3, 5].map((index, component) => {
    const original = parseInt(hex.slice(index, index + 2), 16);
    return Math.round(original + (color[component] - original) * amount);
  });
  return `rgb(${rgb.join(' ')})`;
}

function createProjection(w, h, spatial) {
  const portrait = w < 505;
  const raw = spatial
    ? portrait
      ? ([x, y, z = 0]) => [.89 * x + .24 * y, -.11 * x + .57 * y - .66 * z]
      : ([x, y, z = 0]) => [-.68 * x - .94 * y, -.3 * x + .32 * y - .75 * z]
    : ([x, y]) => portrait ? [x, y] : [-y, x];
  const frame = rect(-25, -23, hallWidth + 112, viewDepth + 56);
  if (spatial) frame.push([3, 12, 192], [177, 140, 203], [32, 67, 192]);
  const bounds = frame.map(raw);
  const min = [0, 1].map(i => Math.min(...bounds.map(point => point[i])));
  const max = [0, 1].map(i => Math.max(...bounds.map(point => point[i])));
  const scale = Math.min((w - 36) / (max[0] - min[0]), (h - 25) / (max[1] - min[1]));
  function point(position) {
    const [x, y] = raw(position);
    return [
      w / 2 + (x - (max[0] + min[0]) / 2) * scale,
      h / 2 + (y - (max[1] + min[1]) / 2) * scale,
    ];
  }
  return { point, scale, portrait };
}

function keepPinsApart(pins, width, height) {
  const adjusted = pins.map(point => [...point]);
  for (let pass = 0; pass < 6; pass++) {
    adjusted.forEach((point, i) => {
      adjusted.slice(i + 1).forEach(other => {
        const dx = other[0] - point[0];
        const dy = other[1] - point[1];
        const distance = Math.hypot(dx, dy);
        if (distance >= 43) return;
        const push = (43 - distance) / 2;
        const denominator = distance || 1;
        point[0] -= (dx || (!distance ? 1 : 0)) / denominator * push;
        point[1] -= dy / denominator * push;
        other[0] += (dx || (!distance ? 1 : 0)) / denominator * push;
        other[1] += dy / denominator * push;
      });
    });
    for (const point of adjusted) {
      point[0] = Math.max(23, Math.min(width - 23, point[0]));
      point[1] = Math.max(23, Math.min(height - 23, point[1]));
    }
  }
  return adjusted;
}

export function drawRoom(canvas, layout, options) {
  const { spatial, selected, season } = options;
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (!width || !height) return [];
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  const pixelWidth = Math.round(width * ratio);
  const pixelHeight = Math.round(height * ratio);
  if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
    canvas.width = pixelWidth;
    canvas.height = pixelHeight;
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) return [];
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, width, height);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const { point, scale, portrait } = createProjection(width, height, spatial);

  function trace(points, close = false) {
    ctx.beginPath();
    points.map(point).forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    if (close) ctx.closePath();
  }

  function fill(points, color, border, lineWidth = .8) {
    trace(points, true);
    ctx.fillStyle = color;
    ctx.fill();
    if (border) stroke(border, lineWidth);
  }

  function stroke(color, lineWidth) {
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }

  function line(points, color, lineWidth = 1) {
    trace(points);
    stroke(color, lineWidth);
  }

  function label(text, position, { size = 12, color = diagramText, align = 'center', weight = 700 } = {}) {
    const [x, y] = point(position);
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.font = `${weight} ${size}px "Avenir Next", "Segoe UI", sans-serif`;
    ctx.fillText(text, x, y);
  }

  function block(x, y, w, d, z, h, color, border = '#5d5d4a') {
    fill([[x, y, z], [x, y + d, z], [x, y + d, z + h], [x, y, z + h]],
      mix(color, [50, 45, 41], .13), border);
    fill([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]],
      mix(color, [41, 36, 30], .28), border);
    fill(rect(x, y, w, d, z + h), mix(color, [255, 250, 228], .28), border);
  }

  if (spatial) {
    block(0, 0, hallWidth, viewDepth, -7, 7, '#b89a74');
  }

  fill(rect(0, 0, hallWidth, viewDepth), floor, '#6f6052', 1.2);
  for (let x = 17; x < hallWidth; x += 17) {
    line([[x, 0], [x, viewDepth]], '#987b5b3f', .65);
    for (let y = 29 + (x % 4) * 13; y < viewDepth; y += 92) {
      line([[x - 17, y], [x, y]], '#987b5b3c', .6);
    }
  }
  fill(rect(0, 0, hallWidth, entranceDepth), '#dfdcd0', '#857d6f');
  for (const y of [34, 69, 104]) line([[0, y], [hallWidth, y]], '#a6a29275', .7);
  for (const x of [31, 62, 93, 124, 155, 186]) line([[x, 0], [x, entranceDepth]], '#a6a29275', .7);

  ctx.setLineDash([4, 5]);
  line([[226, 52], [171, 52], [154, 78], [146, 130], [114, 188], [109, 250], [109, 307]],
    season === 'winter' ? '#446c72' : '#426550', 1.5);
  ctx.setLineDash([]);
  line([[103, 299], [109, 308], [115, 299]], '#446c65', 1.5);

  for (const door of doors) {
    const atAngle = angle => [door.x + door.span * Math.cos(angle), door.y + door.span * Math.sin(angle)];
    const arc = Array.from({ length: 18 }, (_, i) => atAngle(door.start + (door.end - door.start) * i / 17));
    ctx.setLineDash([3, 3]);
    line(arc, '#4d6a64', 1);
    ctx.setLineDash([]);
    line([[door.x, door.y], atAngle(door.end)], '#4d6a64', 1.5);
  }

  for (const [x, y, x2, y2] of walls) {
    if (!spatial) {
      line([[x, y], [x2, y2]], wall, Math.max(2.5, scale * 4.5));
      continue;
    }
    const wallHeight = x === 0 && x2 === 0 ? 17 : 7;
    if (x === x2) block(x - 3, y, 6, y2 - y, 0, wallHeight, '#b9b8a9', '#68746b');
    else block(x, y - 3, x2 - x, 6, 0, wallHeight, '#b9b8a9', '#68746b');
  }

  if (!spatial) {
    label('Entré', [133, 89], { size: 12 });
    label('Hall / trapp', [88, 321], { size: 12 });
    label('Ytterdør', portrait ? [247, 66] : [246, 56], { size: 11 });
    label('Kontor', [138, -13], { size: 11 });
    line([[1, viewDepth + 15], [hallWidth - 1, viewDepth + 15]], '#526a60', .75);
    for (const x of [1, hallWidth - 1]) line([[x, viewDepth + 10], [x, viewDepth + 20]], '#526a60', 1);
    if (portrait) label('ca. 215 cm', [108, viewDepth + 28], { size: 11 });
    else label('ca. 215 cm', [108, viewDepth + 17], { size: 11, align: 'right' });
  } else {
    label('Ytterdør', [253, 45], { size: 12 });
    label('Mot trappa', [120, viewDepth + 13], { size: 12 });
  }

  function drawFootprint(item) {
    const { x, y, w, d, color, shape, id, wall: side } = item;
    const isSelected = selected === id;
    fill(rect(x, y, w, d), mix(color, [255, 255, 249], .25), isSelected ? '#0e5f61' : ink, isSelected ? 2 : .95);
    if (['tall', 'shoe', 'drawer', 'rack'].includes(shape)) {
      const front = side === 'east' ? x : x + w;
      const inner = side === 'east' ? front + 3 : front - 3;
      line([[inner, y + 1], [inner, y + d - 1]], '#4b5852', .8);
    }
    if (shape === 'tray') {
      for (let y2 = y + 5; y2 < y + d - 2; y2 += 5) {
        line([[x + 3, y2], [x + w - 3, y2]], '#4a6164', .8);
      }
    }
  }

  function drawFurniture(item) {
    const { x, y, w, d, height: h, shape, color, id, wall: side } = item;
    const border = selected === id ? '#0e5f61' : '#625d55';
    const isOpen = shape === 'rack' || shape === 'screen';
    const edge = side === 'east' ? x : x + w;
    if (shape === 'tray') {
      block(x, y, w, d, 0, h, color, border);
      for (let inset = 6; inset < d - 2; inset += 8) {
        line([[x + 4, y + inset, h], [x + w - 4, y + inset, h]], '#485c62', .7);
      }
      const shoes = season === 'winter' ? '#475c61' : '#795743';
      for (const offset of [8, 23]) {
        block(x + offset, y + d * .28, 9, Math.min(d - 5, 21), h, season === 'winter' ? 13 : 5, shoes);
      }
      return;
    }
    if (shape === 'hooks') {
      block(x, y + 10, w, 23, 107, 59, '#9eaeab', border);
      block(x, y + 3, w + 4, d - 6, 94, 6, color, border);
      block(x + 3, y + 34, 9, 14, 53, 38, '#a37e67', border);
      block(x + 3, y + 49, 11, 11, 64, 25, '#657e80', border);
      return;
    }
    if (isOpen) {
      const shelfLevels = shape === 'rack' ? [9, 25, 45, h - 7] : [9, 45, 81, h - 7];
      for (const [postX, postY] of [[x, y], [x + w - 3, y], [x, y + d - 3], [x + w - 3, y + d - 3]]) {
        block(postX, postY, 3, 3, 0, h, color, border);
      }
      for (const z of shelfLevels) block(x, y, w, d, z, 3, color, border);
      if (shape === 'rack') {
        block(x + 4, y + 4, 15, 20, 47, season === 'winter' ? 54 : 37, '#a47a62');
        block(x + 9, y + 31, 16, 19, 49, 27, '#7e8a70');
      } else {
        block(x + 18, y + 3, 21, 17, 49, 20, '#a37e67');
        block(x + 47, y + 3, 21, 17, 49, 20, '#93815e');
      }
      return;
    }
    block(x, y, w, d, 0, h, color, border);
    if (side !== 'east') return;
    if (shape === 'tall') {
      line([[edge, y + d / 2, 4], [edge, y + d / 2, h - 3]], '#5f6152');
      for (const offset of [-7, 7]) {
        line([[edge, y + d / 2 + offset, 96], [edge, y + d / 2 + offset, 110]], '#4d5044', 1.6);
      }
    } else {
      for (const level of [1 / 3, 2 / 3]) line([[edge, y, h * level], [edge, y + d, h * level]], '#61594b');
      for (const level of [.24, .57, .89]) {
        line([[edge, y + d * .38, h * level], [edge, y + d * .62, h * level]], '#574e43', 1.25);
      }
    }
  }

  if (spatial) {
    const sorted = [...layout.goods].sort((a, b) => {
      const cameraDepth = item => item.y + item.d / 2 - (portrait ? .27 : 1) * (item.x + item.w / 2);
      return cameraDepth(a) - cameraDepth(b);
    });
    sorted.forEach(drawFurniture);
  } else {
    layout.goods.forEach(drawFootprint);
  }

  if (!spatial && !portrait) {
    const bar = scale * 50;
    ctx.fillStyle = ink;
    ctx.fillRect(18, height - 20, bar, 1);
    ctx.fillRect(18, height - 23, 1, 7);
    ctx.fillRect(18 + bar, height - 23, 1, 7);
    ctx.textAlign = 'left';
    ctx.font = '700 10px "Avenir Next", sans-serif';
    ctx.fillText('50 cm', 24 + bar, height - 20);
  }

  const anchors = layout.goods.map(item => point([
    item.x + item.w / 2, item.y + item.d / 2, spatial ? item.height + 2 : 0,
  ]));
  const pins = keepPinsApart(anchors, width, height);
  pins.forEach(([x, y], index) => {
    const [ax, ay] = anchors[index];
    if (Math.hypot(x - ax, y - ay) <= 9) return;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(x, y);
    stroke('#42645f', 1);
  });
  return pins;
}
