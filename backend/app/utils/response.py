from flask import jsonify
from typing import Any, Dict

def success_response(data: Dict[str, Any], message: str = "Success", status_code: int = 200):
    """Respuesta exitosa"""
    return jsonify({
        'status': 'success',
        'message': message,
        'data': data
    }), status_code

def error_response(message: str, error_code: str = None, status_code: int = 400):
    """Respuesta de error"""
    return jsonify({
        'status': 'error',
        'message': message,
        'error_code': error_code
    }), status_code
