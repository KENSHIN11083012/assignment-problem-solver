from typing import List, Tuple, Dict, Any

def validate_matrix(matrix: List[List[int]]) -> Tuple[bool, str]:
    """Valida matriz de costos"""
    if not matrix:
        return False, "Matriz vacía"

    if not matrix[0]:
        return False, "Matriz sin columnas"

    for i, row in enumerate(matrix):
        for j, val in enumerate(row):
            if not isinstance(val, (int, float)):
                return False, f"Valor no numérico en [{i}][{j}]: {val}"

            if val < 0:
                return False, f"Valor negativo en [{i}][{j}]: {val}"

    if len(matrix) < 2 or len(matrix[0]) < 2:
        return False, "Matriz debe ser al menos 2x2"

    if len(matrix) > 20 or len(matrix[0]) > 20:
        return False, "Matriz no puede exceder 20x20"

    return True, "Válida"

def validate_problem_type(problem_type: str) -> Tuple[bool, str]:
    """Valida tipo de problema"""
    if problem_type not in ['minimize', 'maximize']:
        return False, f"Tipo inválido: {problem_type}. Debe ser 'minimize' o 'maximize'"
    return True, "Válido"

def validate_prohibitions(prohibitions: List[Tuple[int, int]], matrix: List[List[int]]) -> Tuple[bool, str]:
    """Valida lista de prohibiciones"""
    if not prohibitions:
        return True, "Válido"

    if not isinstance(prohibitions, list):
        return False, "Prohibitions debe ser una lista"

    n = len(matrix)
    m = len(matrix[0]) if matrix else 0

    for item in prohibitions:
        if not isinstance(item, (list, tuple)) or len(item) != 2:
            return False, f"Prohibición debe ser [i, j]: {item}"

        i, j = item
        if i < 0 or i >= n or j < 0 or j >= m:
            return False, f"Prohibición fuera de rango: [{i}][{j}]"

    return True, "Válido"
