from typing import List, Tuple, Dict, Any
import copy

class HungarianSolver:
    """Implementación del Algoritmo Húngaro para resolver Problema de Asignación"""

    def solve(self,
              cost_matrix: List[List[int]],
              maximize: bool = False,
              prohibitions: List[Tuple[int, int]] = None) -> Dict[str, Any]:
        """
        Resuelve el problema de asignación

        Args:
            cost_matrix: Matriz de costos n×n
            maximize: Si es True, maximiza en lugar de minimizar
            prohibitions: Lista de tuplas (i,j) que no se pueden asignar

        Returns:
            {
                'assignment': [(agente, tarea, costo), ...],
                'total_cost': int,
                'steps': [{'iteration': int, 'description': str, 'matrix': [[]]}]
            }
        """
        if not self._validate_matrix(cost_matrix):
            raise ValueError("Matriz inválida")

        orig_rows = len(cost_matrix)
        orig_cols = len(cost_matrix[0])

        matrix = [row[:] for row in cost_matrix]
        n = orig_rows
        m = orig_cols

        # Si es desbalanceada, completar con ceros
        size = max(n, m)
        if n < size:
            for _ in range(size - n):
                matrix.append([0] * m)
        if m < size:
            for row in matrix:
                for _ in range(size - m):
                    row.append(0)
        n = size

        # Transformar para maximización
        if maximize:
            max_val = max(max(row) for row in matrix)
            for i in range(n):
                for j in range(n):
                    matrix[i][j] = max_val - matrix[i][j]

        # Agregar prohibiciones (valores muy grandes)
        M = 10000
        if prohibitions:
            for i, j in prohibitions:
                if i < n and j < n:
                    matrix[i][j] = M

        steps = []

        # PASO 1: Reducción por filas
        for i in range(n):
            min_val = min(matrix[i])
            for j in range(n):
                matrix[i][j] -= min_val

        steps.append({
            'iteration': 1,
            'description': 'Reducción por filas: restar el mínimo de cada fila',
            'matrix': [row[:] for row in matrix]
        })

        # PASO 2: Reducción por columnas
        for j in range(n):
            min_val = min(matrix[i][j] for i in range(n))
            for i in range(n):
                matrix[i][j] -= min_val

        steps.append({
            'iteration': 2,
            'description': 'Reducción por columnas: restar el mínimo de cada columna',
            'matrix': [row[:] for row in matrix]
        })

        # PASO 3-N: Iterar hasta encontrar asignación óptima
        iteration = 3
        while True:
            covered_rows, covered_cols = self._min_cover(matrix, n)
            num_lines = len(covered_rows) + len(covered_cols)

            if num_lines >= n:
                break

            # Mínimo no cubierto
            min_val = float('inf')
            for i in range(n):
                for j in range(n):
                    if i not in covered_rows and j not in covered_cols:
                        if matrix[i][j] < min_val:
                            min_val = matrix[i][j]

            if min_val == float('inf') or min_val == 0:
                break

            # Restar de no cubiertos, sumar a doblemente cubiertos
            for i in range(n):
                for j in range(n):
                    if i not in covered_rows and j not in covered_cols:
                        matrix[i][j] -= min_val
                    elif i in covered_rows and j in covered_cols:
                        matrix[i][j] += min_val

            steps.append({
                'iteration': iteration,
                'description': f'Iteración {iteration - 2}: crear nuevos ceros (min={min_val})',
                'matrix': [row[:] for row in matrix]
            })
            iteration += 1

            if iteration > 200:
                break

        steps.append({
            'iteration': iteration,
            'description': 'Asignación óptima encontrada',
            'matrix': [row[:] for row in matrix]
        })

        assignment_indices = self._find_assignment(matrix, n)

        total_cost = 0
        result_assignment = []
        for i, j in assignment_indices:
            if i < orig_rows:
                cost = cost_matrix[i][j] if j < orig_cols else 0
                total_cost += cost
                result_assignment.append((i, j, cost))

        return {
            'assignment': result_assignment,
            'total_cost': total_cost,
            'steps': steps
        }

    def _validate_matrix(self, matrix: List[List[int]]) -> bool:
        if not matrix or not matrix[0]:
            return False
        cols = len(matrix[0])
        for row in matrix:
            if len(row) != cols:
                return False
            for val in row:
                try:
                    if float(val) < 0:
                        return False
                except (TypeError, ValueError):
                    return False
        return True

    def _min_cover(self, matrix: List[List[int]], n: int) -> Tuple[set, set]:
        """
        Algoritmo de cobertura mínima (König's theorem approach):
        1. Encontrar asignación máxima de ceros
        2. Marcar filas sin asignación
        3. Propagar marcas alternando columnas con cero / filas asignadas
        4. Cubrir filas NO marcadas + columnas marcadas
        """
        # Paso 1: asignación máxima de ceros (matching)
        row_assign = [-1] * n  # row_assign[i] = j
        col_assign = [-1] * n  # col_assign[j] = i

        # Greedy inicial
        for i in range(n):
            for j in range(n):
                if matrix[i][j] == 0 and col_assign[j] == -1:
                    row_assign[i] = j
                    col_assign[j] = i
                    break

        # Mejora con augmenting paths
        for i in range(n):
            if row_assign[i] == -1:
                visited_cols = set()
                self._augment(i, matrix, n, row_assign, col_assign, visited_cols)

        # Paso 2: marcar filas sin asignación
        marked_rows = set(i for i in range(n) if row_assign[i] == -1)
        marked_cols = set()
        changed = True
        while changed:
            changed = False
            # Marcar columnas con cero en fila marcada
            for i in marked_rows:
                for j in range(n):
                    if matrix[i][j] == 0 and j not in marked_cols:
                        marked_cols.add(j)
                        changed = True
            # Marcar filas asignadas a columna marcada
            for j in marked_cols:
                i2 = col_assign[j]
                if i2 != -1 and i2 not in marked_rows:
                    marked_rows.add(i2)
                    changed = True

        covered_rows = set(range(n)) - marked_rows
        covered_cols = marked_cols
        return covered_rows, covered_cols

    def _augment(self, row: int, matrix, n: int, row_assign, col_assign, visited_cols: set) -> bool:
        for j in range(n):
            if matrix[row][j] == 0 and j not in visited_cols:
                visited_cols.add(j)
                assigned_row = col_assign[j]
                if assigned_row == -1 or self._augment(assigned_row, matrix, n, row_assign, col_assign, visited_cols):
                    row_assign[row] = j
                    col_assign[j] = row
                    return True
        return False

    def _find_assignment(self, matrix: List[List[int]], n: int) -> List[Tuple[int, int]]:
        """Extrae asignación óptima usando matching máximo sobre los ceros."""
        row_assign = [-1] * n
        col_assign = [-1] * n

        # Greedy
        for i in range(n):
            for j in range(n):
                if matrix[i][j] == 0 and col_assign[j] == -1:
                    row_assign[i] = j
                    col_assign[j] = i
                    break

        # Augment
        for i in range(n):
            if row_assign[i] == -1:
                self._augment(i, matrix, n, row_assign, col_assign, set())

        return [(i, row_assign[i]) for i in range(n) if row_assign[i] != -1]
