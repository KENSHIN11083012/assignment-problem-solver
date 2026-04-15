from flask import Blueprint, request
from app.services.gemini import explain_step, answer_question
from app.utils.response import success_response, error_response

bp = Blueprint('ai', __name__, url_prefix='/api/ai')


@bp.route('/explain', methods=['POST'])
def explain():
    try:
        payload = request.get_json()
        if not payload:
            return error_response('No data provided', 'EMPTY_REQUEST', 400)

        api_key = payload.pop('api_key', '') or ''
        text = explain_step(payload, api_key)
        return success_response({'explanation': text}, 'Explicación generada')

    except ValueError as e:
        return error_response(str(e), 'CONFIG_ERROR', 401)
    except Exception as e:
        return error_response(f'Error al generar explicación: {str(e)}', 'AI_ERROR', 500)


@bp.route('/ask', methods=['POST'])
def ask():
    try:
        payload = request.get_json()
        if not payload:
            return error_response('No data provided', 'EMPTY_REQUEST', 400)

        api_key = payload.pop('api_key', '') or ''
        question = payload.get('question', '').strip()
        if not question:
            return error_response('Pregunta vacía', 'EMPTY_QUESTION', 400)

        text = answer_question(payload, api_key)
        return success_response({'answer': text}, 'Respuesta generada')

    except ValueError as e:
        return error_response(str(e), 'CONFIG_ERROR', 401)
    except Exception as e:
        return error_response(f'Error al responder: {str(e)}', 'AI_ERROR', 500)
