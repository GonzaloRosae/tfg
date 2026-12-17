---
title: "Idea: codificador multimodal de /b/"
date: "2026-12-16"
phase: "diseño"
tags: [metodología, herramienta]
summary: "Herramienta web local que codifica tokens de /b/ con diagnósticos acústico y visual separados y adjudicación humana."
documents: []
---

La idea es una herramienta web local que ayude a codificar los tokens de /b/. Cada token recibe dos diagnósticos por separado, uno acústico y otro visual, y los casos en que no coinciden quedan marcados para que yo decida.

## Qué es viable

- **El modo** (oclusiva, aproximante, fricativa, elisión) es viable desde el audio.
- **El punto de articulación** dentro de las aproximantes, [β̞] frente a [ʋ], es difícil solo con el audio. Haría falta entrenar un clasificador con mis propios tokens etiquetados y validarlo dejando fuera a un hablante cada vez.
- **El vídeo frontal** da la evidencia más fuerte del punto de articulación: cierre bilabial frente a contacto labiodental.

## Cómo hacerlo defendible

Una codificación final totalmente automática no sería defendible. Sí lo es una codificación semiautomática con adjudicación humana, validada contra la codificación manual con el índice kappa y una matriz de confusión.

> Todavía no se lo he planteado a Luis. Lo haré cuando el diseño esté cerrado.
