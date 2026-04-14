from flask import Blueprint, request
from app.services.hungarian_algorithm import HungarianSolver
from app.utils.validators import validate_matrix, validate_problem_type, validate_prohibitions
from app.utils.response import success_response, error_response

bp = Blueprint('assignment', __name__, url_prefix='/api')

EXAMPLES = [
    {
        'id': 1,
        'name': 'Fábrica 3x3',
        'description': 'Asignar 3 trabajadores a 3 máquinas',
        'matrix': [[4, 8, 7], [5, 9, 5], [7, 6, 8]]
    },
    {
        'id': 2,
        'name': 'Logística 4x4',
        'description': 'Distribuir 4 productos a 4 almacenes',
        'matrix': [[1, 4, 6, 3], [9, 7, 10, 9], [4, 8, 7, 8], [8, 9, 8, 6]]
    },
    {
        'id': 3,
        'name': 'Simple 2x2',
        'description': 'Ejemplo básico',
        'matrix': [[1, 2], [3, 4]]
    }
]

@bp.route('/health', methods=['GET'])
def health():
    """Verificar que API está activa"""
    return success_response({'status': 'alive'}, 'API activa')

@bp.route('/solve', methods=['POST'])
def solve():
    """Resolver problema de asignación"""
    try:
        data = request.get_json()

        if not data:
            return error_response('No JSON data provided', 'EMPTY_REQUEST', 400)

        matrix = data.get('matrix')
        problem_type = data.get('type', 'minimize')
        prohibitions = data.get('prohibitions', [])

        valid, msg = validate_matrix(matrix)
        if not valid:
            return error_response(msg, 'INVALID_MATRIX', 400)

        valid, msg = validate_problem_type(problem_type)
        if not valid:
            return error_response(msg, 'INVALID_TYPE', 400)

        valid, msg = validate_prohibitions(prohibitions, matrix)
        if not valid:
            return error_response(msg, 'INVALID_PROHIBITIONS', 400)

        solver = HungarianSolver()
        maximize = problem_type == 'maximize'
        result = solver.solve(matrix, maximize=maximize, prohibitions=prohibitions)

        return success_response({
            'assignment': result['assignment'],
            'total_cost': result['total_cost'],
            'steps': result['steps']
        }, 'Problema resuelto exitosamente')

    except Exception as e:
        return error_response(f'Error interno: {str(e)}', 'INTERNAL_ERROR', 500)

@bp.route('/validate', methods=['POST'])
def validate():
    """Validar matriz sin resolver"""
    try:
        data = request.get_json()
        matrix = data.get('matrix')

        valid, msg = validate_matrix(matrix)

        return success_response({
            'valid': valid,
            'message': msg,
            'dimensions': f"{len(matrix)}x{len(matrix[0]) if matrix else 0}"
        })

    except Exception as e:
        return error_response(f'Error: {str(e)}', 'VALIDATION_ERROR', 400)

@bp.route('/examples', methods=['GET'])
def get_examples():
    """Obtener ejemplos predefinidos"""
    return success_response({'examples': EXAMPLES}, 'Ejemplos obtenidos')

@bp.route('/examples/<int:example_id>', methods=['GET'])
def get_example(example_id):
    """Obtener un ejemplo específico"""
    example = next((e for e in EXAMPLES if e['id'] == example_id), None)

    if not example:
        return error_response('Ejemplo no encontrado', 'NOT_FOUND', 404)

    return success_response(example)
