import { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import type { Step } from '../lib/types';
import InfoIcon from './InfoIcon';
import type { TooltipKey } from '../lib/tooltips';
import { explainStep, askQuestion } from '../lib/api';
import type { AIContext } from '../lib/api';
import { getStoredApiKey } from './ApiKeyModal';

function stepTipKey(iteration: number): TooltipKey {
  if (iteration === 1) return 'step1';
  if (iteration === 2) return 'step2';
  return 'stepOptimal';
}

interface Message {
  role: 'assistant' | 'user';
  text: string;
}

interface StepVisualizerProps {
  steps: Step[];
  aiContext: Omit<AIContext, 'step' | 'step_index'> | null;
}

function TypingIndicator() {
  return (
    <div className="flex items-center gap-1 px-1 py-1">
      {[0, 1, 2].map(i => (
        <span
          key={i}
          className="w-2 h-2 bg-purple-400 rounded-full animate-bounce"
          style={{ animationDelay: `${i * 120}ms` }}
        />
      ))}
    </div>
  );
}

function AIMessage({ text }: { text: string }) {
  return (
    <div className="prose prose-sm dark:prose-invert max-w-none text-gray-800 dark:text-gray-200
      prose-p:my-1 prose-p:leading-relaxed
      prose-ul:my-1 prose-ul:pl-4
      prose-ol:my-1 prose-ol:pl-4
      prose-li:my-0.5
      prose-strong:text-purple-700 dark:prose-strong:text-purple-300
      prose-code:bg-gray-200 dark:prose-code:bg-gray-700 prose-code:px-1 prose-code:rounded prose-code:text-xs prose-code:font-mono
      prose-headings:text-gray-900 dark:prose-headings:text-gray-100 prose-headings:font-semibold prose-headings:my-1
    ">
      <ReactMarkdown>{text}</ReactMarkdown>
    </div>
  );
}

export default function StepVisualizer({ steps, aiContext }: StepVisualizerProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [messages, setMessages] = useState<Message[]>([]);
  const [question, setQuestion] = useState('');
  const [loadingExplain, setLoadingExplain] = useState(false);
  const [loadingAsk, setLoadingAsk] = useState(false);
  const [hasApiKey, setHasApiKey] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setCurrentStep(0);
    setMessages([]);
  }, [steps]);

  useEffect(() => {
    const check = () => setHasApiKey(!!getStoredApiKey());
    check();
    window.addEventListener('storage', check);
    return () => window.removeEventListener('storage', check);
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loadingExplain, loadingAsk]);

  if (!steps || steps.length === 0) return null;

  const safeIndex = Math.min(currentStep, steps.length - 1);
  const step = steps[safeIndex];
  const isLoading = loadingExplain || loadingAsk;

  const buildCtx = (): AIContext => ({
    ...aiContext!,
    step,
    step_index: safeIndex,
  });

  const handleExplain = async () => {
    if (!aiContext || isLoading) return;
    setLoadingExplain(true);
    try {
      const text = await explainStep(buildCtx());
      setMessages(prev => [...prev, { role: 'assistant', text }]);
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', text: 'No se pudo generar la explicación. Intenta de nuevo.' }]);
    } finally {
      setLoadingExplain(false);
    }
  };

  const handleAsk = async () => {
    const q = question.trim();
    if (!q || !aiContext || isLoading) return;
    setMessages(prev => [...prev, { role: 'user', text: q }]);
    setQuestion('');
    setLoadingAsk(true);
    try {
      const text = await askQuestion({ ...buildCtx(), question: q });
      setMessages(prev => [...prev, { role: 'assistant', text }]);
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', text: 'No se pudo responder. Intenta de nuevo.' }]);
    } finally {
      setLoadingAsk(false);
    }
  };

  return (
    <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-6">

      {/* ── Columna izquierda: pasos ── */}
      <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 p-6 flex flex-col gap-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100">
            Pasos del Algoritmo
          </h3>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
            Paso {safeIndex + 1} de {steps.length}
          </p>
        </div>

        {/* Barra de progreso */}
        <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-1.5">
          <div
            className="bg-blue-500 h-1.5 rounded-full transition-all duration-300"
            style={{ width: `${((safeIndex + 1) / steps.length) * 100}%` }}
          />
        </div>

        {/* Descripción */}
        <div className="flex items-start gap-2 bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 rounded-lg px-3 py-2">
          <span className="text-blue-500 mt-0.5 text-base">ℹ</span>
          <p className="text-sm text-blue-700 dark:text-blue-300 flex-1">{step.description}</p>
          <InfoIcon tipKey={stepTipKey(step.iteration)} position="left" />
        </div>

        {/* Matriz */}
        <div className="overflow-x-auto bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
          <table className="border-collapse mx-auto">
            <tbody>
              {step.matrix.map((row, i) => (
                <tr key={i}>
                  {row.map((val, j) => (
                    <td
                      key={`${i}-${j}`}
                      className={`w-11 h-11 text-center border font-mono text-sm font-medium transition-colors
                        ${val === 0
                          ? 'bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 border-blue-300 dark:border-blue-700'
                          : 'bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700'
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
        <div className="flex items-center gap-2 mt-auto">
          <button
            onClick={() => setCurrentStep(s => Math.max(0, s - 1))}
            disabled={safeIndex === 0}
            className="flex-1 py-2 text-sm font-medium bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            ← Anterior
          </button>
          <span className="text-xs text-gray-400 dark:text-gray-500 w-14 text-center">
            {safeIndex + 1} / {steps.length}
          </span>
          <button
            onClick={() => setCurrentStep(s => Math.min(steps.length - 1, s + 1))}
            disabled={safeIndex === steps.length - 1}
            className="flex-1 py-2 text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white rounded-lg disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            Siguiente →
          </button>
        </div>
      </div>

      {/* ── Columna derecha: asistente IA ── */}
      <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 flex flex-col overflow-hidden">

        {/* Header */}
        <div className="flex items-center gap-2 px-4 py-3 bg-gradient-to-r from-purple-600 to-purple-700 text-white">
          <span className="text-lg">✦</span>
          <div className="flex-1">
            <p className="text-sm font-semibold leading-none">Tutor IA</p>
            <p className="text-xs text-purple-200 mt-0.5">Powered by Gemini</p>
          </div>
          <span className="w-2 h-2 bg-green-400 rounded-full" title="Conectado" />
        </div>

        {/* Chat */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 min-h-[240px] max-h-[400px] bg-gray-50 dark:bg-gray-950">
          {messages.length === 0 && !isLoading && (
            <div className="flex flex-col items-center justify-center h-full text-center gap-3 py-8">
              {!hasApiKey ? (
                <>
                  <span className="text-4xl">🔑</span>
                  <p className="text-sm text-gray-500 dark:text-gray-400 max-w-xs">
                    Para usar el Tutor IA necesitas configurar tu <strong>API Key de Gemini</strong>.
                  </p>
                  <button
                    onClick={() => document.querySelector<HTMLButtonElement>('[title="Configurar API Key de Gemini"]')?.click()}
                    className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white text-sm font-semibold rounded-lg transition-colors"
                  >
                    Configurar API Key →
                  </button>
                </>
              ) : (
                <>
                  <span className="text-4xl">🤖</span>
                  <p className="text-sm text-gray-500 dark:text-gray-400 max-w-xs">
                    Haz clic en <strong>"Explicar este paso"</strong> o escribe una pregunta sobre el ejercicio.
                  </p>
                  <div className="flex flex-wrap gap-2 justify-center mt-1">
                    {['¿Por qué se restan los mínimos?', '¿Qué significan los ceros?', '¿Cuál es la asignación óptima?'].map(s => (
                      <button
                        key={s}
                        onClick={() => setQuestion(s)}
                        className="text-xs px-2 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-full hover:bg-purple-200 dark:hover:bg-purple-800/40 transition-colors"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {messages.map((msg, idx) => (
            <div key={idx} className={`flex gap-2 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              {msg.role === 'assistant' && (
                <div className="w-7 h-7 rounded-full bg-purple-100 dark:bg-purple-900/50 flex items-center justify-center flex-shrink-0 mt-0.5 text-sm">
                  ✦
                </div>
              )}
              <div
                className={`max-w-[82%] px-3 py-2.5 rounded-2xl text-sm shadow-sm
                  ${msg.role === 'user'
                    ? 'bg-blue-600 text-white rounded-tr-sm'
                    : 'bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-tl-sm'
                  }`}
              >
                {msg.role === 'assistant'
                  ? <AIMessage text={msg.text} />
                  : <span className="leading-relaxed">{msg.text}</span>
                }
              </div>
              {msg.role === 'user' && (
                <div className="w-7 h-7 rounded-full bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center flex-shrink-0 mt-0.5 text-sm">
                  👤
                </div>
              )}
            </div>
          ))}

          {isLoading && (
            <div className="flex gap-2 justify-start">
              <div className="w-7 h-7 rounded-full bg-purple-100 dark:bg-purple-900/50 flex items-center justify-center flex-shrink-0 mt-0.5 text-sm">
                ✦
              </div>
              <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 px-3 py-2.5 rounded-2xl rounded-tl-sm shadow-sm">
                <TypingIndicator />
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Acciones */}
        <div className="px-4 py-3 border-t border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-900 space-y-2">
          <button
            onClick={handleExplain}
            disabled={isLoading || !aiContext}
            className="w-full py-2 text-sm font-semibold bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white rounded-lg disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm"
          >
            {loadingExplain ? 'Generando explicación...' : '✦ Explicar este paso'}
          </button>

          <div className="flex gap-2">
            <input
              type="text"
              value={question}
              onChange={e => setQuestion(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleAsk()}
              placeholder="Pregunta algo sobre el ejercicio..."
              disabled={isLoading || !aiContext}
              className="flex-1 px-3 py-2 text-sm border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent disabled:opacity-50 transition-all"
            />
            <button
              onClick={handleAsk}
              disabled={!question.trim() || isLoading || !aiContext}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              ↑
            </button>
          </div>
        </div>
      </div>

    </div>
  );
}
