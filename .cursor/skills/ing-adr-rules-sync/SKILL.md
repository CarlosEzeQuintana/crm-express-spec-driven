---
name: ing-adr-rules-sync
description: Revisa ADRs aceptados y Project Rules existentes para determinar qué decisiones arquitectónicas necesitan instrucciones operativas para Cursor. Usar después de aprobar ADRs y antes de implementar tareas.
---

# Conciliación entre ADRs y Project Rules

Analiza los ADRs aceptados y determina si sus decisiones necesitan
Project Rules asociadas.

## Principio

No todo ADR requiere una regla.

Crear una Project Rule solamente cuando la decisión pueda traducirse en
instrucciones reutilizables y accionables para el Agent.

## Proceso

1. Leer los ADRs aceptados en `docs/architecture/adr/`.
2. Leer las reglas existentes en `.cursor/rules/`.
3. Para cada ADR, clasificarlo como:
   - cubierto;
   - cubierto pero desactualizado;
   - no cubierto;
   - no necesita rule.
4. Mostrar el mapeo ADR → Rule antes de modificar archivos.
5. Explicar por qué una regla es o no necesaria.
6. Esperar confirmación.
7. Crear o actualizar únicamente las reglas aprobadas.
8. Entregar un resumen de cambios.

## Reglas generadas

Las reglas deben:

- guardarse en `.cursor/rules/`;
- ser breves y accionables;
- usar globs específicos cuando corresponda;
- evitar `alwaysApply: true` salvo necesidad justificada;
- incluir una referencia al ADR;
- describir cómo aplicar la decisión;
- no copiar íntegramente el ADR.

## Restricciones

- No eliminar reglas no relacionadas.
- No crear una regla para cada ADR automáticamente.
- No modificar ADRs aceptados sin autorización.
- No modificar código fuente.