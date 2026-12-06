/** 03_tests_arithmetic.js */

import { addIEEE754, multiplyIEEE754 } from "../scripts/arithmetic.js";
import { ColoredStatus } from "./test_utils.js"

// ***************** ADDITION TESTS *****************

const TEST_CASES = [{
        description: "Positive Whole Number Addition",
        num1: 5.5,
        num2: 2.25,
        expected: {
            result: 7.75,
            hexadecimal: "0x401f000000000000",
            grs: { guard: 0, round: 0, sticky: 0 },
        },
    },
    {
        description: "Addition with Negative Operand",
        num1: 10.5,
        num2: -3.25,
        expected: {
            result: 7.25,
            hexadecimal: "0x401d000000000000",
            grs: { guard: 0, round: 0, sticky: 0 },
        },
    },
    {
        description: "Addition of Two Negative Numbers",
        num1: -5.5,
        num2: -2.25,
        expected: {
            result: -7.75,
            hexadecimal: "0xc01f000000000000",
            grs: { guard: 0, round: 0, sticky: 0 },
        },
    },
    {
        description: "Floating-Point Rounding",
        num1: 0.1,
        num2: 0.2,
        expected: {
            result: 0.30000000000000004,
            hexadecimal: "0x3fd3333333333334",
            grs: { guard: 1, round: 0, sticky: 0 },
        },
    },
    {
        description: "Addition of Two Zeros",
        num1: 0,
        num2: 0,
        expected: {
            result: 0,
            hexadecimal: "0x0000000000000000",
            grs: { guard: 0, round: 0, sticky: 0 },
        },
    },
    {
        description: "Addition of Two Negative Zeros",
        num1: -0,
        num2: -0,
        expected: {
            result: -0,
            hexadecimal: "0x8000000000000000",
            grs: { guard: 0, round: 0, sticky: 0 },
        },
    },
    {
        description: "Exact Cancellation",
        num1: 1,
        num2: -1,
        expected: {
            result: 0,
            hexadecimal: "0x0000000000000000",
            grs: { guard: 0, round: 0, sticky: 0 },
        },
    },
    {
        description: "Smallest Subnormal Addition",
        num1: Number.MIN_VALUE,
        num2: Number.MIN_VALUE,
        expected: {
            result: 1e-323,
            hexadecimal: "0x0000000000000002",
            grs: { guard: 0, round: 0, sticky: 0 },
        },
    },
    {
        description: "Smallest Subnormal with Zero",
        num1: Number.MIN_VALUE,
        num2: 0,
        expected: {
            result: Number.MIN_VALUE,
            hexadecimal: "0x0000000000000001",
            grs: { guard: 0, round: 0, sticky: 0 },
        },
    },
    {
        description: "Overflow to Infinity",
        num1: Number.MAX_VALUE,
        num2: Number.MAX_VALUE,
        expected: {
            result: Infinity,
            hexadecimal: "0x7ff0000000000000",
            grs: { guard: 1, round: 1, sticky: 1 },
        },
    },
    {
        description: "Positive Infinity Addition",
        num1: Infinity,
        num2: 5,
        expected: {
            result: Infinity,
            hexadecimal: "0x7ff0000000000000",
            grs: { guard: 0, round: 0, sticky: 0 },
        },
    },
    {
        description: "Opposite Infinities",
        num1: Infinity,
        num2: -Infinity,
        expected: {
            result: NaN,
            hexadecimal: "0x7ff8000000000000",
            grs: { guard: 0, round: 0, sticky: 0 },
        },
    },
    {
        description: "Hexadecimal Operand Input",
        num1: "4000000000000000",
        num2: "3ff0000000000000",
        expected: {
            result: 3,
            hexadecimal: "0x4008000000000000",
            grs: { guard: 0, round: 0, sticky: 0 },
        },
    },
];
// ***************** MULTIPLICATION TESTS *****************

const MULTIPLICATION_TEST_CASES = [{
        description: "Positive Whole Number Multiplication",
        num1: 5.5,
        num2: 2.25,
        expected: {
            result: 12.375,
            hexadecimal: "0x4028c00000000000",
            grs: { guard: 0, round: 0, sticky: 0 },
        },
    },
    {
        description: "Multiplication with Negative Operand",
        num1: 10.5,
        num2: -3.25,
        expected: {
            result: -34.125,
            hexadecimal: "0xc041100000000000",
            grs: { guard: 0, round: 0, sticky: 0 },
        },
    },
    {
        description: "Multiplication of Two Negative Numbers",
        num1: -5.5,
        num2: -2.25,
        expected: {
            result: 12.375,
            hexadecimal: "0x4028c00000000000",
            grs: { guard: 0, round: 0, sticky: 0 },
        },
    },
    {
        description: "Floating-Point Rounding",
        num1: 0.1,
        num2: 0.2,
        expected: {
            result: 0.020000000000000004,
            hexadecimal: "0x3f947ae147ae147c",
            grs: { guard: 1, round: 0, sticky: 1 },
        },
    },
    {
        description: "Multiplication of Two Zeros",
        num1: 0,
        num2: 0,
        expected: {
            result: 0,
            hexadecimal: "0x0000000000000000",
            grs: { guard: 0, round: 0, sticky: 0 },
        },
    },
    {
        description: "Multiplication of Two Negative Zeros",
        num1: -0,
        num2: 2,
        expected: {
            result: -0,
            hexadecimal: "0x8000000000000000",
            grs: { guard: 0, round: 0, sticky: 0 },
        },
    },
    {
        description: "Multiplication by Zero",
        num1: 5,
        num2: 0,
        expected: {
            result: 0,
            hexadecimal: "0x0000000000000000",
            grs: { guard: 0, round: 0, sticky: 0 },
        },
    },
    {
        description: "Smallest Subnormal Multiplication",
        num1: Number.MIN_VALUE,
        num2: 2,
        expected: {
            result: 1e-323,
            hexadecimal: "0x0000000000000002",
            grs: { guard: 0, round: 0, sticky: 0 },
        },
    },
    {
        description: "Subnormal Result Rounding to Zero",
        num1: Number.MIN_VALUE,
        num2: 0.5,
        expected: {
            result: 0,
            hexadecimal: "0x0000000000000000",
            grs: { guard: 1, round: 0, sticky: 0 },
        },
    },
    {
        description: "Positive Infinity Multiplication",
        num1: Infinity,
        num2: 5,
        expected: {
            result: Infinity,
            hexadecimal: "0x7ff0000000000000",
            grs: { guard: 0, round: 0, sticky: 0 },
        },
    },
    {
        description: "Zero Multiplied by Infinity",
        num1: 0,
        num2: Infinity,
        expected: {
            result: NaN,
            hexadecimal: "0x7ff8000000000000",
            grs: { guard: 0, round: 0, sticky: 0 },
        },
    },
    {
        description: "Hexadecimal Operand Input",
        num1: "4000000000000000",
        num2: "4008000000000000",
        expected: {
            result: 6,
            hexadecimal: "0x4018000000000000",
            grs: { guard: 0, round: 0, sticky: 0 },
        },
    },
import { addIEEE754 } from "../scripts/arithmetic.js";
import { ColoredStatus } from "./test_utils.js";

// ***************** ADDITION TESTS *****************

const TEST_CASES = [
  {
    description: "Positive Whole Number Addition",
    num1: 5.5,
    num2: 2.25,
    expected: {
      result: 7.75,
      hexadecimal: "0x401f000000000000",
      grs: { guard: 0, round: 0, sticky: 0 },
    },
  },
  {
    description: "Addition with Negative Operand",
    num1: 10.5,
    num2: -3.25,
    expected: {
      result: 7.25,
      hexadecimal: "0x401d000000000000",
      grs: { guard: 0, round: 0, sticky: 0 },
    },
  },
  {
    description: "Addition of Two Negative Numbers",
    num1: -5.5,
    num2: -2.25,
    expected: {
      result: -7.75,
      hexadecimal: "0xc01f000000000000",
      grs: { guard: 0, round: 0, sticky: 0 },
    },
  },
  {
    description: "Floating-Point Rounding",
    num1: 0.1,
    num2: 0.2,
    expected: {
      result: 0.30000000000000004,
      hexadecimal: "0x3fd3333333333334",
      grs: { guard: 1, round: 0, sticky: 0 },
    },
  },
  {
    description: "Addition of Two Zeros",
    num1: 0,
    num2: 0,
    expected: {
      result: 0,
      hexadecimal: "0x0000000000000000",
      grs: { guard: 0, round: 0, sticky: 0 },
    },
  },
  {
    description: "Addition of Two Negative Zeros",
    num1: -0,
    num2: -0,
    expected: {
      result: -0,
      hexadecimal: "0x8000000000000000",
      grs: { guard: 0, round: 0, sticky: 0 },
    },
  },
  {
    description: "Exact Cancellation",
    num1: 1,
    num2: -1,
    expected: {
      result: 0,
      hexadecimal: "0x0000000000000000",
      grs: { guard: 0, round: 0, sticky: 0 },
    },
  },
  {
    description: "Smallest Subnormal Addition",
    num1: Number.MIN_VALUE,
    num2: Number.MIN_VALUE,
    expected: {
      result: 1e-323,
      hexadecimal: "0x0000000000000002",
      grs: { guard: 0, round: 0, sticky: 0 },
    },
  },
  {
    description: "Smallest Subnormal with Zero",
    num1: Number.MIN_VALUE,
    num2: 0,
    expected: {
      result: Number.MIN_VALUE,
      hexadecimal: "0x0000000000000001",
      grs: { guard: 0, round: 0, sticky: 0 },
    },
  },
  {
    description: "Overflow to Infinity",
    num1: Number.MAX_VALUE,
    num2: Number.MAX_VALUE,
    expected: {
      result: Infinity,
      hexadecimal: "0x7ff0000000000000",
      grs: { guard: 0, round: 0, sticky: 0 },
    },
  },
  {
    description: "Positive Infinity Addition",
    num1: Infinity,
    num2: 5,
    expected: {
      result: Infinity,
      hexadecimal: "0x7ff0000000000000",
      grs: { guard: 0, round: 0, sticky: 0 },
    },
  },
  {
    description: "Opposite Infinities",
    num1: Infinity,
    num2: -Infinity,
    expected: {
      result: NaN,
      hexadecimal: "0x7ff8000000000000",
      grs: { guard: 0, round: 0, sticky: 0 },
    },
  },
  {
    description: "Hexadecimal Operand Input",
    num1: "4000000000000000",
    num2: "3ff0000000000000",
    expected: {
      result: 3,
      hexadecimal: "0x4008000000000000",
      grs: { guard: 0, round: 0, sticky: 0 },
    },
  },
];

export function test_arithmetic() {
    console.log("\nTest Runs for arithmetic.js");

    const results = TEST_CASES.map(({ description, num1, num2, expected }) => {
        const result = addIEEE754(num1, num2);

        const passed =
            Object.is(result.result, expected.result) &&
            result.hex.toUpperCase() === expected.hexadecimal.toUpperCase() &&
            result.grs.guard === expected.grs.guard &&
            result.grs.round === expected.grs.round &&
            result.grs.sticky === expected.grs.sticky;

        return {
            Description: description,
            Input: `${String(num1)} + ${String(num2)}`,
            Result: `${String(result.result)} [${String(expected.result)}]`,
            Hexadecimal: `${result.hex} [${expected.hexadecimal}]`,
            GRS: `${result.grs.guard}${result.grs.round}${result.grs.sticky} [${expected.grs.guard}${expected.grs.round}${expected.grs.sticky}]`,
            Status: new ColoredStatus(passed)
        };
    });
    return {
      Description: description,
      Input: `${String(num1)} + ${String(num2)}`,
      Result: `${String(result.result)} [${String(expected.result)}]`,
      Hexadecimal: `${result.hex} [${expected.hexadecimal}]`,
      GRS: `${result.grs.guard}${result.grs.round}${result.grs.sticky} [${expected.grs.guard}${expected.grs.round}${expected.grs.sticky}]`,
      Status: new ColoredStatus(passed),
    };
  });

    console.table(results);
    return results;
}

export function test_multiplication() {
    console.log("\nTest Runs for multiplication.js");

    const results = MULTIPLICATION_TEST_CASES.map(
        ({ description, num1, num2, expected }) => {
            const result = multiplyIEEE754(num1, num2);

            const passed =
                Object.is(result.result, expected.result) &&
                result.hex.toUpperCase() === expected.hexadecimal.toUpperCase() &&
                result.grs.guard === expected.grs.guard &&
                result.grs.round === expected.grs.round &&
                result.grs.sticky === expected.grs.sticky;

            return {
                Description: description,
                Input: `${String(num1)} * ${String(num2)}`,
                Result: `${String(result.result)} [${String(expected.result)}]`,
                Hexadecimal: `${result.hex} [${expected.hexadecimal}]`,
                GRS: `${result.grs.guard}${result.grs.round}${result.grs.sticky} [${expected.grs.guard}${expected.grs.round}${expected.grs.sticky}]`,
                Status: new ColoredStatus(passed),
            };
        }
    );

    console.table(results);
    return results;
}