# misskills

Skills personales para Claude.

| Skill | Para qué sirve |
|---|---|
| [`escuela-ciencias`](escuela-ciencias/SKILL.md) | Convierte un tema de ciencias de la escuela (video de YouTube, PPT, apuntes, exámenes viejos) en una explicación fiel, apuntes corregidos y una app de estudio con animación interactiva, lectura completa, examen tipo profesora y práctica. Además la publica en claude.ai, GitHub y Vercel. |
| [`fisica-problemas`](fisica-problemas/SKILL.md) | Convierte la guía y la hoja de práctica de un tema de física con cálculos (tiro parabólico, MRU, caída libre, dinámica…) en una app de práctica: problemas que se generan solos y coinciden con la hoja del profesor, solución paso a paso (datos → fórmula → despeje → reemplazo → resultado), simulación con el escenario de cada problema, teoría por modelos, resumen, calculadora y notas. La publica en claude.ai, GitHub y Vercel y prepara el archivo para el Aula de Ciencias. |

## Cómo usarlas

- **Claude Code:** copia la carpeta de la skill a `~/.claude/skills/` (para todos tus proyectos) o a `.claude/skills/` dentro de un proyecto.
- **claude.ai:** comprime la carpeta de la skill en un `.zip` y súbela en *Settings → Capabilities → Skills*.

Después basta con pedirlo con naturalidad, por ejemplo: "explícame este video de mitosis y hazme una app para estudiar" o "aquí está la guía de caída libre, hazme una app para practicar los problemas".
