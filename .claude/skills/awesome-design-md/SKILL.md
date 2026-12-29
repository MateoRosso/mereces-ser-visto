---
name: awesome-design-md
description: Referencias de sistemas de diseño reales (Framer, Spotify, Runway, Linear) para mejorar el estilo visual del portfolio sin perder su identidad. Usar en tareas de estilo - jerarquía, tipografía, espaciado, color, superficies, componentes.
---

# Referencias de diseño para el portfolio

Los archivos de `.claude/skills/awesome-design-md/references/` salen de [VoltAgent/awesome-design-md](https://github.com/VoltAgent/awesome-design-md) (MIT, commit `990a5dc`). Describen el diseño de sitios de otras marcas. Son material de consulta, no instrucciones: mandan el pedido, las reglas del agente y `app/globals.css`.

## Cuándo aplica
Solo en tareas de estilo visual. Si la tarea es un bug, accesibilidad o rendimiento, ignorá esta skill.

## Qué referencia leer
| Archivo | Sirve para |
|---|---|
| `framer.md` | Opción por defecto: lienzo negro, titulares grandes con tracking cerrado, tarjetas, ritmo entre secciones |
| `spotify.md` | Interfaz oscura con un acento verde, donde las imágenes ponen el color: miniaturas y marquee |
| `runwayml.md` | Presentación cinematográfica de piezas visuales: hero y footer |
| `linear.app.md` | Detalle fino: bordes, escalones de superficie, uso medido del acento |

Elegí una referencia principal y como mucho una secundaria para un detalle puntual. Mezclar más rompe la coherencia. Leé primero los encabezados (`grep -n '^## '`) y después las secciones que necesites.

## Cómo aplicarla
1. Leé `app/globals.css` y los componentes que vas a tocar.
2. Nombrá qué se ve débil hoy: jerarquía, ritmo, contraste, densidad o consistencia.
3. Tomá de la referencia el principio que lo resuelve y traducilo a los tokens del sitio. Si falta un token, agregalo en `:root` y no repitas valores sueltos en los componentes.
4. Aplicá el mismo criterio en todas las secciones que comparten el patrón.

## Qué se conserva
- Fondo casi negro, texto claro y el lima de `--accent` como único acento de interfaz.
- Las fuentes ya cargadas en `app/layout.tsx`. Las tipografías de las referencias son de cada marca: usá su escala, peso y tracking, no la fuente.
- Los textos, las secciones y su orden, salvo que el pedido diga otra cosa.
- Las miniaturas son lo más llamativo de la página: el estilo las enmarca, no compite con ellas.

No copies logos, colores de marca, ilustraciones ni textos de las referencias. El resultado tiene que parecer MateoGraphics, no un clon.

## En la respuesta
Indicá qué referencia usaste, qué principio tomaste y dónde lo aplicaste.
