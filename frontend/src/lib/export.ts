import type { Assignment } from './types';

export function exportToJSON(
  matrix: number[][],
  assignment: Assignment[],
  totalCost: number
) {
  const data = {
    timestamp: new Date().toISOString(),
    matrix,
    assignment: assignment.map(a => ({
      agent: a.agentIndex,
      task: a.taskIndex,
      cost: a.cost,
    })),
    totalCost,
  };

  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/json',
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `assignment-${Date.now()}.json`;
  link.click();
  URL.revokeObjectURL(url);
}
