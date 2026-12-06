import { roundNearestTiesToEven } from "./rounding.js";

// ============================ ADDITION ================================ //

/**
 * Converts a decimal or hexadecimal input into a JavaScript number.
 *
 * @param {number|string} input - Decimal number or 64-bit hexadecimal value
 * @returns {number} Converted floating-point number
 */
export function parseOperand(input) {
    if (typeof input === "number") {
        return input;
    }

    const value = input.trim();

    // Hexadecimal: must start with 0x and have exactly 16 hex digits
    if (/^0x[0-9a-f]{16}$/i.test(value)) {
        const view = new DataView(new ArrayBuffer(8));
        view.setBigUint64(0, BigInt(value));
        return view.getFloat64(0);
    }

    // Special values (case-insensitive)
    if (/^nan$/i.test(value)) return NaN;
    if (/^\+?inf(inity)?$/i.test(value)) return Infinity;
    if (/^-inf(inity)?$/i.test(value)) return -Infinity;

    // Plain decimal only (rejects "", "0x10", "0b11", "1_0", etc.)
    if (!/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(value)) {
        throw new Error(
            "Invalid operand. Use a decimal (e.g. 1.5), Infinity, NaN, or 0x followed by 16 hex digits."
        );
    }

    return Number(value);
}

/**
 * Extracts the IEEE 754 binary64 components of a floating-point number.
 *
 * @param {number} value - Number to be converted into its IEEE 754 representation
 * @returns {object} Object containing the sign, exponent, fraction,
 * significand, unbiased exponent, and type
 */
export function unpackDouble(value) {
    const buffer = new ArrayBuffer(8);
    const view = new DataView(buffer);

    view.setFloat64(0, value);

    const bits = view.getBigUint64(0);

    const sign = (bits >> 63n) & 1n;
    const exponent = (bits >> 52n) & 0x7ffn;
    const fraction = bits & 0xfffffffffffffn;

    let type;

    if (exponent === 0n) {
        type = fraction === 0n ? "Zero" : "Subnormal";
    } else if (exponent === 0x7ffn) {
        type = fraction === 0n ? "Infinity" : "NaN";
    } else {
        type = "Normal";
    }

    let unbiasedExponent = null;

    if (type === "Normal") {
        unbiasedExponent = exponent - 1023n;
    } else if (type === "Subnormal") {
        unbiasedExponent = -1022n;
    }

    const significand = type === "Normal" ? (1n << 52n) | fraction : fraction;

    return {
        sign,
        exponent,
        unbiasedExponent,
        fraction,
        significand,
        type,
    };
}

/**
 * Converts a finite operand into an exact integer measured in units of 2^-1074.
 *
 * @param {object} unpacked - Unpacked IEEE 754 operand
 * @returns {bigint} Signed integer representation
 */
function toExactInteger(unpacked) {
    if (unpacked.type === "Zero") {
        return 0n;
    }

    const shift =
        unpacked.type === "Normal" ? unpacked.unbiasedExponent + 1022n : 0n;

    const magnitude = unpacked.significand << shift;

    return unpacked.sign === 1n ? -magnitude : magnitude;
}

/**
 * Calculates the number of binary digits in a positive BigInt.
 *
 * @param {bigint} value - Positive integer
 * @returns {number} Number of binary digits
 */
function bitLength(value) {
    return value.toString(2).length;
}

/**
 * Extracts the Guard, Round, and Sticky bits before rounding.
 *
 * @param {bigint} magnitude - Exact positive integer result
 * @param {number} shift - Number of discarded binary positions
 * @returns {object} Guard, Round, and Sticky bits
 */
function getGRSBits(magnitude, shift) {
    if (shift <= 0) {
        return {
            guard: 0,
            round: 0,
            sticky: 0,
        };
    }

    const guard = Number((magnitude >> BigInt(shift - 1)) & 1n);
    const round = shift >= 2 ? Number((magnitude >> BigInt(shift - 2)) & 1n) : 0;
    const sticky =
        shift > 2 && (magnitude & ((1n << BigInt(shift - 2)) - 1n)) !== 0n ? 1 : 0;

    return { guard, round, sticky };
}

/**
 * Rounds an exact integer to binary64 precision using
 * round-to-nearest, ties-to-even.
 *
 * @param {bigint} magnitude - Positive exact integer
 * @returns {bigint} Rounded integer representation
 */
function roundExactResult(magnitude) {
    const binary = magnitude.toString(2);
    const roundedBinary = roundNearestTiesToEven(binary, 2, 53);

    return BigInt("0b" + roundedBinary);
}

/**
 * Converts an exact integer result into its IEEE 754 binary64 bit pattern.
 *
 * @param {bigint} exactResult - Signed exact integer result
 * @returns {object} Packed result and GRS information
 */
function packResult(exactResult) {
    if (exactResult === 0n) {
        return {
            bits: 0n,
            grs: { guard: 0, round: 0, sticky: 0 },
        };
    }

    const sign = exactResult < 0n ? 1n : 0n;

    let magnitude = exactResult < 0n ? -exactResult : exactResult;
    // Exact subnormal results do not require rounding.
    if (magnitude < 1n << 52n) {
        return {
            bits: (sign << 63n) | magnitude,
            grs: { guard: 0, round: 0, sticky: 0 },
        };
    }

    const shift = bitLength(magnitude) - 53;
    const grs = getGRSBits(magnitude, shift);

    // Round to 53 significant binary digits.
    magnitude = roundExactResult(magnitude);

    const length = bitLength(magnitude);
    const unbiasedExponent = BigInt(length - 1) - 1074n;

    // Handle overflow to infinity.
    if (unbiasedExponent > 1023n) {
        return {
            bits: (sign << 63n) | (0x7ffn << 52n),
            grs,
        };
    }

    const significandShift = length - 53;
    const significand = magnitude >> BigInt(significandShift);

    const fraction = significand & 0xfffffffffffffn;
    const exponent = unbiasedExponent + 1023n;

    const bits = (sign << 63n) | (exponent << 52n) | fraction;

    return { bits, grs };
}

/**
 * Converts a 64-bit IEEE 754 bit pattern into a JavaScript number.
 *
 * @param {bigint} bits - Packed IEEE 754 representation
 * @returns {number} Floating-point result
 */
function bitsToNumber(bits) {
    const buffer = new ArrayBuffer(8);
    const view = new DataView(buffer);

    view.setBigUint64(0, bits);

    return view.getFloat64(0);
}

/**
 * Formats a 64-bit IEEE 754 pattern into binary, segmented binary,
 * and hexadecimal representations.
 *
 * @param {bigint} bits - Packed IEEE 754 representation
 * @returns {object} Binary, segmented binary, and hexadecimal representations
 */
function formatResult(bits) {
    const binary = bits.toString(2).padStart(64, "0");

    return {
        binary: `${binary[0]} ${binary.slice(1, 12)} ${binary.slice(12)}`,
        segmented_binary: {
            sign: binary.slice(0, 1),
            exponent: binary.slice(1, 12),
            fraction: binary.slice(12),
        },
        hex: `0x${bits.toString(16).padStart(16, "0").toUpperCase()}`,
    };
}

/**
 * Creates a formatted result for special floating-point cases.
 *
 * @param {number} value - Special floating-point result
 * @param {string} explanation - Reason for the special case
 * @returns {object} Result and its IEEE 754 representations
 */
function specialResult(value, explanation) {
    const buffer = new ArrayBuffer(8);
    const view = new DataView(buffer);

    view.setFloat64(0, value);

    const bits = view.getBigUint64(0);
    const formatted = formatResult(bits);

    return {
        result: value,
        binary: formatted.binary,
        segmented_binary: formatted.segmented_binary,
        hex: formatted.hex,
        grs: { guard: 0, round: 0, sticky: 0 },
        steps: [explanation],
    };
}

/**
 * Performs IEEE 754 binary64 floating-point addition.
 *
 * @param {number|string} num1 - First decimal or hexadecimal operand
 * @param {number|string} num2 - Second decimal or hexadecimal operand
 * @returns {object} Addition result and its IEEE 754 representations
 */
export function addIEEE754(num1, num2) {
    const value1 = parseOperand(num1);
    const value2 = parseOperand(num2);

    const unpacked1 = unpackDouble(value1);
    const unpacked2 = unpackDouble(value2);

    const steps = [];

    // Handle NaN operands
    if (unpacked1.type === "NaN" || unpacked2.type === "NaN") {
        return specialResult(NaN, "One or both operands are NaN.");
    }

    // Handle opposite infinities
    if (
        unpacked1.type === "Infinity" &&
        unpacked2.type === "Infinity" &&
        unpacked1.sign !== unpacked2.sign
    ) {
        return specialResult(
            NaN,
            "Positive infinity plus negative infinity is NaN.",
        );
    }

    // Handle infinity operands
    if (unpacked1.type === "Infinity") {
        return specialResult(value1, "The first operand is infinity.");
    }

    if (unpacked2.type === "Infinity") {
        return specialResult(value2, "The second operand is infinity.");
    }

    // Handle signed zeros
    if (unpacked1.type === "Zero" && unpacked2.type === "Zero") {
        const result = unpacked1.sign === 1n && unpacked2.sign === 1n ? -0 : 0;

        return specialResult(result, "Both operands are zero.");
    }

    steps.push("Unpack both operands into sign, exponent, and significand.");

    // Convert both operands to a common exact binary scale
    const exact1 = toExactInteger(unpacked1);
    const exact2 = toExactInteger(unpacked2);

    steps.push("Align both operands to the common exponent of -1074.");

    // Add the signed integer representations
    const exactResult = exact1 + exact2;

    if (unpacked1.sign === unpacked2.sign) {
        steps.push(
            "Add the significands because both operands have the same sign.",
        );
    } else {
        steps.push(
            "Subtract the significands because the operands have different signs.",
        );
    }

    // Handle exact cancellation
    if (exactResult === 0n) {
        return specialResult(0, "The operands cancel each other out.");
    }

    steps.push("Normalize the exact result.");

    // Pack and round the result
    const packed = packResult(exactResult);
    const resultBits = packed.bits;

    steps.push("Extract the Guard, Round, and Sticky bits.");
    steps.push("Apply round-to-nearest, ties-to-even.");
    steps.push("Pack the rounded result into IEEE 754 binary64.");

    const result = bitsToNumber(resultBits);
    const formatted = formatResult(resultBits);

    return {
        operand1: value1,
        operand2: value2,
        result,
        binary: formatted.binary,
        segmented_binary: formatted.segmented_binary,
        hex: formatted.hex,
        grs: packed.grs,
        steps,
    };
}

// ============================ MULTIPLICATION ================================ //

/**
 * Rounds the multiplication result using GRS bits
 *
 * @param {BigInt} magnitude - the multiplication result
 * @param {number} shift - number of bits to remove
 * @returns {Object} rounded value and GRS bits
 */
function roundProduct(magnitude, shift) {
    if (shift <= 0) {
        return {
            value: magnitude << BigInt(-shift),
            grs: { guard: 0, round: 0, sticky: 0 },
        };
    }

    // Get the GRS bits
    const grs = getGRSBits(magnitude, shift);

    // Remove the bits that will not be kept
    let rounded = magnitude >> BigInt(shift);

    // If value is above B or 0.5 (halfway) -> round up
    // If value is below halfway point -> round down (not incremented)
    // If value is tied at B or 0.5 -> round up if odd, round down if even
    if (grs.guard === 1 && (grs.round === 1 || grs.sticky === 1 || (rounded & 1n) === 1n)) {
        rounded++;
    }

    return {
        value: rounded,
        grs: grs,
    };
}

/**
 * Packs the multiplication result into IEEE 754 binary64 format
 *
 * @param {BigInt} product - Product of the two significands
 * @param {number} scale - Binary scale of the exact product
 * @param {BigInt} sign - Sign bit of the result
 * @returns {Object} Packed result and GRS bits
 */
function packProduct(product, scale, sign) {
    const signBit = sign << 63n;

    // Checks if product is 0
    if (product === 0n) {
        return {
            bits: signBit,
            grs: { guard: 0, round: 0, sticky: 0, },
        };
    }

    // Get the number of bits in the product
    const length = bitLength(product);

    // Calculate the unbiased exponent
    let exponent = length - 1 + scale;

    // Check if theres an overflow (basically for infinity and NaN)
    if (exponent > 1023) {
        return {
            bits: signBit | (0x7ffn << 52n), // The 52n moves the exponent pattern into exponent field
            grs: {
                guard: 0,
                round: 0,
                sticky: 0,
            },
        };
    }

    // Normal numbers
    if (exponent >= -1022) {
        const shift = length - 53; // Keep only 53 significant bits

        const rounded = roundProduct(product, shift);
        let significand = rounded.value;

        // Normalize again if rounding creates an extra bit
        if (bitLength(significand) > 53) {
            significand >>= 1n;
            exponent++;
        }

        // Check if theres an overflow after rounding again
        if (exponent > 1023) {
            return {
                bits: signBit | (0x7ffn << 52n),
                grs: rounded.grs,
            };
        }

        // Add the exponent bias
        const biasedExponent = BigInt(exponent + 1023);

        // Remove the implicit leading 1
        const fraction = significand & 0xfffffffffffffn;

        // Combine the sign, exponent, and fraction
        const bits = signBit | (biasedExponent << 52n) | fraction;

        return {
            bits: bits,
            grs: rounded.grs,
        };
    }

    // Handle numbers that are too small
    const shift = -(scale + 1074); // Calcs how many bits need to be shifted to express the result in subnormal form

    const rounded = roundProduct(product, shift);
    const significand = rounded.value;

    // Check if rounding turns the result into a normal number
    if (significand >= (1n << 52n)) {
        return {
            bits: signBit | (1n << 52n),
            grs: rounded.grs,
        };
    }

    return {
        bits: signBit | significand,
        grs: rounded.grs,
    };
}

/**
 * Multiplies two IEEE 754 binary64 numbers
 *
 * @param {number|string} num1 - First operand (decimal or hexadecimal)
 * @param {number|string} num2 - Second operand (decimal or hexadecimal)
 * @returns {Object} Multiplication result and its binary64 representation
 */
export function multiplyIEEE754(num1, num2) {
    // Parse and unpack both operands
    const value1 = parseOperand(num1);
    const value2 = parseOperand(num2);

    // Converts
    const unpacked1 = unpackDouble(value1);
    const unpacked2 = unpackDouble(value2);

    const steps = [];

    // Handle NaN operands
    if (unpacked1.type === "NaN" || unpacked2.type === "NaN") {
        return specialResult(NaN, "One or both operands are NaN.");
    }

    // Calculate the result sign using XOR
    const sign = unpacked1.sign ^ unpacked2.sign;

    // Handle zero multiplied by infinity
    if (
        (unpacked1.type === "Zero" && unpacked2.type === "Infinity") ||
        (unpacked1.type === "Infinity" && unpacked2.type === "Zero")
    ) {
        return specialResult(NaN, "Zero multiplied by infinity is NaN.");
    }

    // If its infinity
    if (
        unpacked1.type === "Infinity" ||
        unpacked2.type === "Infinity"
    ) {
        const result = sign === 1n ? -Infinity : Infinity;
        return specialResult(result, "One operand is infinity.");
    }

    // If its 0
    if (
        unpacked1.type === "Zero" ||
        unpacked2.type === "Zero"
    ) {
        const result = sign === 1n ? -0 : 0;
        return specialResult(result, "One operand is zero.");
    }

    // Add the unbiased exponents
    const exponent1 = unpacked1.type === "Normal" ? Number(unpacked1.unbiasedExponent) : -1022;
    const exponent2 = unpacked2.type === "Normal" ? Number(unpacked2.unbiasedExponent) : -1022;
    let exponent = exponent1 + exponent2;

    // Multiply significands
    const product = unpacked1.significand * unpacked2.significand;

    // Get the binary scale of each operand
    const scale1 = unpacked1.type === "Normal" ? exponent1 - 52 : -1074;
    const scale2 = unpacked2.type === "Normal" ? exponent2 - 52 : -1074;
    const resultScale = scale1 + scale2;

    // Normalize the result if needed
    const length = bitLength(product);
    const shift = length - 53;

    // Adjust the exponent after normalization
    exponent = length - 1 + resultScale;

    // Keep the significant bits and round using GRS
    const packed = packProduct(product, resultScale, sign);

    steps.push(`Unpack both operands: sign bits ${unpacked1.sign} and ${unpacked2.sign}, unbiased exponents ${exponent1} and ${exponent2}.`);
    steps.push(`XOR the sign bits: ${unpacked1.sign} XOR ${unpacked2.sign} = ${sign}.`);
    steps.push(`Add the exponents: ${exponent1} + ${exponent2} = ${exponent1 + exponent2}.`);
    steps.push(`Multiply the 53-bit significands to get an exact ${length}-bit product.`);
    steps.push(`Normalize: the product's leading bit gives an exponent of ${exponent}${shift > 0 ? `, so ${shift} low bits are discarded` : ""}.`);
    steps.push(`GRS bits from the discarded bits: G=${packed.grs.guard}, R=${packed.grs.round}, S=${packed.grs.sticky}.`);
    steps.push("Apply round-to-nearest, ties-to-even using G, R and S.");
    steps.push("Pack the sign, biased exponent and fraction into IEEE 754 binary64.");

    // Convert the final bits into a JS number
    const result = bitsToNumber(packed.bits);

    // Get the binary and hexadecimal representations
    const formatted = formatResult(packed.bits);

    return {
        operand1: value1,
        operand2: value2,
        result,
        binary: formatted.binary,
        hex: formatted.hex,
        grs: packed.grs,
        steps,
    };
}