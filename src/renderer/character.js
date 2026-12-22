// The drawing: an original chibi of Femme Soule, built from SVG parts that are moved by pose values.
// Coordinates: (0, 0) is the point between her feet, y grows downwards.

export const VIEW = { w: 360, h: 420, footX: 180, footY: 404 };

const INK = '#3a1430';
const SKIN = '#ffe9e2';
const SKIN_SHADE = '#f7c9c8';
const HAIR = '#ff8fc0';
const HAIR_SHADE = '#e9639f';
const HAIR_LIGHT = '#ffc1dc';
const DRESS = '#2b1a2e';
const DRESS_LIGHT = '#4a3050';
const LACE = '#fff4f8';
const GOO = '#1d0b1c';

const line = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;

const arm = (side, palm) => `
  <g id="arm${side}" data-part="body">
    <path d="M-7,0 L-6,24 L6,24 L7,0Z" fill="${SKIN}" ${line}/>
    <g id="fore${side}">
      <path d="M-6,-2 C-9,8 -11,14 -11,18 L11,18 C11,14 9,8 6,-2Z" fill="${DRESS}" ${line}/>
      <path d="M-12,18 q3,6 6,1 q3,5 6,0 q3,5 6,0 q3,5 6,-1 l-1,-4 h-22Z" fill="${LACE}" ${line} stroke-width="2"/>
      <path d="M-7,22 C-10,34 -5,39 0,39 C5,39 10,34 7,22Z" fill="${SKIN}" ${line}/>
      <g id="palm${side}">${palm}</g>
      ${side === 'R' ? glass : ''}
    </g>
    <path d="M-13,-3 C-15,-14 13,-16 14,-3 C15,8 9,12 0,12 C-9,12 -14,8 -13,-3Z" fill="${DRESS}" ${line}/>
    <path d="M-8,-5 C-5,-9 3,-10 7,-7" fill="none" stroke="${DRESS_LIGHT}" stroke-width="3" stroke-linecap="round"/>
  </g>`;

const glass = `
  <g id="glass" transform="translate(0,40)">
    <path d="M-9,-9 L-7,11 L7,11 L9,-9Z" fill="#ffffff" fill-opacity=".75" ${line} stroke-width="2.5"/>
    <path id="liquor" d="M-7.5,-4 L-6,9 L6,9 L7.5,-4Z" fill="#ff5fa8"/>
  </g>`;

const leg = (side) => `
  <g id="leg${side}" data-part="body">
    <path d="M-9,-4 L-8,18 L8,18 L9,-4Z" fill="${SKIN}" ${line}/>
    <path d="M-9,14 L-7,38 L7,38 L9,14Z" fill="${DRESS}" ${line}/>
    <path d="M-10,12 q3.300,6 6.600,1 q3.300,6 6.600,0 q3.300,5 6.600,-1 v-4 h-19.800Z" fill="${LACE}" ${line} stroke-width="2"/>
    <path d="M-9,34 C-14,40 -14,47 -11,48 L11,48 C14,47 14,40 9,34 C5,38 -5,38 -9,34Z" fill="${DRESS_LIGHT}" ${line}/>
    <path d="M-11,46 H11" stroke="${HAIR}" stroke-width="3" stroke-linecap="round"/>
  </g>`;

const horn = (id, base, light) => `
  <g id="${id}">
    <path d="M20,-240 C24,-276 58,-296 82,-278 C99,-264 94,-240 80,-234 C84,-250 76,-262 62,-259 C50,-256 46,-246 47,-230Z" fill="${base}" ${line}/>
    <path d="M37,-268 L45,-254 M52,-280 L56,-262 M70,-282 L69,-263 M86,-270 L78,-256" stroke="${light}" stroke-width="3" stroke-linecap="round"/>
  </g>`;

const ear = `
  <path d="M42,-244 C70,-252 92,-226 94,-192 C96,-176 90,-164 84,-158 C84,-168 80,-174 76,-176 C76,-166 72,-160 66,-156 C62,-184 54,-208 42,-222Z" fill="${HAIR}" ${line}/>
  <path d="M60,-232 C74,-224 82,-208 83,-190" fill="none" stroke="${HAIR_LIGHT}" stroke-width="4" stroke-linecap="round"/>`;

const sideLock = `
  <path d="M50,-206 C68,-190 70,-160 66,-136 C64,-118 70,-108 74,-102 C62,-102 52,-110 50,-124 C46,-146 54,-176 46,-196Z" fill="${HAIR}" ${line}/>`;

const backHair = `
  <path d="M0,-246 C62,-246 84,-200 86,-150 C88,-110 104,-84 98,-52 C94,-36 82,-30 74,-34 C74,-22 58,-14 46,-24 C38,-12 20,-12 12,-22 L0,-22 Z" fill="${HAIR_SHADE}" ${line}/>
  <path d="M70,-140 C74,-108 86,-88 82,-58 M52,-110 C54,-86 62,-66 56,-42" fill="none" stroke="${HAIR}" stroke-width="5" stroke-linecap="round"/>`;

const mirrored = (markup) => `<g transform="scale(-1,1)">${markup}</g>`;

const eye = (side, x, iris) => `
  <g id="eye${side}" transform="translate(${x},-168)">
    <g id="open${side}">
      <clipPath id="clip${side}"><path d="M-14,2 C-14,-15 -7,-20 0,-20 C7,-20 14,-15 14,2 C14,14 7,18 0,18 C-7,18 -14,14 -14,2Z"/></clipPath>
      <g clip-path="url(#clip${side})">
        <rect x="-16" y="-22" width="32" height="42" fill="#fff"/>
        <g id="iris${side}">${iris}</g>
        <g id="lid${side}"><rect x="-18" y="-62" width="36" height="42" fill="${SKIN_SHADE}"/></g>
      </g>
      <g id="lash${side}"><path d="M-16,-6 C-13,-19 -7,-22 0,-22 C7,-22 13,-19 16,-6" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/></g>
    </g>
    <path id="happy${side}" d="M-13,4 C-8,-10 8,-10 13,4" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    <path id="shut${side}" d="M-13,0 C-8,9 8,9 13,0" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    <path id="dizzy${side}" d="M-10,-10 L10,10 M10,-10 L-10,10" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
  </g>`;

const pinkIris = `
  <ellipse rx="11" ry="15" fill="#ff4f9e"/><ellipse cy="5" rx="8" ry="8" fill="#ffa3cd"/>
  <ellipse rx="4.500" ry="7" fill="${INK}"/><circle cx="-4" cy="-7" r="4" fill="#fff"/><circle cx="4" cy="6" r="2" fill="#fff"/>`;
const crossIris = `
  <ellipse rx="13" ry="17" fill="#1a0a18"/>
  <path d="M0,-9 V9 M-7,-1 H7" stroke="#fff" stroke-width="4.500" stroke-linecap="round"/>`;

const MOUTHS = {
  smile: `<path d="M-11,-3 C-6,6 6,6 11,-3" fill="none" ${line}/>`,
  open: `<path d="M-13,-5 C-6,-2 6,-2 13,-5 C13,10 7,14 0,14 C-7,14 -13,10 -13,-5Z" fill="${GOO}" ${line}/>`,
  small: `<ellipse cy="2" rx="5" ry="6" fill="${GOO}" ${line}/>`,
  wavy: `<path d="M-13,2 q4,-6 8,0 t8,0 t8,0" fill="none" ${line}/>`,
  wide: `<ellipse cy="1" rx="12" ry="12" fill="${GOO}" ${line}/>`,
};

const MARKUP = `
<g transform="translate(${VIEW.footX},${VIEW.footY})">
  <ellipse id="shadow" rx="62" ry="8" fill="#2a0d22" opacity=".22"/>
  <g id="puddle" opacity="0"><path d="M-46,2 C-50,-8 -20,-10 -4,-8 C14,-13 50,-8 46,2 C40,10 -40,10 -46,2Z" fill="${GOO}"/>
    <path d="M-28,-3 h14 M6,-4 h20" stroke="${HAIR}" stroke-width="3" stroke-linecap="round"/></g>
  <g id="figure">
    <g id="hairBackL" data-part="hair">${mirrored(backHair)}</g>
    <g id="hairBackR" data-part="hair">${backHair}</g>
    <path id="tail" fill="${DRESS}" ${line}/>
    ${leg('L')}${leg('R')}
    <g id="torso" data-part="body">
      <path d="M-22,-86 C-44,-68 -56,-50 -60,-32 q7.500,8 15,1 q7.500,9 15,1 q7.500,9 15,1 q7.500,8 15,0 q7.500,8 15,-1 q7.500,8 15,-1 q7.500,7 15,-1 C56,-50 44,-68 22,-86Z" fill="${LACE}" ${line}/>
      <path d="M-22,-88 C-42,-70 -53,-54 -57,-38 C-20,-28 20,-28 57,-38 C53,-54 42,-70 22,-88Z" fill="${DRESS}" ${line}/>
      <path d="M-24,-66 C-30,-56 -33,-48 -35,-40 M24,-66 C30,-56 33,-48 35,-40 M0,-70 V-37" stroke="${DRESS_LIGHT}" stroke-width="3" stroke-linecap="round"/>
      <path d="M-20,-124 C-29,-108 -26,-94 -22,-84 L22,-84 C26,-94 29,-108 20,-124Z" fill="${DRESS}" ${line}/>
      <path d="M-9,-122 L-8,-86 H8 L9,-122Z" fill="${LACE}"/>
      <path d="M-6,-104 L6,-96 M6,-104 L-6,-96" stroke="${HAIR}" stroke-width="2.500" stroke-linecap="round"/>
      <path d="M-23,-90 H23 V-81 H-23Z" fill="${HAIR_SHADE}" ${line} stroke-width="2.500"/>
      <path d="M-19,-124 q5,9 10,3 q5,8 9,1 q4,7 9,-1 q5,6 10,-3Z" fill="${LACE}" ${line} stroke-width="2"/>
      <path d="M0,-112 C-8,-122 -19,-120 -17,-111 C-19,-102 -8,-102 0,-110 C8,-102 19,-102 17,-111 C19,-120 8,-122 0,-112Z" fill="${HAIR}" ${line} stroke-width="2.500"/>
      <circle cy="-111" r="4" fill="${HAIR_SHADE}" ${line} stroke-width="2"/>
    </g>
    <g id="head" data-part="head">
      <g id="top">
        ${mirrored(horn('hornL', '#f6e3d2', '#d2a99a'))}
        ${horn('hornR', '#54243f', '#a84f7b')}
        <g id="earL">${mirrored(ear)}</g><g id="earR">${ear}</g>
      </g>
      <path d="M-58,-186 C-60,-140 -28,-120 0,-118 C28,-120 60,-140 58,-186 C58,-222 30,-240 0,-240 C-30,-240 -58,-222 -58,-186Z" fill="${SKIN}" ${line}/>
      <path id="green" d="M-56,-186 C-58,-141 -27,-120 0,-120 C27,-120 58,-141 56,-186 C56,-222 30,-239 0,-239 C-30,-239 -56,-222 -56,-186Z" fill="#8fce9a" opacity="0"/>
      <g id="face">
        <path id="gloom" d="M-54,-190 C-54,-222 54,-222 54,-190 L50,-164 H-50Z" fill="#3a1430" opacity="0"/>
        <g id="blush" fill="#ff7fa9"><ellipse cx="-38" cy="-147" rx="11" ry="6"/><ellipse cx="38" cy="-147" rx="11" ry="6"/></g>
        
        ${eye('L', -26, crossIris)}${eye('R', 26, pinkIris)}
        <g transform="translate(0,-139)">
          ${Object.entries(MOUTHS).map(([k, m]) => `<g id="mouth-${k}">${m}</g>`).join('')}
          <path id="drip" d="M7,2 C5,10 5,16 8,17 C12,16 11,9 9,1Z" fill="${GOO}"/>
        </g>
      </g>
      <g id="bangs">
        ${mirrored(sideLock)}${sideLock}
        <path d="M-68,-160 C-82,-226 -46,-260 0,-260 C46,-260 82,-226 68,-160 C62,-170 57,-184 53,-198 C49,-190 42,-184 34,-181 C35,-190 31,-200 26,-208 C20,-195 10,-186 -2,-182 C-1,-191 -4,-200 -8,-207 C-14,-194 -24,-185 -36,-181 C-35,-189 -38,-196 -42,-203 C-47,-188 -57,-172 -68,-160Z" fill="${HAIR}" ${line}/>
        <path d="M-42,-232 C-24,-246 18,-248 38,-234" fill="none" stroke="${HAIR_LIGHT}" stroke-width="7" stroke-linecap="round"/>
        <path d="M-6,-260 C-10,-276 6,-284 14,-276 C8,-274 6,-268 8,-260" fill="${HAIR}" ${line}/>
      </g>
    </g>
    ${arm('L', `<path d="M-4,-1 L4,-1 L0,5Z" transform="translate(0,29)" fill="${GOO}"/><path d="M-5,28 H5 M-3,28 l1.500,3 l1.500,-3 l1.500,3 l1.500,-3" stroke="#fff" stroke-width="1.200" fill="${GOO}"/>`)}
    ${arm('R', `<ellipse cy="30" rx="4.500" ry="3" fill="#fff" stroke="${INK}" stroke-width="1.500"/><circle cy="30" r="2" fill="#ff4f9e"/>`)}
  </g>
  <g id="fx"></g>
</g>`;

const FLOAT_PARTS = {
  L: { arm: [-25, -112], leg: [-15, -48] },
  R: { arm: [25, -112], leg: [15, -48] },
};

export const REST = {
  lift: 0, lean: 0, squash: 0, headTilt: 0, headY: 0, faceX: 0, faceY: 0, lookX: 0, lookY: 0,
  armL: 14, armR: -14, foreL: 6, foreR: -6, legL: 0, legR: 0, legLY: 0, legRY: 0, legScale: 1,
  lid: 0, blush: 0.55, green: 0, gloom: 0, hair: 0, pivotY: 0, shadow: 1, puddle: 0,
};

const TAIL_POINTS = 12;

export function createCharacter(svg) {
  svg.setAttribute('viewBox', `0 0 ${VIEW.w} ${VIEW.h}`);
  svg.innerHTML = MARKUP;
  const el = {};
  for (const node of svg.querySelectorAll('[id]')) el[node.id] = node;

  const now = { ...REST };
  const hair = { angle: 0, speed: 0 };
  let clock = 0;
  let legsFront = false;

  const show = (node, on) => { node.style.display = on ? '' : 'none'; };
  const move = (node, x, y, angle = 0, rest = '') => {
    node.setAttribute('transform', `translate(${x.toFixed(2)},${y.toFixed(2)}) rotate(${angle.toFixed(2)})${rest}`);
  };
  const turn = (node, angle, x, y) => node.setAttribute('transform', `rotate(${angle.toFixed(2)},${x},${y})`);

  // pose: target values (see REST), eyes: open|happy|shut|dizzy, mouth: a key of MOUTHS
  function update(pose, dt) {
    clock += dt;
    const ease = 1 - Math.exp(-dt * (pose.speed ?? 14));
    for (const key in REST) now[key] += ((pose[key] ?? REST[key]) - now[key]) * ease;

    // Hair lags behind the body like a soft spring.
    hair.speed += ((now.hair - now.lean * 0.6 - hair.angle) * 60 - hair.speed * 7) * dt;
    hair.angle += hair.speed * dt;
    const h = Math.max(-24, Math.min(24, hair.angle));
    const breeze = Math.sin(clock * 1.7) * 1.2;

    const sx = 1 + now.squash * 0.6;
    const sy = 1 - now.squash;
    el.figure.setAttribute('transform',
      `translate(0,${(-now.lift).toFixed(2)}) rotate(${now.lean.toFixed(2)},0,${now.pivotY.toFixed(1)}) scale(${sx.toFixed(3)},${sy.toFixed(3)})`);
    el.shadow.setAttribute('opacity', (0.22 * Math.max(0, now.shadow)).toFixed(3));
    el.puddle.setAttribute('opacity', now.puddle.toFixed(2));

    turn(el.hairBackL, h + breeze, -20, -190);
    turn(el.hairBackR, h - breeze, 20, -190);
    turn(el.earL, h * 0.5 + breeze, -48, -232);
    turn(el.earR, h * 0.5 - breeze, 48, -232);
    el.head.setAttribute('transform', `translate(0,${now.headY.toFixed(2)}) rotate(${now.headTilt.toFixed(2)},0,-122)`);
    // Face, hair and horns slide by different amounts, which reads as turning the head.
    move(el.face, now.faceX, now.faceY);
    move(el.bangs, now.faceX * 0.45, now.faceY * 0.3);
    move(el.top, -now.faceX * 0.3, 0);

    for (const side of ['L', 'R']) {
      const { arm: a, leg: l } = FLOAT_PARTS[side];
      move(el[`arm${side}`], a[0], a[1], now[`arm${side}`]);
      move(el[`fore${side}`], 0, 23, now[`fore${side}`]);
      move(el[`leg${side}`], l[0], l[1] - now[`leg${side}Y`], now[`leg${side}`], ` scale(1,${now.legScale.toFixed(3)})`);
      move(el[`iris${side}`], now.lookX, now.lookY);
      const lid = Math.max(0, Math.min(1, pose.blink ? 1 : now.lid)) * 30;
      move(el[`lid${side}`], 0, lid);
      move(el[`lash${side}`], 0, lid * 0.75);
      for (const kind of ['open', 'happy', 'shut', 'dizzy']) show(el[kind + side], (pose.eyes ?? 'open') === kind);
      show(el[`palm${side}`], Math.abs(now[`arm${side}`]) > 80);
    }
    for (const kind in MOUTHS) show(el[`mouth-${kind}`], (pose.mouth ?? 'smile') === kind);
    show(el.drip, pose.drip);
    show(el.glass, pose.glass);
    show(el.liquor, pose.glass);
    if (pose.liquor) el.liquor.setAttribute('fill', pose.liquor);

    // Sitting, her legs point at the viewer and so lie over the skirt.
    if (legsFront !== Boolean(pose.legsFront)) {
      legsFront = Boolean(pose.legsFront);
      const next = legsFront ? el.head : el.torso;
      next.before(el.legL, el.legR);
    }

    el.blush.setAttribute('opacity', now.blush.toFixed(2));
    el.green.setAttribute('opacity', now.green.toFixed(2));
    el.gloom.setAttribute('opacity', now.gloom.toFixed(2));
    el.tail.setAttribute('d', tailPath());
  }

  function tailPath() {
    const left = [];
    const right = [];
    let x = 30;
    let y = -46;
    let angle = 0.25;
    for (let i = 0; i < TAIL_POINTS; i++) {
      const t = i / (TAIL_POINTS - 1);
      const width = 8 * (1 - t) + 0.8;
      left.push([x + Math.sin(angle) * width, y - Math.cos(angle) * width]);
      right.unshift([x - Math.sin(angle) * width, y + Math.cos(angle) * width]);
      angle += (i < 5 ? -0.3 : 0.24) + Math.sin(clock * 2.2 - i * 0.6) * 0.07 - hair.angle * 0.004;
      x += Math.cos(angle) * 12;
      y += Math.sin(angle) * 12;
    }
    return `M${[...left, ...right].map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' L')}Z`;
  }

  return { el, update, now };
}
