export interface ImportResult {
  matrix: number[][];
  error?: string;
}

export function parseCSV(text: string): ImportResult {
  const lines = text
    .trim()
    .split('\n')
    .map(l => l.trim())
    .filter(l => l.length > 0);

  if (lines.length === 0) return { matrix: [], error: 'Archivo CSV vacío' };

  const matrix: number[][] = [];

  for (let i = 0; i < lines.length; i++) {
    // Accept comma or semicolon as separator
    const sep = lines[i].includes(';') ? ';' : ',';
    const values = lines[i].split(sep).map(v => v.trim());
    const row: number[] = [];

    for (const v of values) {
      const num = Number(v);
      if (isNaN(num)) {
        return { matrix: [], error: `Valor no numérico en fila ${i + 1}: "${v}"` };
      }
      if (num < 0) {
        return { matrix: [], error: `Valor negativo en fila ${i + 1}: ${num}` };
      }
      row.push(num);
    }

    if (matrix.length > 0 && row.length !== matrix[0].length) {
      return { matrix: [], error: `Fila ${i + 1} tiene ${row.length} columnas, se esperaban ${matrix[0].length}` };
    }

    matrix.push(row);
  }

  if (matrix.length < 2 || matrix[0].length < 2) {
    return { matrix: [], error: 'La matriz debe ser al menos 2×2' };
  }
  if (matrix.length > 20 || matrix[0].length > 20) {
    return { matrix: [], error: 'La matriz no puede exceder 20×20' };
  }

  return { matrix };
}

export function parseJSON(text: string): ImportResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { matrix: [], error: 'JSON inválido' };
  }

  // Accept { matrix: [[...]] }  or  [[...]]  directly
  let raw: unknown = parsed;
  if (
    parsed !== null &&
    typeof parsed === 'object' &&
    !Array.isArray(parsed) &&
    'matrix' in (parsed as object)
  ) {
    raw = (parsed as { matrix: unknown }).matrix;
  }

  if (!Array.isArray(raw)) {
    return { matrix: [], error: 'El JSON debe contener un array 2D o un objeto con clave "matrix"' };
  }

  const matrix: number[][] = [];
  for (let i = 0; i < (raw as unknown[]).length; i++) {
    const row = (raw as unknown[])[i];
    if (!Array.isArray(row)) {
      return { matrix: [], error: `Fila ${i + 1} no es un array` };
    }
    const numRow: number[] = [];
    for (const v of row as unknown[]) {
      const num = Number(v);
      if (isNaN(num)) return { matrix: [], error: `Valor no numérico en fila ${i + 1}: "${v}"` };
      if (num < 0) return { matrix: [], error: `Valor negativo en fila ${i + 1}: ${num}` };
      numRow.push(num);
    }
    if (matrix.length > 0 && numRow.length !== matrix[0].length) {
      return { matrix: [], error: `Fila ${i + 1} tiene columnas inconsistentes` };
    }
    matrix.push(numRow);
  }

  if (matrix.length < 2 || matrix[0].length < 2) {
    return { matrix: [], error: 'La matriz debe ser al menos 2×2' };
  }
  if (matrix.length > 20 || matrix[0].length > 20) {
    return { matrix: [], error: 'La matriz no puede exceder 20×20' };
  }

  return { matrix };
}

export function readFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = e => resolve(e.target?.result as string);
    reader.onerror = () => reject(new Error('No se pudo leer el archivo'));
    reader.readAsText(file);
  });
}
