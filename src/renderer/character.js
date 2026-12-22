// The drawing: an original full-figure Femme Soule, built from SVG parts that are moved by pose values.
// Coordinates: (0, 0) is the point between her feet, y grows downwards. "L" and "R" are the viewer's sides.

export const VIEW = { w: 400, h: 690, footX: 190, footY: 676 };
// The head is drawn at its own size and enlarged around the chin.
const HEAD_SCALE = 1.26;
const CHIN = -412;
const onHead = (y) => CHIN + (y - CHIN) * HEAD_SCALE;
const EYES = -451;
const LIPS = -424;
export const EYE_Y = onHead(EYES);
export const MOUTH = { x: 0, y: onHead(LIPS) };

const INK = '#17101a';
const SKIN = '#ffe6de';
const SKIN_SHADE = '#f6b9b6';
const HAIR = '#f08aa6';
const HAIR_DARK = '#cf5f83';
const TIP = '#ffe8ee';
const BLACK = '#29242c';
const GREY = '#7b777e';
const PALE = '#c9bfc5';
const STITCH = '#a9a1a8';
const GOO = '#1d0b1c';

// Coloured outlines, as in cel animation: each material has a dark tone of its own.
const outline = (color, width) => `stroke="${color}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"`;
const line = outline(INK, 2.4);
const hairLine = outline('#6b2440', 2.2);
const skinLine = outline('#9c4a55', 1.8);
const thin = `fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"`;
const stitch = `fill="none" stroke="${STITCH}" stroke-width="1.8" stroke-linecap="round"`;
const mirrored = (markup) => `<g transform="scale(-1,1)">${markup}</g>`;

const DEFS = `<defs>
  <linearGradient id="gSkirt" gradientUnits="userSpaceOnUse" x1="0" y1="-310" x2="0" y2="-196">
    <stop offset="0" stop-color="#201b23"/><stop offset=".55" stop-color="#3a3037"/><stop offset="1" stop-color="#66545b"/></linearGradient>
  <linearGradient id="gThigh" gradientUnits="userSpaceOnUse" x1="0" y1="40" x2="0" y2="110">
    <stop offset="0" stop-color="#40353c"/><stop offset="1" stop-color="#53454c"/></linearGradient>
  <linearGradient id="gShin" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="96">
    <stop offset="0" stop-color="#53454c"/><stop offset="1" stop-color="#6d5a61"/></linearGradient>
  <linearGradient id="gHair" gradientUnits="userSpaceOnUse" x1="0" y1="-540" x2="0" y2="-420">
    <stop offset="0" stop-color="#f9a3b9"/><stop offset=".55" stop-color="${HAIR}"/><stop offset="1" stop-color="#e2749a"/></linearGradient>
  <linearGradient id="gBack" gradientUnits="userSpaceOnUse" x1="0" y1="-520" x2="0" y2="-230">
    <stop offset="0" stop-color="#b94f76"/><stop offset=".35" stop-color="#d96a8d"/><stop offset="1" stop-color="${HAIR}"/></linearGradient>
  <linearGradient id="gRed" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#7d0f33"/><stop offset=".45" stop-color="#ec2f62"/><stop offset="1" stop-color="#ffb0bd"/></linearGradient>
  <linearGradient id="gBlack" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#07050a"/><stop offset=".6" stop-color="#1d1722"/><stop offset="1" stop-color="#5a4a62"/></linearGradient>
  <linearGradient id="gGoo" gradientUnits="userSpaceOnUse" x1="0" y1="-430" x2="0" y2="0">
    <stop offset="0" stop-color="${GOO}"/><stop offset=".5" stop-color="#4a1238"/><stop offset="1" stop-color="#c73a78"/></linearGradient>
</defs>`;

const cross = (x, y, s = 1, color = STITCH) =>
  `<path d="M${x},${y - 6 * s} V${y + 7 * s} M${x - 3.5 * s},${y - 1.5 * s} H${x + 3.5 * s}" fill="none" stroke="${color}" stroke-width="${1.8 * Math.sqrt(s)}" stroke-linecap="round"/>`;

// A frill: a band whose lower edge waves, with fold lines.
function frill(top, bottom, topHalf, bottomHalf, waves, sag) {
  const at = (half, y, u) => [u * half, y + sag * (1 - u * u)];
  const f = (p) => p.map((v) => v.toFixed(1)).join(',');
  let d = `M${f(at(topHalf, top, -1))} L${f(at(bottomHalf, bottom, -1))}`;
  let folds = '';
  for (let i = 0; i < waves; i++) {
    const u0 = -1 + (2 * i) / waves;
    const u1 = -1 + (2 * (i + 1)) / waves;
    const mid = at(bottomHalf, bottom + 7, u0 + (u1 - u0) * 0.4);
    const end = at(bottomHalf, bottom, u1);
    d += ` Q${f([mid[0], mid[1] + 3])} ${f([u0 * bottomHalf + (end[0] - u0 * bottomHalf) * 0.8, end[1] + 3])} L${f(end)}`;
    if (i) folds += `M${f(at(bottomHalf, bottom, u0))} L${f(at(topHalf + (bottomHalf - topHalf) * 0.45, top + (bottom - top) * 0.45, u0 * 0.98))}`;
  }
  d += ` L${f(at(topHalf, top, 1))} Q0,${top + sag * 2} ${f(at(topHalf, top, -1))}Z`;
  return `<path d="${d}" fill="url(#gSkirt)" ${line} stroke-width="2.6"/><path d="${folds}" ${thin}/>`;
}

const horn = (base, stripe, tip) => `
  <path d="M34,-520 C46,-548 82,-552 95,-528 C102,-513 98,-498 89,-490 C90,-505 82,-515 72,-512 C64,-509 61,-501 62,-492Z" fill="${base}" ${line}/>
  <path d="M84,-541 C100,-530 100,-506 89,-490 C90,-503 85,-511 79,-512Z" fill="${tip}" opacity=".7"/>
  <path d="M50,-534 L62,-509 M64,-542 L70,-514 M79,-541 L77,-515 M92,-530 L84,-510" fill="none" stroke="${stripe}" stroke-width="2" stroke-linecap="round"/>`;

const EAR = 'M46,-500 C70,-486 82,-456 104,-430 C123,-408 121,-386 101,-386 C78,-387 60,-408 50,-440 C45,-458 42,-478 46,-500Z';
const ear = (id, ribbon) => `
  <clipPath id="clip${id}"><path d="${EAR}"/></clipPath>
  <path d="${EAR}" fill="${HAIR}"/>
  <path clip-path="url(#clip${id})" d="M126,-420 C116,-396 100,-392 84,-398 C74,-402 64,-412 58,-424 L50,-380 H130Z" fill="${TIP}"/>
  <path d="${EAR}" fill="none" ${hairLine}/>
  <path d="M60,-470 C70,-452 78,-438 88,-426" fill="none" stroke="${HAIR_DARK}" stroke-width="2.4" stroke-linecap="round"/>
  ${ribbon ? `<path d="M80,-422 L97,-441 L103,-433 L86,-414Z M88,-428 L78,-440 L73,-428Z M94,-422 L108,-420 L102,-410Z" fill="${BLACK}" ${line} stroke-width="2"/>` : ''}`;

const BACK = 'M0,-528 C52,-528 66,-488 66,-444 C70,-414 86,-400 108,-388 C96,-383 88,-385 80,-390 C106,-374 136,-352 137,-318 C138,-296 126,-285 115,-288 C122,-273 135,-268 149,-273 C140,-251 120,-245 106,-250 C113,-234 110,-220 98,-210 C99,-225 90,-234 76,-236 C58,-220 28,-222 0,-230Z';
const back = (id) => `
  <clipPath id="clip${id}"><path d="${BACK}"/></clipPath>
  <path d="${BACK}" fill="url(#gBack)"/>
  <g clip-path="url(#clip${id})">
    <path d="M92,-396 C116,-372 118,-350 102,-336 C118,-330 112,-306 92,-306 C108,-290 92,-270 74,-270 C82,-254 62,-244 48,-254 C38,-240 18,-244 0,-250 V-190 H170 V-400Z" fill="${TIP}"/>
    <path d="M64,-430 C70,-396 96,-372 88,-338 C82,-316 62,-306 56,-280 M50,-420 C52,-380 70,-360 60,-326" fill="none" stroke="${HAIR_DARK}" stroke-width="3" stroke-linecap="round"/>
  </g>
  <path d="${BACK}" fill="none" ${hairLine}/>
  <path d="M137,-318 C132,-300 122,-296 112,-300 M106,-250 C98,-248 92,-252 88,-258" ${thin}/>`;

// Flicks of hair beside the cheeks, white at the tips.
const flick = `
  <path d="M40,-484 C60,-474 56,-450 74,-442 C64,-438 56,-441 52,-446 C54,-430 66,-422 76,-424 C68,-412 50,-412 42,-424 C36,-434 38,-450 40,-464Z" fill="url(#gHair)" ${hairLine}/>
  <path d="M53,-452 C58,-445 64,-442 72,-442 C64,-439 57,-441 52,-446Z M43,-426 C52,-416 64,-420 74,-424 C67,-413 51,-413 43,-426Z" fill="${TIP}"/>`;

// Fingers are thick rounded strokes over a slightly thicker outline.
const fingers = (d, width = 5.6) => `
  <path d="${d}" fill="none" ${outline('#9c4a55', width + 3.2)}/><path d="${d}" fill="none" ${outline(SKIN, width)}/>`;
const palmShape = `<path d="M-7,55 C-10,62 -9,72 -3,74 H4 C10,71 10,62 7,55Z" fill="${SKIN}" ${skinLine}/>`;
const hands = {
  relaxed: `<path d="M-5.500,56 C-8,68 -6,76 -2,77 C3,78 8,70 5.500,56Z" fill="${SKIN}" ${skinLine}/>
    <path d="M-2.500,76 L-2,69 M1,76.500 L1,70" fill="none" ${skinLine} stroke-width="1.200"/>`,
  fist: `<path d="M-6,55 C-13,62 -13,75 -5,79 C4,82 12,76 11,66 L7,55Z" fill="${SKIN}" ${skinLine}/>
    <path d="M-6,79 L-5,70 M-1,80 L0,71 M5,79 L5,70 M-10,66 C-4,62 3,64 7,68" fill="none" ${skinLine} stroke-width="1.400"/>`,
  point: `${fingers('M-3,72 L-5,99 M7,64 L16,76')}
    <path d="M-7,55 C-11,62 -10,75 -4,78 C4,81 11,76 10,66 L7,55Z" fill="${SKIN}" ${skinLine}/>
    <path d="M2,79 L2,71 M7,77 L6,70 M-3,78 L-3,72" fill="none" ${skinLine} stroke-width="1.400"/>`,
  victory: `${fingers('M-3,70 L-10,97 M4,70 L9,98')}
    <path d="M-7,55 C-11,62 -10,74 -4,77 C4,80 11,75 10,66 L7,55Z" fill="${SKIN}" ${skinLine}/><path d="M-8,64 C-2,61 4,63 6,69" fill="none" ${skinLine} stroke-width="1.400"/>`,
  spread: `${fingers('M-6,68 L-15,84 M-2,72 L-5,95 M3,72 L6,95 M7,69 L16,87 M-6,60 L-18,66')}${palmShape}
    <path d="M-5.500,68 H6" fill="none" stroke="${SKIN}" stroke-width="7"/>`,
};

const arm = (side, palm) => `
  <g id="arm${side}" data-part="body">
    <g id="fore${side}">
      <g id="hand${side}">${Object.entries(hands).map(([k, m]) => `<g id="hand-${k}${side}"${side === 'L' ? ' transform="scale(-1,1)"' : ''}>${m}</g>`).join('')}
        <g id="palm${side}">${palm}</g></g>
      ${side === 'R' ? glass : ''}
      <path d="M-9,-6 C-10,18 -8,40 -7.500,57 C-3,60 3,60 7.500,57 C8,40 10,18 9,-6Z" fill="${BLACK}" ${line} stroke-width="2.6"/>
      <path d="M-6,51 H6" ${stitch}/><path d="M-4,4 C-5,18 -4,30 -3.500,42" fill="none" stroke="#5a525c" stroke-width="2" stroke-linecap="round"/>
    </g>
    <path d="M-10,-8 C-18,8 -20,28 -17,42 L-9,51 H9 L17,42 C20,28 18,8 10,-8 C4,-13 -4,-13 -10,-8Z" fill="${BLACK}" ${line}/>
    <path d="M9,-6 C16,8 18,26 15,41 L8,49 C11,34 12,12 9,-6Z" fill="#17131a"/><path d="M-10,2 C-14,12 -15,22 -14,32" fill="none" ${outline('#6d6470', 2.4)}/>
    <path d="M-17,42 C-8,37 8,37 17,42" ${thin} stroke="#5a525c"/>
    ${cross(-7, 23, 1.1)}${cross(7, 25, 1.1)}
  </g>`;

const glass = `
  <g id="glass" transform="translate(0,76)">
    <path d="M-10,-10 L-8,12 L8,12 L10,-10Z" fill="#fff" fill-opacity=".75" ${line} stroke-width="2.4"/>
    <path id="liquor" d="M-8.500,-5 L-7,10 L7,10 L8.500,-5Z" fill="#ff5f94"/>
  </g>`;

const leg = (side, flip) => `
  <g id="leg${side}" data-part="body"><g transform="scale(${flip},1)">
    <path d="M-15,0 C-14,38 -11,76 -9.500,106 H9.500 C12,76 16,38 17,0Z" fill="${SKIN}" ${line}/>
    <path d="M-13.200,48 C-6,44 8,44 14.600,48 C13,70 10.500,90 9.500,110 H-9.500 C-10.500,90 -12,70 -13.200,48Z" fill="url(#gThigh)" ${line}/>
    <path d="M-11,54 C-4,51 6,51 12,54 M-7,49 V57 M-1,47.500 V55.500 M5,47.500 V55.500 M10,49 V57" ${stitch} stroke-width="1.500"/></g>
    <path d="M6,48 C7,70 5,90 3,108 H9.500 C11,88 13.500,70 14.600,48Z" transform="scale(${flip},1)" fill="#2c242a" opacity=".55"/>
    <g id="shin${side}"><g transform="scale(${flip},1)">
      <path d="M-7,94 C-13,104 -14,117 -8,125 C-3,130 5,130 9,125 C13,117 11,104 6,94Z" fill="#40353c" ${line} stroke-width="2.6"/>
      <path d="M-9.500,-3 C-12,24 -12,48 -7,96 C-3,108 3,108 6.500,96 C11,56 13,28 9.500,-3 C4,-7 -4,-7 -9.500,-3Z" fill="url(#gShin)" ${line}/>
      <ellipse rx="8.200" ry="9" fill="#53454c"/>
      <path d="M-8.300,78 L-7,96 C-3,107 3,107 6.500,96 L8.300,78 C3,81 -3,81 -8.300,78Z" fill="#97878e"/>
      <path d="M-8.300,78 C-3,81 3,81 8.300,78 M-5,76 v5 M0,77 v5 M5,76 v5" ${thin} stroke="#40353c"/>
      <path d="M-7.500,89 C-3,92 3,92 7.500,89" fill="none" stroke="#40353c" stroke-width="4"/>
      <path d="M4,-4 C10,20 9,50 3,92 L6.500,94 C11,56 13,28 9.500,-3Z" fill="#3b3037" opacity=".55"/><path d="M-6,14 C-7.500,34 -7,52 -5,68" fill="none" ${outline('#b39aa3', 2)}/>
      <path d="M-5,2 C-3,6 2,6 4,2 M7,14 C9,34 8,50 5,66" fill="none" stroke="#8a747b" stroke-width="2" stroke-linecap="round"/>
      <circle cx="-4" cy="119" r="1.800" fill="#a8979e"/>
    </g></g>
  </g>`;

const HEART = 'M0,9 C-15,-3 -9,-14 0,-6 C9,-14 15,-3 0,9Z';
const EYE_WHITE = 'M-15,3 C-17,-11 -10,-19 0,-19.500 C10,-19 17,-11 15,3 C14,13 8,18 0,18 C-8,18 -14,13 -15,3Z';
const eye = (side, x, iris, flip) => `
  <g id="eye${side}" transform="translate(${x},${EYES})">
    <g id="open${side}">
      <clipPath id="clip${side}"><path d="${EYE_WHITE}"/></clipPath>
      <g clip-path="url(#clip${side})">
        <rect x="-18" y="-22" width="36" height="42" fill="#fffafc"/>
        <path d="M-18,-22 H18 V-8 C7,-14 -7,-14 -18,-8Z" fill="#d9c3d2"/>
        <g id="iris${side}">${iris}</g>
        <path id="love${side}" d="${HEART}" transform="scale(1.250)" fill="#ff2f72" stroke="#fff" stroke-width="1.500"/>
        <g id="lid${side}"><rect x="-20" y="-60" width="40" height="41" fill="${SKIN_SHADE}"/></g>
      </g>
      <g transform="scale(${flip},1)"><path d="M13.500,8 C12,14 7,18 1,18.500 M14,10 l4,2.500" fill="none" ${outline('#6b2440', 1.6)}/></g>
      <g id="lash${side}"><g transform="scale(${flip},1)">
        <path d="M-15,-5 C-13,-16 -6,-22 2,-22.500 C11,-22 17,-15 18,-6 L24,-10 L20.500,-1 L25,-2 L17,4 C17,-6 12,-15 2,-16.500 C-6,-16.500 -11,-12 -15,-5Z" fill="${INK}" ${outline(INK, 1)}/>
        <path d="M-8,-26.500 C-1,-30 8,-28.500 14,-22.500" fill="none" ${skinLine} stroke-width="1.300"/></g></g>
    </g>
    <g fill="none" ${outline(INK, 3.4)}>
      <path id="happy${side}" d="M-14,5 C-9,-10 9,-10 14,5 M${flip * 13},2 l${flip * 6},-1"/>
      <path id="shut${side}" d="M-14,1 C-8,10 8,10 14,1 M${flip * 13},3 l${flip * 6},0 M${flip * 9},7 l${flip * 5},3"/>
      <path id="squeeze${side}" d="M${flip * 12},-9 L${flip * -9},0 L${flip * 12},9"/>
      <path id="dizzy${side}" d="M0,0 C3,-3 6,1 3,5 C-1,9 -8,5 -7,-2 C-6,-10 5,-13 11,-6 C15,0 12,10 5,14" stroke-width="2.600"/>
    </g>
    <circle id="blank${side}" r="16.500" fill="#fff" ${outline(INK, 3)}/>
    <g id="dot${side}"><circle cy="4" r="5" fill="${INK}"/><circle cx="1.500" cy="2.500" r="1.300" fill="#fff"/></g>
    <g id="crazy${side}">
      <path d="M-17,2 C-18,-13 -9,-21 1,-20 C12,-20 18,-10 17,3 C15,14 8,19 0,19 C-9,19 -15,13 -17,2Z" fill="#fffafc" ${outline(INK, 2.6)}/>
      <g id="rings${side}"><ellipse rx="11" ry="9.500" fill="#4a0a24"/>
        <path d="M-7.500,0 C-7,-7 7,-7 7.500,0 C7,6 -5,7 -5,1 C-4,-4 5,-4 4.500,1 C3,4 -1,3 -1.500,1" fill="none" ${outline('#ff4d78', 1.7)}/></g>
      <g transform="scale(${flip},1)"><path d="M-12,-17 C-3,-26 14,-22 18,-6 L25,-9 M18,-4 L25,-2 M12,14 l6,4" fill="none" ${outline(INK, 3.4)}/></g>
    </g>
  </g>`;
const brow = (side, x, flip) => `<g id="brow${side}"><path transform="translate(${x},-483) scale(${flip},1)" d="M-10,1 C-3,-4 6,-4 13,1 C6,-1.500 -3,-1.500 -10,1Z" fill="#7a2c48" ${outline('#7a2c48', 1.2)}/></g>`;

const redIris = `
  <ellipse rx="11.500" ry="15.500" fill="url(#gRed)" stroke="#5a0a26" stroke-width="1.600"/>
  <path d="M-10,6 C-7,15.500 7,15.500 10,6 C5,11 -5,11 -10,6Z" fill="#ffd3da" opacity=".85"/>
  <ellipse cy="-1" rx="3.600" ry="6" fill="#4d0720"/>
  <ellipse cx="-4.500" cy="-7.500" rx="4" ry="5" fill="#fff"/><circle cx="5" cy="6" r="2.300" fill="#fff"/><circle cx="4.500" cy="-9" r="1.200" fill="#fff"/>`;
const crossIris = `
  <ellipse rx="12.500" ry="16.500" fill="url(#gBlack)" stroke="#000" stroke-width="1.200"/>
  <path d="M-9,8 C-6,15 6,15 9,8 C4,12 -4,12 -9,8Z" fill="#a78bb0" opacity=".7"/>
  <path d="M0,-10 V9 M-5.500,-3.500 H5.500" ${outline('#fff', 3)}/><circle cx="7" cy="-9" r="1.800" fill="#fff"/>`;

const mouthLine = outline('#5a1830', 2);
const MOUTHS = {
  smile: `<path d="M-8,-2 C-4,3 4,3 8,-2" fill="none" ${mouthLine}/>`,
  cat: `<path d="M-10,-2 C-9,4 -2,4 0,-1 C2,4 9,4 10,-2" fill="none" ${mouthLine}/>`,
  smirk: `<path d="M-8,0 C-2,4 6,2 10,-5" fill="none" ${mouthLine}/>`,
  open: `<path d="M-10,-5 C-4,-3 4,-3 10,-5 C11,5 6,10 0,10 C-6,10 -11,5 -10,-5Z" fill="${GOO}" ${mouthLine}/><path d="M-7.500,-4 L-5.500,0 L-3.500,-3.500Z" fill="#fff"/>`,
  laugh: `<path d="M-14,-7 C-5,-4 5,-4 14,-7 C15,6 8,13 0,13 C-8,13 -15,6 -14,-7Z" fill="${GOO}" ${mouthLine}/><path d="M-10.500,-6 L-8,-1 L-5.500,-5Z M10.500,-6 L8,-1 L5.500,-5Z" fill="#fff"/>`,
  grin: `<path d="M-17,-6 C-6,1 6,1 17,-6 C16,5 9,11 0,11 C-9,11 -16,5 -17,-6Z" fill="#fff" ${mouthLine}/><path d="M-14.500,1 C-5,5.500 5,5.500 14.500,1 M-10,-2.500 V7 M-5,-1 V10 M0,-.5 V11 M5,-1 V10 M10,-2.500 V7" fill="none" ${outline('#5a1830', 1.2)}/>`,
  puff: `<path d="M-4,1 C-2,-2 2,-2 4,1 M-4,1 l-2,-1 M4,1 l2,-1" fill="none" ${mouthLine}/>`,
  small: `<ellipse cy="1" rx="3.500" ry="4.200" fill="${GOO}" ${mouthLine}/>`,
  pout: `<path d="M-5,3 C-3,-2 3,-2 5,3" fill="none" ${mouthLine}/>`,
  wavy: `<path d="M-11,1 q3.600,-5 7.300,0 t7.300,0 t7.300,0" fill="none" ${mouthLine}/>`,
  huge: `<path d="M-17,-11 C-7,-7 7,-7 17,-11 C19,2 13,11 0,11.500 C-13,11 -19,2 -17,-11Z" fill="${GOO}" ${mouthLine}/><path d="M-9,8 C-5,1 5,1 9,8 C4,11 -4,11 -9,8Z" fill="#b8325f"/>`,
  crescent: `<path d="M-19,-9 C-9,0 9,0 19,-9 C17,8 8,12 0,12 C-8,12 -17,8 -19,-9Z" fill="${GOO}" ${mouthLine}/>`,
  fang: `<path d="M-9,-4 L12,-9 C11,3 6,10 0,11 C-5,8 -8,2 -9,-4Z" fill="${GOO}" ${mouthLine}/><path d="M7,-8 L8,-2 L11,-8.500Z" fill="#fff"/>`,
  agape: `<path d="M-6,-6 C-2,-7 2,-7 6,-6 L9,9 C3,11 -3,11 -9,9Z" fill="${GOO}" ${mouthLine}/>`,
  wide: `<ellipse cy="2" rx="9" ry="10.500" fill="${GOO}" ${mouthLine}/>`,
};

const BANGS = 'M-54,-438 C-63,-454 -71,-478 -67,-502 C-61,-533 -31,-547 0,-547 C31,-547 61,-533 67,-502 C71,-478 63,-454 54,-438 C55,-456 52,-471 46,-485 C45,-474 41,-464 33,-456 C35,-468 33,-480 27,-491 C24,-476 16,-461 4,-449 C8,-464 7,-480 2,-493 C-1,-479 -8,-467 -19,-459 C-15,-470 -17,-482 -22,-492 C-26,-478 -33,-467 -42,-460 C-39,-470 -41,-479 -46,-486 C-51,-471 -54,-456 -54,-438Z';

const FACE = 'M-47,-482 C-49,-454 -45,-438 -30,-425 C-19,-416 -8,-410 0,-409 C8,-410 19,-416 30,-425 C45,-438 49,-454 47,-482 C46,-522 -46,-522 -47,-482Z';

// Seen from above when her head hangs: nothing but hair.
const CROWN = 'M-62,-478 C-66,-522 -40,-547 0,-547 C40,-547 66,-522 62,-478 C70,-450 60,-424 74,-398 C64,-398 56,-404 51,-412 C52,-400 46,-390 38,-386 C36,-394 32,-400 27,-404 C24,-392 14,-382 3,-380 C5,-388 3,-396 -2,-402 C-8,-392 -20,-384 -32,-386 C-28,-394 -30,-402 -34,-408 C-42,-398 -58,-394 -72,-400 C-60,-424 -70,-450 -62,-478Z';
const crown = `
  <path d="${CROWN}" fill="url(#gHair)" ${hairLine}/>
  <clipPath id="clipCrown"><path d="${CROWN}"/></clipPath>
  <g clip-path="url(#clipCrown)"><path d="M-80,-412 L-50,-404 L-34,-396 L-14,-394 L4,-390 L26,-392 L46,-398 L80,-410 V-370 H-80Z" fill="${TIP}"/></g>
  <path d="M0,-546 C-10,-520 -34,-500 -36,-440 M0,-546 C-4,-500 -12,-470 -8,-420 M0,-546 C12,-510 30,-490 30,-430 M0,-546 C30,-530 48,-500 48,-444 M0,-546 C-34,-530 -52,-500 -52,-446" fill="none" ${outline(HAIR_DARK, 2.4)}/>
  <path d="M5,-540 C20,-520 22,-480 10,-440 C8,-470 2,-500 5,-540Z" fill="#fff6f8" ${hairLine} stroke-width="1.400"/>`;

// The silliest of her forms: a flat pink something with one hand.
const BLOB = 'M-64,-412 C-62,-452 -34,-474 0,-474 C34,-474 62,-452 64,-412 C70,-392 92,-372 118,-366 C108,-352 98,-350 92,-352 C116,-320 138,-280 132,-244 C140,-236 148,-236 156,-238 C146,-214 134,-208 124,-210 C140,-160 128,-110 96,-88 C108,-72 104,-52 88,-44 C84,-26 64,-10 40,-8 C34,-22 24,-22 18,-4 H-24 C-28,-22 -38,-20 -44,-8 C-70,-12 -88,-28 -90,-48 C-106,-56 -108,-74 -98,-90 C-128,-114 -138,-160 -124,-212 C-134,-210 -146,-216 -156,-240 C-148,-236 -140,-238 -132,-246 C-136,-284 -114,-322 -92,-352 C-98,-350 -108,-352 -118,-366 C-92,-372 -70,-392 -62,-420Z';
const blob = `
  <path d="${BLOB}" fill="${HAIR}" ${hairLine} stroke-width="3"/>
  <path d="M-28,-372 C-30,-362 -30,-350 -27,-340 C-22,-340 -21,-362 -22,-372Z M22,-372 C20,-362 21,-344 25,-340 C30,-346 30,-362 28,-372Z" fill="#fff" ${hairLine} stroke-width="1.600"/>
  <g transform="translate(-6,-300)"><path d="M-30,16 C-36,2 -22,-8 -8,-10 C-2,-16 6,-16 6,-9 L30,-14 C38,-14 38,-4 30,-3 L12,0 C14,8 6,16 -4,15 C-12,24 -24,26 -30,16Z" fill="${SKIN}" ${skinLine} stroke-width="2.4"/>
    <path d="M12,0 L2,1 M8,8 L0,8" fill="none" ${skinLine}/></g>`;

const MARKUP = `${DEFS}
<g transform="translate(${VIEW.footX},${VIEW.footY})">
  <ellipse id="shadow" rx="60" ry="8" fill="#17101a" opacity=".22"/>
  <g id="puddle" opacity="0"><path d="M-34,3 C-40,-7 0,-12 28,-9 C54,-15 112,-8 106,4 C96,12 -26,11 -34,3Z" fill="${GOO}"/>
    <path d="M0,-3 h16 M40,-4 h30 M80,0 h10" stroke="${HAIR}" stroke-width="3" stroke-linecap="round"/></g>
  <g id="figure">
    <path id="hairFill" d="M-60,-470 H60 L52,-262 H-52Z" fill="url(#gBack)"/>
    <g id="hairBackL" data-part="hair">${mirrored(back('BackL'))}</g>
    <g id="hairBackR" data-part="hair">${back('BackR')}</g>
    <g id="tailGroup" data-part="body"><path id="tail" fill="#54464d" ${line}/><path id="spots" fill="#968990"/></g>
    ${leg('L', -1)}${leg('R', 1)}
    <g id="torso" data-part="body">
      <g id="knees">
        <path d="M-50,-212 C-56,-190 -40,-184 -26,-185 C-8,-185 -2,-192 -4,-212Z M50,-212 C56,-190 40,-184 26,-185 C8,-185 2,-192 4,-212Z" fill="url(#gThigh)" ${line}/>
        <path d="M-38,-192 C-32,-188 -24,-188 -18,-192 M38,-192 C32,-188 24,-188 18,-192" fill="none" stroke="#8a747b" stroke-width="2" stroke-linecap="round"/>
      </g>
      <path d="M-9,-424 V-394 H9 V-424Z" fill="${SKIN_SHADE}" ${line} stroke-width="2.600"/>
      <path d="M-33,-390 C-38,-372 -37,-352 -29,-334 L-23,-312 H23 L29,-334 C37,-352 38,-372 33,-390 C18,-400 -18,-400 -33,-390Z" fill="${GREY}" ${line}/>
      <path d="M-34,-352 C-22,-346 -8,-346 0,-350 C8,-346 22,-346 34,-352 C33,-343 30,-336 28,-330 L23,-312 H-23 L-28,-330 C-30,-336 -33,-343 -34,-352Z" fill="${PALE}"/>
      <path d="M-29,-340 C-20,-335 -8,-335 -4,-341 M29,-340 C20,-335 8,-335 4,-341 M-18,-388 C-22,-370 -21,-352 -17,-314 M18,-388 C22,-370 21,-352 17,-314" ${thin} opacity=".65"/>
      <path d="M-4,-386 V-312 M4,-386 V-312" ${thin}/><g fill="${INK}"><circle cy="-354" r="1.800"/><circle cy="-342" r="1.800"/><circle cy="-330" r="1.800"/></g>
      ${frill(-222, -204, 78, 90, 11, 9)}
      ${frill(-236, -218, 66, 85, 10, 9)}
      <path d="M-23,-314 C-34,-290 -60,-256 -74,-230 C-34,-216 34,-216 74,-230 C60,-256 34,-290 23,-314Z" fill="url(#gSkirt)" ${line}/>
      <path d="M-20,-310 C-26,-284 -36,-256 -38,-238 L-28,-228 C-10,-225 10,-225 28,-228 L38,-238 C36,-256 26,-284 20,-310Z" fill="#2b252d" ${line} stroke-width="2.600"/>
      <path d="M-17,-300 C-22,-280 -31,-256 -33,-240 L-26,-233 C-10,-230 10,-230 26,-233 L33,-240 C31,-256 22,-280 17,-300" ${thin} stroke="#6a5d66"/>
      <path d="M-12,-296 C2,-282 14,-268 22,-250 C8,-262 -4,-270 -16,-274 C-6,-276 -4,-284 -12,-296Z" fill="#857780" opacity=".75"/>
      <path d="M-26,-331 C-10,-326 10,-326 26,-331 L25,-309 C10,-303 -10,-303 -25,-309Z" fill="${BLACK}" ${line}/>
      <path d="M-20,-326 V-309 M20,-326 V-309" ${stitch} stroke-dasharray="2 3.500"/>${cross(0, -317, 1.15, '#f4eef2')}
      <path d="M-11,-412 C-26,-408 -38,-398 -42,-386 L-34,-356 L-6,-376 L0,-392 L6,-376 L34,-356 L42,-386 C38,-398 26,-408 11,-412 L0,-398Z" fill="${BLACK}" ${line}/>
      <path d="M-36,-386 L-31,-364 L-9,-380 M36,-386 L31,-364 L9,-380" ${stitch}/>
      ${cross(-29, -375, 0.7)}${cross(29, -375, 0.7)}
      <path d="M-11,-417 C-4,-413 4,-413 11,-417 L12,-406 C4,-401 -4,-401 -12,-406Z" fill="${BLACK}" ${line} stroke-width="2.400"/>
      <path d="M-9,-410 C-3,-407 3,-407 9,-410 M-6,-413 v6 M0,-412 v6 M6,-413 v6" ${stitch} stroke-width="1.300"/>
      <path d="M-3,-391 L-11,-366 L-5,-369 L-3,-362 L1,-384 M3,-391 L11,-366 L5,-369 L3,-362 L-1,-384" fill="${BLACK}" ${line} stroke-width="2"/>
      <path d="M0,-392 C-10,-403 -24,-403 -24,-394 L-22,-382 C-14,-379 -6,-383 0,-389 C6,-383 14,-379 22,-382 L24,-394 C24,-403 10,-403 0,-392Z" fill="${BLACK}" ${line} stroke-width="2.400"/>
      <g id="bell"><path d="M-3,-392 H3 V-387 C8,-384 8,-377 10,-372 H-10 C-8,-377 -8,-384 -3,-387Z" fill="#b3aab1" ${line} stroke-width="2"/><circle cy="-370" r="2.500" fill="#6e666d" ${line} stroke-width="1.500"/></g>
    </g>
    <g id="head" data-part="head">
      <g id="top">
        ${mirrored(horn('#3a363d', '#8b838b', '#17101a'))}
        ${horn('#a59ca4', '#e4dce2', '#d9d0d7')}
        <g id="earL">${mirrored(ear('EarL', false))}</g><g id="earR">${ear('EarR', true)}</g>
        <path d="M-62,-470 C-66,-520 -40,-538 0,-538 C40,-538 66,-520 62,-470 C52,-440 -52,-440 -62,-470Z" fill="#a8436a"/>
      </g>
      <path d="${FACE}" fill="${SKIN}" ${skinLine} stroke-width="2.2"/>
      <path id="green" d="${FACE}" fill="#8fce9a" opacity="0"/>
      <clipPath id="clipFace"><path d="${FACE}"/></clipPath>
      <g clip-path="url(#clipFace)"><path id="bangShade" d="${BANGS}" fill="${SKIN_SHADE}"/></g>
      <g id="face">
        <path id="gloom" d="M-46,-505 H46 L46,-452 C30,-445 14,-452 0,-447 C-14,-452 -30,-445 -46,-452Z" fill="${INK}" opacity="0"/>
        <g id="blush" fill="#f2647f"><ellipse cx="-31" cy="-430" rx="9" ry="4.200" opacity=".6"/><ellipse cx="31" cy="-430" rx="9" ry="4.200" opacity=".6"/>
          <path d="M-36,-428 l3,-5 M-31.500,-427.500 l3,-5 M-27,-428 l3,-5 M24,-428 l3,-5 M28.500,-427.500 l3,-5 M33,-428 l3,-5" fill="none" ${outline('#e0425f', 1.3)}/></g>
        ${eye('L', -22, crossIris, -1)}${eye('R', 22, redIris, 1)}
        <path d="M.5,-433.500 l1.800,1.600" fill="none" ${skinLine} stroke-width="1.500"/>
        <g transform="translate(0,${LIPS + 2})">
          ${Object.entries(MOUTHS).map(([k, m]) => `<g id="mouth-${k}">${m}</g>`).join('')}
          <path id="drip" d="M5,0 C3.500,7 3.500,13 6,14 C9,13 8,7 7,0Z" fill="${GOO}"/>
        </g>
      </g>
      <g id="bangs">
        ${mirrored(flick)}${flick}
        <path d="${BANGS}" fill="url(#gHair)" ${hairLine}/>
        <clipPath id="clipBangs"><path d="${BANGS}"/></clipPath>
        <g clip-path="url(#clipBangs)">
          <path d="M-70,-505 C-66,-470 -58,-455 -52,-436 L-46,-486 C-54,-492 -58,-505 -56,-520Z M70,-505 C66,-470 58,-455 52,-436 L46,-485 C54,-492 58,-505 56,-520Z" fill="${HAIR_DARK}" opacity=".55"/>
          <path d="M33,-456 C38,-470 34,-484 27,-491 C31,-498 33,-507 32,-516 C44,-498 47,-476 33,-456Z M-19,-459 C-12,-470 -15,-484 -22,-492 C-17,-500 -15,-508 -16,-517 C-5,-500 -4,-476 -19,-459Z M-42,-460 C-37,-470 -40,-480 -46,-486 C-41,-494 -39,-503 -39,-510 C-29,-495 -31,-474 -42,-460Z" fill="${HAIR_DARK}" opacity=".55"/>
          <path d="M-60,-512 C-44,-522 -34,-508 -26,-516 C-18,-524 -8,-508 0,-516 C10,-524 20,-508 28,-516 C38,-524 48,-510 60,-512 C50,-503 42,-500 34,-505 C24,-498 14,-506 4,-504 C-6,-498 -14,-506 -24,-503 C-34,-497 -44,-505 -60,-512Z" fill="#ffdbe4" opacity=".85"/>
          <path d="M-60,-455 L-46,-474 L-44,-430Z M60,-455 L46,-474 L44,-430Z" fill="${TIP}"/>
        </g>
        <path d="M5,-528 C19,-512 20,-478 4,-449 C8,-466 1,-484 3,-500 C4,-510 6,-519 5,-528Z" fill="#fff6f8" ${hairLine} stroke-width="1.400"/>
        <path d="M-42,-529 C-31,-546 -12,-549 -3,-543 C-6,-534 -8,-528 -9,-520 C-18,-530 -31,-532 -42,-529Z M42,-529 C31,-546 12,-549 3,-543 C6,-534 8,-528 9,-520 C18,-530 31,-532 42,-529Z" fill="#a03e60" ${hairLine} stroke-width="1.800"/>
        <path d="M-31,-538 L-18,-529 M-20,-543 L-11,-532 M31,-538 L18,-529 M20,-543 L11,-532" fill="none" ${outline('#e07c9a', 1.5)}/>
        <path d="M-22,-492 C-21,-501 -17,-508 -12,-514 M27,-491 C29,-501 27,-508 23,-514 M-46,-486 C-48,-496 -45,-504 -39,-511 M46,-485 C49,-495 46,-504 42,-511" fill="none" ${outline('#a83e62', 1.5)}/>
        <path d="M-14,-546 C-22,-562 -8,-572 6,-566 C-2,-565 -6,-558 -4,-547 M4,-547 C8,-558 18,-560 24,-553 C17,-554 13,-551 12,-545" fill="${HAIR}" ${hairLine}/>
        <g opacity=".75">${brow('L', -23, -1)}${brow('R', 23, 1)}</g>
      </g>
      <g id="crown">${crown}</g>
    </g>
    ${arm('L', `<path d="M-4.500,65 H4.500 L3,68 L1.500,65 L0,68 L-1.500,65 L-3,68 L-4.500,65 C-3,72 3,72 4.500,65" fill="${GOO}" stroke="#fff" stroke-width=".9"/>`)}
    ${arm('R', `<ellipse cy="66" rx="4.200" ry="2.800" fill="#fff" stroke="${INK}" stroke-width="1.200"/><circle cy="66" r="1.700" fill="#e02f55"/>`)}
  </g>
  <g id="blob" data-part="head">${blob}</g>
  <path id="stream" fill="url(#gGoo)" ${outline(GOO, 2)}/>
  <path id="streamLight" fill="none" ${outline('#ff9cc4', 3)}/>
  <g id="fx"></g>
  <g id="pour" data-part="glass"><circle r="34" fill="#fff" fill-opacity=".01"/>
    <path d="M-19,-21 L-15,23 H15 L19,-21Z" fill="#fff" fill-opacity=".55" ${line}/>
    <path id="pourLiquor" d="M-17,-9 L-14,19 H14 L17,-9 C8,-13 -8,-5 -17,-9Z" fill="#ff5f94"/>
    <path d="M-12,-15 L-10,12" ${outline('#fff', 3)} opacity=".9"/></g>
</g>`;

const JOINTS = {
  L: { arm: [-34, -384], leg: [-15, -236] },
  R: { arm: [34, -384], leg: [15, -236] },
};
const UPPER = 47;
const LOWER = 68;
const THIGH = 106;

// Shoulder and elbow angles that put a hand on a point, elbow pointing outwards.
export function reach(side, x, y) {
  const [sx, sy] = JOINTS[side].arm;
  const out = side === 'L' ? 1 : -1;
  const dx = x - sx;
  const dy = y - sy;
  const d = Math.min(UPPER + LOWER - 0.5, Math.max(LOWER - UPPER + 0.5, Math.hypot(dx, dy)));
  const deg = 180 / Math.PI;
  const shoulder = Math.acos((UPPER ** 2 + d ** 2 - LOWER ** 2) / (2 * UPPER * d)) * deg;
  const elbow = 180 - Math.acos((UPPER ** 2 + LOWER ** 2 - d ** 2) / (2 * UPPER * LOWER)) * deg;
  let aim = Math.atan2(-dx, dy) * deg * out;
  if (aim < -90) aim += 360;
  // Of the two solutions take the one with the elbow further from the body, and rather low than high.
  const outward = (angle) => Math.sin(angle / deg) + 0.3 * Math.cos(angle / deg);
  const bend = outward(aim + shoulder) >= outward(aim - shoulder) ? 1 : -1;
  return { [`arm${side}`]: (aim + bend * shoulder) * out, [`fore${side}`]: -bend * elbow * out };
}

export const REST = {
  lift: 0, lean: 0, squash: 0, headTilt: 0, headY: 0, faceX: 0, faceY: 0, lookX: 0, lookY: 0,
  armL: 14, armR: -14, foreL: -6, foreR: 6, legL: 0, legR: 0, shinL: 0, shinR: 0, legLY: 0, legRY: 0, x: 0, spin: 1, hipX: 0, brow: 0, browTilt: 0, iris: 1,
  lid: 0, blush: 0.5, green: 0, gloom: 0, hair: 0, tailUp: 0, pivotY: 0, shadow: 1, puddle: 0, puddleX: 0, puddleSize: 1,
  zoom: 1, ears: 0, handSize: 1,
};

const TAIL_POINTS = 15;

export function createCharacter(svg) {
  svg.setAttribute('viewBox', `0 0 ${VIEW.w} ${VIEW.h}`);
  svg.innerHTML = MARKUP;
  const el = {};
  for (const node of svg.querySelectorAll('[id]')) el[node.id] = node;

  const now = { ...REST };
  const hair = { angle: 0, speed: 0 };
  let clock = 0;
  let bowed = false;

  const show = (node, on) => { node.style.display = on ? '' : 'none'; };
  const move = (node, x, y, angle = 0) => {
    node.setAttribute('transform', `translate(${x.toFixed(2)},${y.toFixed(2)}) rotate(${angle.toFixed(2)})`);
  };
  const turn = (node, angle, x, y) => node.setAttribute('transform', `rotate(${angle.toFixed(2)},${x},${y})`);

  // pose: target values (see REST), eyes: open|love|happy|shut|squeeze|dizzy|blank|dot|crazy (eyesL/eyesR for one side),
  // mouth: a key of MOUTHS, hands: a key of hands (handL/handR for one side)
  function update(pose, dt) {
    clock += dt;
    const ease = 1 - Math.exp(-dt * (pose.speed ?? 14));
    for (const key in REST) now[key] += ((pose[key] ?? REST[key]) - now[key]) * ease;

    // Hair, ears and bell lag behind the body like soft springs.
    hair.speed += ((now.hair - now.lean * 0.6 - hair.angle) * 60 - hair.speed * 7) * dt;
    hair.angle += hair.speed * dt;
    const h = Math.max(-16, Math.min(16, hair.angle));
    const breeze = Math.sin(clock * 1.7) * 1.1;

    const sx = 1 + now.squash * 0.6;
    const sy = 1 - now.squash;
    el.figure.setAttribute('transform',
      `translate(${now.x.toFixed(2)},${(-now.lift).toFixed(2)}) rotate(${now.lean.toFixed(2)},0,${now.pivotY.toFixed(1)}) scale(${(sx * now.spin).toFixed(3)},${sy.toFixed(3)})`);
    el.shadow.setAttribute('opacity', (0.22 * Math.max(0, now.shadow)).toFixed(3));
    el.puddle.setAttribute('opacity', now.puddle.toFixed(2));
    el.puddle.setAttribute('transform', `translate(${now.puddleX.toFixed(1)},0) scale(${now.puddleSize.toFixed(2)})`);
    el.figure.style.visibility = pose.blob ? 'hidden' : '';
    show(el.blob, pose.blob);
    if (pose.blob) el.blob.setAttribute('transform', `translate(0,${(-now.lift).toFixed(2)}) rotate(${now.lean.toFixed(2)}) scale(${sx.toFixed(3)},${sy.toFixed(3)})`);

    // With her head down the long hair sinks along, and the arms lie beneath it.
    const sink = pose.bowed ? now.headY : 0;
    move(el.hairFill, 0, sink);
    el.hairBackL.setAttribute('transform', `translate(0,${sink.toFixed(1)}) rotate(${(h + breeze).toFixed(2)},-10,-480)`);
    el.hairBackR.setAttribute('transform', `translate(0,${sink.toFixed(1)}) rotate(${(h - breeze).toFixed(2)},10,-480)`);
    if (Boolean(pose.bowed) !== bowed) {
      bowed = Boolean(pose.bowed);
      if (bowed) {
        el.head.before(el.armL, el.armR);
        el.figure.after(el.puddle);
      }
      else {
        el.head.after(el.armL, el.armR);
        el.figure.before(el.puddle);
      }
    }
    turn(el.earL, h * 0.9 + breeze * 2 + now.ears, -50, -484);
    turn(el.earR, h * 0.9 - breeze * 2 - now.ears, 50, -484);
    // Hips swing against the shoulders: a shear keeps her feet and head in place.
    el.torso.setAttribute('transform', `rotate(${(now.hipX * 0.35).toFixed(2)},0,-390)`);
    el.tailGroup.setAttribute('transform', `rotate(${(now.hipX * 0.6).toFixed(2)},0,-390)`);
    turn(el.bell, h * 1.2 + breeze * 2, 0, -391);
    const size = HEAD_SCALE * now.zoom;
    el.head.setAttribute('transform', `translate(0,${now.headY.toFixed(2)}) rotate(${now.headTilt.toFixed(2)},0,${CHIN}) translate(0,${(CHIN * (1 - size)).toFixed(2)}) scale(${size.toFixed(3)})`);
    // Face, hair and horns slide by different amounts, which reads as turning the head.
    move(el.face, now.faceX, now.faceY);
    move(el.bangs, now.faceX * 0.4, now.faceY * 0.3);
    move(el.bangShade, now.faceX * 0.4, 7 + now.faceY * 0.3);
    move(el.top, -now.faceX * 0.3, 0);

    // Kneeling, her folded legs are drawn as two knees under the skirt.
    show(el.knees, pose.kneel);
    for (const side of ['L', 'R']) {
      const { arm: a, leg: l } = JOINTS[side];
      move(el[`arm${side}`], a[0], a[1], now[`arm${side}`]);
      move(el[`fore${side}`], 0, UPPER, now[`fore${side}`]);
      show(el[`leg${side}`], !pose.kneel);
      move(el[`leg${side}`], l[0] - now.hipX * 0.9, l[1] - now[`leg${side}Y`], now[`leg${side}`] - now.hipX * 0.42);
      move(el[`shin${side}`], 0, THIGH, now[`shin${side}`]);
      move(el[`iris${side}`], now.lookX, now.lookY);
      el[`iris${side}`].setAttribute('transform', `${el[`iris${side}`].getAttribute('transform')} scale(${now.iris.toFixed(3)})`);
      const lid = Math.max(0, Math.min(1, pose.blink ? 1 : now.lid)) * 26;
      move(el[`lid${side}`], 0, lid);
      move(el[`lash${side}`], 0, lid * 0.8);
      const look = pose[`eyes${side}`] ?? pose.eyes ?? 'open';
      for (const kind of ['open', 'happy', 'shut', 'squeeze', 'dizzy', 'blank', 'dot', 'crazy']) show(el[kind + side], look === kind || (kind === 'open' && look === 'love'));
      show(el[`love${side}`], look === 'love');
      if (look === 'crazy') move(el[`rings${side}`], now.lookX * 0.6, now.lookY * 0.6, clock * 260);
      const hand = pose[`hand${side}`] ?? pose.hands ?? 'relaxed';
      for (const kind in hands) show(el[`hand-${kind}${side}`], hand === kind);
      el[`hand${side}`].setAttribute('transform', `translate(0,${(56 * (1 - now.handSize)).toFixed(2)}) scale(${now.handSize.toFixed(3)})`);
      const out = side === 'L' ? -1 : 1;
      turn(el[`brow${side}`], now.browTilt * out, out * 23, -483);
      el[`brow${side}`].setAttribute('transform', `translate(${(now.faceX * 0.5).toFixed(2)},${(-now.brow).toFixed(2)}) ${el[`brow${side}`].getAttribute('transform')}`);
      show(el[`palm${side}`], ['relaxed', 'spread'].includes(hand) && Math.abs(now[`arm${side}`]) > 80);
    }
    for (const kind in MOUTHS) show(el[`mouth-${kind}`], (pose.mouth ?? 'smile') === kind);
    show(el.crown, pose.bowed);
    show(el.drip, pose.drip);
    show(el.glass, pose.glass);
    if (pose.liquor) el.liquor.setAttribute('fill', pose.liquor);

    el.blush.setAttribute('opacity', now.blush.toFixed(2));
    el.green.setAttribute('opacity', now.green.toFixed(2));
    el.gloom.setAttribute('opacity', now.gloom.toFixed(2));
    show(el.stream, pose.stream);
    show(el.streamLight, pose.stream);
    if (pose.stream) drawStream(pose.stream, pose.column);
    drawTail();
  }

  // The reflux: a glossy, wobbling stream from her mouth to the floor, or a straight column. amount runs from 0 to 1.
  function drawStream(amount, column) {
    const box = el['mouth-wide'].getBoundingClientRect();
    const view = svg.getBoundingClientRect();
    const unit = VIEW.w / view.width;
    const fromX = (box.left + box.width / 2 - view.left) * unit - VIEW.footX;
    const fromY = (box.top + box.height / 2 - view.top) * unit - VIEW.footY;
    const left = [];
    const right = [];
    const light = [];
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      const x = fromX + (column ? 0 : 46 * Math.sqrt(t)) + Math.sin(clock * 17 - i * 0.9) * (column ? 0.8 : 3.5) * t;
      const y = fromY + (4 - fromY) * t ** 1.5;
      const width = ((column ? 13 : 6) + (column ? 3 : 11) * t + Math.sin(clock * 23 - i * 1.7) * 2.5 * Math.min(1, t * 4)) * amount;
      left.push([x - width, y]);
      right.unshift([x + width, y]);
      light.push([x - width * 0.4, y]);
    }
    const path = (points) => points.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' L');
    el.stream.setAttribute('d', `M${path([...left, ...right])}Z`);
    el.streamLight.setAttribute('d', `M${path(light.slice(3))}`);
  }

  function drawTail() {
    const left = [];
    const right = [];
    const spots = [];
    let x = 14;
    let y = -248;
    const round = (px, py) => `${px.toFixed(1)},${py.toFixed(1)}`;
    for (let i = 0; i < TAIL_POINTS; i++) {
      const t = i / (TAIL_POINTS - 1);
      // Hanging down in an S, or swept along the floor when she kneels.
      const hanging = 1.25 - 0.75 * Math.sin(Math.min(1, t * 1.8) * Math.PI / 2) + 1.9 * t * t * t;
      const raised = 0.3 - 2.9 * t * t;
      const angle = hanging + (raised - hanging) * now.tailUp
        + Math.sin(clock * 1.9 - i * 0.45) * 0.13 * t - hair.angle * 0.02 * t;
      const width = 18 * (1 - t) ** 0.8 + 0.6;
      const nx = Math.sin(angle);
      const ny = Math.cos(angle);
      left.push(round(x + nx * width, y - ny * width));
      right.unshift(round(x - nx * width, y + ny * width));
      if (i > 2 && i < TAIL_POINTS - 1) {
        const o = (i % 2 ? 0.5 : -0.35) * width;
        const s = width * (i % 3 ? 0.32 : 0.5);
        const cx = x + nx * o;
        const cy = y - ny * o;
        spots.push(`M${round(cx - ny * s * 1.7, cy - nx * s * 1.7)} L${round(cx + nx * s, cy - ny * s)} L${round(cx + ny * s * 1.9, cy + nx * s * 1.9)} L${round(cx - nx * s * 0.8, cy + ny * s * 0.8)}Z`);
      }
      x += ny * 16;
      y += nx * 16;
    }
    el.tail.setAttribute('d', `M${[...left, ...right].join(' L')}Z`);
    el.spots.setAttribute('d', spots.join(''));
  }

  return { el, update, now };
}
