/** Run all test cases using `node 00_run_tests.js` */
/** Write to output file `node 00_run_tests.js > results.txts` */

import { test_arithmetic } from "./03_tests_arithmetic.js";
import { test_rounding } from "./02_tests_rounding.js";
import { test_convert } from "./01_tests_convert.js";

// Insert test functions here
test_rounding();
test_convert();
test_arithmetic();
