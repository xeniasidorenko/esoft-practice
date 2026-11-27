'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { deepClone } = require('./deepClone');

test('вложенные объекты и массивы независимы', () => {
    const original = { items: [{ value: 10 }] };
    const copy = deepClone(original);
    assert.deepEqual(copy, original);
    copy.items[0].value = 20;
    assert.equal(original.items[0].value, 10);
    original.items.push(30);
    assert.equal(copy.items.length, 1);
});

test('циклические и общие ссылки сохраняются внутри копии', () => {
    const original = { child: {} };
    original.self = original;
    original.other = original.child;
    original.child.parent = original;
    const copy = deepClone(original);
    assert.notEqual(copy, original);
    assert.equal(copy.self, copy);
    assert.equal(copy.other, copy.child);
    assert.equal(copy.child.parent, copy);
    assert.notEqual(copy.child, original.child);
});

test('Date, Map, Set и RegExp сохраняют данные', () => {
    const key = { id: 1 };
    const original = {
        key,
        date: new Date('2026-01-01'),
        map: new Map([[key, { count: 1 }]]),
        set: new Set([key]),
        regex: /abc/gi
    };
    original.regex.lastIndex = 2;
    const copy = deepClone(original);
    assert.notEqual(copy.date, original.date);
    assert.equal(copy.date.getTime(), original.date.getTime());
    assert.notEqual(copy.map, original.map);
    assert.equal(copy.map.has(copy.key), true);
    assert.equal(copy.set.has(copy.key), true);
    assert.notEqual(copy.set, original.set);
    copy.map.get(copy.key).count = 9;
    assert.equal(original.map.get(key).count, 1);
    assert.equal(copy.regex.lastIndex, 2);
    assert.equal(copy.regex.flags, 'gi');
});

test('Map и Set ссылаются сами на себя', () => {
    const map = new Map();
    map.set(map, map);
    const set = new Set();
    set.add(set);
    const copy = deepClone({ map, set });
    assert.equal(copy.map.get(copy.map), copy.map);
    assert.equal(copy.set.has(copy.set), true);
});

test('символьные ключи, функции, прототип и дескрипторы', () => {
    class Example {
        greet() { return 'Hello'; }
    }
    const symbol = Symbol('key');
    const original = new Example();
    original[symbol] = { value: symbol };
    original.fn = () => 42;
    Object.defineProperty(original, 'hidden', { value: { a: 1 } });
    const copy = deepClone(original);
    assert.equal(Object.getPrototypeOf(copy), Example.prototype);
    assert.equal(copy.greet(), 'Hello');
    assert.equal(copy.fn, original.fn);
    assert.equal(copy.fn(), 42);
    assert.equal(copy[symbol].value, symbol);
    assert.notEqual(copy[symbol], original[symbol]);
    assert.notEqual(copy.hidden, original.hidden);
    assert.equal(Object.getOwnPropertyDescriptor(copy, 'hidden').enumerable, false);
});

test('примитивы, пустые позиции массива и геттеры', () => {
    for (const value of [null, undefined, 3, 'abc', true, 1n, Symbol('s'), NaN]) {
        assert.ok(Object.is(deepClone(value), value));
    }
    const array = new Array(4);
    array[2] = { a: 1 };
    const copy = deepClone(array);
    assert.equal(copy.length, 4);
    assert.equal(0 in copy, false);
    assert.notEqual(copy[2], array[2]);
    const getter = { get x() { throw new Error('Не должен вызываться'); } };
    assert.equal(Object.getOwnPropertyDescriptor(deepClone(getter), 'x').get,
        Object.getOwnPropertyDescriptor(getter, 'x').get);
});

test('неподдерживаемые объекты не копируются молча', () => {
    assert.throws(() => deepClone(new WeakMap()), TypeError);
    assert.throws(() => deepClone(Promise.resolve()), TypeError);
});
