import test from 'node:test';
import assert from 'node:assert/strict';
import { FarkleGame } from '../games/farkle/core.mjs';

function cpuTurn(...rolls) {
  const dice = rolls.flat();
  const game = new FarkleGame({ random: () => {
    assert.ok(dice.length, 'Unexpected extra roll');
    return (dice.shift() - 0.5) / 6;
  } });
  game.current = 1;
  game.startTurn();
  return game;
}

const fresh = [1, 2, 2, 3, 4, 6];

for (const [rolls, points] of [
  [[[2, 2, 2, 3, 3, 3]], 500],
  [[[1, 2, 2, 3, 4, 6], [2, 3, 4, 5, 6]], 850],
  [[[1, 1, 2, 3, 4, 6], [2, 2, 2, 5]], 450],
  [[[2, 2, 2, 3, 4, 6], [3, 3, 3]], 500],
]) {
  test(`CPU rolls hot dice after scoring all ${rolls.at(-1).length} remaining dice`, () => {
    const game = cpuTurn(...rolls, fresh);
    for (let i = 1; i < rolls.length; i++) game.cpuStep();
    const { remaining, bank } = game.cpuDecision();
    assert.equal(remaining, 0);
    assert.equal(bank, false);
    game.cpuStep();
    assert.deepEqual(game.roll, fresh);
    assert.equal(game.remaining, 6);
    assert.equal(game.turnScore, points);
    assert.equal(game.totals[1], 0);
    assert.match(game.message, /^Hot dice!/);
  });
}

test('CPU banks a winning score even if hot dice are available', () => {
  const game = cpuTurn([2, 2, 2, 3, 3, 3]);
  game.totals[1] = 500;
  game.cpuStep();
  assert.equal(game.winner, 1);
});

test('CPU still banks at 1,000 points even below the winning score', () => {
  const game = cpuTurn([4, 4, 4, 6, 6, 6]);
  game.target = 10000;
  game.cpuStep();
  assert.equal(game.totals[1], 1000);
  assert.equal(game.phase, 'ended');
});

test('CPU still banks with one or two dice left', () => {
  for (const roll of [[2, 2, 2, 1, 5, 6], [2, 2, 2, 1, 4, 6]]) {
    assert.equal(cpuTurn(roll).cpuDecision().bank, true);
  }
});
