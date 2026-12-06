# Machine 3: 64-bit Binary Floating-Point Machine

**CSARCH2 Simulation Project, Term 1, AY 2026-2027**
**Group #3:** Dela Cruz, Lunario, Moraga, Rubia, Woo

A web-based simulator for IEEE 754 binary double-precision (binary64). It converts decimal numbers, demonstrates four rounding methods, and performs addition and multiplication using the Guard, Round and Sticky (GRS) bits.

| | |
|---|---|
| **Live site** | `https://csarch2-project2.vercel.app/` |
| **Video walkthrough** | `https://youtu.be/lzkFL_0WeNk` |
| **Screenshots** | See [`/screenshots`](./screenshots) |

---

## Features

### 1. Conversion: Decimal to IEEE 754 double precision
- **Input:** a decimal number (e.g. `-13.625`, `0.1`, `1e-5`), or `Infinity`, `-Infinity`, `NaN`.
- **Output:**
  - 64-bit binary with proper spacing: `sign (1) | exponent (11) | fraction (52)`
  - Hexadecimal (`0x...`)
- **Special cases handled:** `+0`, `-0`, subnormals (e.g. `5e-324`), `±Infinity` (including overflow from very large inputs), and `NaN`.

### 2. Rounding: four methods
- **Input:** a number in decimal or binary, and the target number of significant digits (or bits).
- **Output:** the result of each method:
  1. Chopping (truncation, toward zero)
  2. Round-up (toward +∞)
  3. Round-down (toward −∞)
  4. Round-to-nearest, ties-to-even
- Negative numbers, carry propagation (e.g. `9.996` to `10.0`), leading zeros, and exact ties are handled.

### 3. Arithmetic: addition and multiplication with GRS
- **Input:** two operands in decimal or IEEE hexadecimal, and the operation (addition or multiplication).
- **Output:** the Guard, Round and Sticky bits, the final result in binary (spaced), hexadecimal and decimal, and a step-by-step solution.
- **Special cases handled:** `NaN` operands, `Infinity + (-Infinity)`, `0 * Infinity`, infinity operands, signed zeros, exact cancellation, subnormal results, and overflow to infinity.

---

## Input formats

| Field | Accepted input |
|---|---|
| Conversion | Decimal (`-13.625`, `.5`, `1e-5`), `Infinity`, `-Infinity`, `NaN` |
| Rounding | Decimal digits `0-9` with an optional point, or binary `0`/`1` with an optional point; optional leading sign |
| Arithmetic operands | Decimal, `Infinity`, `-Infinity`, `NaN`, or hex written as `0x` followed by exactly 16 hex digits (e.g. `0x3ff8000000000000`) |

Hex operands **require the `0x` prefix** so that a 16-digit decimal is never mistaken for hex.

---

## How the arithmetic works

Each operand is unpacked into its sign, exponent and significand (with the hidden bit restored for normal numbers). Both are then expressed as exact integers in units of 2^-1074, so alignment loses no information. The two integers are added, and the exact sum is normalized to 53 significant bits. The bits shifted out give the **Guard**, **Round** and **Sticky** bits, and the result is rounded with round-to-nearest, ties-to-even before being packed back into sign, exponent and fraction fields. BigInt arithmetic is used throughout, so no precision is lost in intermediate steps.

**Multiplication** XORs the sign bits, adds the unbiased exponents, and multiplies the two 53-bit significands into an exact product of up to 106 bits. The product is normalized to 53 bits, the discarded bits give G, R and S, and the result is rounded to nearest, ties-to-even. Overflow becomes Infinity, tiny results become subnormals, and `0 * Infinity` is NaN.

---

## Project structure

```
index.html              Page layout and UI event handlers
styles/style.css        Styling
scripts/
  convert.js            Decimal to binary64 conversion
  rounding.js           Chop, round-up, round-down, ties-to-even
  arithmetic.js         Operand parsing, unpacking, addition and multiplication
tests/
  00_run_tests.js       Runs all test suites
  01_tests_convert.js   Conversion test cases
  02_tests_rounding.js  Rounding test cases
  03_tests_arithmetic.js Addition and multiplication test cases
  test_utils.js         Colored PASS/FAIL helper
  results.txt           Saved test output
screenshots/            Output screenshots for all test cases
```

---

## Running the project

### Web app

```bash
# from the project root
python -m http.server 8000
# or
npx serve
```

Then open `http://localhost:8000`.

### Tests
Run from the `tests` folder:

```bash
cd tests
node 00_run_tests.js
# save the output
node 00_run_tests.js > results.txt
```

---

## Test cases

Screenshots for each case below are in [`/screenshots`](./screenshots).

**Conversion:** positive and negative whole numbers, positive and negative mixed fractions (`15.675`), `+0`, `-0`, smallest subnormal (`5e-324`), overflow to Infinity, `NaN`.

**Rounding:** exact ties with even and odd retained digits, values just above a tie, negative numbers, cascading carry (`9.996`, `1.111`), leading zeros (`0.004567`), whole numbers, in both base 10 and base 2.

**Addition:** positive and negative operands, two negatives, rounding case `0.1 + 0.2`, `0 + 0`, `-0 + -0`, exact cancellation, subnormal addition, overflow to Infinity, `Infinity + 5`, `Infinity + -Infinity`, and hexadecimal operand input.

**Multiplication:** positive and negative operands, two negatives, rounding case `0.1 * 0.2`, `0 * 0`, signed zero (`-0 * 2`), multiplication by zero, subnormal results (including rounding to zero), `Infinity * 5`, `0 * Infinity` (NaN), and hexadecimal operand input.

All 45 test cases pass with `node 00_run_tests.js`.

---

## Team
Group #3: Dela Cruz, Lunario, Moraga, Rubia, Woo