import { useRef, useState } from 'react';
import { parseCSV, parseJSON, readFile } from '../lib/import';

interface ImportButtonProps {
  onImport: (matrix: number[][]) => void;
}

export default function ImportButton({ onImport }: ImportButtonProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!inputRef.current) return;
    inputRef.current.value = '';
    if (!file) return;

    setError(null);
    setSuccess(null);

    let text: string;
    try {
      text = await readFile(file);
    } catch {
      setError('No se pudo leer el archivo');
      return;
    }

    const ext = file.name.split('.').pop()?.toLowerCase();
    const result = ext === 'json' ? parseJSON(text) : parseCSV(text);

    if (result.error) {
      setError(result.error);
      return;
    }

    onImport(result.matrix);
    setSuccess(`Importado: ${result.matrix.length}×${result.matrix[0].length}`);
    setTimeout(() => setSuccess(null), 3000);
  };

  return (
    <div>
      <input ref={inputRef} type="file" accept=".csv,.json" className="hidden" onChange={handleFile} />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 border border-gray-300 dark:border-gray-500 text-gray-700 dark:text-gray-300 text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
      >
        <span>↑</span> Importar CSV / JSON
      </button>
      {error && (
        <p className="mt-1 text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-700 rounded px-2 py-1">
          ✗ {error}
        </p>
      )}
      {success && (
        <p className="mt-1 text-xs text-green-700 dark:text-green-400 bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-700 rounded px-2 py-1">
          ✓ {success}
        </p>
      )}
    </div>
  );
}
