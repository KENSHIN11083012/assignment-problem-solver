import { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import type { Assignment } from '../lib/types';
import { exportToJSON } from '../lib/export';
import InfoIcon from './InfoIcon';
import AssignmentGraph from './AssignmentGraph';

interface ResultsPanelProps {
  assignment: Assignment[] | null;
  totalCost: number | null;
  matrix?: number[][];
  loading?: boolean;
  error?: string | null;
}

type Tab = 'bars' | 'graph';

export default function ResultsPanel({
  assignment,
  totalCost,
  matrix = [],
  loading = false,
  error = null,
}: ResultsPanelProps) {
  const [activeTab, setActiveTab] = useState<Tab>('bars');

  if (loading) {
    return (
      <div className="w-full p-6 bg-white dark:bg-gray-900 rounded-lg shadow-lg border border-gray-100 dark:border-gray-700 flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 dark:border-blue-400"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full p-6 bg-white dark:bg-gray-900 rounded-lg shadow-lg border-l-4 border-red-500">
        <h3 className="text-lg font-semibold text-red-600 dark:text-red-400 mb-2">Error</h3>
        <p className="text-gray-700 dark:text-gray-300">{error}</p>
      </div>
    );
  }

  if (!assignment || totalCost === null) {
    return (
      <div className="w-full p-6 bg-white dark:bg-gray-900 rounded-lg shadow-lg border border-gray-100 dark:border-gray-700">
        <p className="text-gray-500 dark:text-gray-400 text-center py-8">
          Ingresa una matriz y haz clic en "Resolver"
        </p>
      </div>
    );
  }

  const chartData = assignment.map((a) => ({
    name: `A${a.agentIndex + 1}→T${a.taskIndex + 1}`,
    costo: a.cost,
  }));

  return (
    <div className="w-full space-y-4">
      {/* Costo Total */}
      <div className="p-6 bg-gradient-to-r from-blue-500 to-blue-600 dark:from-blue-700 dark:to-blue-800 rounded-lg shadow-lg text-white flex items-center justify-between">
        <div>
          <p className="text-sm font-medium opacity-90 flex items-center gap-1">
            Costo Total Mínimo
            <InfoIcon tipKey="totalCost" position="bottom" />
          </p>
          <p className="text-4xl font-bold">{totalCost}</p>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => exportToJSON(matrix, assignment, totalCost)}
            className="flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-sm font-medium transition-colors"
          >
            ↓ Exportar
          </button>
          <InfoIcon tipKey="exportJSON" position="left" />
        </div>
      </div>

      {/* Tabla */}
      <div className="p-6 bg-white dark:bg-gray-900 rounded-lg shadow-lg border border-gray-100 dark:border-gray-700 overflow-x-auto">
        <h3 className="text-lg font-semibold mb-4 text-gray-800 dark:text-gray-100 flex items-center">
          Asignaciones<InfoIcon tipKey="assignment" />
        </h3>
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b-2 border-gray-300 dark:border-gray-600">
              <th className="text-left py-2 px-3 font-semibold text-gray-700 dark:text-gray-300">Agente</th>
              <th className="text-left py-2 px-3 font-semibold text-gray-700 dark:text-gray-300">Tarea</th>
              <th className="text-right py-2 px-3 font-semibold text-gray-700 dark:text-gray-300">Costo</th>
            </tr>
          </thead>
          <tbody>
            {assignment.map((a, idx) => (
              <tr key={idx} className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                <td className="py-2 px-3 text-gray-800 dark:text-gray-200">A{a.agentIndex + 1}</td>
                <td className="py-2 px-3 text-gray-800 dark:text-gray-200">T{a.taskIndex + 1}</td>
                <td className="text-right py-2 px-3 text-gray-800 dark:text-gray-200 font-semibold">{a.cost}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Visualización con pestañas */}
      <div className="bg-white dark:bg-gray-900 rounded-lg shadow-lg border border-gray-100 dark:border-gray-700 overflow-hidden">
        {/* Tabs */}
        <div className="flex border-b border-gray-200 dark:border-gray-700">
          <button
            onClick={() => setActiveTab('bars')}
            className={`flex-1 py-3 px-4 text-sm font-medium transition-colors flex items-center justify-center gap-2 ${
              activeTab === 'bars'
                ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400 bg-blue-50 dark:bg-blue-900/20'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800'
            }`}
          >
            📊 Gráfico de Barras
            <InfoIcon tipKey="chart" />
          </button>
          <button
            onClick={() => setActiveTab('graph')}
            className={`flex-1 py-3 px-4 text-sm font-medium transition-colors flex items-center justify-center gap-2 ${
              activeTab === 'graph'
                ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400 bg-blue-50 dark:bg-blue-900/20'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800'
            }`}
          >
            🔗 Grafo Bipartito
          </button>
        </div>

        {/* Contenido de la pestaña activa */}
        <div className="p-6">
          {activeTab === 'bars' ? (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={chartData} margin={{ bottom: 40 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
                <XAxis dataKey="name" angle={-35} textAnchor="end" interval={0} tick={{ fill: '#6b7280' }} />
                <YAxis tick={{ fill: '#6b7280' }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', color: '#f9fafb' }}
                />
                <Bar dataKey="costo" fill="#3b82f6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            matrix.length > 0 && (
              <AssignmentGraph matrix={matrix} assignment={assignment} />
            )
          )}
        </div>
      </div>
    </div>
  );
}
