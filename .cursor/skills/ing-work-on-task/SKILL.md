---
name: ing-work-on-task
description: Implementa exactamente una tarea de Backlog.md mediante Plan Mode, manteniendo trazabilidad del plan, estado, notas, archivos y validaciones. Usar cuando se seleccione una tarea concreta del backlog para desarrollarla.
---

# Implementación trazable de una tarea

Trabaja sobre exactamente una tarea de Backlog.md.

## Principio fundamental

Mantenerse dentro del alcance de la tarea recibida.

No implementar otras tareas ni cambios colaterales.

## 1. Analizar la tarea

Leer:

- descripción;
- alcance;
- criterios de aceptación;
- dependencias;
- plan existente;
- notas existentes.

Revisar también:

- especificación funcional relacionada;
- ADRs aplicables;
- Project Rules aplicables;
- estructura actual del repositorio.

## 2. Realizar preguntas

Antes del plan definitivo:

- preguntar por ambigüedades funcionales;
- preguntar por decisiones técnicas faltantes;
- señalar criterios imposibles de verificar;
- no asumir información crítica.

## 3. Crear el plan

Usar Plan Mode para generar un plan con:

- pasos concretos;
- rutas y archivos probables;
- cambios por capa;
- estrategia de pruebas;
- comandos de validación;
- riesgos;
- lista de TODOs.

Esperar confirmación antes de modificar el código.

## 4. Actualizar inicialmente el backlog

Como primer paso de la ejecución:

1. Cambiar la tarea a `In Progress`.
2. Guardar el plan aprobado en `Implementation plan`.
3. Inicializar `Implementation notes` con:
   - fecha de inicio;
   - enfoque;
   - decisiones iniciales;
   - indicación de que la tarea está en progreso.

Esta actualización debe realizarse antes de editar código fuente.

## 5. Implementar

- Ejecutar el plan aprobado.
- Respetar ADRs y Project Rules.
- Mantenerse dentro del alcance.
- Crear o actualizar pruebas como parte de la implementación.
- Ejecutar las verificaciones después de cada bloque relevante.
- Detenerse y preguntar ante cambios de alcance.

## 6. Validar

Contrastar uno por uno los criterios de aceptación.

Registrar para cada criterio:

- evidencia;
- test o validación;
- resultado.

## 7. Actualizar finalmente el backlog

Solo si todos los criterios están cumplidos:

- cambiar la tarea a `Done`;
- registrar fecha de finalización;
- actualizar el plan realmente ejecutado;
- registrar archivos modificados;
- resumir decisiones;
- indicar pruebas ejecutadas;
- documentar desviaciones.

Si algún criterio no está cumplido:

- mantener la tarea en progreso;
- registrar lo que falta;
- identificar bloqueos;
- proponer próximos pasos.

## Resultado final

Entregar:

- archivos creados o modificados;
- principales cambios;
- pruebas ejecutadas;
- criterios cumplidos;
- estado final de la tarea.