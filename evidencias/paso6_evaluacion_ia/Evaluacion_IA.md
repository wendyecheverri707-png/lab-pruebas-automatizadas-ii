# Evaluación crítica del uso de IA — Laboratorio Pruebas Automatizadas II + IA

Completar y guardar en `evidencias/paso6_evaluacion_ia/`. Al final, copiar la versión definitiva a `entrega/05_evaluacion_ia.md`.

## 1. Prompts clave utilizados

1. `prompts/01_analisis_riesgos.md` — análisis de riesgos de calidad sobre StockPascual (Paso 2).
2. `prompts/02_casos_de_prueba.md` + Prompt de refino — generación y refinamiento de la suite de 33 casos de prueba (Paso 3).
3. `prompts/03_exploracion_guiada.md` — generación de 3 misiones de exploración de 25 minutos; se eligió la Misión B (credibilidad del dashboard y del CSV) (Paso 4.2).

## 2. Qué acertó la IA

- El Top 5 de riesgos priorizó justo los problemas que luego se confirmaron como bugs reales: stock negativo en salidas, ADJUST mal implementado, SKU duplicado y restricción del rol operador.
- La suite de 33 casos de prueba cumplió de entrada toda la cobertura mínima exigida (funcionales, negativos, seguridad, integridad, E2E), con datos concretos en COP y sin casos vagos.
- Al pedirle misiones de exploración, incluyó XSS como idea de ataque dentro del área de seguridad, lo que llevó directo a un bug real confirmado (BUG-05).

## 3. Qué alucinó o inventó sin evidencia

- Asignó niveles de probabilidad (Alta/Media/Baja) a los 12 riesgos sin tener acceso real al código ni a los defectos intencionales de StockPascual, basándose en patrones genéricos de apps de inventario.
- Mezcló severidad técnica con impacto de negocio en una sola columna "Impacto", aunque el prompt pedía distinguirlas cuando aplicara.
- Algunos riesgos (alertas de stock bajo, búsqueda case-insensitive) eran más buenas prácticas genéricas de QA que riesgos específicos del contexto institucional del Pascual Bravo.

## 4. Riesgos o bugs que la IA no vio y el equipo sí encontró

- No incluyó un riesgo de trazabilidad/auditoría de movimientos, pese a que el enunciado menciona explícitamente "salidas a laboratorios sin control" como el problema de fondo que motivó el proyecto.
- El BUG-04 (el CSV excluye los productos con SKU duplicado) no vino de ningún caso generado por la IA — se encontró en la Misión de exploración libre, al cruzar manualmente el conteo de productos contra las filas del CSV exportado.

## 5. Falsos positivos: la IA dijo "bug" y no lo era

- No se registraron falsos positivos propiamente dichos: los 5 casos marcados como Fail durante la ejecución (ADJUST, stock negativo, SKU duplicado, CSV incompleto, XSS) se confirmaron como bugs reales y reproducibles en la aplicación.
- Sí hubo un caso de duda inicial del equipo (el resultado de OUT se interpretó mal un momento y se pensó que había fallado), pero al revisar con calma se confirmó que el movimiento sí se había registrado correctamente — fue un error de lectura propio, no un falso positivo generado por la IA.

## 6. Momento de mayor valor frente a mayor pérdida de tiempo

| | Descripción |
|--|-------------|
| Mayor valor | El prompt de análisis de riesgos (Paso 2): priorizó correctamente los problemas más críticos del sistema (stock negativo, ADJUST) antes incluso de tocar la aplicación, ahorrando tiempo de exploración a ciegas y dando un punto de partida claro para el Top 10 de ejecución. |
| Mayor pérdida de tiempo | Verificar manualmente las probabilidades de riesgo que la IA asignó sin evidencia real — cada una tuvo que confirmarse directamente en la app en vez de poder confiar en la tabla generada tal cual. |

## 7. Reflexión, 10 a 15 líneas

No contrataría un proceso de QA 100% reemplazado por IA para la Institución Universitaria Pascual Bravo, aunque sí la integraría como asistente permanente dentro de un equipo humano. Este laboratorio mostró que la IA acelera mucho las primeras fases: el análisis de riesgos priorizó correctamente los problemas que terminaron siendo los bugs más críticos, y la suite de casos cumplió de entrada toda la cobertura exigida con datos concretos, algo que a mano habría tomado bastante más tiempo armar desde cero. Sin embargo, en ningún momento la IA ejecutó nada sobre la aplicación real: los 5 bugs confirmados requirieron que una persona entrara a StockPascual, registrara datos concretos y comparara el resultado esperado contra el actual. El hallazgo más revelador del laboratorio, el CSV que excluye productos con SKU duplicado, ni siquiera salió de un caso generado por la IA, sino de una sesión de exploración libre guiada por curiosidad humana. Además, la IA cometió errores de criterio que solo alguien con contexto institucional pudo corregir: asignó probabilidades sin evidencia real del sistema, mezcló severidad técnica con impacto de negocio, y no vio el riesgo de trazabilidad de movimientos, que es justamente la razón de negocio detrás de este proyecto (las salidas a laboratorios sin control). Reemplazar completamente el QA por IA dejaría ese tipo de vacíos sin cubrir, porque la IA no puede verificar sus propias hipótesis contra el sistema real ni conectar un hallazgo técnico con el impacto institucional específico del Pascual Bravo. La conclusión es que el modelo correcto es un QA humano apalancado en IA: la IA acelera el diseño, la cobertura inicial y la generación de ideas de ataque, pero la validación en la aplicación real, el criterio de priorización institucional y la exploración creativa siguen necesitando una persona.
