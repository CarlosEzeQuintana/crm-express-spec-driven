---
name: ing-adr-init
description: Analiza una especificación y la arquitectura existente para identificar decisiones técnicas faltantes y generar o actualizar Architecture Decision Records. Usar después de comprender los requisitos y antes de crear rules o backlog.
---

# Inicialización y actualización de ADRs

Ayuda a definir las decisiones arquitectónicas necesarias para implementar
una especificación funcional.

## Proceso

1. Leer la especificación y el documento de entendimiento.
2. Revisar ADRs existentes en `docs/architecture/adr/`.
3. Revisar la estructura y tecnologías actuales del repositorio.
4. No volver a preguntar decisiones ya registradas.
5. Identificar únicamente decisiones faltantes.
6. Formular un máximo de cinco preguntas agrupadas.
7. Esperar respuestas antes de crear los ADRs.
8. Presentar una propuesta de ADRs.
9. Esperar confirmación antes de modificar archivos.
10. Crear o actualizar los ADRs aprobados.

## Formato de cada ADR

Guardar en:

`docs/architecture/adr/ADR-XXX-nombre-descriptivo.md`

Incluir:

- título;
- estado;
- fecha;
- contexto;
- decisión;
- alternativas consideradas;
- consecuencias positivas;
- consecuencias negativas;
- notas de implementación.

## Restricciones

- Mantener IDs incrementales.
- No duplicar decisiones existentes.
- No rediseñar áreas fuera del alcance.
- No generar decisiones hipotéticas que no sean necesarias.
- Detectar y señalar conflictos entre ADRs.
- No modificar código fuente.