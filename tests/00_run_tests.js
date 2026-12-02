/** Run all test cases using `node 00_run_tests.js` */
/** Write to output file `node 00_run_tests.js > results.txts` */

import { test_arithmetic, test_multiplication } from "./03_tests_arithmetic.js";
import { test_rounding } from "./02_tests_rounding.js";
import { test_convert } from "./01_tests_convert.js";

// Insert test functions here
const resConvert = test_convert() ?? [];
const resRounding = test_rounding() ?? [];
const resArithmetic = test_arithmetic() ?? [];
const resMultiplication = test_multiplication() ?? [];

const allResults = [...resConvert, ...resRounding, ...resArithmetic, ...resMultiplication];
const failures = allResults.filter(r => !r.Status.passed);

if (failures.length > 0) {
    console.log(`\n\x1b[31m\x1b[1m${failures.length} test(s) failed:\x1b[0m`);
    failures.forEach(f => {
        // Find whichever columns had a mismatch (actual !== [expected])
        const mismatches = Object.entries(f)
            .filter(([key, val]) => {
                const match = String(val).match(/^(.+?)\s+\[(.+?)\]$/);
                return match && match[1] !== match[2];
            })
            .map(([key, val]) => `${key}: ${val}`)
            .join(" | ");

        console.log(`\x1b[31m  ${f.Description} -> ${mismatches}\x1b[0m`);
    });
} else {
    console.log(`\x1b[32m\x1b[1m All ${allResults.length} tests passed!\x1b[0m`);
}