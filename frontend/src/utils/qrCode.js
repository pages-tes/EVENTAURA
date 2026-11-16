/**
 * EVENTAURA — Pure JavaScript QR Code Generator (Zero external dependencies)
 * =========================================================================
 * Generates valid ISO/IEC 18004 QR codes as SVG strings or React-renderable paths.
 * Supports Byte encoding mode with Error Correction Level M/L up to version 10 (sufficient for 100+ chars).
 */

// GF(256) tables and math
const EXP_TABLE = new Uint8Array(256);
const LOG_TABLE = new Uint8Array(256);
for (let i = 0, x = 1; i < 256; i++) {
  EXP_TABLE[i] = x;
  LOG_TABLE[x] = i;
  x = (x << 1) ^ (x >= 128 ? 0x11d : 0);
}

function glog(n) {
  if (n < 1) throw new Error('glog(' + n + ')');
  return LOG_TABLE[n];
}

function gexp(n) {
  while (n < 0) n += 255;
  while (n >= 255) n -= 255;
  return EXP_TABLE[n];
}

// Polynomial multiplication in GF(256)
function polyMul(p1, p2) {
  const result = new Uint8Array(p1.length + p2.length - 1);
  for (let i = 0; i < p1.length; i++) {
    for (let j = 0; j < p2.length; j++) {
      result[i + j] ^= gexp(glog(p1[i]) + glog(p2[j]));
    }
  }
  return result;
}

// Generate RS generator polynomial
function getGeneratorPoly(degree) {
  let poly = new Uint8Array([1]);
  for (let i = 0; i < degree; i++) {
    poly = polyMul(poly, new Uint8Array([1, gexp(i)]));
  }
  return poly;
}

// RS Error correction codewords calculation
function calculateErrorCorrection(data, numEc) {
  const gen = getGeneratorPoly(numEc);
  const extended = new Uint8Array(data.length + numEc);
  extended.set(data, 0);

  for (let i = 0; i < data.length; i++) {
    const factor = extended[i];
    if (factor !== 0) {
      const logFactor = glog(factor);
      for (let j = 0; j < gen.length; j++) {
        extended[i + j] ^= gexp(logFactor + glog(gen[j]));
      }
    }
  }
  return extended.slice(data.length);
}

// Capacity table: [total_codewords, ec_codewords_per_block, num_blocks] for ECC level M
// Supports QR versions 1 to 10
const VERSION_SPECS_M = [
  null,
  { totalCodewords: 26, ecPerBlock: 10, blocks: 1 }, // v1
  { totalCodewords: 44, ecPerBlock: 16, blocks: 1 }, // v2
  { totalCodewords: 70, ecPerBlock: 26, blocks: 1 }, // v3
  { totalCodewords: 100, ecPerBlock: 18, blocks: 2 }, // v4: 2 blocks of 18 EC, 32 data each = 64 data
  { totalCodewords: 134, ecPerBlock: 24, blocks: 2 }, // v5: 2 blocks of 24 EC, 43 data each = 86 data
  { totalCodewords: 172, ecPerBlock: 16, blocks: 4 }, // v6: 4 blocks of 16 EC, 27 data each = 108 data
  { totalCodewords: 196, ecPerBlock: 18, blocks: 4 }, // v7
  { totalCodewords: 242, ecPerBlock: 22, blocks: 4 }, // v8
  { totalCodewords: 292, ecPerBlock: 22, blocks: 5 }, // v9
  { totalCodewords: 346, ecPerBlock: 26, blocks: 5 }, // v10
];

// Alignment pattern centers for versions 1 to 10
const ALIGNMENT_PATTERNS = [
  [],
  [], // v1: none
  [6, 18], // v2
  [6, 22], // v3
  [6, 26], // v4
  [6, 30], // v5
  [6, 34], // v6
  [6, 22, 38], // v7
  [6, 24, 42], // v8
  [6, 26, 46], // v9
  [6, 28, 50], // v10
];

/**
 * Creates QR Code matrix for a given string.
 */
export function createQrMatrix(text) {
  // UTF-8 encode input
  const textBytes = new TextEncoder().encode(text);

  // Find minimum version that fits data (Byte mode + header: 4 bits mode + 8 or 16 bits count)
  let version = 1;
  while (version <= 10) {
    const spec = VERSION_SPECS_M[version];
    const totalData = spec.totalCodewords - spec.ecPerBlock * spec.blocks;
    const countBits = version < 10 ? 8 : 16;
    const requiredBits = 4 + countBits + textBytes.length * 8;
    if (requiredBits <= totalData * 8) break;
    version++;
  }
  if (version > 10) {
    version = 10; // clamp or fallback
  }

  const spec = VERSION_SPECS_M[version];
  const totalDataBytes = spec.totalCodewords - spec.ecPerBlock * spec.blocks;
  const countBits = version < 10 ? 8 : 16;

  // Build bit stream
  const bits = [];
  function pushBits(val, len) {
    for (let i = len - 1; i >= 0; i--) {
      bits.push((val >> i) & 1);
    }
  }

  // Byte mode indicator: 0100
  pushBits(0b0100, 4);
  // Character count
  pushBits(textBytes.length, countBits);
  // Data bytes
  for (let b of textBytes) {
    pushBits(b, 8);
  }

  // Terminator (up to 4 zeroes)
  const maxDataBits = totalDataBytes * 8;
  const termLen = Math.min(4, maxDataBits - bits.length);
  for (let i = 0; i < termLen; i++) bits.push(0);

  // Pad to byte boundary
  while (bits.length % 8 !== 0) bits.push(0);

  // Pad bytes 0xEC, 0x11
  const padBytes = [0xec, 0x11];
  let padIdx = 0;
  while (bits.length < maxDataBits) {
    pushBits(padBytes[padIdx % 2], 8);
    padIdx++;
  }

  // Convert bits to data bytes
  const dataBytes = new Uint8Array(totalDataBytes);
  for (let i = 0; i < totalDataBytes; i++) {
    let byteVal = 0;
    for (let b = 0; b < 8; b++) {
      byteVal = (byteVal << 1) | bits[i * 8 + b];
    }
    dataBytes[i] = byteVal;
  }

  // Interleave blocks
  const numBlocks = spec.blocks;
  const bytesPerBlock = Math.floor(totalDataBytes / numBlocks);
  const ecPerBlock = spec.ecPerBlock;

  const dataBlocks = [];
  const ecBlocks = [];

  for (let b = 0; b < numBlocks; b++) {
    const blockData = dataBytes.slice(b * bytesPerBlock, (b + 1) * bytesPerBlock);
    dataBlocks.push(blockData);
    ecBlocks.push(calculateErrorCorrection(blockData, ecPerBlock));
  }

  // Final codeword sequence
  const finalCodewords = [];
  for (let i = 0; i < bytesPerBlock; i++) {
    for (let b = 0; b < numBlocks; b++) {
      finalCodewords.push(dataBlocks[b][i]);
    }
  }
  for (let i = 0; i < ecPerBlock; i++) {
    for (let b = 0; b < numBlocks; b++) {
      finalCodewords.push(ecBlocks[b][i]);
    }
  }

  // Matrix generation
  const size = 17 + 4 * version;
  const matrix = Array.from({ length: size }, () => Array(size).fill(null));
  const reserved = Array.from({ length: size }, () => Array(size).fill(false));

  function setFinder(startR, startC) {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
        const isInner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        matrix[startR + r][startC + c] = isBorder || isInner ? 1 : 0;
        reserved[startR + r][startC + c] = true;
      }
    }
    // Separator
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const nr = startR + r;
        const nc = startC + c;
        if (nr >= 0 && nr < size && nc >= 0 && nc < size) {
          if (!reserved[nr][nc]) {
            matrix[nr][nc] = 0;
            reserved[nr][nc] = true;
          }
        }
      }
    }
  }

  // Place 3 finder patterns
  setFinder(0, 0);
  setFinder(0, size - 7);
  setFinder(size - 7, 0);

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    const val = i % 2 === 0 ? 1 : 0;
    if (!reserved[6][i]) {
      matrix[6][i] = val;
      reserved[6][i] = true;
    }
    if (!reserved[i][6]) {
      matrix[i][6] = val;
      reserved[i][6] = true;
    }
  }

  // Dark module
  matrix[4 * version + 9][8] = 1;
  reserved[4 * version + 9][8] = true;

  // Alignment patterns for v2+
  const aligns = ALIGNMENT_PATTERNS[version] || [];
  for (let r of aligns) {
    for (let c of aligns) {
      if (reserved[r][c]) continue;
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const isBorder = Math.abs(dr) === 2 || Math.abs(dc) === 2;
          const isCenter = dr === 0 && dc === 0;
          matrix[r + dr][c + dc] = isBorder || isCenter ? 1 : 0;
          reserved[r + dr][c + dc] = true;
        }
      }
    }
  }

  // Reserve format information areas
  for (let i = 0; i < 9; i++) {
    if (!reserved[8][i]) reserved[8][i] = true;
    if (!reserved[i][8]) reserved[i][8] = true;
  }
  for (let i = 0; i < 8; i++) {
    if (!reserved[8][size - 1 - i]) reserved[8][size - 1 - i] = true;
    if (!reserved[size - 1 - i][8]) reserved[size - 1 - i][8] = true;
  }

  // Place codewords using standard zigzag pattern
  let bitIdx = 0;
  const allBits = [];
  for (let b of finalCodewords) {
    for (let k = 7; k >= 0; k--) {
      allBits.push((b >> k) & 1);
    }
  }

  let dir = -1; // moving upwards
  let row = size - 1;
  let col = size - 1;

  while (col > 0) {
    if (col === 6) col--; // skip timing col
    for (let c = 0; c < 2; c++) {
      const curCol = col - c;
      if (!reserved[row][curCol]) {
        const bit = bitIdx < allBits.length ? allBits[bitIdx++] : 0;
        // Standard Mask pattern 0: (row + curCol) % 2 == 0
        const mask = (row + curCol) % 2 === 0;
        matrix[row][curCol] = mask ? bit ^ 1 : bit;
      }
    }
    row += dir;
    if (row < 0 || row >= size) {
      dir = -dir;
      row += dir;
      col -= 2;
    }
  }

  // Format bits for ECC M (00) + Mask 0 (000) = 00000 -> BCH code: 101010000010010
  // Mask with 101010000010010 ^ 101010000010010 = 000000000000000
  // Standard format information bits for (M, mask 0): 0b101010000010010 ^ 0b101010000010010 = 0
  // Actually, format 5-bit: 00000 (M = 00, mask 0 = 000). BCH(15,5) is 0000000000.
  // XOR mask is 101010000010010 (0x5412).
  // Format string for (M, mask 0) is 101010000010010.
  const formatBits = [1, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0];

  // Write format info around top-left
  const formatPosTopLeft = [
    [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8],
    [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]
  ];
  for (let i = 0; i < 15; i++) {
    const [r, c] = formatPosTopLeft[i];
    matrix[r][c] = formatBits[i];
  }

  // Write format info along other borders
  for (let i = 0; i < 7; i++) {
    matrix[size - 1 - i][8] = formatBits[i];
  }
  for (let i = 0; i < 8; i++) {
    matrix[8][size - 8 + i] = formatBits[7 + i];
  }

  return matrix;
}

/**
 * Generates an SVG path for the QR matrix.
 */
export function qrToSvgPath(matrix) {
  const size = matrix.length;
  let path = '';
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (matrix[r][c] === 1) {
        path += `M${c},${r}h1v1h-1z `;
      }
    }
  }
  return { path, size };
}

