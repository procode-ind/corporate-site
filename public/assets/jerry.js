// Jerry eats grass beside its name.
const GROUND = 256;
function add(name, attributes, parent) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', name);
  for (const key in attributes) node.setAttribute(key, attributes[key]);
  parent.append(node);
  return node;
}

const path = (points) =>
  points.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');

function turn([x, y], [cx, cy], angle) {
  const sin = Math.sin(angle),
    cos = Math.cos(angle);
  return [cx + (x - cx) * cos - (y - cy) * sin, cy + (x - cx) * sin + (y - cy) * cos];
}

const EYE = [
  [-3, -7.5],
  [3, -7.5],
  [7.5, -3],
  [7.5, 3],
  [3, 7.5],
  [-3, 7.5],
  [-7.5, 3],
  [-7.5, -3],
];

function drawCapybara(parts, { head, step, stride, chew, eye, ear, holdsGrass }) {
  const neck = [300, 110];
  const bob = Math.abs(Math.sin(step)) * stride * 4;
  const body = ([x, y]) => [x, y - bob];
  const face = (point) => body(turn(point, neck, (head * Math.PI) / 180));
  const jaw = ([x, y]) => face([x, y + chew * 4]);
  const ears = (point) => face(turn(point, [329, 39], ear));
  const draw = (name, ...strokes) => parts[name].setAttribute('d', strokes.map(path).join(''));

  const back = [
    [50, 226],
    [30, 194],
    [28, 150],
    [48, 108],
    [90, 80],
    [150, 70],
    [220, 76],
    [276, 72],
  ].map(body);
  const [nape, cheek, chin] = [
    [318, 44],
    [326, 84],
    [376, 120],
  ].map(face);
  const snout = [
    [340, 34],
    [372, 32],
    [432, 42],
    [446, 50],
    [450, 62],
    [448, 98],
  ].map(face);
  const lip = [
    [440, 112],
    [418, 118],
  ].map(jaw);
  const chest = [
    [352, 138],
    [342, 172],
    [330, 202],
  ].map(body);
  const belly = [
    [330, 202],
    [282, 204],
    [140, 210],
    [118, 222],
  ].map(body);
  const shoulder = body([262, 128]);

  const leg = (points, hip, phase) =>
    points.map((point) => {
      if (point[1] < GROUND) return body(point);
      const lift = Math.max(0, Math.cos(step + phase)) * stride * 9;
      const [x, y] = turn(body(point), body(hip), Math.sin(step + phase) * stride * 0.3);
      return [x, Math.min(GROUND, y) - lift];
    });

  draw(
    'farBack',
    leg(
      [
        [112, 216],
        [112, 256],
        [142, 256],
        [148, 210],
      ],
      [130, 200],
      Math.PI,
    ),
  );
  draw(
    'farFront',
    leg(
      [
        [266, 206],
        [270, 256],
        [296, 256],
        [296, 206],
      ],
      [282, 190],
      0,
    ),
  );
  draw('skin', [...back, nape, ...snout, ...lip, chin, ...chest, ...belly]);
  draw(
    'nearBack',
    leg(
      [
        [50, 226],
        [54, 256],
        [96, 256],
        [118, 222],
      ],
      [84, 200],
      0,
    ),
  );
  draw(
    'nearFront',
    leg(
      [
        [296, 206],
        [298, 256],
        [328, 256],
        [330, 202],
      ],
      [312, 190],
      Math.PI,
    ),
  );
  draw(
    'lines',
    [...back, nape, cheek, chin],
    [...snout, ...lip, chin, ...chest],
    belly,
    [
      [48, 108],
      [92, 136],
      [122, 180],
      [118, 222],
    ].map(body),
    [body([276, 72]), shoulder, body([282, 204])],
    [cheek, shoulder, body([352, 138])],
    [
      [447, 96],
      [434, 104],
      [416, 103],
      [404, 94],
    ].map(jaw),
  );
  draw(
    'ear',
    [
      [318, 44],
      [312, 22],
      [326, 14],
      [340, 20],
      [340, 34],
    ].map(ears),
    [
      [318, 44],
      [328, 28],
      [340, 34],
    ].map(ears),
  );
  draw(
    'eye',
    EYE.map(([x, y]) => face([373 + x, 54 + y * eye])),
  );
  draw(
    'glint',
    [
      [374, 50],
      [378, 50],
      [378, 54],
      [374, 54],
    ].map(([x, y]) => face([x, 54 + (y - 54) * eye])),
  );
  draw(
    'nose',
    [
      [436, 56],
      [443, 58],
      [442, 66],
      [435, 63],
    ].map(face),
  );
  draw(
    'grass',
    ...(holdsGrass
      ? [
          [
            [444, 104],
            [458, 110],
            [470, 104],
          ].map(jaw),
          [
            [442, 107],
            [454, 118],
          ].map(jaw),
        ]
      : []),
  );
}

const svg = document.getElementById('jerry-eats');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const between = (x) => Math.min(1, Math.max(0, x));
const ease = (x) => between(x) ** 2 * (3 - 2 * between(x));
const tufts = [
  [418, 74],
  [472, 46],
].map(([x, height]) => {
  const spot = add('g', { transform: `translate(${x} ${GROUND})` }, svg);
  let blades = '';
  for (let k = -3; k <= 3; k++)
    blades += `M${k * 6} 0L${k * 9} ${-height * 0.5}L${k * 13} ${-height * (1 - Math.abs(k) * 0.13)}`;
  return add('path', { d: blades, class: 'tuft' }, spot);
});
const parts = {};
for (const name of [
  'farBack',
  'farFront',
  'skin',
  'nearBack',
  'nearFront',
  'lines',
  'ear',
  'grass',
  'eye',
  'glint',
  'nose',
]) {
  parts[name] = add('path', { class: name }, svg);
}
add('path', { d: `M16 ${GROUND}H502` }, svg);

// Three bites with the head down, then it chews while the grass grows back.
const CYCLE = 5.2;
function show(seconds) {
  const t = seconds % CYCLE;
  const down = ease((t - 0.2) / 0.5) * (1 - ease((t - 2.9) / 0.5));
  const bites = [0.8, 1.5, 2.2].reduce((sum, at) => sum + ease((t - at) / 0.35), 0) / 3;
  const grown = ease((t - 3.6) / 1.3);
  tufts[0].setAttribute('transform', `scale(1 ${(1 - 0.8 * bites * (1 - grown)).toFixed(3)})`);
  const eating = t > 0.8 && t < 4.8;
  drawCapybara(parts, {
    head: 4 + 42 * down + Math.sin(seconds * 9) * 2 * (down > 0.95 ? 1 : 0),
    step: 0,
    stride: 0,
    chew: eating ? Math.abs(Math.sin(seconds * 8)) : 0,
    holdsGrass: t > 1.1 && t < 4.4,
    eye: seconds % 3.1 < 0.14 ? 0.1 : 1,
    ear: seconds % 2.4 < 0.5 ? Math.sin(seconds * 25) * 0.2 : 0,
  });
}
let frame = 0;
const tick = (now) => {
  show(now / 1000);
  frame = requestAnimationFrame(tick);
};
if (still) show(1.3);
else
  new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame);
    if (entry.isIntersecting) frame = requestAnimationFrame(tick);
  }).observe(svg);
