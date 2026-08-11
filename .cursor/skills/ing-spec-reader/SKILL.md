---
name: ing-spec-reader
description: Analiza una especificación funcional o PRD y genera un documento estructurado de entendimiento con propósito, alcance, actores, flujos, estados, reglas, restricciones y diagrama Mermaid. Usar antes de definir arquitectura, ADRs o backlog.
---

# Lectura de especificaciones funcionales

Analiza el documento Markdown proporcionado por el usuario y genera un
documento de entendimiento.

## Proceso

1. Leer completamente la especificación fuente.
2. Identificar:
   - propósito;
   - alcance incluido y excluido;
   - actores;
   - flujos funcionales;
   - estados y transiciones;
   - reglas de negocio;
   - restricciones;
   - criterios de aceptación.
3. Generar un diagrama Mermaid del flujo principal.
4. Señalar ambigüedades o información faltante.
5. Guardar el resultado en `docs/understanding/`.

## Contenido del documento

### Título y descripción

Crear un título descriptivo y un resumen de dos o tres párrafos.

### Diagrama Mermaid

Representar:

- inicio y final;
- acciones;
- decisiones;
- estados relevantes;
- recorridos de éxito y error.

### Estados relevantes

Explicar cada estado y sus posibles transiciones cuando corresponda.

### Pasos del flujo

Describir los flujos principales mediante pasos numerados.

### Consideraciones importantes

Incluir reglas, validaciones, seguridad, auditoría, restricciones y
criterios críticos.

## Validaciones

- No inventar requisitos.
- No modificar la especificación fuente.
- Mantener trazabilidad con el documento original.
- Omitir secciones que no correspondan.
- Preguntar cuando falte información crítica.
- No modificar código fuente.