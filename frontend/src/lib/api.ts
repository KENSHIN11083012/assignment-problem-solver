import axios from 'axios';
import type { SolveResult, ValidationResult, Example } from './types';

const API_URL = import.meta.env.PUBLIC_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export async function solveProblem(
  matrix: number[][],
  type: 'minimize' | 'maximize' = 'minimize',
  prohibitions: [number, number][] = []
): Promise<SolveResult> {
  try {
    const response = await api.post<SolveResult>('/solve', {
      matrix,
      type,
      prohibitions,
    });
    return response.data;
  } catch (error) {
    throw new Error('Error al resolver problema');
  }
}

export async function validateMatrix(matrix: number[][]): Promise<ValidationResult> {
  try {
    const response = await api.post<ValidationResult>('/validate', { matrix });
    return response.data;
  } catch (error) {
    throw new Error('Error al validar matriz');
  }
}

export async function getExamples(): Promise<Example[]> {
  try {
    const response = await api.get<{ status: string; data: { examples: Example[] } }>('/examples');
    return response.data.data.examples;
  } catch (error) {
    throw new Error('Error al obtener ejemplos');
  }
}

export async function getExample(id: number): Promise<Example> {
  try {
    const response = await api.get<{ status: string; data: Example }>(`/examples/${id}`);
    return response.data.data;
  } catch (error) {
    throw new Error('Error al obtener ejemplo');
  }
}

export interface AIContext {
  original_matrix: number[][];
  step: { iteration: number; description: string; matrix: number[][] };
  step_index: number;
  total_steps: number;
  all_steps: { iteration: number; description: string; matrix: number[][] }[];
  assignment: [number, number, number][];
  total_cost: number | null;
  problem_type: 'minimize' | 'maximize';
}

function getApiKey(): string {
  if (typeof window === 'undefined') return '';
  return localStorage.getItem('gemini_api_key') ?? '';
}

function handleAIError(error: unknown, fallback: string): never {
  if (typeof error === 'object' && error !== null && 'response' in error) {
    const status = (error as { response?: { status?: number } }).response?.status;
    if (status === 401) throw new Error('API Key inválida o no configurada');
  }
  throw new Error(fallback);
}

export async function explainStep(ctx: AIContext): Promise<string> {
  try {
    const response = await api.post<{ status: string; data: { explanation: string } }>(
      '/ai/explain',
      { ...ctx, api_key: getApiKey() }
    );
    return response.data.data.explanation;
  } catch (error) {
    handleAIError(error, 'Error al generar explicación');
  }
}

export async function askQuestion(ctx: AIContext & { question: string }): Promise<string> {
  try {
    const response = await api.post<{ status: string; data: { answer: string } }>(
      '/ai/ask',
      { ...ctx, api_key: getApiKey() }
    );
    return response.data.data.answer;
  } catch (error) {
    handleAIError(error, 'Error al responder pregunta');
  }
}
