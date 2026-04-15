import React, { useState, useEffect, useMemo } from 'react';
import { getExamples } from '../lib/api';
import ImportButton from './ImportButton';
import InfoIcon from './InfoIcon';
import type { Example } from '../lib/types';

interface MatrixInputProps {
  onSolve: (matrix: number[][], type: string, prohibitions: [number, number][]) => void;
  loading?: boolean;
}

function validateMatrix(matrix: number[][]): { valid: boolean; message: string } {
  for (let i = 0; i < matrix.length; i++) {
    for (let j = 0; j < matrix[i].length; j++) {
      if (matrix[i][j] < 0) {
        return { valid: false, message: `Valor negativo en [${i + 1}][${j + 1}]` };
      }
    }
  }
  return { valid: true, message: `Matriz ${matrix.length}×${matrix[0].length} válida` };
}

export default function MatrixInput({ onSolve, loading = false }: MatrixInputProps) {
  const [rows, setRows] = useState(3);
  const [cols, setCols] = useState(3);
  const [matrix, setMatrix] = useState<number[][]>([
    [4, 8, 7],
    [5, 9, 5],
    [7, 6, 8],
  ]);
  const [problemType, setProblemType] = useState<'minimize' | 'maximize'>('minimize');
  const [prohibitions, setProhibitions] = useState<Set<string>>(new Set());
  const [examples, setExamples] = useState<Example[]>([]);

  const validation = useMemo(() => validateMatrix(matrix), [matrix]);

  useEffect(() => {
    getExamples().then(setExamples).catch(console.error);
  }, []);

  const handleRowsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newRows = parseInt(e.target.value);
    if (newRows >= 2 && newRows <= 20) {
      setRows(newRows);
      setMatrix(Array(newRows).fill(null).map(() => Array(cols).fill(1)));
      setProhibitions(new Set());
    }
  };

  const handleColsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newCols = parseInt(e.target.value);
    if (newCols >= 2 && newCols <= 20) {
      setCols(newCols);
      setMatrix(Array(rows).fill(null).map(() => Array(newCols).fill(1)));
      setProhibitions(new Set());
    }
  };

  const handleMatrixChange = (i: number, j: number, value: string) => {
    const num = parseInt(value);
    const newMatrix = matrix.map(row => [...row]);
    newMatrix[i][j] = isNaN(num) ? 0 : num;
    setMatrix(newMatrix);
  };

  const handleProhibition = (i: number, j: number) => {
    const key = `${i},${j}`;
    const next = new Set(prohibitions);
    next.has(key) ? next.delete(key) : next.add(key);
    setProhibitions(next);
  };

  const loadExample = (example: Example) => {
    setMatrix(example.matrix.map(row => [...row]));
    setRows(example.matrix.length);
    setCols(example.matrix[0].length);
    setProhibitions(new Set());
  };

  const handleImport = (imported: number[][]) => {
    setMatrix(imported);
    setRows(imported.length);
    setCols(imported[0].length);
    setProhibitions(new Set());
  };

  const handleSolve = () => {
    if (!validation.valid) return;
    const prohibitionsList: [number, number][] = Array.from(prohibitions).map(key => {
      const [i, j] = key.split(',').map(Number);
      return [i, j];
    });
    onSolve(matrix, problemType, prohibitionsList);
  };

  return (
    <div className="w-full p-6 bg-white dark:bg-gray-900 rounded-lg shadow-lg border border-gray-100 dark:border-gray-700">
      <h2 className="text-2xl font-bold mb-4 text-gray-800 dark:text-gray-100 flex items-center">
        Matriz de Costos
        <InfoIcon tipKey="costMatrix" position="right" />
      </h2>

      {/* Dimensión */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 flex items-center">
          Dimensión:
          <InfoIcon tipKey="dimension" />
        </label>
        <div className="flex items-center gap-2">
          <div className="flex-1">
            <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Filas (agentes)</label>
            <input
              type="number"
              min="2"
              max="20"
              value={rows}
              onChange={handleRowsChange}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <span className="mt-5 text-gray-500 dark:text-gray-400 font-bold">×</span>
          <div className="flex-1">
            <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Columnas (tareas)</label>
            <input
              type="number"
              min="2"
              max="20"
              value={cols}
              onChange={handleColsChange}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Tipo */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 flex items-center">
          Tipo:
          <InfoIcon tipKey={problemType === 'minimize' ? 'minimize' : 'maximize'} />
        </label>
        <select
          value={problemType}
          onChange={(e) => setProblemType(e.target.value as 'minimize' | 'maximize')}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="minimize">Minimizar</option>
          <option value="maximize">Maximizar</option>
        </select>
      </div>

      {/* Validación en tiempo real */}
      <div className={`mb-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
        validation.valid
          ? 'bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-700'
          : 'bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-700'
      }`}>
        {validation.valid ? '✓' : '✗'} {validation.message}
      </div>

      {/* Matriz */}
      <div className="mb-3 overflow-x-auto">
        <table className="border-collapse border border-gray-300 dark:border-gray-600">
          <tbody>
            {matrix.map((row, i) => (
              <tr key={i}>
                {row.map((val, j) => {
                  const isProhibited = prohibitions.has(`${i},${j}`);
                  const isNegative = val < 0;
                  return (
                    <td
                      key={`${i}-${j}`}
                      className={`p-1 border border-gray-300 dark:border-gray-600 ${
                        isProhibited
                          ? 'bg-red-100 dark:bg-red-900/40'
                          : isNegative
                          ? 'bg-yellow-50 dark:bg-yellow-900/30'
                          : 'bg-white dark:bg-gray-800'
                      }`}
                    >
                      <input
                        type="number"
                        value={val}
                        onChange={(e) => handleMatrixChange(i, j, e.target.value)}
                        onContextMenu={(e) => { e.preventDefault(); handleProhibition(i, j); }}
                        className={`w-14 h-10 text-center text-sm border rounded focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${
                          isProhibited
                            ? 'bg-red-100 dark:bg-red-900/40 text-red-500 line-through border-red-300 dark:border-red-700'
                            : isNegative
                            ? 'bg-yellow-50 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 border-yellow-300'
                            : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 border-gray-200 dark:border-gray-600'
                        }`}
                        title="Click derecho → marcar/desmarcar como prohibida"
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mb-4 px-3 py-2 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-md flex items-start gap-2">
        <span className="text-amber-500 text-base mt-0.5">⚠</span>
        <p className="text-xs text-amber-700 dark:text-amber-300 leading-relaxed">
          <strong>Prohibiciones:</strong> haz <strong>click derecho</strong> sobre cualquier celda de la matriz para marcarla como prohibida (aparece en rojo con tachado). Vuelve a hacer click derecho para quitarla.
          {prohibitions.size > 0 && (
            <span className="ml-1 font-semibold">— {prohibitions.size} celda{prohibitions.size > 1 ? 's' : ''} prohibida{prohibitions.size > 1 ? 's' : ''}.</span>
          )}
        </p>
        <InfoIcon tipKey="prohibition" position="bottom" />
      </div>

      {/* Ejemplos */}
      {examples.length > 0 && (
        <div className="mb-3">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Ejemplos:</label>
          <div className="flex flex-wrap gap-2">
            {examples.map((example) => (
              <button
                key={example.id}
                onClick={() => loadExample(example)}
                className="px-3 py-1 text-sm bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 border border-gray-300 dark:border-gray-500 text-gray-700 dark:text-gray-300 rounded transition-colors"
              >
                {example.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Importar */}
      <div className="mb-3 flex items-start gap-1">
        <div className="flex-1"><ImportButton onImport={handleImport} /></div>
        <div className="mt-2"><InfoIcon tipKey="importFile" position="left" /></div>
      </div>

      {/* Resolver */}
      <button
        onClick={handleSolve}
        disabled={loading || !validation.valid}
        className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg disabled:bg-gray-400 dark:disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors"
      >
        {loading ? 'Resolviendo...' : !validation.valid ? 'Matriz inválida' : 'Resolver'}
      </button>
    </div>
  );
}
