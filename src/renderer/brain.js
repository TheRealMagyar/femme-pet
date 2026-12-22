// Behaviour and movement of the pet. No DOM in here, so it can be tested with plain Node.
// Positions are screen pixels; (x, y) is the point between the feet.

const GRAVITY = 2600;
const WALK_SPEED = 55;
const BOUNCE = 0.35;
const HARD_LANDING = 1300;
const REFLUX_AT = 90;
const SOBER_PER_SECOND = 100 / (30 * 60);
const SLEEP_AFTER = 6 * 60;
const JEALOUS_AFTER = 2.5 * 60;
// Things she does by herself, with their length in seconds. The second group needs a few drinks first.
const SOBER_ANTICS = {
  giggle: 3.2, beckon: 3.2, heart: 3.2, swirl: 3.2, creepy: 3.2, jelly: 3.2, peace: 3.2, dreamy: 3.2, puffed: 3.2, tiptoe: 3.2,
  fingerguns: 3, rally: 3.4, wheee: 3.2, ponder: 4, smug: 3.6, shocked: 2.6,
};
const DRUNK_ANTICS = { flop: 6, slump: 6, blob: 3.4, cackle: 3.6, closeup: 3 };
export const ANTICS = { ...SOBER_ANTICS, ...DRUNK_ANTICS };
const TIPSY = 35;
const REFLUXES = ['arc', 'column', 'slam'];

export const DRINKS = {
  hellmouth: { name: 'Hellmouth', strength: 8, color: '#ff8a5c' },
  hellquila: { name: 'Hellquila', strength: 16, color: '#ff4f94' },
  hellspirytus: { name: 'Hellspirytus', strength: 32, color: '#b06bff' },
  water: { name: 'Water', strength: -20, color: '#8fd8ff' },
};

export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

export class Brain {
  constructor({ random = Math.random, emit = () => {} } = {}) {
    this.random = random;
    this.emit = emit;
    this.displays = [{ x: 0, y: 0, width: 1280, height: 720 }];
    this.scale = 1;
    this.x = 640;
    this.y = 0;
    this.vx = 0;
    this.vy = 0;
    this.dir = 1;
    this.drunk = 0;
    this.drink = 'hellquila';
    this.queue = 0;
    this.music = false;
    this.ignored = 0;
    this.jealousTold = false;
    this.nextHiccup = 8;
    this.nextTalk = 25;
    this.set('fall');
  }

  set(state, duration = Infinity) {
    this.state = state;
    this.time = 0;
    this.duration = duration;
  }

  between(lo, hi) { return lo + this.random() * (hi - lo); }

  // The display under the pet, or the closest one if it is outside all of them.
  display(x = this.x, y = this.y) {
    const distance = (d) => Math.hypot(
      x - clamp(x, d.x, d.x + d.width),
      y - clamp(y, d.y, d.y + d.height),
    );
    return this.displays.reduce((best, d) => (distance(d) < distance(best) ? d : best));
  }

  floor() {
    const d = this.display(this.x, this.y - 1);
    return d.y + d.height;
  }

  setDisplays(displays) {
    if (!displays.length) return;
    this.displays = displays;
    if (this.state !== 'held') this.settle();
  }

  // After a display or size change: get back inside, then drop to the new floor.
  settle() {
    const d = this.display();
    const margin = this.margin();
    this.x = clamp(this.x, d.x + margin, d.x + d.width - margin);
    if (this.y > this.floor()) this.y = this.floor();
    else if (this.y < this.floor()) this.set('fall');
  }

  margin() { return 90 * this.scale; }

  touched() {
    this.ignored = 0;
    this.jealousTold = false;
  }

  grab() {
    this.touched();
    this.vx = this.vy = 0;
    this.queue = 0;
    this.set('held');
    this.emit('grab');
  }

  drag(x, y, vx, vy) {
    if (this.state !== 'held') return;
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
  }

  release() {
    if (this.state !== 'held') return;
    this.vx = clamp(this.vx, -2200, 2200);
    this.vy = clamp(this.vy, -2200, 2200);
    this.set('fall');
    if (Math.hypot(this.vx, this.vy) > 900) this.emit('thrown');
  }

  // Airborne and mid-reflux are the moments when a request has to wait.
  get busy() { return ['held', 'fall', 'reflux', 'queasy'].includes(this.state); }

  act(action, value) {
    this.touched();
    if (this.busy) return false;
    switch (action) {
      case 'drink':
        if (!DRINKS[value]) return false;
        // Offered mid-gulp, the next glass simply waits its turn.
        if (this.state === 'drink') {
          this.queue = Math.min(9, this.queue + 1);
          this.nextDrink = value;
          return true;
        }
        this.swallow(value);
        return true;
      case 'rush':
        this.queue = 4;
        this.nextDrink = this.drink === 'water' ? 'hellquila' : this.drink;
        this.swallow(this.nextDrink);
        return true;
      case 'pet':
        if (this.state === 'petted') this.duration = this.time + 1.6;
        else this.set('petted', 1.8);
        break;
      // Something interesting is held out to her: stop and look.
      case 'attend':
        if (!['drink', 'dance'].includes(this.state)) this.set('idle', 12);
        break;
      case 'poke': this.set('poked', 0.9); break;
      case 'sit': this.set('sit', this.between(40, 90)); break;
      case 'sleep': this.set('sleep'); break;
      case 'show':
        if (!ANTICS[value]) return false;
        this.perform(value);
        return true;
      case 'come':
        this.target = value;
        this.set('walk', 30);
        break;
      default: return false;
    }
    this.emit(action);
    return true;
  }

  perform(antic) {
    this.set(antic, ANTICS[antic]);
    this.emit(antic);
  }

  pick(list) { return list[Math.floor(this.random() * list.length)]; }

  swallow(drink) {
    this.drink = drink;
    this.set('drink', this.queue ? 1.5 : 2.6);
    this.emit('drink', drink);
  }

  setMusic(on) {
    this.music = on;
    if (on && !this.busy && this.state !== 'drink') {
      this.touched();
      this.set('dance');
      this.emit('dance');
    } else if (!on && this.state === 'dance') this.set('idle', 2);
  }

  step(dt) {
    this.time += dt;
    if (this.state !== 'held') this.ignored += dt;
    this.drunk = clamp(this.drunk - SOBER_PER_SECOND * dt, 0, 100);

    if (this.state === 'fall') this.fall(dt);
    else if (this.state === 'walk') this.walk(dt);
    if (this.time >= this.duration) this.finish();
    this.idleTalk(dt);
  }

  fall(dt) {
    this.vy += GRAVITY * dt;
    let x = this.x + this.vx * dt;
    const y = this.y + this.vy * dt;

    // Side walls exist only where no other display continues.
    const d = this.display();
    const margin = this.margin();
    const edge = this.vx > 0 ? d.x + d.width : d.x;
    const wall = edge - Math.sign(this.vx) * margin;
    const beyond = edge + Math.sign(this.vx);
    const open = this.displays.some((o) => o !== d
      && beyond >= o.x && beyond <= o.x + o.width && this.y >= o.y && this.y <= o.y + o.height);
    if (!open && this.vx !== 0 && (x - wall) * Math.sign(this.vx) > 0) {
      x = wall;
      this.vx *= -0.5;
      this.emit('bump');
    }
    this.x = x;

    const floor = this.floor();
    if (y < floor) {
      this.y = y;
      return;
    }
    this.y = floor;
    const impact = this.vy;
    this.emit('land', impact);
    if (impact > 420) {
      this.vy = -impact * BOUNCE;
      this.vx *= 0.6;
      this.hardest = Math.max(this.hardest || 0, impact);
      return;
    }
    this.vx = this.vy = 0;
    const hard = this.hardest > HARD_LANDING;
    this.hardest = 0;
    if (hard) {
      this.set('dizzy', 3);
      this.emit('dizzy');
    } else this.set('idle', this.music ? 0.4 : this.between(1.5, 4));
  }

  walk(dt) {
    if (this.target !== undefined) {
      const gap = this.target - this.x;
      if (Math.abs(gap) < 8) {
        this.target = undefined;
        this.set('idle', 4);
        return;
      }
      this.dir = Math.sign(gap);
    }
    const hurry = this.target !== undefined ? 2.4 : 1;
    // The drunker she is, the more her pace staggers.
    const stagger = 1 + (this.drunk / 100) * 0.9 * Math.sin(this.time * 2.3);
    this.x += this.dir * WALK_SPEED * this.scale * hurry * stagger * dt;

    const d = this.display();
    const margin = this.margin();
    const lo = d.x + margin;
    const hi = d.x + d.width - margin;
    if (this.x < lo || this.x > hi) {
      this.x = clamp(this.x, lo, hi);
      this.dir *= -1;
      if (this.target !== undefined) {
        this.target = undefined;
        this.set('idle', 3);
      }
    }
    this.y = this.floor();
  }

  finish() {
    switch (this.state) {
      case 'drink':
        this.drunk = clamp(this.drunk + DRINKS[this.drink].strength, 0, 100);
        if (this.drunk >= REFLUX_AT) {
          this.queue = 0;
          this.set('queasy', 1.8);
          this.emit('queasy');
        } else if (this.queue > 0) {
          this.queue -= 1;
          this.swallow(this.nextDrink);
        } else {
          this.set('savour', 1.8);
          this.emit('drank', this.drink);
        }
        return;
      case 'queasy':
        this.style = this.pick(REFLUXES);
        this.set('reflux', 3);
        this.emit('reflux');
        return;
      case 'reflux':
        this.drunk = clamp(this.drunk - 60, 0, 100);
        this.set('sit', 5);
        this.emit('relieved');
        return;
      default:
        this.target = undefined;
        this.choose();
    }
  }

  choose() {
    if (this.music) {
      this.set('dance');
      return;
    }
    if (this.ignored > SLEEP_AFTER) {
      this.set('sleep');
      return;
    }
    const roll = this.random();
    if (roll < 0.35) {
      this.dir = this.random() < 0.5 ? -1 : 1;
      this.set('walk', this.between(3, 9));
    } else if (roll < 0.47) this.set('sit', this.between(8, 20));
    else if (roll < 0.75) {
      // Drunk, she picks from both groups evenly.
      const wild = this.drunk > TIPSY && this.random() < 0.5;
      this.perform(this.pick(Object.keys(wild ? DRUNK_ANTICS : SOBER_ANTICS)));
    } else this.set('idle', this.between(3, 7));
  }

  idleTalk(dt) {
    if (!['idle', 'walk', 'sit', 'dance'].includes(this.state) && !ANTICS[this.state]) return;
    if (this.state !== 'dance' && this.ignored > JEALOUS_AFTER && !this.jealousTold) {
      this.jealousTold = true;
      this.set('jealous', 5);
      this.emit('jealous');
      return;
    }
    this.nextTalk -= dt;
    if (this.nextTalk <= 0) {
      this.nextTalk = this.between(30, 70);
      this.emit('chat');
    }
    if (this.drunk < 25) return;
    this.nextHiccup -= dt;
    if (this.nextHiccup <= 0) {
      this.nextHiccup = this.between(5, 16) * (1.4 - this.drunk / 100);
      this.emit('hiccup');
    }
  }
}
