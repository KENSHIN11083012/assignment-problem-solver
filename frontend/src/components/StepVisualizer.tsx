import { useState } from 'react';
import type { Step } from '../lib/types';
import InfoIcon from './InfoIcon';
import type { TooltipKey } from '../lib/tooltips';

// Map step iteration number to its educational tooltip key
function stepTipKey(iteration: number): TooltipKey {
  if (iteration === 1) return 'step1';
  if (iteration === 2) return 'step2';
  return 'stepOptimal';
}

interface StepVisualizerProps {
  steps: Step[];
}

export default function StepVisualizer({ steps }: StepVisualizerProps) {
  const [currentStep, setCurrentStep] = useState(0);

  if (!steps || steps.length === 0) return null;

  const step = steps[currentStep];

  return (
    <div className="w-full p-6 bg-white dark:bg-gray-900 rounded-lg shadow-lg border border-gray-100 dark:border-gray-700">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-2">
          Pasos del Algoritmo
        </h3>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-1 flex items-center gap-1">
          {step.description}
          <InfoIcon tipKey={stepTipKey(step.iteration)} position="right" />
        </p>
        <p className="text-xs text-gray-500 dark:text-gray-500">Paso {currentStep + 1} de {steps.length}</p>
      </div>

      {/* Matriz */}
      <div className="mb-6 overflow-x-auto bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
        <table className="border-collapse border border-gray-300 dark:border-gray-600">
          <tbody>
            {step.matrix.map((row, i) => (
              <tr key={i}>
                {row.map((val, j) => (
                  <td
                    key={`${i}-${j}`}
                    className={`w-12 h-12 text-center border border-gray-300 dark:border-gray-600 font-mono text-sm transition-colors ${
                      val === 0
                        ? 'bg-blue-100 dark:bg-blue-900/50 font-bold text-blue-700 dark:text-blue-300'
                        : 'bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200'
                    }`}
                  >
                    {val}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Navegación */}
      <div className="flex gap-2">
        <button
          onClick={() => setCurrentStep(s => Math.max(0, s - 1))}
          disabled={currentStep === 0}
          className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          ← Anterior
        </button>
        <div className="flex-1 flex items-center justify-center text-sm text-gray-600 dark:text-gray-400">
          {currentStep + 1} / {steps.length}
        </div>
        <button
          onClick={() => setCurrentStep(s => Math.min(steps.length - 1, s + 1))}
          disabled={currentStep === steps.length - 1}
          className="px-4 py-2 bg-blue-600 dark:bg-blue-700 text-white rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          Siguiente →
        </button>
      </div>
    </div>
  );
}
