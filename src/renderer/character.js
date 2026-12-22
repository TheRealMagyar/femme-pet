// The drawing: an original full-figure Femme Soule, built from SVG parts that are moved by pose values.
// Coordinates: (0, 0) is the point between her feet, y grows downwards. "L" and "R" are the viewer's sides.

export const VIEW = { w: 400, h: 690, footX: 190, footY: 676 };
// The head is drawn at its own size and enlarged around the chin.
const HEAD_SCALE = 1.14;
const CHIN = -412;
const onHead = (y) => CHIN + (y - CHIN) * HEAD_SCALE;
const EYES = -458;
const LIPS = -430;
export const EYE_Y = onHead(EYES);
export const MOUTH = { x: 0, y: onHead(LIPS) };

const INK = '#17101a';
const SKIN = '#ffd9d3';
const SKIN_SHADE = '#eeaaa9';
const HAIR = '#dd7a92';
const HAIR_DARK = '#c4607b';
const TIP = '#ffe8ee';
const BLACK = '#29242c';
const GREY = '#7b777e';
const PALE = '#c9bfc5';
const STITCH = '#a9a1a8';
const GOO = '#1d0b1c';

const line = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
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
    <stop offset="0" stop-color="#e78ba1"/><stop offset="1" stop-color="${HAIR}"/></linearGradient>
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
  <path d="${EAR}" fill="none" ${line}/>
  <path d="M60,-470 C70,-452 78,-438 88,-426" fill="none" stroke="${HAIR_DARK}" stroke-width="2.4" stroke-linecap="round"/>
  ${ribbon ? `<path d="M80,-422 L97,-441 L103,-433 L86,-414Z M88,-428 L78,-440 L73,-428Z M94,-422 L108,-420 L102,-410Z" fill="${BLACK}" ${line} stroke-width="2"/>` : ''}`;

const BACK = 'M0,-528 C52,-528 66,-488 66,-444 C70,-414 86,-400 108,-388 C96,-383 88,-385 80,-390 C106,-374 136,-352 137,-318 C138,-296 126,-285 115,-288 C122,-273 135,-268 149,-273 C140,-251 120,-245 106,-250 C113,-234 110,-220 98,-210 C99,-225 90,-234 76,-236 C58,-220 28,-222 0,-230Z';
const back = (id) => `
  <clipPath id="clip${id}"><path d="${BACK}"/></clipPath>
  <path d="${BACK}" fill="${HAIR}"/>
  <g clip-path="url(#clip${id})">
    <path d="M92,-396 C116,-372 118,-350 102,-336 C118,-330 112,-306 92,-306 C108,-290 92,-270 74,-270 C82,-254 62,-244 48,-254 C38,-240 18,-244 0,-250 V-190 H170 V-400Z" fill="${TIP}"/>
    <path d="M64,-430 C70,-396 96,-372 88,-338 C82,-316 62,-306 56,-280 M50,-420 C52,-380 70,-360 60,-326" fill="none" stroke="${HAIR_DARK}" stroke-width="3" stroke-linecap="round"/>
  </g>
  <path d="${BACK}" fill="none" ${line}/>
  <path d="M137,-318 C132,-300 122,-296 112,-300 M106,-250 C98,-248 92,-252 88,-258" ${thin}/>`;

// Flicks of hair beside the cheeks, white at the tips.
const flick = `
  <path d="M40,-484 C60,-474 56,-450 74,-442 C64,-438 56,-441 52,-446 C54,-430 66,-422 76,-424 C68,-412 50,-412 42,-424 C36,-434 38,-450 40,-464Z" fill="${HAIR}" ${line} stroke-width="2.6"/>
  <path d="M53,-452 C58,-445 64,-442 72,-442 C64,-439 57,-441 52,-446Z M43,-426 C52,-416 64,-420 74,-424 C67,-413 51,-413 43,-426Z" fill="${TIP}"/>`;

const arm = (side, palm) => `
  <g id="arm${side}" data-part="body">
    <g id="fore${side}">
      <path d="M-5.500,56 C-8,68 -6,76 -2,77 C3,78 8,70 5.500,56Z" fill="${SKIN}" ${line} stroke-width="2.4"/>
      <path d="M-2,76 L-1.500,69" ${thin} stroke-width="1.4"/>
      <g id="palm${side}">${palm}</g>
      ${side === 'R' ? glass : ''}
      <path d="M-9,-6 C-10,18 -8,40 -7.500,57 C-3,60 3,60 7.500,57 C8,40 10,18 9,-6Z" fill="${BLACK}" ${line} stroke-width="2.6"/>
      <path d="M-6,51 H6" ${stitch}/><path d="M-4,4 C-5,18 -4,30 -3.500,42" fill="none" stroke="#5a525c" stroke-width="2" stroke-linecap="round"/>
    </g>
    <path d="M-10,-8 C-18,8 -20,28 -17,42 L-9,51 H9 L17,42 C20,28 18,8 10,-8 C4,-13 -4,-13 -10,-8Z" fill="${BLACK}" ${line}/>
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
    <g id="shin${side}"><g transform="scale(${flip},1)">
      <path d="M-7,94 C-13,104 -14,117 -8,125 C-3,130 5,130 9,125 C13,117 11,104 6,94Z" fill="#40353c" ${line} stroke-width="2.6"/>
      <path d="M-9.500,-3 C-12,24 -12,48 -7,96 C-3,108 3,108 6.500,96 C11,56 13,28 9.500,-3 C4,-7 -4,-7 -9.500,-3Z" fill="url(#gShin)" ${line}/>
      <ellipse rx="8.200" ry="9" fill="#53454c"/>
      <path d="M-8.300,78 L-7,96 C-3,107 3,107 6.500,96 L8.300,78 C3,81 -3,81 -8.300,78Z" fill="#97878e"/>
      <path d="M-8.300,78 C-3,81 3,81 8.300,78 M-5,76 v5 M0,77 v5 M5,76 v5" ${thin} stroke="#40353c"/>
      <path d="M-7.500,89 C-3,92 3,92 7.500,89" fill="none" stroke="#40353c" stroke-width="4"/>
      <path d="M-5,2 C-3,6 2,6 4,2 M7,14 C9,34 8,50 5,66" fill="none" stroke="#8a747b" stroke-width="2" stroke-linecap="round"/>
      <circle cx="-4" cy="119" r="1.800" fill="#a8979e"/>
    </g></g>
  </g>`;

const eye = (side, x, iris, flip) => `
  <g id="eye${side}" transform="translate(${x},${EYES})">
    <g id="open${side}">
      <clipPath id="clip${side}"><path d="M-14,0 C-14,-13 -8,-17 0,-17 C8,-17 14,-13 14,0 C14,11 8,15 0,15 C-8,15 -14,11 -14,0Z"/></clipPath>
      <g clip-path="url(#clip${side})">
        <rect x="-16" y="-20" width="32" height="38" fill="#fff"/>
        <path d="M-16,-20 H16 V-8 C6,-13 -6,-13 -16,-8Z" fill="#cfc4cc"/>
        <g id="iris${side}">${iris}</g>
        <g id="lid${side}"><rect x="-18" y="-55" width="36" height="38" fill="${SKIN_SHADE}"/></g>
      </g>
      <path d="M-9,13 C-4,16 4,16 9,13" ${thin}/>
      <g id="lash${side}"><g transform="scale(${flip},1)">
        <path d="M-13,-7 C-9,-19 8,-21 15,-6 L20,-9 L17,0 C12,-13 -4,-17 -13,-7Z" fill="${INK}" stroke="${INK}" stroke-width="1.500" stroke-linejoin="round"/></g></g>
    </g>
    <path id="happy${side}" d="M-13,4 C-8,-9 8,-9 13,4" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
    <path id="shut${side}" d="M-13,1 C-8,9 8,9 13,1 M${flip * 13},1 l${flip * 5},-1 M${flip * 9},6 l${flip * 4},3" fill="none" stroke="${INK}" stroke-width="3.500" stroke-linecap="round"/>
    <path id="dizzy${side}" d="M-9,-8 L9,8 M9,-8 L-9,8" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
    <path d="M${flip * -8},-25 C0,-29 ${flip * 8},-28 ${flip * 14},-23" ${thin}/>
  </g>`;

const redIris = `
  <ellipse rx="9.500" ry="13" fill="#e02f55" stroke="${INK}" stroke-width="1.500"/>
  <path d="M-9,3 C-6,14 6,14 9,3 C4,7 -4,7 -9,3Z" fill="#ff9aa9"/>
  <ellipse cy="-1" rx="2.600" ry="4.500" fill="#7c1030"/><ellipse cx="-3.500" cy="-7" rx="3" ry="3.800" fill="#fff"/><circle cx="4" cy="6" r="1.700" fill="#fff"/>`;
const crossIris = `
  <ellipse rx="11" ry="14" fill="#141016"/><ellipse rx="8.500" ry="11.500" fill="none" stroke="#4a434c" stroke-width="1.200"/>
  <path d="M0,-8 V9 M-5,-2 H5" stroke="#fff" stroke-width="2.600" stroke-linecap="round"/>`;

const MOUTHS = {
  smile: `<path d="M-9,-3 C-5,3 5,3 9,-3" ${thin} stroke-width="2.400"/>`,
  open: `<path d="M-9,-4 C-4,-2 4,-2 9,-4 C9,5 5,8 0,8 C-5,8 -9,5 -9,-4Z" fill="${GOO}" ${line} stroke-width="2.200"/>`,
  small: `<ellipse cy="0" rx="3.500" ry="4" fill="${GOO}" ${line} stroke-width="2"/>`,
  wavy: `<path d="M-10,1 q3.300,-5 6.600,0 t6.600,0 t6.600,0" ${thin} stroke-width="2.400"/>`,
  wide: `<ellipse cy="1" rx="8" ry="8.500" fill="${GOO}" ${line} stroke-width="2.200"/>`,
};

const FACE = 'M-45,-486 C-47,-452 -38,-434 -19,-421 C-10,-415 -4,-412 0,-412 C4,-412 10,-415 19,-421 C38,-434 47,-452 45,-486 C44,-520 -44,-520 -45,-486Z';

const MARKUP = `${DEFS}
<g transform="translate(${VIEW.footX},${VIEW.footY})">
  <ellipse id="shadow" rx="60" ry="8" fill="#17101a" opacity=".22"/>
  <g id="puddle" opacity="0"><path d="M-30,2 C-34,-8 0,-11 20,-8 C40,-13 82,-8 78,3 C70,11 -24,10 -30,2Z" fill="${GOO}"/>
    <path d="M0,-3 h14 M32,-4 h22" stroke="${HAIR}" stroke-width="3" stroke-linecap="round"/></g>
  <g id="figure">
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
        <path d="M-62,-470 C-66,-520 -40,-538 0,-538 C40,-538 66,-520 62,-470 C52,-440 -52,-440 -62,-470Z" fill="${HAIR_DARK}"/>
      </g>
      <path d="${FACE}" fill="${SKIN}" ${line}/>
      <path id="green" d="${FACE}" fill="#8fce9a" opacity="0"/>
      <path d="M-44,-492 H44 L43,-474 C30,-484 14,-476 0,-480 C-14,-476 -30,-484 -43,-474Z" fill="${SKIN_SHADE}" opacity=".7"/>
      <g id="face">
        <path id="gloom" d="M-42,-500 H42 L41,-458 C20,-450 -20,-450 -41,-458Z" fill="${INK}" opacity="0"/>
        <g id="blush" fill="#f2647f"><ellipse cx="-29" cy="-438" rx="8" ry="3.500"/><ellipse cx="29" cy="-438" rx="8" ry="3.500"/></g>
        ${eye('L', -20.500, crossIris, -1)}${eye('R', 20.500, redIris, 1)}
        <path d="M1,-441 l2,2" ${thin}/>
        <g transform="translate(0,${LIPS + 2})">
          ${Object.entries(MOUTHS).map(([k, m]) => `<g id="mouth-${k}">${m}</g>`).join('')}
          <path id="drip" d="M5,0 C3.500,7 3.500,13 6,14 C9,13 8,7 7,0Z" fill="${GOO}"/>
        </g>
      </g>
      <g id="bangs">
        ${mirrored(flick)}${flick}
        <path d="M-50,-452 C-60,-462 -68,-482 -64,-502 C-58,-530 -30,-543 0,-543 C30,-543 58,-530 64,-502 C68,-482 60,-462 50,-452 C50,-464 47,-474 42,-482 C41,-474 37,-467 31,-462 C31,-472 28,-481 23,-488 C21,-478 15,-470 7,-465 C8,-474 6,-482 3,-489 C-1,-478 -8,-470 -17,-466 C-15,-474 -17,-482 -21,-488 C-24,-477 -30,-468 -38,-462 C-36,-470 -38,-477 -41,-482 C-46,-474 -50,-464 -50,-452Z" fill="url(#gHair)" ${line}/>
        <path d="M50,-452 C56,-458 61,-467 63,-478 C57,-472 52,-470 48,-470Z M-50,-452 C-56,-458 -61,-467 -63,-478 C-57,-472 -52,-470 -48,-470Z" fill="${TIP}"/>
        <path d="M6,-522 C19,-508 20,-486 7,-465 C9,-478 3,-488 5,-500 C6,-508 7,-514 6,-522Z" fill="${TIP}" ${line} stroke-width="1.500"/>
        <path d="M-40,-524 C-30,-541 -12,-545 -3,-539 C-6,-530 -8,-524 -9,-516 C-18,-526 -30,-528 -40,-524Z M40,-524 C30,-541 12,-545 3,-539 C6,-530 8,-524 9,-516 C18,-526 30,-528 40,-524Z" fill="#8d3a52" ${line} stroke-width="2.200"/>
        <path d="M-28,-532 L-17,-524 M-18,-538 L-11,-527 M28,-532 L17,-524 M18,-538 L11,-527" ${thin} stroke="#d9788f"/>
        <path d="M-21,-488 C-20,-498 -16,-506 -11,-512 M23,-488 C25,-498 24,-506 20,-512 M-41,-482 C-43,-492 -40,-502 -34,-510 M42,-482 C45,-492 42,-502 38,-510" ${thin} stroke="${HAIR_DARK}"/>
        <path d="M-50,-507 q5,-9 12,-10" fill="none" stroke="#ffc6d2" stroke-width="5" stroke-linecap="round"/>
      </g>
    </g>
    ${arm('L', `<path d="M-4.500,65 H4.500 L3,68 L1.500,65 L0,68 L-1.500,65 L-3,68 L-4.500,65 C-3,72 3,72 4.500,65" fill="${GOO}" stroke="#fff" stroke-width=".9"/>`)}
    ${arm('R', `<ellipse cy="66" rx="4.200" ry="2.800" fill="#fff" stroke="${INK}" stroke-width="1.200"/><circle cy="66" r="1.700" fill="#e02f55"/>`)}
  </g>
  <g id="fx"></g>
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
  // Of the two solutions take the one with the elbow further from the body.
  const outward = (angle) => Math.sin(angle / deg);
  const bend = outward(aim + shoulder) >= outward(aim - shoulder) ? 1 : -1;
  return { [`arm${side}`]: (aim + bend * shoulder) * out, [`fore${side}`]: -bend * elbow * out };
}

export const REST = {
  lift: 0, lean: 0, squash: 0, headTilt: 0, headY: 0, faceX: 0, faceY: 0, lookX: 0, lookY: 0,
  armL: 14, armR: -14, foreL: -6, foreR: 6, legL: 0, legR: 0, shinL: 0, shinR: 0, legLY: 0, legRY: 0,
  lid: 0, blush: 0.5, green: 0, gloom: 0, hair: 0, tailUp: 0, pivotY: 0, shadow: 1, puddle: 0,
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

  const show = (node, on) => { node.style.display = on ? '' : 'none'; };
  const move = (node, x, y, angle = 0) => {
    node.setAttribute('transform', `translate(${x.toFixed(2)},${y.toFixed(2)}) rotate(${angle.toFixed(2)})`);
  };
  const turn = (node, angle, x, y) => node.setAttribute('transform', `rotate(${angle.toFixed(2)},${x},${y})`);

  // pose: target values (see REST), eyes: open|happy|shut|dizzy, mouth: a key of MOUTHS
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
      `translate(0,${(-now.lift).toFixed(2)}) rotate(${now.lean.toFixed(2)},0,${now.pivotY.toFixed(1)}) scale(${sx.toFixed(3)},${sy.toFixed(3)})`);
    el.shadow.setAttribute('opacity', (0.22 * Math.max(0, now.shadow)).toFixed(3));
    el.puddle.setAttribute('opacity', now.puddle.toFixed(2));

    turn(el.hairBackL, h + breeze, -10, -480);
    turn(el.hairBackR, h - breeze, 10, -480);
    turn(el.earL, h * 0.9 + breeze * 2, -50, -484);
    turn(el.earR, h * 0.9 - breeze * 2, 50, -484);
    turn(el.bell, h * 1.2 + breeze * 2, 0, -391);
    el.head.setAttribute('transform', `translate(0,${now.headY.toFixed(2)}) rotate(${now.headTilt.toFixed(2)},0,${CHIN}) translate(0,${CHIN * (1 - HEAD_SCALE)}) scale(${HEAD_SCALE})`);
    // Face, hair and horns slide by different amounts, which reads as turning the head.
    move(el.face, now.faceX, now.faceY);
    move(el.bangs, now.faceX * 0.4, now.faceY * 0.3);
    move(el.top, -now.faceX * 0.3, 0);

    // Kneeling, her folded legs are drawn as two knees under the skirt.
    show(el.knees, pose.kneel);
    for (const side of ['L', 'R']) {
      const { arm: a, leg: l } = JOINTS[side];
      move(el[`arm${side}`], a[0], a[1], now[`arm${side}`]);
      move(el[`fore${side}`], 0, UPPER, now[`fore${side}`]);
      show(el[`leg${side}`], !pose.kneel);
      move(el[`leg${side}`], l[0], l[1] - now[`leg${side}Y`], now[`leg${side}`]);
      move(el[`shin${side}`], 0, THIGH, now[`shin${side}`]);
      move(el[`iris${side}`], now.lookX, now.lookY);
      const lid = Math.max(0, Math.min(1, pose.blink ? 1 : now.lid)) * 26;
      move(el[`lid${side}`], 0, lid);
      move(el[`lash${side}`], 0, lid * 0.8);
      for (const kind of ['open', 'happy', 'shut', 'dizzy']) show(el[kind + side], (pose.eyes ?? 'open') === kind);
      show(el[`palm${side}`], Math.abs(now[`arm${side}`]) > 80);
    }
    for (const kind in MOUTHS) show(el[`mouth-${kind}`], (pose.mouth ?? 'smile') === kind);
    show(el.drip, pose.drip);
    show(el.glass, pose.glass);
    if (pose.liquor) el.liquor.setAttribute('fill', pose.liquor);

    el.blush.setAttribute('opacity', now.blush.toFixed(2));
    el.green.setAttribute('opacity', now.green.toFixed(2));
    el.gloom.setAttribute('opacity', now.gloom.toFixed(2));
    drawTail();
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
