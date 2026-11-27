'use strict';

function deepClone(source) {
    // Храним уже созданные копии для циклических и общих ссылок.
    const seen = new WeakMap();

    function clone(value) {
        // Примитивы неизменяемы, а функции сохраняем по ссылке:
        // невозможно универсально скопировать их замыкания.
        if (value === null || typeof value !== 'object') {
            return value;
        }

        if (seen.has(value)) {
            return seen.get(value);
        }

        let result;

        if (Array.isArray(value)) {
            result = new Array(value.length);
        } else if (value instanceof Date) {
            result = new Date(value.getTime());
        } else if (value instanceof Map) {
            result = new Map();
        } else if (value instanceof Set) {
            result = new Set();
        } else if (value instanceof RegExp) {
            result = new RegExp(value.source, value.flags);
        } else if (Object.prototype.toString.call(value) === '[object Object]') {
            result = Object.create(Object.getPrototypeOf(value));
        } else {
            // Некоторые встроенные объекты нельзя корректно создать через Object.create.
            throw new TypeError('Неподдерживаемый тип: ' + Object.prototype.toString.call(value));
        }

        Object.setPrototypeOf(result, Object.getPrototypeOf(value));
        // Регистрируем копию до обхода её содержимого.
        seen.set(value, result);

        if (value instanceof Map) {
            for (const [key, item] of value) {
                result.set(clone(key), clone(item));
            }
        } else if (value instanceof Set) {
            for (const item of value) {
                result.add(clone(item));
            }
        }

        // Reflect.ownKeys включает символьные и неперечисляемые свойства.
        for (const key of Reflect.ownKeys(value)) {
            const descriptor = Object.getOwnPropertyDescriptor(value, key);
            if ('value' in descriptor) {
                descriptor.value = clone(descriptor.value);
            }
            // Сохраняем настройки свойств и геттеры/сеттеры, не вызывая их.
            Object.defineProperty(result, key, descriptor);
        }

        if (!Object.isExtensible(value)) {
            Object.preventExtensions(result);
        }

        return result;
    }

    return clone(source);
}

module.exports = { deepClone };
