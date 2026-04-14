import { useEffect, useState } from 'react';
import { getExamples } from '../lib/api';
import type { Example } from '../lib/types';

interface ExamplesSelectorProps {
  onSelect: (matrix: number[][]) => void;
}

export default function ExamplesSelector({ onSelect }: ExamplesSelectorProps) {
  const [examples, setExamples] = useState<Example[]>([]);

  useEffect(() => {
    getExamples().then(setExamples).catch(console.error);
  }, []);

  return (
    <div className="p-4 border rounded-lg bg-white shadow-sm">
      <h2 className="text-lg font-semibold mb-3">Ejemplos</h2>
      <div className="flex flex-col gap-2">
        {examples.map((ex) => (
          <button
            key={ex.id}
            onClick={() => onSelect(ex.matrix)}
            className="text-left px-4 py-2 rounded border hover:bg-blue-50 hover:border-blue-300 transition-colors"
          >
            <span className="font-medium">{ex.name}</span>
            <span className="text-sm text-gray-500 ml-2">— {ex.description}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
