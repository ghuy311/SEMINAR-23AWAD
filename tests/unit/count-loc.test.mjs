import test from 'node:test';
import assert from 'node:assert/strict';
import { countLoc } from '../../scripts/lib/count-loc.mjs';

test('blank lines and line comments are not counted', () => {
  assert.equal(countLoc('// a\n\nconst a = 1;\n   // b\nconst b = 2;\n'), 2);
});
test('block comments, single and multi line', () => {
  assert.equal(countLoc('/* x */\nconst a = 1; /* y */\n/*\n z\n*/\nconst b = 2;'), 2);
});
test('code followed by a trailing comment counts once', () => {
  assert.equal(countLoc('const a = 1; // note'), 1);
});
test('comment markers inside strings are code', () => {
  assert.equal(countLoc('const u = "http://x"; \nconst v = \'/* not a comment */\';'), 2);
});
test('template literals with ${} and nested braces', () => {
  const src = 'const t = `a ${ {x: 1}.x } // still string\n  b ${ `n${1}` } /* also */`;\nconst z = 1;';
  assert.equal(countLoc(src), 3);
});
test('regex literals containing quotes or slashes', () => {
  assert.equal(countLoc("const r = /['\"]\\/\\/x/g;\n// c\nconst s = 1;"), 2);
});
test('division is not mistaken for a regex', () => {
  assert.equal(countLoc('const a = b / c; // d\nconst e = f / g;'), 2);
});
test('empty source is 0', () => {
  assert.equal(countLoc(''), 0);
});
