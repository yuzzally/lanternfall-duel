// main.js - boot, input (mouse + keyboard), the turn choreography
// (your plays, the keeper answers, the lanes clash), and the pinned
// screenshot scenes (?shot=cover|title|clash|win|loss).

import { makeCard, FOES } from './cards.js';
import {
  newDuel, playCard, canPlay, aiChoice, resolveLane, endRound,
  duelOutcome, log, laneTotal,
} from './engine.js';
import { paintTable, paintTitle, paintEnd, LAYOUT, handCardX, W, H } from './paint.js';
import { sfx, setMuted, isMuted } from './audio.js';

const canvas = document.getElementById('table');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
let seed = Number(params.get('seed') || 7);
let state = newDuel(seed, 0, 0);
let generation = 0; // cancels stale timers after a restart
const sampleCards = ['ember-titan', 'tide-serpent', 'gale-kite', 'stone-warden', 'mirror-moth'].map(makeCard);

function later(ms, fn) {
  const gen = generation;
  setTimeout(() => { if (gen === generation) fn(); }, ms);
}

function burst(x, y, color, label = '', size = 36) {
  state.fx.push({ kind: 'burst', x, y, color, born: state.now, seed: Math.random() * 6 });
  if (label) state.fx.push({ kind: 'text', x, y: y - 30, color, text: label, size, born: state.now });
  state.fx = state.fx.filter((fx) => state.now - fx.born < 1400);
}

function startDuel(foeIndex, score) {
  generation++;
  state = newDuel(seed, foeIndex, score);
  state.screen = 'play';
  state.banner = '';
  log(state, `${state.foe.name}: "${state.foe.taunt}"`);
  log(state, 'Your turn. Pick a card, then a lane.');
  sfx.turn();
}

function selectCard(index) {
  if (state.screen !== 'play') return;
  const card = state.you.hand[index];
  if (!card) return;
  if (card.cost > state.you.mana) { sfx.denied(); return; }
  state.selected = state.selected === index ? -1 : index;
  sfx.pick();
}

function playSelected(laneIndex) {
  if (state.screen !== 'play' || state.selected < 0) return false;
  if (!canPlay(state, state.selected, laneIndex)) { sfx.denied(); return false; }
  const card = playCard(state, true, state.selected, laneIndex);
  state.selected = -1;
  if (card.kind === 'guard') sfx.guard();
  else if (card.kind === 'draw') sfx.draw();
  else sfx.play();
  burst(LAYOUT.laneX[laneIndex] + LAYOUT.laneW / 2, LAYOUT.laneY + LAYOUT.laneH - 48,
    '#ffd166', `${card.name} ${card.power}`, 26);
  return true;
}

function endTurn() {
  if (state.screen !== 'play') return;
  state.selected = -1;
  state.screen = 'ai';
  state.banner = `${state.foe.name} answers...`;
  sfx.foePlay();
  const step = () => {
    const choice = aiChoice(state);
    if (!choice) { later(550, () => clashLane(0)); return; }
    const card = playCard(state, false, choice.handIndex, choice.laneIndex);
    if (card) {
      sfx.foePlay();
      burst(LAYOUT.laneX[choice.laneIndex] + LAYOUT.laneW / 2, LAYOUT.laneY + 90,
        '#ff8fa3', `${card.name} ${card.power}`, 26);
    }
    later(680, step);
  };
  later(620, step);
}

function clashLane(laneIndex) {
  if (laneIndex >= 3) {
    state.resolvingLane = -1;
    const outcome = duelOutcome(state);
    if (outcome === 'win') {
      state.screen = 'win';
      state.score += 250 + state.you.life * 15;
      sfx.win();
      for (let i = 0; i < 5; i++) {
        later(i * 160, () => burst(340 + i * 150, 240 + (i % 2) * 90, '#ffd166', i === 2 ? 'LANTERN WON' : '', 44));
      }
    } else if (outcome === 'loss') {
      state.screen = 'loss';
      sfx.loss();
    } else {
      endRound(state);
      state.screen = 'play';
      state.banner = '';
      log(state, `Round ${state.round}. Your turn.`);
      sfx.turn();
    }
    return;
  }
  state.screen = 'resolve';
  state.resolvingLane = laneIndex;
  const before = { you: state.you.life, them: state.them.life };
  const report = resolveLane(state, laneIndex);
  const cx = LAYOUT.laneX[laneIndex] + LAYOUT.laneW / 2;
  const cy = LAYOUT.laneY + LAYOUT.laneH / 2;
  if (report.winner === 'you') {
    burst(cx, cy, '#7dff9a', `-${report.damage} ♥`, 42);
    sfx.clash(true);
  } else if (report.winner === 'them') {
    burst(cx, cy, '#ff8fa3', `-${report.damage} ♥`, 42);
    state.shake = 7;
    later(240, () => { state.shake = 0; });
    sfx.clash(false);
    if (state.you.life < before.you) sfx.hurt();
  } else {
    burst(cx, cy, '#a9b4d6', 'TIED', 30);
    sfx.pick();
  }
  void before;
  later(950, () => clashLane(laneIndex + 1));
}

function advance() {
  if (state.screen === 'title') startDuel(0, 0);
  else if (state.screen === 'win') {
    if (state.foeIndex >= FOES.length - 1) { seed += 1; startDuel(0, 0); }
    else startDuel(state.foeIndex + 1, state.score);
  } else if (state.screen === 'loss') startDuel(state.foeIndex, state.score);
}

// ---- pointer input ----
function toGame(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (W / rect.width),
    y: (event.clientY - rect.top) * (H / rect.height),
  };
}
function inRect(p, r) { return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h; }

canvas.addEventListener('mousemove', (event) => {
  const p = toGame(event);
  state.hover = -1;
  state.hoverLane = -1;
  state.you.hand.forEach((card, i) => {
    const x = handCardX(state, i);
    if (p.x >= x && p.x <= x + LAYOUT.cardW && p.y >= LAYOUT.handY - 30 && p.y <= LAYOUT.handY + LAYOUT.cardH) state.hover = i;
  });
  LAYOUT.laneX.forEach((x, i) => {
    if (p.x >= x && p.x <= x + LAYOUT.laneW && p.y >= LAYOUT.laneY && p.y <= LAYOUT.laneY + LAYOUT.laneH) state.hoverLane = i;
  });
});

canvas.addEventListener('click', (event) => {
  const p = toGame(event);
  if (state.screen === 'title') { if (inRect(p, LAYOUT.startBtn)) advance(); return; }
  if (state.screen === 'win' || state.screen === 'loss') { if (inRect(p, LAYOUT.nextBtn)) advance(); return; }
  if (state.screen !== 'play') return;
  if (inRect(p, LAYOUT.endTurn)) { endTurn(); return; }
  for (let i = 0; i < 3; i++) {
    const x = LAYOUT.laneX[i];
    if (p.x >= x && p.x <= x + LAYOUT.laneW && p.y >= LAYOUT.laneY && p.y <= LAYOUT.laneY + LAYOUT.laneH) {
      if (state.selected >= 0) playSelected(i);
      return;
    }
  }
  state.you.hand.forEach((card, i) => {
    const x = handCardX(state, i);
    if (p.x >= x && p.x <= x + LAYOUT.cardW && p.y >= LAYOUT.handY - 30 && p.y <= LAYOUT.handY + LAYOUT.cardH) selectCard(i);
  });
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'm') { state.muted = !isMuted(); setMuted(state.muted); return; }
  if (key === 'r' && state.screen !== 'title') { startDuel(state.foeIndex, state.score); return; }
  if (state.screen === 'title' || state.screen === 'win' || state.screen === 'loss') {
    if (key === 'enter' || key === ' ') advance();
    return;
  }
  if (state.screen !== 'play') return;
  if (key >= '1' && key <= '7') selectCard(Number(key) - 1);
  else if (key === 'q') playSelected(0);
  else if (key === 'w') playSelected(1);
  else if (key === 'e') playSelected(2);
  else if (key === 'enter' || key === ' ') endTurn();
  else if (key === 'escape') state.selected = -1;
  else if (key === 'arrowright' || key === 'arrowleft') {
    const dir = key === 'arrowright' ? 1 : -1;
    const n = state.you.hand.length;
    if (n) selectCard(((state.selected < 0 ? 0 : state.selected + dir) + n) % n);
  }
});

// ---- pinned screenshot scenes: real states, dealt by the engine ----
function pinScene(name) {
  const put = (lane, mine, keys) => {
    const row = mine ? state.lanes[lane].mine : state.lanes[lane].theirs;
    keys.forEach((k) => { const c = makeCard(k); c.born = -10000; row.push(c); });
  };
  const setHand = (who, keys) => {
    who.hand = keys.map((k) => { const c = makeCard(k); c.born = -10000; return c; });
  };
  if (name === 'title') { state.screen = 'title'; return; }
  if (name === 'cover' || name === 'clash') {
    state = newDuel(11, 1, 340);
    state.screen = name === 'cover' ? 'play' : 'resolve';
    state.round = 4;
    state.you.life = 14; state.you.shield = 4; state.you.mana = 3; state.you.maxMana = 4;
    state.them.life = 11; state.them.shield = 0;
    put(0, true, ['ember-hound', 'lantern-guard']);
    put(0, false, ['gale-kite']);
    put(1, true, ['tide-serpent']);
    put(1, false, ['ember-titan', 'second-wind']);
    put(2, true, ['surge-sigil', 'gale-spark']);
    put(2, false, ['stone-warden']);
    setHand(state.you, ['ember-titan', 'tide-ward', 'mirror-moth', 'stone-spark', 'gale-titan']);
    setHand(state.them, ['stone-titan', 'tide-spark', 'ember-spark', 'river-letter', 'gale-spark']);
    state.selected = name === 'cover' ? 0 : -1;
    state.hoverLane = name === 'cover' ? 0 : 1;
    state.log = [
      'SISTER BRINE: "The river keeps what it is owed."',
      'You play Cinder Hound (4) in EMBER LANE.',
      'SISTER BRINE plays Kiln Titan (7) in TIDE LANE.',
      'You gain 4 shield.',
      'Round 4. Your turn.',
    ];
    state.intent = 'SISTER BRINE eyes the TIDE LANE with a STONE card.';
    if (name === 'clash') {
      state.resolvingLane = 1;
      state.banner = 'THE LANES CLASH!';
      state.lastClash = { lane: 1, mine: laneTotal(state, 1, true), theirs: laneTotal(state, 1, false), damage: 5, winner: 'them' };
      const fxNow = performance.now();
      state.fx = [
        { kind: 'burst', x: 730, y: 326, color: '#ff8fa3', born: fxNow - 60, seed: 1.2 },
        { kind: 'burst', x: 388, y: 326, color: '#7dff9a', born: fxNow - 60, seed: 3.4 },
        { kind: 'burst', x: 1072, y: 326, color: '#ffd166', born: fxNow - 60, seed: 5.1 },
      ];
      // keep the burst alive for the screenshot frame
      setInterval(() => { for (const fx of state.fx) fx.born = performance.now() - 200; }, 400);
    }
    return;
  }
  if (name === 'win' || name === 'loss') {
    state = newDuel(5, name === 'win' ? 2 : 1, name === 'win' ? 1180 : 420);
    state.round = name === 'win' ? 7 : 6;
    state.you.life = name === 'win' ? 9 : 0;
    state.them.life = name === 'win' ? 0 : 6;
    put(0, true, ['ember-titan']);
    put(1, true, ['tide-serpent', 'surge-sigil']);
    put(2, false, ['stone-warden']);
    setHand(state.you, ['gale-kite', 'lantern-guard', 'tide-spark']);
    setHand(state.them, ['ember-spark', 'gale-spark']);
    state.screen = name;
    state.log = [name === 'win' ? 'The last lantern is lit.' : 'The light fades...'];
  }
}
if (shot) pinScene(shot);

// ---- render loop ----
function frame(now) {
  state.now = now;
  if (state.screen === 'title') paintTitle(ctx, state, now, sampleCards);
  else if (state.screen === 'win') paintEnd(ctx, state, now, true);
  else if (state.screen === 'loss') paintEnd(ctx, state, now, false);
  else paintTable(ctx, state, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Hooks for headless playtests (also handy in devtools).
window.__game = {
  get state() { return state; },
  start: () => advance(),
  select: selectCard,
  play: playSelected,
  endTurn,
  restart: () => startDuel(state.foeIndex, state.score),
  pin: pinScene,
  laneTotal: (i, mine) => laneTotal(state, i, mine),
};
