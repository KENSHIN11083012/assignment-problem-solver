import type { Assignment } from './types';

export interface StoredSolution {
  id: string;
  timestamp: number;
  matrix: number[][];
  assignment: Assignment[];
  totalCost: number;
}

export function saveSolution(matrix: number[][], assignment: Assignment[], totalCost: number) {
  const solutions: StoredSolution[] = JSON.parse(
    localStorage.getItem('solutions') || '[]'
  );

  const newSolution: StoredSolution = {
    id: Date.now().toString(),
    timestamp: Date.now(),
    matrix,
    assignment,
    totalCost,
  };

  solutions.unshift(newSolution);
  if (solutions.length > 5) {
    solutions.pop();
  }

  localStorage.setItem('solutions', JSON.stringify(solutions));
}

export function getSolutions(): StoredSolution[] {
  return JSON.parse(localStorage.getItem('solutions') || '[]');
}
