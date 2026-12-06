/** 02_tests_rounding.js */

import { chop, roundUp, roundDown, roundNearestTiesToEven } from "../scripts/rounding.js";
import { ColoredStatus } from "./test_utils.js";

const TEST_CASES = [
    { description: 'Exact tie (even digit)',
        num: '12.345',    base: 10, targetDigits: 4, expected: { chop: '12.34',  up: '12.35',  down: '12.34',  even: '12.34' } },
    { description: 'Exact tie (odd digit)',
        num: '12.355',    base: 10, targetDigits: 4, expected: { chop: '12.35',  up: '12.36',  down: '12.35',  even: '12.36' } },
    { description: 'Above tie (sticky digit)',
        num: '12.345001', base: 10, targetDigits: 4, expected: { chop: '12.34',  up: '12.35',  down: '12.34',  even: '12.35' } },
    { description: 'Negative exact tie',
        num: '-12.345',   base: 10, targetDigits: 4, expected: { chop: '-12.34', up: '-12.34', down: '-12.35', even: '-12.34' } },
    { description: 'Negative non-tie',
        num: '-12.31',    base: 10, targetDigits: 3, expected: { chop: '-12.3',  up: '-12.3',  down: '-12.4',  even: '-12.3' } },
    { description: 'Cascading carry overflow',
        num: '9.996',     base: 10, targetDigits: 3, expected: { chop: '9.99',   up: '10.0',   down: '9.99',   even: '10.0' } },
    { description: 'Sub-unit leading zeros',
        num: '0.004567',  base: 10, targetDigits: 2, expected: { chop: '0.0045', up: '0.0046', down: '0.0045', even: '0.0046' } },
    { description: 'Whole number rounding',
        num: '12345',     base: 10, targetDigits: 3, expected: { chop: '12300',  up: '12400',  down: '12300',  even: '12300' } },
    { description: 'Exact tie (even bit)',
        num: '10.101',    base: 2,  targetDigits: 4, expected: { chop: '10.10',  up: '10.11',  down: '10.10',  even: '10.10' } },
    { description: 'Exact tie (odd bit + carry)',
        num: '10.111',    base: 2,  targetDigits: 4, expected: { chop: '10.11',  up: '11.00',  down: '10.11',  even: '11.00' } },
    { description: 'Above tie (sticky bit)',
        num: '10.10101',  base: 2,  targetDigits: 4, expected: { chop: '10.10',  up: '10.11',  down: '10.10',  even: '10.11' } },
    { description: 'Negative exact tie',
        num: '-10.111',   base: 2,  targetDigits: 4, expected: { chop: '-10.11', up: '-10.11', down: '-11.00', even: '-11.00' } },
    { description: 'Cascading carry overflow',
        num: '1.111',     base: 2,  targetDigits: 3, expected: { chop: '1.11',   up: '10.0',   down: '1.11',   even: '10.0' } },
    { description: 'Sub-unit leading zeros',
        num: '0.001011',  base: 2,  targetDigits: 2, expected: { chop: '0.0010', up: '0.0011', down: '0.0010', even: '0.0011' } },
    { description: 'Special Case target digits > current number of digits',
        num: '12.345',    base: 10, targetDigits: 10, expected: { chop: '12.34500000',  up: '12.34500000',  down: '12.34500000',  even: '12.34500000' } },
    { description: 'Special Case target digits > current number of digits',
        num: '10.101',    base: 2,  targetDigits: 6, expected: { chop: '10.1010',  up: '10.1010',  down: '10.1010',  even: '10.1010' } },
    { description: 'Special Case target digits > current number of digits',
        num: '0.004',    base: 10,  targetDigits: 3, expected: { chop: '0.00400',  up: '0.00400',  down: '0.00400',  even: '0.00400' } },
    { description: 'Special Case target digits > current number of digits',
        num: '12',    base: 10,  targetDigits: 10, expected: { chop: '12.00000000',  up: '12.00000000',  down: '12.00000000',  even: '12.00000000' } },
    { description: 'Exact Zero (Positive)',
        num: '0',    base: 10,  targetDigits: 3, expected: { chop: '0.00',  up: '0.00',  down: '0.00',  even: '0.00' } },
    { description: 'Exact Zero (Negative)',
        num: '-0',    base: 10,  targetDigits: 3, expected: { chop: '-0.00',  up: '-0.00',  down: '-0.00',  even: '-0.00' } },
];


export function test_rounding() {
    console.log("\nTest Runs for rounding.");
    const results = TEST_CASES.map(({ description, num, base, targetDigits, expected }) => {
        const resChop = chop(num, base, targetDigits);
        const resUp   = roundUp(num, base, targetDigits);
        const resDown = roundDown(num, base, targetDigits);
        const resEven = roundNearestTiesToEven(num, base, targetDigits);

        const passed =
            resChop === expected.chop &&
            resUp   === expected.up &&
            resDown === expected.down &&
            resEven === expected.even;

        return {
            Description: `Base-${base}: ${description}`,
            Input: `${num} (Significant digits=${targetDigits})`,
            Chop: `${resChop} [${expected.chop}]`,
            "Round-Up": `${resUp} [${expected.up}]`,
            "Round-Down": `${resDown} [${expected.down}]`,
            "Ties-to-Even": `${resEven} [${expected.even}]`,
            Status: new ColoredStatus(passed)
        };
    });

    console.table(results);
    return results;
}