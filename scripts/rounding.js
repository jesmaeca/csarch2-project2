
/**
 * Function using truncation to round a number to the specified number of digits
 *  
 * @param {string} num - Number in either decimal or binary passed as a string 
 * @param {number} base- The base of the number (e.g., 10 for decimal, 2 for binary)
 * @param {number} targetDigits- Number of significant digits to keep
 * @returns resulting number from applied rounding method
 */
export function chop(num, base, targetDigits) {
    return applyRounding(num, base, targetDigits, 'chop');
}

/**
 * Function using round up method to round a number to the specified number of digits
 *  
 * @param {string} num - Number in either decimal or binary passed as a string 
 * @param {number} base- The base of the number (e.g., 10 for decimal, 2 for binary)
 * @param {number} targetDigits- Number of significant digits to keep
 * @returns resulting number from applied rounding method
 */
export function roundUp(num, base, targetDigits) {
    return applyRounding(num, base, targetDigits, 'round-up');
}

/**
 * Function using round down method to round a number to the specified number of digits
 *  
 * @param {string} num - Number in either decimal or binary passed as a string 
 * @param {number} base- The base of the number (e.g., 10 for decimal, 2 for binary)
 * @param {number} targetDigits- Number of significant digits to keep
 * @returns resulting number from applied rounding method
 */
export function roundDown(num, base, targetDigits) {
    return applyRounding(num, base, targetDigits, 'round-down');
}

/**
 * Function using round to nearest ties to even method to round 
 * a number to the specified number of significant digits
 *  
 * @param {string} num - Number in either decimal or binary passed as a string 
 * @param {number} base- The base of the number (e.g., 10 for decimal, 2 for binary)
 * @param {number} targetDigits- Number of significant digits to keep
 * @returns resulting number from applied rounding method
 */
export function roundNearestTiesToEven(num, base, targetDigits) {
    return applyRounding(
        num,
        base,
        targetDigits,
        'round-nearest-ties-to-even'
    );
}




// ============================ HELPER FUNCTIONS ================================ //

/**
 * Removes the sign and decimal point, then identifies
 * the position of the decimal point relative to significant digits.
 */
function parseNumber(num) {
    const negative = num.startsWith('-');
    const unsigned = num.replace(/^[+-]/, '');

    const [integerPart, fractionalPart = ''] = unsigned.split('.');

    let digits = integerPart + fractionalPart;
    let decimalPosition = integerPart.length;

    // Remove leading zeros while adjusting decimal position.
    let leadingZeros = 0;

    while (digits.length > 0 && digits[0] === '0') {
        digits = digits.slice(1);
        leadingZeros++;
    }

    decimalPosition -= leadingZeros;

    return {
        negative,
        digits,
        decimalPosition,
        isZero: digits.length === 0
    };
}


/**
 * Increments a digit string in the specified base.
 * Supports carry propagation.
 */
function incrementDigits(digits, base) {
    const chars = digits.split('');
    const alphabet = '0123456789';

    let carry = 1;

    for (let i = chars.length - 1; i >= 0 && carry; i--) {
        const value = parseInt(chars[i], base) + carry;

        chars[i] = alphabet[value % base];
        carry = Math.floor(value / base);
    }

    if (carry) {
        chars.unshift('1');
    }

    return chars.join('');
}


/**
 * Determines whether the retained digits should be incremented.
 */
function shouldIncrement(info, base, mode) {
    const {
        negative,
        discarded,
        lastKept
    } = info;

    // No discarded nonzero digits.
    if (!/[1-9]/.test(discarded)) {
        return false;
    }

    switch (mode) {
        case 'chop':
            // Round toward zero.
            return false;

        case 'round-up':
            // Round toward positive infinity.
            return !negative;

        case 'round-down':
            // Round toward negative infinity.
            return negative;

        case 'round-nearest-ties-to-even': {
            const first = parseInt(discarded[0], base);
            const halfway = base / 2;

            if (first > halfway) return true;
            if (first < halfway) return false;

            // Beyond halfway if subsequent digits are nonzero.
            if (/[1-9]/.test(discarded.slice(1))) {
                return true;
            }

            // Exact tie: retained digit must be even.
            return parseInt(lastKept, base) % 2 !== 0;
        }

        default:
            throw new Error(`Unsupported rounding method: ${mode}`);
    }
}


/**
 * Reconstructs the rounded number.
 */
function formatResult(digits, decimalPosition, negative) {
    let result;

    if (decimalPosition <= 0) {
        result = '0.' + '0'.repeat(-decimalPosition) + digits;
    } else if (decimalPosition >= digits.length) {
        result = digits + '0'.repeat(decimalPosition - digits.length);
    } else {
        result =
            digits.slice(0, decimalPosition) +
            '.' +
            digits.slice(decimalPosition);
    }
    
    return (negative ? '-' : '') + result;
}


/**
 * Shared rounding implementation.
 */
function applyRounding(num, base, targetDigits, mode) {
    const parsed = parseNumber(num);

    if (parsed.isZero) {
        if (targetDigits == 1) 
            return parsed.negative ? '-0' : '0';
        else {
            let zero = parsed.negative ? '-0.' : '0.';
            return zero + '0'.repeat(targetDigits - 1);
        }
    }

    let {
        negative,
        digits,
        decimalPosition
    } = parsed;

    if (digits.length < targetDigits) {
        digits = digits + '0'.repeat(targetDigits - digits.length)
    }

    // Separate retained and discarded digits.
    const kept = digits.slice(0, targetDigits);
    const discarded = digits.slice(targetDigits);

    // No rounding needed.
    if (discarded.length === 0) {
        return formatResult(digits, decimalPosition, negative);
    }

    const info = {
        negative,
        discarded,
        lastKept: kept[kept.length - 1]
    };

    if (shouldIncrement(info, base, mode)) {
        let incremented = incrementDigits(kept, base);

        if (incremented.length > targetDigits) {
            decimalPosition++;
            incremented = incremented.slice(0, targetDigits);
        }


        return formatResult(
            incremented,
            decimalPosition,
            negative
        );
    }

    return formatResult(kept, decimalPosition, negative);
}