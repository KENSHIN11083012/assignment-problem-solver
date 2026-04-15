import { useState } from 'react';
import MatrixInput from './MatrixInput';
import { solveProblem } from '../lib/api';

export default function MatrixInputComponent() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSolve = async (
    matrix: number[][],
    type: string,
    prohibitions: [number, number][]
  ) => {
    setLoading(true);
    setError(null);

    try {
      const result = await solveProblem(
        matrix,
        type as 'minimize' | 'maximize',
        prohibitions
      );

      if (result.status === 'success') {
        (window as any).setSolverResult({ ...result.data, matrix, problem_type: type });
      } else {
        setError('Error al resolver el problema');
      }
    } catch (err: any) {
      setError(err.message || 'Error desconocido');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <MatrixInput onSolve={handleSolve} loading={loading} />
      {error && (
        <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          {error}
        </div>
      )}
    </div>
  );
}
