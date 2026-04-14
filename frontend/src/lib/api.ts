import axios from 'axios';
import type { SolveResult, ValidationResult, Example } from './types';

const API_URL = import.meta.env.PUBLIC_API_URL ?? 'http://localhost:5000/api';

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
