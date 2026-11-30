/**
 * Function that converts a decimal number to its 64-bit double-precision binary and
 * hexadecimal representations
 *
 * @param {number|string} num - Decimal value to convert
 * @returns An object containing the binary representation, its IEEE 754 segments,
 * and the hexadecimal representation prefixed with "0x"
 */
export function decimalToDP(num) {
  // Normalize input then store as a JavaScript DP
  const decimal = Number(num);

  // Use an 8-byte buffer to read the IEEE 754 double-precision representation.
  const view = new DataView(new ArrayBuffer(8));
  view.setFloat64(0, decimal);

  let binary = "", hexadecimal = "";
  
  // Convert each byte to fixed-width binary and uppercase hexadecimal.
  for (let i = 0; i < 8; i++) {
    const byte = view.getUint8(i);
    binary += byte.toString(2).padStart(8, "0");
    hexadecimal += byte.toString(16).padStart(2, "0").toUpperCase();
  }

  // Outputs in string format
  return {
    binary,
    segmented_binary: {
      sign: binary.slice(0, 1),
      exponent: binary.slice(1, 12),
      fraction: binary.slice(12),
    },
    hexadecimal: "0x" + hexadecimal,
  };
}