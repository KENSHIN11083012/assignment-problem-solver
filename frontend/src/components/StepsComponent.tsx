import { useState, useEffect } from 'react';
import StepVisualizer from './StepVisualizer';
import type { Step } from '../lib/types';
import type { AIContext } from '../lib/api';

export default function StepsComponent() {
  const [steps, setSteps] = useState<Step[]>([]);
  const [aiContext, setAiContext] = useState<Omit<AIContext, 'step' | 'step_index'> | null>(null);

  useEffect(() => {
    const handleResultUpdate = (event: Event) => {
      const data = (event as CustomEvent).detail;
      const steps: Step[] = data.steps || [];
      setSteps(steps);
      setAiContext({
        original_matrix: data.matrix || [],
        total_steps: steps.length,
        all_steps: steps,
        assignment: data.assignment || [],
        total_cost: data.total_cost ?? null,
        problem_type: data.problem_type ?? 'minimize',
      });
    };

    window.addEventListener('resultUpdated', handleResultUpdate);
    return () => window.removeEventListener('resultUpdated', handleResultUpdate);
  }, []);

  if (steps.length === 0) {
    return null;
  }

  return <StepVisualizer steps={steps} aiContext={aiContext} />;
}
