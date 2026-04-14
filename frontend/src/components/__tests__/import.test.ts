import '@testing-library/jest-dom';
import { parseCSV, parseJSON } from '../../lib/import';

describe('parseCSV', () => {
  it('parses a valid 3x3 CSV', () => {
    const { matrix, error } = parseCSV('4,8,7\n5,9,5\n7,6,8');
    expect(error).toBeUndefined();
    expect(matrix).toEqual([[4,8,7],[5,9,5],[7,6,8]]);
  });

  it('accepts semicolon separator', () => {
    const { matrix, error } = parseCSV('1;2\n3;4');
    expect(error).toBeUndefined();
    expect(matrix).toEqual([[1,2],[3,4]]);
  });

  it('rejects negative values', () => {
    const { error } = parseCSV('1,2\n-3,4');
    expect(error).toMatch(/negativo/i);
  });

  it('rejects non-numeric values', () => {
    const { error } = parseCSV('1,2\nA,4');
    expect(error).toMatch(/numérico/i);
  });

  it('rejects 1x1 matrix', () => {
    const { error } = parseCSV('5');
    expect(error).toMatch(/2×2/);
  });

  it('rejects inconsistent row lengths', () => {
    const { error } = parseCSV('1,2,3\n4,5');
    expect(error).toMatch(/columnas/i);
  });
});

describe('parseJSON', () => {
  it('parses a plain 2D array', () => {
    const { matrix, error } = parseJSON('[[1,2],[3,4]]');
    expect(error).toBeUndefined();
    expect(matrix).toEqual([[1,2],[3,4]]);
  });

  it('parses { matrix: [[...]] } object', () => {
    const { matrix, error } = parseJSON('{"matrix":[[4,8,7],[5,9,5],[7,6,8]]}');
    expect(error).toBeUndefined();
    expect(matrix).toEqual([[4,8,7],[5,9,5],[7,6,8]]);
  });

  it('also accepts exported solver JSON', () => {
    const json = JSON.stringify({
      timestamp: '2026-01-01',
      matrix: [[1,2],[3,4]],
      totalCost: 5,
    });
    const { matrix, error } = parseJSON(json);
    expect(error).toBeUndefined();
    expect(matrix).toEqual([[1,2],[3,4]]);
  });

  it('rejects invalid JSON', () => {
    const { error } = parseJSON('{bad json}');
    expect(error).toMatch(/inválido/i);
  });

  it('rejects negative values', () => {
    const { error } = parseJSON('[[-1,2],[3,4]]');
    expect(error).toMatch(/negativo/i);
  });

  it('rejects non-array JSON', () => {
    const { error } = parseJSON('{"foo":"bar"}');
    expect(error).toMatch(/array/i);
  });
});
