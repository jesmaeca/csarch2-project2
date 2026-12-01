/** 01_tests_convert.js */

import { decimalToDP } from "../scripts/convert.js";
import { ColoredStatus } from "./test_utils.js"

const TEST_CASES = [
    { description: "Positive Whole Number", input: 10, display: "10.0", binary: "0100000000100100000000000000000000000000000000000000000000000000", hexadecimal: "0x4024000000000000" },
    { description: "Negative Whole Number", input: -10, display: "-10.0", binary: "1100000000100100000000000000000000000000000000000000000000000000", hexadecimal: "0xC024000000000000" },
    { description: "Positive Mixed Fraction", input: 15.675, display: "15.675", binary: "0100000000101111010110011001100110011001100110011001100110011010", hexadecimal: "0x402F59999999999A" },
    { description: "Negative Mixed Fraction", input: -15.675, display: "-15.675", binary: "1100000000101111010110011001100110011001100110011001100110011010", hexadecimal: "0xC02F59999999999A" },
    { description: "Positive Zero", input: 0, display: "0.0", binary: "0000000000000000000000000000000000000000000000000000000000000000", hexadecimal: "0x0000000000000000" },
    { description: "Negative Zero", input: "-0", display: "-0.0", binary: "1000000000000000000000000000000000000000000000000000000000000000", hexadecimal: "0x8000000000000000" },
    { description: "Smallest Subnormal", input: 5e-324, display: "5e-324", binary: "0000000000000000000000000000000000000000000000000000000000000001", hexadecimal: "0x0000000000000001" },
    { description: "Infinity", input: "1" + "0".repeat(310), display: "Any 310-digit number", binary: "0111111111110000000000000000000000000000000000000000000000000000", hexadecimal: "0x7FF0000000000000" },
    { description: "Quiet NaN", input: NaN, display: "Quiet NaN", binary: "0111111111111000000000000000000000000000000000000000000000000000", hexadecimal: "0x7FF8000000000000" }
];

export function test_convert() {
    console.log("\nTest Runs for convert.js");

    const results = TEST_CASES.map(({ description, input, display, binary, hexadecimal }) => {
        const result = decimalToDP(input);
        const passed =
            result.binary === binary &&
            result.hexadecimal === hexadecimal;

        return {
            Description: description,
            Input: display,
            Binary: `${result.binary} [${binary}]`,
            Hexadecimal: `${result.hexadecimal} [${hexadecimal}]`,
            Status: new ColoredStatus(passed)
        };
    });

    console.table(results);
    return
}
