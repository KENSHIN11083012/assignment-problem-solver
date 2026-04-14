import { useState, useEffect } from 'react';
import ResultsPanel from './ResultsPanel';
import type { Assignment } from '../lib/types';
import { saveSolution, getSolutions, type StoredSolution } from '../lib/storage';
import InfoIcon from './InfoIcon';

export default function ResultsComponent() {
  const [assignment, setAssignment] = useState<Assignment[] | null>(null);
  const [totalCost, setTotalCost] = useState<number | null>(null);
  const [matrix, setMatrix] = useState<number[][]>([]);
  const [error, setError] = useState<string | null>(null);
  const [solutions, setSolutions] = useState<StoredSolution[]>([]);

  useEffect(() => {
    setSolutions(getSolutions());

    const handleResultUpdate = (event: Event) => {
      const data = (event as CustomEvent).detail;
      const assignments: Assignment[] = (data.assignment || []).map(
        ([agentIndex, taskIndex, cost]: [number, number, number]) => ({
          agentIndex,
          taskIndex,
          cost,
        })
      );
      const mat: number[][] = data.matrix || [];
      setAssignment(assignments);
      setTotalCost(data.total_cost);
      setMatrix(mat);
      setError(null);

      saveSolution(mat, assignments, data.total_cost);
      setSolutions(getSolutions());
    };

    window.addEventListener('resultUpdated', handleResultUpdate);
    return () => window.removeEventListener('resultUpdated', handleResultUpdate);
  }, []);

  const loadStoredSolution = (s: StoredSolution) => {
    setAssignment(s.assignment);
    setTotalCost(s.totalCost);
    setMatrix(s.matrix);
    setError(null);
  };

  return (
    <div className="space-y-4">
      <ResultsPanel
        assignment={assignment}
        totalCost={totalCost}
        matrix={matrix}
        error={error}
      />

      {solutions.length > 0 && (
        <div className="p-4 bg-white dark:bg-gray-900 rounded-lg shadow-lg border border-gray-100 dark:border-gray-700">
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center">
            Soluciones recientes<InfoIcon tipKey="history" position="right" />
          </h3>
          <div className="space-y-2">
            {solutions.map((s) => (
              <button
                key={s.id}
                onClick={() => loadStoredSolution(s)}
                className="w-full flex items-center justify-between px-3 py-2 bg-gray-50 dark:bg-gray-800 hover:bg-blue-50 dark:hover:bg-blue-900/30 border border-gray-200 dark:border-gray-600 hover:border-blue-300 dark:hover:border-blue-600 rounded-lg text-sm transition-colors text-left"
              >
                <span className="text-gray-600 dark:text-gray-400">
                  {s.matrix.length}×{s.matrix[0]?.length ?? 0} — {new Date(s.timestamp).toLocaleTimeString()}
                </span>
                <span className="font-bold text-blue-600 dark:text-blue-400">Costo: {s.totalCost}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
