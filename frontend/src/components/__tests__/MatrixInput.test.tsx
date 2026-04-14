import '@testing-library/jest-dom';
import { render, screen, fireEvent } from '@testing-library/react';
import MatrixInput from '../MatrixInput';

// Mock getExamples so it doesn't make real HTTP calls
jest.mock('../../lib/api', () => ({
  getExamples: jest.fn().mockResolvedValue([
    { id: 1, name: 'Fábrica 3x3', description: 'Test', matrix: [[4,8,7],[5,9,5],[7,6,8]] },
  ]),
}));

describe('MatrixInput', () => {
  it('should render with title', () => {
    const mockOnSolve = jest.fn();
    render(<MatrixInput onSolve={mockOnSolve} />);

    expect(screen.getByText(/Matriz de Costos/i)).toBeInTheDocument();
  });

  it('should have dimension input with default value 3', () => {
    const mockOnSolve = jest.fn();
    render(<MatrixInput onSolve={mockOnSolve} />);

    const input = screen.getByDisplayValue('3');
    expect(input).toBeInTheDocument();
  });

  it('should render 9 matrix cells for 3x3', () => {
    const mockOnSolve = jest.fn();
    render(<MatrixInput onSolve={mockOnSolve} />);

    // Matrix cells are number inputs without a max attribute (dimension input has max="20")
    const allNumberInputs = screen.getAllByRole('spinbutton');
    const matrixCells = allNumberInputs.filter(
      (el) => !el.getAttribute('max') || el.getAttribute('max') === ''
    );
    // 3x3 = 9 matrix cells + 1 dimension input = 10 total spinbuttons
    expect(allNumberInputs.length).toBe(10);
  });

  it('should call onSolve when Resolver button is clicked', () => {
    const mockOnSolve = jest.fn();
    render(<MatrixInput onSolve={mockOnSolve} />);

    const button = screen.getByText(/Resolver/i);
    fireEvent.click(button);

    expect(mockOnSolve).toHaveBeenCalledTimes(1);
  });

  it('should call onSolve with matrix and type arguments', () => {
    const mockOnSolve = jest.fn();
    render(<MatrixInput onSolve={mockOnSolve} />);

    fireEvent.click(screen.getByText(/Resolver/i));

    expect(mockOnSolve).toHaveBeenCalledWith(
      expect.any(Array),  // matrix
      expect.any(String), // type
      expect.any(Array)   // prohibitions
    );
  });

  it('should show minimize option selected by default', () => {
    const mockOnSolve = jest.fn();
    render(<MatrixInput onSolve={mockOnSolve} />);

    const select = screen.getByRole('combobox');
    expect((select as HTMLSelectElement).value).toBe('minimize');
  });
});
