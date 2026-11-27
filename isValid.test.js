'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { isValid } = require('./isValid');

const cases = [
    ['', true], ['()', true], ['()[]{}', true], ['{[]}', true],
    ['([{}])', true], ['(]', false], ['([)]', false], ['(', false],
    [')', false], ['(()', false], ['())', false], ['}{', false],
    ['abc', false], ['('.repeat(5000) + ')'.repeat(5000), true],
    ['('.repeat(10000), false]
];

for (const [input, expected] of cases) {
    const label = input.length > 30 ? `строка длиной ${input.length} (${expected})` : JSON.stringify(input);
    test(label, () => assert.equal(isValid(input), expected));
}
