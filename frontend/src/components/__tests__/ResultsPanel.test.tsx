import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import ResultsPanel from '../ResultsPanel';

// Mock Recharts to avoid SVG rendering issues in jsdom
jest.mock('recharts', () => ({
  BarChart: ({ children }: any) => <div data-testid="bar-chart">{children}</div>,
  Bar: () => null,
  XAxis: () => null,
  YAxis: () => null,
  CartesianGrid: () => null,
  Tooltip: () => null,
  ResponsiveContainer: ({ children }: any) => <div>{children}</div>,
}));

describe('ResultsPanel', () => {
  it('should show loading spinner', () => {
    render(
      <ResultsPanel
        assignment={null}
        totalCost={null}
        loading={true}
      />
    );

    const spinner = document.querySelector('.animate-spin');
    expect(spinner).toBeInTheDocument();
  });

  it('should show error message', () => {
    render(
      <ResultsPanel
        assignment={null}
        totalCost={null}
        error="Test error"
      />
    );

    expect(screen.getByText('Test error')).toBeInTheDocument();
  });

  it('should show placeholder when no result', () => {
    render(
      <ResultsPanel
        assignment={null}
        totalCost={null}
      />
    );

    expect(screen.getByText(/Ingresa una matriz/i)).toBeInTheDocument();
  });

  it('should display total cost', () => {
    const assignment = [
      { agentIndex: 0, taskIndex: 0, cost: 4 },
      { agentIndex: 1, taskIndex: 2, cost: 5 },
      { agentIndex: 2, taskIndex: 1, cost: 6 },
    ];

    render(
      <ResultsPanel
        assignment={assignment}
        totalCost={15}
        loading={false}
      />
    );

    expect(screen.getByText('15')).toBeInTheDocument();
  });

  it('should display assignments table header', () => {
    const assignment = [
      { agentIndex: 0, taskIndex: 0, cost: 4 },
    ];

    render(
      <ResultsPanel
        assignment={assignment}
        totalCost={4}
        loading={false}
      />
    );

    expect(screen.getByText('Asignaciones')).toBeInTheDocument();
    expect(screen.getByText('Agente')).toBeInTheDocument();
    expect(screen.getByText('Tarea')).toBeInTheDocument();
    expect(screen.getByText('Costo')).toBeInTheDocument();
  });

  it('should render bar chart for assignments', () => {
    const assignment = [
      { agentIndex: 0, taskIndex: 1, cost: 7 },
    ];

    render(
      <ResultsPanel
        assignment={assignment}
        totalCost={7}
      />
    );

    expect(screen.getByTestId('bar-chart')).toBeInTheDocument();
  });
});
