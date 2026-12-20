import { expect, test } from "bun:test";
import { qrMatrix, qrPath } from "../../src/lib/qr";

test("encodes verification URLs as a version 4 symbol with finder patterns", () => {
  const matrix = qrMatrix("https://fernandozea.com/verificar/FZ-2026-7KQ2MX");
  expect(matrix.length).toBe(33);
  for (const [x, y] of [
    [0, 0],
    [26, 0],
    [0, 26],
  ]) {
    expect(matrix[y].slice(x, x + 7).every(Boolean)).toBe(true);
    expect(
      matrix[y + 3]
        .slice(x, x + 7)
        .map(Number)
        .join(""),
    ).toBe("1011101");
  }
  expect(matrix[25][8]).toBe(true); // dark module
  expect(qrPath([[true]], 2)).toBe("M2,2h1v1h-1z");
  expect(() => qrMatrix("x".repeat(200))).toThrow();
});
