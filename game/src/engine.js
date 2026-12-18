// engine.js - duel state, the clash maths, and the keeper AI.
// Pure rules: no drawing, no sound. main.js feeds it clicks and keys,
// paint.js reads the state it leaves behind.

import { SUITS, LANES, FOES, buildDeck, mulberry } from './cards.js';

export const PLAYER_LIFE = 20;
export const HAND_LIMIT = 7;
export const LANE_LIMIT = 3;

export function newDuel(seed = 1, foeIndex = 0, score = 0) {
  const rng = mulberry(seed * 7919 + foeIndex * 104729 + 13);
  const foe = FOES[foeIndex];
  const state = {
    screen: 'title', // title | play | ai | resolve | win | loss
    seed, foeIndex, foe, score,
    round: 1,
    banner: '',
    log: [],
    fx: [], // {x,y,text,color,born,kind} floating combat text and bursts
    shake: 0,
    selected: -1, // index into player hand
    hover: -1,
    hoverLane: -1,
    resolvingLane: -1,
    lastClash: null, // {lane, mine, theirs, damage, winner}
    intent: '',
    muted: false,
    you: side(PLAYER_LIFE, buildDeck(rng, foeIndex, false)),
    them: side(foe.life, buildDeck(rng, foeIndex, true)),
    lanes: LANES.map(() => ({ mine: [], theirs: [] })),
    rng,
  };
  draw(state, state.you, 5);
  draw(state, state.them, 5);
  state.you.mana = state.you.maxMana = manaForRound(1);
  state.them.mana = state.them.maxMana = manaForRound(1);
  planIntent(state);
  return state;
}

function side(life, deck) {
  return { life, maxLife: life, shield: 0, mana: 3, maxMana: 3, deck, hand: [], discard: [] };
}

export function manaForRound(round) {
  return Math.min(3 + Math.floor((round - 1) / 2), 6);
}

export function draw(state, who, count) {
  for (let i = 0; i < count; i++) {
    if (who.hand.length >= HAND_LIMIT) return;
    if (who.deck.length === 0) {
      who.deck = who.discard.splice(0).sort(() => state.rng() - 0.5);
      if (who.deck.length === 0) return;
    }
    const card = who.deck.pop();
    card.born = state.now || 0;
    who.hand.push(card);
  }
}

export function log(state, line) {
  state.log.push(line);
  if (state.log.length > 7) state.log.shift();
}

// Effective power of one card where it stands: base, +1 in its home lane,
// +2 when it clashes with a suit it beats across the lane.
export function cardPower(state, laneIndex, card, mine) {
  let power = card.power;
  if (LANES[laneIndex].suit === card.suit) power += 1;
  const across = mine ? state.lanes[laneIndex].theirs : state.lanes[laneIndex].mine;
  if (card.kind === 'mirror' && across.length) {
    power = Math.max(power, ...across.map((c) => c.power));
  }
  if (across.some((c) => SUITS[card.suit].beats === c.suit)) power += 2;
  return power;
}

export function laneTotal(state, laneIndex, mine) {
  const cards = mine ? state.lanes[laneIndex].mine : state.lanes[laneIndex].theirs;
  let total = cards.reduce((sum, c) => sum + cardPower(state, laneIndex, c, mine), 0);
  total += cards.filter((c) => c.kind === 'surge').length * 3;
  return total;
}

export function canPlay(state, handIndex, laneIndex) {
  const card = state.you.hand[handIndex];
  if (!card || state.screen !== 'play') return false;
  if (card.cost > state.you.mana) return false;
  if (state.lanes[laneIndex].mine.length >= LANE_LIMIT) return false;
  return true;
}

// Play a card from a hand into a lane. Returns the card, or null.
export function playCard(state, mine, handIndex, laneIndex) {
  const who = mine ? state.you : state.them;
  const card = who.hand[handIndex];
  if (!card || card.cost > who.mana) return null;
  const row = mine ? state.lanes[laneIndex].mine : state.lanes[laneIndex].theirs;
  if (row.length >= LANE_LIMIT) return null;
  who.hand.splice(handIndex, 1);
  who.mana -= card.cost;
  card.born = state.now || 0;
  row.push(card);
  if (card.kind === 'guard') {
    const gain = card.key === 'tide-ward' ? 6 : 4;
    who.shield += gain;
    log(state, `${mine ? 'You' : state.foe.name} gain ${gain} shield.`);
  }
  if (card.kind === 'draw') draw(state, who, 2);
  log(state, `${mine ? 'You play' : state.foe.name + ' plays'} ${card.name} (${card.power}) in ${LANES[laneIndex].name}.`);
  return card;
}

// The keeper telegraphs its plan before your turn, so its choices can be
// read and countered: the lane its strongest affordable card wants.
export function planIntent(state) {
  const affordable = state.them.hand.filter((c) => c.cost <= manaForRound(state.round));
  if (!affordable.length) { state.intent = `${state.foe.name} is holding back...`; return; }
  const best = affordable.reduce((a, b) => (b.power > a.power ? b : a));
  const home = LANES.findIndex((l) => l.suit === best.suit);
  const laneName = LANES[home >= 0 ? home : 1].name;
  state.intent = `${state.foe.name} eyes the ${laneName} with a ${SUITS[best.suit].name} card.`;
}

// One AI placement, chosen greedily with a skill-based chance to blunder.
// Returns {handIndex, laneIndex} or null when the keeper is done.
export function aiChoice(state) {
  const who = state.them;
  let best = null;
  who.hand.forEach((card, handIndex) => {
    if (card.cost > who.mana) return;
    for (let lane = 0; lane < 3; lane++) {
      if (state.lanes[lane].theirs.length >= LANE_LIMIT) continue;
      // Score the placement: raw power, home lane, clash bonus, lane swing.
      let value = card.power * 2 - card.cost;
      if (LANES[lane].suit === card.suit) value += 2;
      const across = state.lanes[lane].mine;
      if (across.some((c) => SUITS[card.suit].beats === c.suit)) value += 4;
      if (card.kind === 'surge') value += state.lanes[lane].theirs.length * 2;
      if (card.kind === 'guard') value += who.life <= 8 ? 5 : 2;
      if (card.kind === 'draw') value += 3;
      const swing = laneTotal(state, lane, false) - laneTotal(state, lane, true);
      if (swing < 0 && swing + card.power >= 0) value += 3; // flip a losing lane
      value += state.rng() * (1 - state.foe.skill) * 9; // blunder noise
      if (!best || value > best.value) best = { handIndex, laneIndex: lane, value };
    }
  });
  return best;
}

// Resolve one lane at the clash. The loser of the lane takes the
// difference as damage, shield first. Returns a clash report.
export function resolveLane(state, laneIndex) {
  const mine = laneTotal(state, laneIndex, true);
  const theirs = laneTotal(state, laneIndex, false);
  const report = { lane: laneIndex, mine, theirs, damage: 0, winner: 'tie' };
  if (mine > theirs) {
    report.winner = 'you';
    report.damage = dealDamage(state.them, mine - theirs);
    state.score += (mine - theirs) * 10;
    log(state, `${LANES[laneIndex].name}: you ${mine} vs ${theirs}. ${state.foe.name} takes ${report.damage}.`);
  } else if (theirs > mine) {
    report.winner = 'them';
    report.damage = dealDamage(state.you, theirs - mine);
    log(state, `${LANES[laneIndex].name}: you ${mine} vs ${theirs}. You take ${report.damage}.`);
  } else {
    log(state, `${LANES[laneIndex].name}: ${mine} vs ${theirs}. The lanterns hold.`);
  }
  state.lastClash = report;
  return report;
}

function dealDamage(who, amount) {
  const blocked = Math.min(who.shield, amount);
  who.shield -= blocked;
  const through = amount - blocked;
  who.life = Math.max(0, who.life - through);
  return through;
}

// After all three lanes clash: sweep the table, refill, next round.
export function endRound(state) {
  for (const lane of state.lanes) {
    state.you.discard.push(...lane.mine.splice(0));
    state.them.discard.push(...lane.theirs.splice(0));
  }
  state.round += 1;
  state.you.mana = state.you.maxMana = manaForRound(state.round);
  state.them.mana = state.them.maxMana = manaForRound(state.round);
  draw(state, state.you, Math.max(0, 5 - state.you.hand.length));
  draw(state, state.them, Math.max(0, 5 - state.them.hand.length));
  state.selected = -1;
  planIntent(state);
}

export function duelOutcome(state) {
  if (state.them.life <= 0) return 'win';
  if (state.you.life <= 0) return 'loss';
  return null;
}
