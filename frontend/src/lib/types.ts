export interface Assignment {
  agentIndex: number;
  taskIndex: number;
  cost: number;
}

export interface Step {
  iteration: number;
  description: string;
  matrix: number[][];
}

export interface SolveResult {
  status: string;
  message: string;
  data: {
    assignment: Assignment[];
    total_cost: number;
    steps: Step[];
  };
}

export interface ValidationResult {
  status: string;
  message: string;
  data: {
    valid: boolean;
    message: string;
    dimensions: string;
  };
}

export interface Example {
  id: number;
  name: string;
  description: string;
  matrix: number[][];
}
