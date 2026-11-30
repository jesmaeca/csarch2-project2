/** 02_tests_rounding.js */

import { chop, roundUp, roundDown, roundNearestTiesToEven } from "../scripts/rounding.js";

const TEST_CASES = [
    { num: '12.345',    base: 10, targetDigits: 4, expected: { chop: '12.34',  up: '12.35',  down: '12.34',  even: '12.34' } },
    { num: '12.355',    base: 10, targetDigits: 4, expected: { chop: '12.35',  up: '12.36',  down: '12.35',  even: '12.36' } },
    { num: '12.345001', base: 10, targetDigits: 4, expected: { chop: '12.34',  up: '12.35',  down: '12.34',  even: '12.35' } },
    { num: '-12.345',   base: 10, targetDigits: 4, expected: { chop: '-12.34', up: '-12.34', down: '-12.35', even: '-12.34' } },
    { num: '-12.31',    base: 10, targetDigits: 3, expected: { chop: '-12.3',  up: '-12.3',  down: '-12.4',  even: '-12.3' } },
    { num: '9.996',     base: 10, targetDigits: 3, expected: { chop: '9.99',   up: '10.0',   down: '9.99',   even: '10.0' } },
    { num: '0.004567',  base: 10, targetDigits: 2, expected: { chop: '0.0045', up: '0.0046', down: '0.0045', even: '0.0046' } },
    { num: '12345',     base: 10, targetDigits: 3, expected: { chop: '12300',  up: '12400',  down: '12300',  even: '12300' } },
    { num: '10.101',    base: 2,  targetDigits: 4, expected: { chop: '10.10',  up: '10.11',  down: '10.10',  even: '10.10' } },
    { num: '10.111',    base: 2,  targetDigits: 4, expected: { chop: '10.11',  up: '11.00',  down: '10.11',  even: '11.00' } },
    { num: '10.10101',  base: 2,  targetDigits: 4, expected: { chop: '10.10',  up: '10.11',  down: '10.10',  even: '10.11' } },
    { num: '-10.111',   base: 2,  targetDigits: 4, expected: { chop: '-10.11', up: '-10.11', down: '-11.00', even: '-11.00' } },
    { num: '1.111',     base: 2,  targetDigits: 3, expected: { chop: '1.11',   up: '10.0',   down: '1.11',   even: '10.0' } },
    { num: '0.001011',  base: 2,  targetDigits: 2, expected: { chop: '0.0010', up: '0.0011', down: '0.0010', even: '0.0011' } }
];


export function test_rounding() {
    console.log("Test Runs for rounding.js")
    const results = TEST_CASES.map(({ num, base, targetDigits, expected }) => {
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
            Input: `${num} (b${base}, d=${targetDigits})`,
            Chop: `${resChop} [${expected.chop}]`,
            "Round-Up": `${resUp} [${expected.up}]`,
            "Round-Down": `${resDown} [${expected.down}]`,
            "Ties-to-Even": `${resEven} [${expected.even}]`,
            Status: passed ? "PASS" : "FAIL"
        };
    });

    console.table(results);
}