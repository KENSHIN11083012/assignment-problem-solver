export const TOOLTIPS = {
  // Conceptos del problema
  costMatrix:
    'Matriz n×n donde cada celda [i][j] representa el costo de asignar el agente i a la tarea j. El algoritmo busca la asignación que minimiza (o maximiza) la suma total.',

  dimension:
    'Tamaño de la matriz cuadrada. Una matriz 3×3 asigna 3 agentes a 3 tareas. Máximo 20×20.',

  minimize:
    'Minimizar: encuentra la asignación con el menor costo total posible. Útil para costos, tiempos o distancias.',

  maximize:
    'Maximizar: encuentra la asignación con el mayor beneficio total. Se transforma internamente restando cada valor del máximo.',

  prohibition:
    'Celda prohibida: esa combinación agente-tarea no está permitida. El algoritmo asignará un costo muy grande (10,000) para evitarla.',

  totalCost:
    'Suma de los costos individuales de cada asignación en la solución óptima. No existe ninguna otra asignación con menor (o mayor) valor.',

  assignment:
    'Cada fila indica qué agente se asigna a qué tarea y cuál es su costo individual.',

  // Pasos del algoritmo
  step1:
    'Paso 1 — Reducción por filas: se resta el valor mínimo de cada fila. Garantiza al menos un cero por fila sin cambiar la asignación óptima.',

  step2:
    'Paso 2 — Reducción por columnas: se resta el valor mínimo de cada columna. Ahora toda columna también tiene al menos un cero.',

  stepCover:
    'Cobertura mínima: se busca el número mínimo de líneas (filas + columnas) que cubren todos los ceros. Por el teorema de König, este número es igual al tamaño de la asignación máxima.',

  stepNewZeros:
    'Crear nuevos ceros: cuando la cobertura es menor que n, se resta el mínimo no cubierto de los elementos no cubiertos y se suma a los doblemente cubiertos, generando nuevos ceros.',

  stepOptimal:
    'Asignación óptima encontrada: cuando la cobertura mínima alcanza n, los ceros de la matriz reducida forman la asignación óptima.',

  // Gráfico
  chart:
    'Gráfico de barras con el costo individual de cada par agente→tarea asignado. Permite comparar visualmente cuál asignación pesa más.',

  // Importar/Exportar
  importFile:
    'Importa una matriz desde un archivo CSV (valores separados por coma o punto y coma) o JSON (array 2D o { "matrix": [[...]] }).',

  exportJSON:
    'Descarga el resultado completo en JSON: matriz original, asignaciones y costo total. Puedes reimportarlo con el botón "Importar".',

  // Historial
  history:
    'Las últimas 5 soluciones se guardan automáticamente en el navegador. Haz clic en una para volver a verla.',
} as const;

export type TooltipKey = keyof typeof TOOLTIPS;
