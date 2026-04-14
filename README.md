# Assignment Problem Solver

Solución completa al **Problema de Asignación** usando el **Algoritmo Húngaro**.
Proyecto académico — Fundación de Estudios Superiores Comfanorte (FESC).

## Stack

| Capa | Tecnología |
|------|-----------|
| Backend | Python 3.14 + Flask 2.3 + Flask-CORS |
| Frontend | Astro 6 + React 19 + Tailwind CSS 4 |
| Gráficos | Recharts |
| Tests | pytest (backend) · Jest + RTL (frontend) · Cypress (E2E) |

## Arranque rápido

### 1. Backend

```powershell
cd backend
.\venv\Scripts\activate        # Windows PowerShell
# o: source venv/bin/activate  # Git Bash / Linux / Mac
python run.py
# → http://localhost:5000
```

Si el venv no existe aún:
```powershell
cd backend
C:\Users\Usuario\AppData\Local\Python\pythoncore-3.14-64\python.exe -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
python run.py
```

### 2. Frontend

```powershell
cd frontend
npm install
npm run dev
# → http://localhost:4321
```

## Estructura del proyecto

```
assignment-problem-solver/
├── backend/
│   ├── app/
│   │   ├── __init__.py              # create_app(), CORS
│   │   ├── config.py
│   │   ├── routes/
│   │   │   └── assignment.py        # Blueprints: /api/solve, /api/validate, /api/examples
│   │   ├── services/
│   │   │   └── hungarian_algorithm.py  # Algoritmo Húngaro completo
│   │   ├── utils/
│   │   │   ├── validators.py        # Validación de matrices y parámetros
│   │   │   └── response.py          # Helpers de respuesta JSON
│   │   └── tests/
│   │       ├── test_hungarian.py    # 8 tests del algoritmo
│   │       └── test_api.py          # 8 tests de la API REST
│   ├── requirements.txt
│   └── run.py
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── MatrixInput.tsx       # Entrada de matriz con validación en tiempo real
    │   │   ├── ResultsPanel.tsx      # Tabla + gráfico de resultados + exportar JSON
    │   │   ├── StepVisualizer.tsx    # Navegación paso a paso del algoritmo
    │   │   ├── MatrixInputComponent.tsx  # Wrapper con estado de carga
    │   │   ├── ResultsComponent.tsx  # Wrapper con historial localStorage
    │   │   └── StepsComponent.tsx    # Wrapper de pasos
    │   ├── lib/
    │   │   ├── api.ts                # Cliente axios → backend
    │   │   ├── types.ts              # Interfaces TypeScript
    │   │   ├── storage.ts            # Historial en localStorage (últimas 5)
    │   │   └── export.ts             # Exportar resultado a JSON
    │   ├── pages/
    │   │   ├── index.astro           # Página principal
    │   │   └── about.astro           # Acerca de
    │   └── layouts/
    │       └── Layout.astro          # Layout con nav
    ├── cypress/e2e/
    │   └── assignment.cy.ts          # 8 tests E2E
    └── src/components/__tests__/
        ├── MatrixInput.test.tsx      # 6 tests unitarios
        └── ResultsPanel.test.tsx     # 6 tests unitarios
```

## API REST

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/health` | Estado del servidor |
| POST | `/api/solve` | Resolver problema de asignación |
| POST | `/api/validate` | Validar matriz sin resolver |
| GET | `/api/examples` | Lista de ejemplos predefinidos |
| GET | `/api/examples/:id` | Ejemplo específico |

### Ejemplo de request

```json
POST /api/solve
{
  "matrix": [[4,8,7],[5,9,5],[7,6,8]],
  "type": "minimize",
  "prohibitions": []
}
```

### Ejemplo de response

```json
{
  "status": "success",
  "message": "Problema resuelto exitosamente",
  "data": {
    "assignment": [[0,0,4],[1,2,5],[2,1,6]],
    "total_cost": 15,
    "steps": [...]
  }
}
```

## Tests

```powershell
# Backend (16 tests)
cd backend
.\venv\Scripts\pytest app/tests/ -v

# Frontend unitarios (12 tests)
cd frontend
npm test

# E2E con Cypress (requiere ambos servidores activos)
cd frontend
npm run cy:open   # modo interactivo
npm run cy:run    # headless
```

## Funcionalidades

- **Minimización y maximización** del costo total
- **Matrices no balanceadas** (n×m, completa automáticamente)
- **Celdas prohibidas** (click derecho en la celda)
- **Visualización paso a paso** del algoritmo húngaro
- **Gráfico de barras** de costos por asignación
- **Exportar a JSON** el resultado completo
- **Historial** de las últimas 5 soluciones (localStorage)
- **Validación en tiempo real** con feedback visual
