import { useMemo } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  type Node,
  type Edge,
  Position,
  BackgroundVariant,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import type { Assignment } from '../lib/types';

interface AssignmentGraphProps {
  matrix: number[][];
  assignment: Assignment[];
}

const NODE_GAP = 80;
const AGENT_X = 60;
const TASK_X = 340;

export default function AssignmentGraph({ matrix, assignment }: AssignmentGraphProps) {
  const assignedSet = useMemo(
    () => new Set(assignment.map(a => `${a.agentIndex}-${a.taskIndex}`)),
    [assignment]
  );

  const rows = matrix.length;
  const cols = matrix[0]?.length ?? 0;

  const nodes: Node[] = useMemo(() => {
    const agentNodes: Node[] = Array.from({ length: rows }, (_, i) => ({
      id: `a${i}`,
      type: 'default',
      position: { x: AGENT_X, y: i * NODE_GAP + 20 },
      data: { label: `A${i + 1}` },
      sourcePosition: Position.Right,
      targetPosition: Position.Left,
      style: {
        width: 48,
        height: 48,
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 700,
        fontSize: 13,
        background: '#3b82f6',
        color: '#fff',
        border: '2px solid #2563eb',
      },
    }));

    const taskNodes: Node[] = Array.from({ length: cols }, (_, j) => ({
      id: `t${j}`,
      type: 'default',
      position: { x: TASK_X, y: j * NODE_GAP + 20 },
      data: { label: `T${j + 1}` },
      sourcePosition: Position.Right,
      targetPosition: Position.Left,
      style: {
        width: 48,
        height: 48,
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 700,
        fontSize: 13,
        background: '#10b981',
        color: '#fff',
        border: '2px solid #059669',
      },
    }));

    return [...agentNodes, ...taskNodes];
  }, [rows, cols]);

  const edges: Edge[] = useMemo(() => {
    const result: Edge[] = [];
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        const key = `${i}-${j}`;
        const isAssigned = assignedSet.has(key);
        const cost = matrix[i][j];
        result.push({
          id: `e${key}`,
          source: `a${i}`,
          target: `t${j}`,
          label: String(cost),
          labelStyle: {
            fontSize: 11,
            fontWeight: isAssigned ? 700 : 400,
            fill: isAssigned ? '#1d4ed8' : '#6b7280',
          },
          labelBgStyle: {
            fill: isAssigned ? '#dbeafe' : '#f9fafb',
            fillOpacity: 0.9,
          },
          style: {
            stroke: isAssigned ? '#3b82f6' : '#d1d5db',
            strokeWidth: isAssigned ? 3 : 1,
            strokeDasharray: isAssigned ? undefined : '4 3',
          },
          animated: isAssigned,
          zIndex: isAssigned ? 10 : 0,
        });
      }
    }
    return result;
  }, [rows, cols, matrix, assignedSet]);

  const height = Math.max(rows, cols) * NODE_GAP + 60;

  return (
    <div style={{ height }} className="w-full rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        fitView
        fitViewOptions={{ padding: 0.3 }}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable={false}
        zoomOnScroll={false}
        panOnDrag={false}
        preventScrolling={false}
        proOptions={{ hideAttribution: true }}
      >
        <Background variant={BackgroundVariant.Dots} gap={16} size={1} color="#e5e7eb" />
        <Controls showInteractive={false} />
      </ReactFlow>

      {/* Leyenda */}
      <div className="px-4 py-2 border-t border-gray-200 dark:border-gray-700 flex gap-6 text-xs text-gray-600 dark:text-gray-400">
        <span className="flex items-center gap-1">
          <span className="inline-block w-6 h-0.5 bg-blue-500"></span>
          Asignada (animada)
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block w-6 h-0.5 bg-gray-300 border-dashed border-t border-gray-400"></span>
          Disponible
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block w-3 h-3 rounded-full bg-blue-500"></span> Agente
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block w-3 h-3 rounded-full bg-emerald-500"></span> Tarea
        </span>
      </div>
    </div>
  );
}
