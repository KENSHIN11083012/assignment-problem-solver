import { useState, useEffect } from 'react';
import StepVisualizer from './StepVisualizer';
import type { Step } from '../lib/types';

export default function StepsComponent() {
  const [steps, setSteps] = useState<Step[]>([]);

  useEffect(() => {
    const handleResultUpdate = (event: Event) => {
      const data = (event as CustomEvent).detail;
      setSteps(data.steps || []);
    };

    window.addEventListener('resultUpdated', handleResultUpdate);
    return () => window.removeEventListener('resultUpdated', handleResultUpdate);
  }, []);

  if (steps.length === 0) {
    return null;
  }

  return <StepVisualizer steps={steps} />;
}
