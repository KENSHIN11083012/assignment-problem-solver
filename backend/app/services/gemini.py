import os
import requests

GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent"


def _call_gemini(prompt: str, api_key: str = "") -> str:
    if not api_key:
        api_key = os.environ.get("GEMINI_API_KEY", "")
    if not api_key:
        raise ValueError("API Key no configurada")

    response = requests.post(
        GEMINI_URL,
        headers={"Content-Type": "application/json", "X-goog-api-key": api_key},
        json={"contents": [{"parts": [{"text": prompt}]}]},
        timeout=20,
    )
    response.raise_for_status()
    data = response.json()
    return data["candidates"][0]["content"]["parts"][0]["text"]


def _matrix_to_str(matrix: list) -> str:
    rows = []
    for i, row in enumerate(matrix):
        rows.append(f"  Fila {i+1}: {row}")
    return "\n".join(rows)


def _build_context(payload: dict) -> str:
    original = payload.get("original_matrix", [])
    n_rows = len(original)
    n_cols = len(original[0]) if original else 0
    step = payload.get("step", {})
    step_index = payload.get("step_index", 0)
    total_steps = payload.get("total_steps", 0)
    all_steps = payload.get("all_steps", [])
    assignment = payload.get("assignment", [])
    total_cost = payload.get("total_cost", None)
    problem_type = payload.get("problem_type", "minimize")

    lines = [
        f"Tipo de problema: {'Minimización' if problem_type == 'minimize' else 'Maximización'}",
        f"Matriz original de costos ({n_rows}×{n_cols}):",
        _matrix_to_str(original),
        "",
        f"Paso actual: {step_index + 1} de {total_steps}",
        f"Descripción del paso: {step.get('description', '')}",
        f"Matriz en este paso:",
        _matrix_to_str(step.get("matrix", [])),
    ]

    if assignment and total_cost is not None:
        lines += [
            "",
            f"Asignación óptima encontrada:",
        ]
        for ag, task, cost in assignment:
            lines.append(f"  Agente {ag+1} → Tarea {task+1} (costo: {cost})")
        lines.append(f"Costo total óptimo: {total_cost}")

    return "\n".join(lines)


def explain_step(payload: dict, api_key: str = "") -> str:
    context = _build_context(payload)
    step_index = payload.get("step_index", 0)
    total_steps = payload.get("total_steps", 0)
    step = payload.get("step", {})
    iteration = step.get("iteration", 1)

    if iteration == 1:
        step_hint = "reducción por filas (restar el mínimo de cada fila)"
    elif iteration == 2:
        step_hint = "reducción por columnas (restar el mínimo de cada columna)"
    elif step_index == total_steps - 1:
        step_hint = "asignación óptima final"
    else:
        step_hint = "creación de nuevos ceros mediante ajuste de la matriz"

    prompt = f"""Eres un tutor experto en Investigación de Operaciones explicando el Algoritmo Húngaro paso a paso a un estudiante universitario.

CONTEXTO DEL EJERCICIO:
{context}

TAREA: Explica de forma clara y didáctica qué ocurrió en este paso ({step_hint}).
- Usa lenguaje simple y accesible
- Menciona los valores concretos de la matriz que cambiaron
- Explica el PORQUÉ de la operación, no solo el qué
- Si hay ceros en la matriz, señala su importancia
- Máximo 150 palabras
- Responde en español
"""
    return _call_gemini(prompt, api_key)


def answer_question(payload: dict, api_key: str = "") -> str:
    context = _build_context(payload)
    question = payload.get("question", "").strip()

    if not question:
        raise ValueError("Pregunta vacía")

    prompt = f"""Eres un tutor experto en Investigación de Operaciones y Algoritmo Húngaro respondiendo a un estudiante universitario.

CONTEXTO DEL EJERCICIO:
{context}

PREGUNTA DEL ESTUDIANTE: {question}

INSTRUCCIONES:
- Responde directamente la pregunta usando los datos concretos del ejercicio
- Usa lenguaje claro y didáctico
- Si la pregunta es sobre un valor o celda específica, menciona esa celda explícitamente
- Máximo 200 palabras
- Responde en español
"""
    return _call_gemini(prompt, api_key)
