import pytest
from app.services.hungarian_algorithm import HungarianSolver

class TestHungarianAlgorithm:

    def setup_method(self):
        self.solver = HungarianSolver()

    def test_solve_2x2_simple(self):
        """Test matriz 2x2 simple"""
        matrix = [[1, 2], [3, 4]]
        result = self.solver.solve(matrix)

        assert result['total_cost'] == 5
        assert len(result['assignment']) == 2
        assert result['assignment'][0][2] + result['assignment'][1][2] == 5

    def test_solve_3x3_factory(self):
        """Test matriz 3x3 - fábrica"""
        matrix = [[4, 8, 7], [5, 9, 5], [7, 6, 8]]
        result = self.solver.solve(matrix)

        assert result['total_cost'] == 15
        assert len(result['assignment']) == 3

    def test_solve_4x4_complex(self):
        """Test matriz 4x4 compleja (óptimo real = 21, verificado por fuerza bruta)"""
        matrix = [[1, 4, 6, 3], [9, 7, 10, 9], [4, 8, 7, 8], [8, 9, 8, 6]]
        result = self.solver.solve(matrix)

        assert result['total_cost'] == 21
        assert len(result['assignment']) == 4

    def test_maximize(self):
        """Test maximización"""
        matrix = [[1, 4], [9, 7]]
        result = self.solver.solve(matrix, maximize=True)

        # Costo debe ser positivo
        assert result['total_cost'] > 0
        assert len(result['assignment']) == 2

    def test_unbalanced_more_rows(self):
        """Test matriz desbalanceada (más filas)"""
        matrix = [[1, 2, 3], [4, 5, 6]]
        result = self.solver.solve(matrix)

        assert len(result['assignment']) == 2

    def test_unbalanced_more_cols(self):
        """Test matriz desbalanceada (más columnas)"""
        matrix = [[1, 2], [3, 4], [5, 6]]
        result = self.solver.solve(matrix)

        assert len(result['assignment']) == 3

    def test_prohibitions(self):
        """Test prohibiciones"""
        matrix = [[1, 2], [3, 4]]
        prohibitions = [(0, 0)]
        result = self.solver.solve(matrix, prohibitions=prohibitions)

        assigned_pairs = [(a[0], a[1]) for a in result['assignment']]
        assert (0, 0) not in assigned_pairs

    def test_has_steps(self):
        """Test que retorna pasos"""
        matrix = [[1, 2], [3, 4]]
        result = self.solver.solve(matrix)

        assert 'steps' in result
        assert len(result['steps']) > 0
        assert result['steps'][0]['iteration'] == 1

if __name__ == '__main__':
    pytest.main([__file__, '-v'])
