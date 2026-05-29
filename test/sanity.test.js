const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function loadGameLogic() {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const m = html.match(/\/\* ===== LOGIC_START ===== \*\/([\s\S]*?)\/\* ===== LOGIC_END ===== \*\//);
  if (!m) throw new Error('Could not find LOGIC block in index.html');
  // Run in THIS realm (not vm.createContext) so returned arrays/objects share the
  // host prototypes — otherwise assert.deepStrictEqual fails cross-realm.
  return vm.runInThisContext('(function(){' + m[1] + '\nreturn GameLogic;})()');
}

const G = loadGameLogic();

test('word bank: six categories of 30 unique words each', () => {
  assert.deepStrictEqual(G.CATEGORY_ORDER, ['animals','foods','places','jobs','sports','objects']);
  for (const key of G.CATEGORY_ORDER) {
    const words = G.WORD_BANK[key];
    assert.strictEqual(words.length, 30, `${key} should have 30 words`);
    assert.strictEqual(new Set(words).size, 30, `${key} words should be unique`);
    assert.ok(G.CATEGORY_LABELS[key], `${key} should have a Farsi label`);
  }
});

test('toPersianDigits / clampSpies / pickStarter basics', () => {
  assert.strictEqual(G.toPersianDigits(2026), '۲۰۲۶');
  assert.strictEqual(G.clampSpies(5, 10), 4);
  assert.strictEqual(G.clampSpies(3, 0), 1);
  assert.strictEqual(G.pickStarter(5, () => 0), 1);
  assert.strictEqual(G.pickStarter(5, () => 0.999), 5);
});

test('pickWord and startRound stay within bounds', () => {
  assert.strictEqual(G.pickWord('animals', () => 0), 'پلنگ');
  assert.ok(G.WORD_BANK.foods.includes(G.pickWord('foods', Math.random)));
  for (let i = 0; i < 100; i++) {
    const r = G.startRound({ players: 7, spies: 9, category: 'all' }); // spies over-max
    assert.strictEqual(r.spyPlayers.length, 6); // clamped to players-1
    assert.strictEqual(new Set(r.spyPlayers).size, 6);
    r.spyPlayers.forEach(n => assert.ok(n >= 1 && n <= 7));
    assert.ok(r.starter >= 1 && r.starter <= 7);
    assert.ok(typeof r.word === 'string' && r.word.length > 0);
  }
});

test('nextAfterConceal advances then ends the loop', () => {
  assert.deepStrictEqual(G.nextAfterConceal({ currentPlayer: 1, players: 3 }), { screen: 'pass', currentPlayer: 2 });
  assert.deepStrictEqual(G.nextAfterConceal({ currentPlayer: 3, players: 3 }), { screen: 'gameStart' });
});
