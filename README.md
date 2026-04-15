# Assignment Problem Solver

Solución completa al **Problema de Asignación** usando el **Algoritmo Húngaro**.  
Proyecto académico — Fundación de Estudios Superiores Comfanorte (FESC).

---

## Funcionalidades

- Matrices de cualquier dimensión n×m (balanceadas y no balanceadas)
- Minimización y maximización del costo total
- Celdas prohibidas (click derecho sobre la celda)
- Visualización paso a paso del algoritmo húngaro
- **Tutor IA** con Google Gemini: explica cada paso y responde preguntas del ejercicio
- Gráfico de barras y grafo bipartito de resultados
- Exportar resultado a JSON
- Historial de las últimas 5 soluciones (localStorage)
- Validación en tiempo real con feedback visual

---

## Stack

| Capa | Tecnología |
|------|-----------|
| Backend | Python 3.11 + Flask 2.3 + Gunicorn |
| Frontend | Astro 6 + React 19 + Tailwind CSS 4 |
| IA | Google Gemini (gemini-flash-latest) |
| Contenedores | Docker + Docker Compose + nginx |
| Gráficos | Recharts + React Flow |
| Tests | pytest · Jest + RTL · Cypress |

---

## Opción 1 — Docker (recomendada, sin instalar Python ni Node)

### Requisitos
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) instalado y corriendo

### Pasos

**1. Clonar el repositorio**
```bash
git clone <url-del-repositorio>
cd assignment-problem-solver
```

**2. (Opcional) Configurar API Key de Gemini para el Tutor IA**

Si querés que el Tutor IA funcione para todos los usuarios sin que cada uno configure su propia key, creá un archivo `.env` en la raíz del proyecto:
```bash
cp .env.example .env
```
Abrí `.env` y completá:
```
GEMINI_API_KEY=tu_api_key_aqui
```
> Si no configurás esto, cada usuario puede ingresar su propia key desde la interfaz del sitio. El solver funciona sin IA de todas formas.

**3. Levantar los contenedores**
```bash
docker compose up --build
```
La primera vez descarga las imágenes base y compila (~2 minutos). Las siguientes veces es instantáneo con `docker compose up`.

**4. Abrir el sitio**
```
http://localhost
```

**Para detener:**
```bash
docker compose down
```

---

## Opción 2 — Local (sin Docker)

### Requisitos
- Python 3.11 o superior → [python.org](https://www.python.org/downloads/)
- Node.js 22 o superior → [nodejs.org](https://nodejs.org/)
- Git

### Pasos

**1. Clonar el repositorio**
```bash
git clone <url-del-repositorio>
cd assignment-problem-solver
```

**2. Configurar el backend**
```bash
cd backend

# Crear entorno virtual
python -m venv venv

# Activar entorno virtual
# Windows (PowerShell):
.\venv\Scripts\Activate.ps1
# Windows (Git Bash / CMD):
source venv/Scripts/activate
# Linux / Mac:
source venv/bin/activate

# Instalar dependencias
pip install -r requirements.txt

# Crear archivo de variables de entorno
cp .env.example .env
```

Abrí `backend/.env`. El servidor funciona sin cambios, pero si querés el Tutor IA con key de servidor completá:
```
GEMINI_API_KEY=tu_api_key_aqui
```

**3. Iniciar el backend**
```bash
# (con el venv activado, desde la carpeta backend/)
python run.py
# → Escuchando en http://localhost:5000
```

**4. Configurar el frontend** (en otra terminal)
```bash
cd frontend
npm install
npm run dev
# → Escuchando en http://localhost:4321
```

**5. Abrir el sitio**
```
http://localhost:4321
```

> Ambos servidores deben estar corriendo al mismo tiempo.

---

## Tutor IA — cómo obtener una API Key de Gemini gratis

1. Ingresá a [aistudio.google.com/apikey](https://aistudio.google.com/apikey)
2. Iniciá sesión con tu cuenta de Google
3. Clic en **"Create API Key"**
4. Copiá la key generada

Tenés dos formas de usarla:

| Forma | Cuándo usarla |
|-------|--------------|
| Desde la UI del sitio (botón **"Configurar IA"** en el header) | Cada usuario la configura por su cuenta. Se guarda en el navegador. |
| En el archivo `.env` del servidor (`GEMINI_API_KEY=...`) | Si querés que funcione para todos sin que cada uno configure nada. |

---

## API REST

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/health` | Estado del servidor |
| POST | `/api/solve` | Resolver problema de asignación |
| POST | `/api/validate` | Validar matriz sin resolver |
| GET | `/api/examples` | Ejemplos predefinidos |
| GET | `/api/examples/:id` | Ejemplo específico |
| POST | `/api/ai/explain` | Explicar un paso con IA |
| POST | `/api/ai/ask` | Responder pregunta sobre el ejercicio |

### Ejemplo de request
```json
POST /api/solve
{
  "matrix": [[4,8,7],[5,9,5],[7,6,8]],
  "type": "minimize",
  "prohibitions": [[0,1]]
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

---

## Estructura del proyecto

```
assignment-problem-solver/
├── docker-compose.yml               # Orquesta frontend + backend
├── .env.example                     # Plantilla de variables de entorno (raíz)
│
├── backend/
│   ├── Dockerfile
│   ├── .env.example                 # Plantilla de variables del backend
│   ├── requirements.txt
│   ├── run.py                       # Punto de entrada (dev y gunicorn)
│   └── app/
│       ├── __init__.py              # create_app(), CORS
│       ├── routes/
│       │   ├── assignment.py        # /api/solve, /api/validate, /api/examples
│       │   └── ai.py                # /api/ai/explain, /api/ai/ask
│       ├── services/
│       │   ├── hungarian_algorithm.py
│       │   └── gemini.py            # Cliente Gemini API
│       └── utils/
│           ├── validators.py
│           └── response.py
│
└── frontend/
    ├── Dockerfile                   # Build Astro → nginx
    ├── nginx.conf                   # Proxy /api → backend, sirve estáticos
    ├── .env.example                 # Plantilla de variables del frontend
    └── src/
        ├── components/
        │   ├── MatrixInput.tsx      # Entrada de matriz con prohibiciones
        │   ├── StepVisualizer.tsx   # Pasos del algoritmo + Tutor IA
        │   ├── ResultsPanel.tsx     # Tabla, gráfico de barras, grafo bipartito
        │   ├── ApiKeyModal.tsx      # Configuración de API Key desde la UI
        │   └── ...
        ├── lib/
        │   ├── api.ts               # Cliente axios
        │   └── types.ts
        └── pages/
            ├── index.astro
            └── about.astro
```

---

## Tests

```bash
# Backend (pytest)
cd backend
source venv/Scripts/activate   # o venv/bin/activate en Linux/Mac
pytest app/tests/ -v

# Frontend — unitarios (Jest)
cd frontend
npm test

# Frontend — E2E (Cypress, requiere ambos servidores corriendo)
cd frontend
npm run cy:open    # modo interactivo
npm run cy:run     # headless
```
