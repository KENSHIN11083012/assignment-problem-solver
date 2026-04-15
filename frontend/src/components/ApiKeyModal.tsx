import { useState, useEffect } from 'react';

const STORAGE_KEY = 'gemini_api_key';

export function getStoredApiKey(): string {
  if (typeof window === 'undefined') return '';
  return localStorage.getItem(STORAGE_KEY) ?? '';
}

export default function ApiKeyModal() {
  const [open, setOpen] = useState(false);
  const [key, setKey] = useState('');
  const [saved, setSaved] = useState(false);
  const [hasKey, setHasKey] = useState(false);

  useEffect(() => {
    const stored = getStoredApiKey();
    setKey(stored);
    setHasKey(!!stored);
  }, [open]);

  const handleSave = () => {
    const trimmed = key.trim();
    if (trimmed) {
      localStorage.setItem(STORAGE_KEY, trimmed);
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
    setHasKey(!!trimmed);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleRemove = () => {
    localStorage.removeItem(STORAGE_KEY);
    setKey('');
    setHasKey(false);
  };

  return (
    <>
      {/* Botón en el header */}
      <button
        onClick={() => setOpen(true)}
        title="Configurar API Key de Gemini"
        className={`flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg border transition-colors
          ${hasKey
            ? 'bg-purple-50 dark:bg-purple-900/30 border-purple-200 dark:border-purple-700 text-purple-700 dark:text-purple-300 hover:bg-purple-100 dark:hover:bg-purple-900/50'
            : 'bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
          }`}
      >
        <span>{hasKey ? '✦' : '🔑'}</span>
        <span className="hidden sm:inline">{hasKey ? 'API Key configurada' : 'Configurar IA'}</span>
        {hasKey && <span className="w-1.5 h-1.5 bg-green-400 rounded-full" />}
      </button>

      {/* Modal */}
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          onClick={e => e.target === e.currentTarget && setOpen(false)}
        >
          <div className="w-full max-w-md bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">

            {/* Header */}
            <div className="bg-gradient-to-r from-purple-600 to-purple-700 px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2 text-white">
                <span className="text-xl">✦</span>
                <div>
                  <p className="font-semibold">Configurar Tutor IA</p>
                  <p className="text-xs text-purple-200">Powered by Google Gemini</p>
                </div>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="text-white/70 hover:text-white text-xl leading-none transition-colors"
              >
                ✕
              </button>
            </div>

            <div className="px-6 py-5 space-y-5">

              {/* Estado actual */}
              {hasKey ? (
                <div className="flex items-center gap-2 px-3 py-2 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-700 rounded-lg">
                  <span className="w-2 h-2 bg-green-400 rounded-full flex-shrink-0" />
                  <p className="text-sm text-green-700 dark:text-green-300">API Key configurada y activa</p>
                </div>
              ) : (
                <div className="flex items-center gap-2 px-3 py-2 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-lg">
                  <span className="text-amber-500 flex-shrink-0">⚠</span>
                  <p className="text-sm text-amber-700 dark:text-amber-300">Sin API Key — el Tutor IA no funcionará</p>
                </div>
              )}

              {/* Cómo obtener la key */}
              <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 space-y-3">
                <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">¿Cómo obtener tu API Key gratis?</p>
                <ol className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                  <li className="flex gap-2">
                    <span className="w-5 h-5 bg-purple-100 dark:bg-purple-900/50 text-purple-600 dark:text-purple-300 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">1</span>
                    Entra a <strong>Google AI Studio</strong>
                  </li>
                  <li className="flex gap-2">
                    <span className="w-5 h-5 bg-purple-100 dark:bg-purple-900/50 text-purple-600 dark:text-purple-300 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">2</span>
                    Inicia sesión con tu cuenta de Google
                  </li>
                  <li className="flex gap-2">
                    <span className="w-5 h-5 bg-purple-100 dark:bg-purple-900/50 text-purple-600 dark:text-purple-300 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">3</span>
                    Clic en <strong>"Get API Key"</strong> → <strong>"Create API Key"</strong>
                  </li>
                  <li className="flex gap-2">
                    <span className="w-5 h-5 bg-purple-100 dark:bg-purple-900/50 text-purple-600 dark:text-purple-300 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">4</span>
                    Copia la key y pégala aquí abajo
                  </li>
                </ol>
                <a
                  href="https://aistudio.google.com/apikey"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full py-2 bg-purple-600 hover:bg-purple-700 text-white text-sm font-semibold rounded-lg transition-colors"
                >
                  Ir a Google AI Studio →
                </a>
              </div>

              {/* Input */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Tu API Key
                </label>
                <input
                  type="password"
                  value={key}
                  onChange={e => setKey(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSave()}
                  placeholder="AIzaSy..."
                  className="w-full px-3 py-2.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent font-mono"
                />
                <p className="text-xs text-gray-400 dark:text-gray-500">
                  La key se guarda solo en tu navegador (localStorage) y nunca se comparte.
                </p>
              </div>

              {/* Acciones */}
              <div className="flex gap-2 pt-1">
                {hasKey && (
                  <button
                    onClick={handleRemove}
                    className="px-4 py-2 text-sm font-medium text-red-600 dark:text-red-400 border border-red-200 dark:border-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                  >
                    Eliminar
                  </button>
                )}
                <button
                  onClick={handleSave}
                  className="flex-1 py-2 text-sm font-semibold bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
                >
                  {saved ? '✓ Guardado' : 'Guardar API Key'}
                </button>
              </div>

            </div>
          </div>
        </div>
      )}
    </>
  );
}
