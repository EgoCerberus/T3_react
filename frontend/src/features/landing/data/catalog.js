// Catálogo base de DevVault.
// - PROMPT: `value` es el texto del prompt (o una URL si es una biblioteca externa).
//   Las {{variables}} se resaltan en la tarjeta.
// - LINK / TOOL: `value` es la URL.

let nextId = 1;
const item = (type, tag, title, summary, value) => ({
  id: nextId++,
  type,
  tag,
  title,
  summary,
  value,
});

export const INITIAL_ITEMS = [
  /* ─────────────────────────── PROMPTS ─────────────────────────── */
  item(
    "PROMPT",
    "Code review",
    "Code review sin piedad",
    "Revisión técnica priorizada por severidad, con fix sugerido.",
    `Actúa como un senior engineer revisando un pull request en {{lenguaje}}.
Revisa el siguiente código y devuelve:
1. Bugs reales o riesgos (con severidad: crítica / media / baja)
2. Problemas de legibilidad y naming
3. Casos borde que no están cubiertos
4. Un diff con las correcciones más importantes

Sé directo. No elogies lo que está bien, solo señala lo que hay que cambiar.

\`\`\`
{{codigo}}
\`\`\``,
  ),
  item(
    "PROMPT",
    "Debug",
    "Rubber duck debugger",
    "Te obliga a razonar el bug antes de recibir la solución.",
    `Voy a describirte un bug. NO me des la solución de inmediato.
Primero hazme 3 preguntas que me ayuden a acotar la causa.
Cuando responda, propón hipótesis ordenadas por probabilidad y
cómo verificar cada una (log, breakpoint o test mínimo).

Error: {{mensaje_de_error}}
Qué esperaba: {{comportamiento_esperado}}
Qué pasa: {{comportamiento_real}}
Código relevante:
{{codigo}}`,
  ),
  item(
    "PROMPT",
    "Refactor",
    "Refactor sin romper nada",
    "Mejora el diseño manteniendo el comportamiento idéntico.",
    `Refactoriza este código de {{lenguaje}} sin cambiar su comportamiento.
Reglas:
- Funciones pequeñas con una sola responsabilidad
- Nombres que expliquen la intención
- Elimina duplicación y números mágicos
- Explica cada cambio en una línea
- Al final, lista qué tests escribirías para garantizar que nada se rompió

{{codigo}}`,
  ),
  item(
    "PROMPT",
    "Testing",
    "Generador de tests unitarios",
    "Casos felices, bordes y errores con el framework que uses.",
    `Escribe tests unitarios con {{framework}} para la siguiente función.
Cubre: caso feliz, valores límite, entradas inválidas, null/undefined
y errores esperados. Usa nombres descriptivos tipo
"debería <resultado> cuando <condición>". Sin mocks innecesarios.

{{codigo}}`,
  ),
  item(
    "PROMPT",
    "Aprender",
    "Explícamelo como si fuera junior",
    "Explicación en capas: analogía, código mínimo y errores comunes.",
    `Explícame {{concepto}} en 4 capas:
1. Una analogía de la vida real (máx. 3 líneas)
2. La definición técnica correcta
3. Un ejemplo mínimo en {{lenguaje}} con comentarios
4. Los 3 errores más comunes de quien lo aprende

Al final hazme 2 preguntas para comprobar que lo entendí.`,
  ),
  item(
    "PROMPT",
    "Aprender",
    "Pseudocódigo paso a paso",
    "Convierte un problema en pseudocódigo claro antes de programarlo.",
    `Tengo este problema: {{enunciado}}
Ayúdame a resolverlo así:
1. Entradas, salidas y restricciones
2. Pseudocódigo numerado (usa Inicio/Fin, Si/Sino, Mientras, Para)
3. Una prueba de escritorio con el ejemplo {{ejemplo}}
4. Recién entonces, la traducción a {{lenguaje}}

No saltes directo al código final.`,
  ),
  item(
    "PROMPT",
    "Git",
    "Commit messages profesionales",
    "Conventional Commits a partir de tu diff.",
    `Genera un mensaje de commit siguiendo Conventional Commits
(feat, fix, refactor, docs, test, chore) a partir de este diff.
Formato: tipo(scope): resumen en imperativo, máx. 72 caracteres.
Si hace falta, agrega un cuerpo explicando el PORQUÉ del cambio.

{{git_diff}}`,
  ),
  item(
    "PROMPT",
    "Docs",
    "README que da ganas de usar el repo",
    "Estructura completa con badges, instalación y ejemplos.",
    `Escribe un README.md para este proyecto:
Nombre: {{nombre}}
Stack: {{stack}}
Qué hace: {{descripcion}}

Incluye: descripción en una frase, badges, features, demo (placeholder),
instalación paso a paso, uso con ejemplos, estructura de carpetas,
roadmap y cómo contribuir. Tono claro y sin relleno.`,
  ),
  item(
    "PROMPT",
    "Arquitectura",
    "Diseño de arquitectura con trade-offs",
    "Compara 3 enfoques y recomienda uno con argumentos.",
    `Necesito diseñar {{sistema}} con estos requisitos: {{requisitos}}.
Propón 3 arquitecturas distintas. Para cada una: diagrama en texto,
ventajas, desventajas, costo operativo y cuándo escala mal.
Cierra con una recomendación justificada y los riesgos que debo
vigilar. Si falta información, pregúntame antes de asumir.`,
  ),
  item(
    "PROMPT",
    "Seguridad",
    "Auditoría de seguridad (OWASP)",
    "Busca vulnerabilidades típicas y propone la mitigación.",
    `Audita este código con la mirada de un pentester y el OWASP Top 10.
Para cada hallazgo indica: vulnerabilidad, línea afectada, cómo se
explotaría (en una frase), severidad y el código corregido.
Presta atención a inyección, auth, secretos hardcodeados, XSS y CORS.

{{codigo}}`,
  ),
  item(
    "PROMPT",
    "Datos",
    "SQL: optimiza esta consulta",
    "Analiza el plan de ejecución y sugiere índices.",
    `Optimiza esta consulta de {{motor_sql}}.
1. Explica qué hace el plan de ejecución y dónde está el cuello de botella
2. Propón una versión reescrita
3. Sugiere índices (con el CREATE INDEX exacto)
4. Indica qué métrica comparar antes y después

Esquema:
{{esquema}}

Consulta:
{{consulta}}`,
  ),
  item(
    "PROMPT",
    "Frontend",
    "Auditoría de accesibilidad (a11y)",
    "Contraste, teclado, ARIA y lectores de pantalla.",
    `Revisa este componente {{framework}} contra WCAG 2.2 AA.
Lista problemas de: contraste, navegación con teclado, foco visible,
roles/atributos ARIA, labels y orden semántico del HTML.
Devuelve el componente corregido y cómo probarlo con un lector de pantalla.

{{componente}}`,
  ),
  item(
    "PROMPT",
    "Regex",
    "Regex explicada y probada",
    "Genera la expresión y la acompaña de casos de prueba.",
    `Necesito una expresión regular para {{objetivo}} en {{lenguaje}}.
Dame: la regex, explicación por partes, 5 cadenas que DEBEN coincidir,
5 que NO deben coincidir y los falsos positivos que podrían colarse.`,
  ),
  item(
    "PROMPT",
    "DevOps",
    "Dockerfile listo para producción",
    "Multi-stage, imagen liviana y usuario no-root.",
    `Crea un Dockerfile multi-stage para una app {{stack}}.
Requisitos: imagen final mínima, usuario no-root, cache de capas
bien aprovechado, variables de entorno por ARG/ENV y HEALTHCHECK.
Agrega un .dockerignore y el comando para construir y correr.`,
  ),
  item(
    "PROMPT",
    "Web3",
    "Auditor de smart contracts",
    "Reentrancy, overflow, control de acceso y gas.",
    `Actúa como auditor de smart contracts en Solidity.
Analiza este contrato buscando: reentrancy, control de acceso débil,
overflow/underflow, front-running, uso inseguro de tx.origin y
oportunidades de ahorro de gas. Clasifica cada hallazgo y muestra el fix.

{{contrato}}`,
  ),
  item(
    "PROMPT",
    "IA",
    "Prompt para escribir mejores prompts",
    "Meta-prompt: convierte una idea vaga en un prompt sólido.",
    `Quiero que me ayudes a escribir un prompt excelente.
Mi objetivo es: {{objetivo}}.
Hazme las preguntas necesarias (máx. 5) y luego entrega un prompt con:
rol, contexto, tarea, formato de salida, restricciones y un ejemplo.
Después, dame una versión corta y una versión detallada.`,
  ),
  item(
    "PROMPT",
    "Carrera",
    "Simulador de entrevista técnica",
    "Practica con feedback honesto, ideal para rol FDE o backend.",
    `Eres entrevistador técnico para un rol de {{rol}}.
Hazme UNA pregunta a la vez (alterna conceptos, código y escenarios
con clientes). Espera mi respuesta, evalúa del 1 al 10, señala qué
faltó y dame una versión modelo de la respuesta. Empieza ya.`,
  ),
  item(
    "PROMPT",
    "Biblioteca",
    "Awesome ChatGPT Prompts",
    "Repositorio con cientos de prompts por rol, mantenido por la comunidad.",
    "https://github.com/f/awesome-chatgpt-prompts",
  ),
  item(
    "PROMPT",
    "Biblioteca",
    "PromptBase",
    "Marketplace de prompts especializados por tarea.",
    "https://promptbase.com/",
  ),
  item(
    "PROMPT",
    "Guía",
    "Prompt Engineering Guide",
    "Técnicas: few-shot, chain-of-thought, ReAct y más.",
    "https://www.promptingguide.ai/",
  ),

  /* ──────────────────────────── LINKS ──────────────────────────── */
  item(
    "LINK",
    "Referencia",
    "MDN Web Docs (Español)",
    "La referencia definitiva de HTML, CSS y JavaScript.",
    "https://developer.mozilla.org/es/",
  ),
  item(
    "LINK",
    "Referencia",
    "DevDocs",
    "Toda la documentación de decenas de lenguajes, en una sola búsqueda offline.",
    "https://devdocs.io/",
  ),
  item(
    "LINK",
    "Referencia",
    "Can I use",
    "Compatibilidad de features web por navegador.",
    "https://caniuse.com/",
  ),
  item(
    "LINK",
    "Referencia",
    "W3Schools",
    "Guías rápidas y ejemplos interactivos de desarrollo web.",
    "https://www.w3schools.com/",
  ),
  item(
    "LINK",
    "Aprender",
    "javascript.info",
    "El tutorial moderno de JavaScript, de básico a avanzado.",
    "https://javascript.info/",
  ),
  item(
    "LINK",
    "Aprender",
    "roadmap.sh",
    "Hojas de ruta visuales: frontend, backend, DevOps, IA y más.",
    "https://roadmap.sh/",
  ),
  item(
    "LINK",
    "Aprender",
    "freeCodeCamp",
    "Currículo gratuito con certificaciones y proyectos.",
    "https://www.freecodecamp.org/",
  ),
  item(
    "LINK",
    "Aprender",
    "The Odin Project",
    "Ruta full-stack gratuita, enfocada en proyectos reales.",
    "https://www.theodinproject.com/",
  ),
  item(
    "LINK",
    "Aprender",
    "Learn X in Y minutes",
    "Un lenguaje completo resumido en una sola página de código.",
    "https://learnxinyminutes.com/",
  ),
  item(
    "LINK",
    "Algoritmos",
    "VisuAlgo",
    "Visualizaciones animadas de estructuras de datos y algoritmos.",
    "https://visualgo.net/es",
  ),
  item(
    "LINK",
    "Algoritmos",
    "Big-O Cheat Sheet",
    "Complejidad de algoritmos y estructuras en una tabla.",
    "https://www.bigocheatsheet.com/",
  ),
  item(
    "LINK",
    "Algoritmos",
    "Refactoring Guru",
    "Patrones de diseño y code smells explicados con ilustraciones.",
    "https://refactoring.guru/es",
  ),
  item(
    "LINK",
    "Git",
    "Learn Git Branching",
    "Aprende Git jugando: ramas, merge y rebase de forma visual.",
    "https://learngitbranching.js.org/?locale=es_ES",
  ),
  item(
    "LINK",
    "Git",
    "Pro Git (libro, español)",
    "El libro oficial de Git, gratis y en español.",
    "https://git-scm.com/book/es/v2",
  ),
  item(
    "LINK",
    "Git",
    "Conventional Commits",
    "Especificación para mensajes de commit consistentes.",
    "https://www.conventionalcommits.org/es/v1.0.0/",
  ),
  item(
    "LINK",
    "Frontend",
    "React Docs",
    "Documentación oficial y nueva guía interactiva de React.",
    "https://react.dev/",
  ),
  item(
    "LINK",
    "Frontend",
    "web.dev",
    "Buenas prácticas de rendimiento, PWA y accesibilidad por Google.",
    "https://web.dev/",
  ),
  item(
    "LINK",
    "Frontend",
    "CSS-Tricks",
    "Guías clásicas de Flexbox, Grid y trucos de CSS.",
    "https://css-tricks.com/",
  ),
  item(
    "LINK",
    "Backend",
    "Python (docs en español)",
    "Documentación oficial de Python 3 traducida.",
    "https://docs.python.org/es/3/",
  ),
  item(
    "LINK",
    "Backend",
    "Public APIs",
    "Lista curada de APIs gratuitas para tus proyectos.",
    "https://github.com/public-apis/public-apis",
  ),
  item(
    "LINK",
    "Seguridad",
    "OWASP Top 10",
    "Las 10 vulnerabilidades web más críticas y cómo evitarlas.",
    "https://owasp.org/www-project-top-ten/",
  ),
  item(
    "LINK",
    "IA",
    "Guía de prompt engineering de Anthropic",
    "Técnicas oficiales para obtener mejores respuestas de Claude.",
    "https://docs.claude.com/en/docs/build-with-claude/prompt-engineering/overview",
  ),
  item(
    "LINK",
    "IA",
    "Hugging Face",
    "Modelos, datasets y Spaces de la comunidad open source de IA.",
    "https://huggingface.co/",
  ),
  item(
    "LINK",
    "Web3",
    "ethereum.org/developers",
    "Ruta oficial para aprender a construir sobre Ethereum.",
    "https://ethereum.org/en/developers/",
  ),
  item(
    "LINK",
    "Web3",
    "CryptoZombies",
    "Aprende Solidity construyendo un juego, paso a paso.",
    "https://cryptozombies.io/",
  ),
  item(
    "LINK",
    "Web3",
    "Solidity Docs",
    "Documentación oficial del lenguaje de smart contracts.",
    "https://docs.soliditylang.org/",
  ),
  item(
    "LINK",
    "Comunidad",
    "Awesome",
    "La lista de listas: recursos curados de casi cualquier tema.",
    "https://github.com/sindresorhus/awesome",
  ),
  item(
    "LINK",
    "Comunidad",
    "Free Programming Books",
    "Miles de libros y cursos gratuitos, incluidos en español.",
    "https://github.com/EbookFoundation/free-programming-books",
  ),

  /* ──────────────────────────── TOOLS ──────────────────────────── */
  item(
    "TOOL",
    "Editor",
    "Visual Studio Code",
    "El editor más usado, con miles de extensiones.",
    "https://code.visualstudio.com/download",
  ),
  item(
    "TOOL",
    "Editor",
    "Cursor",
    "Editor con IA integrada, basado en VS Code.",
    "https://cursor.com/",
  ),
  item(
    "TOOL",
    "IA",
    "Claude Code",
    "Agente de programación que trabaja desde tu terminal.",
    "https://claude.com/claude-code",
  ),
  item(
    "TOOL",
    "IA",
    "Ollama",
    "Corre modelos de lenguaje open source en tu propia máquina.",
    "https://ollama.com/download",
  ),
  item(
    "TOOL",
    "IA",
    "LM Studio",
    "Interfaz gráfica para descargar y probar LLMs locales.",
    "https://lmstudio.ai/",
  ),
  item(
    "TOOL",
    "Entorno",
    "Git",
    "Control de versiones: instalación oficial para tu sistema.",
    "https://git-scm.com/downloads",
  ),
  item(
    "TOOL",
    "Entorno",
    "Node.js",
    "Runtime de JavaScript, imprescindible para el frontend moderno.",
    "https://nodejs.org/",
  ),
  item(
    "TOOL",
    "Entorno",
    "Python",
    "Descarga oficial del intérprete de Python.",
    "https://www.python.org/downloads/",
  ),
  item(
    "TOOL",
    "Entorno",
    "Docker Desktop",
    "Corre contenedores localmente, sin dolores de cabeza.",
    "https://www.docker.com/products/docker-desktop/",
  ),
  item(
    "TOOL",
    "Entorno",
    "PSeInt",
    "Intérprete de pseudocódigo para practicar lógica de programación.",
    "https://pseint.sourceforge.net/",
  ),
  item(
    "TOOL",
    "Terminal",
    "Windows Terminal",
    "Terminal moderna con pestañas, paneles y temas.",
    "https://github.com/microsoft/terminal",
  ),
  item(
    "TOOL",
    "Terminal",
    "Oh My Zsh",
    "Framework para personalizar Zsh con plugins y temas.",
    "https://ohmyz.sh/",
  ),
  item(
    "TOOL",
    "Terminal",
    "GitHub CLI",
    "Maneja PRs, issues y repos desde la terminal.",
    "https://cli.github.com/",
  ),
  item(
    "TOOL",
    "Terminal",
    "explainshell",
    "Pega un comando de shell y te explica cada parte.",
    "https://explainshell.com/",
  ),
  item(
    "TOOL",
    "API",
    "Postman",
    "Prueba y documenta APIs con colecciones.",
    "https://www.postman.com/downloads/",
  ),
  item(
    "TOOL",
    "API",
    "Hoppscotch",
    "Cliente de APIs open source que corre en el navegador.",
    "https://hoppscotch.io/",
  ),
  item(
    "TOOL",
    "API",
    "Bruno",
    "Cliente de APIs offline-first con colecciones versionables en Git.",
    "https://www.usebruno.com/",
  ),
  item(
    "TOOL",
    "Datos",
    "DBeaver",
    "Cliente universal de bases de datos (SQL y NoSQL).",
    "https://dbeaver.io/download/",
  ),
  item(
    "TOOL",
    "Datos",
    "Google Colab",
    "Notebooks de Python en la nube, con GPU gratuita.",
    "https://colab.research.google.com/",
  ),
  item(
    "TOOL",
    "Datos",
    "JSON Crack",
    "Visualiza JSON como un grafo navegable.",
    "https://jsoncrack.com/",
  ),
  item(
    "TOOL",
    "Utilidades",
    "regex101",
    "Prueba expresiones regulares con explicación en vivo.",
    "https://regex101.com/",
  ),
  item(
    "TOOL",
    "Utilidades",
    "Excalidraw",
    "Pizarra estilo boceto para diagramas y arquitectura.",
    "https://excalidraw.com/",
  ),
  item(
    "TOOL",
    "Utilidades",
    "Mermaid Live Editor",
    "Genera diagramas desde texto (flujos, secuencia, ER).",
    "https://mermaid.live/",
  ),
  item(
    "TOOL",
    "Utilidades",
    "ray.so",
    "Convierte tu código en imágenes hermosas para compartir.",
    "https://www.ray.so/",
  ),
  item(
    "TOOL",
    "Diseño",
    "Figma",
    "Diseño de interfaces y prototipos colaborativos.",
    "https://www.figma.com/downloads/",
  ),
  item(
    "TOOL",
    "Deploy",
    "GitHub Pages",
    "Publica tu sitio estático gratis desde un repositorio.",
    "https://pages.github.com/",
  ),
  item(
    "TOOL",
    "Deploy",
    "Vercel",
    "Despliegue instantáneo para proyectos frontend y full-stack.",
    "https://vercel.com/",
  ),
  item(
    "TOOL",
    "Web3",
    "Remix IDE",
    "IDE en el navegador para escribir y desplegar smart contracts.",
    "https://remix.ethereum.org/",
  ),
  item(
    "TOOL",
    "Web3",
    "MetaMask",
    "Wallet para interactuar con dApps desde el navegador.",
    "https://metamask.io/download/",
  ),
  item(
    "TOOL",
    "Web3",
    "Hardhat",
    "Entorno de desarrollo y testing para contratos en Ethereum.",
    "https://hardhat.org/",
  ),
  item(
    "TOOL",
    "Productividad",
    "Obsidian",
    "Notas en Markdown enlazadas: tu segundo cerebro de dev.",
    "https://obsidian.md/",
  ),
];
