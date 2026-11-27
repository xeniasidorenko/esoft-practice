'use strict';

function isValid(str) {
    const stack = [];
    const pairs = {
        ')': '(',
        ']': '[',
        '}': '{'
    };

    for (const char of str) {
        if (char === '(' || char === '[' || char === '{') {
            stack.push(char);
        } else if (char === ')' || char === ']' || char === '}') {
            // Последняя открытая скобка должна соответствовать закрывающей.
            if (stack.pop() !== pairs[char]) {
                return false;
            }
        } else {
            return false;
        }
    }

    // Если открытые скобки остались, последовательность неполная.
    return stack.length === 0;
}

module.exports = { isValid };
