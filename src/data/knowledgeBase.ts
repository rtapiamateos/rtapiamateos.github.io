/**
 * Motor de conocimiento local para DAFT_AI_ASSISTANT.BAT (100% frontend, sin backend).
 * Coincidencia "semántica" ligera: normaliza el texto, lo tokeniza y puntúa cada
 * intención por palabras clave/sinónimos (ES + EN) con coincidencia parcial de raíces.
 * Las respuestas se generan a partir de portfolioData.ts, así que se actualizan solas.
 */
import type { Lang } from '../i18n/LanguageContext'
import type { SectionId } from './sections'
import { certifications, contact, experience, profile, projects, skills } from './portfolioData'

export type KbAction =
  | { type: 'section'; section: SectionId; label: string }
  | { type: 'link'; href: string; label: string }

export type KbAnswer = { text: string; actions?: KbAction[]; intent: string }

type Intent = {
  id: string
  keywords: string[]
  /** palabras que, si aparecen, refuerzan mucho la intención */
  strong?: string[]
  answer: (lang: Lang) => Omit<KbAnswer, 'intent'>
}

export const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9#.+ ]/g, ' ')

const tokenize = (s: string) => normalize(s).split(/\s+/).filter((t) => t.length > 1)

const tr = (lang: Lang, es: string, en: string) => (lang === 'es' ? es : en)
const list = (items: string[]) => items.map((i) => `  • ${i}`).join('\n')

const top = (cat: string, n = 5) =>
  skills
    .filter((s) => s.category === cat)
    .sort((a, b) => b.level - a.level)
    .slice(0, n)
    .map((s) => `${s.name} [${'█'.repeat(Math.round(s.level / 10))}${'░'.repeat(10 - Math.round(s.level / 10))}] ${s.level}%`)

const intents: Intent[] = [
  {
    id: 'greeting',
    keywords: ['hola', 'hello', 'hi', 'hey', 'buenas', 'saludos', 'quien', 'who', 'eres', 'are', 'presentate', 'introduce'],
    strong: ['hola', 'hello', 'quien', 'who'],
    answer: (lang) => ({
      text: tr(
        lang,
        `¡Hola! Soy el asistente de DAFT-LAB. Respondo sobre ${profile.name}: ${profile.role.es}.\n${profile.tagline.es}\nPrueba a preguntarme por su stack, proyectos, experiencia o cómo contactar.`,
        `Hi! I'm the DAFT-LAB assistant. I answer questions about ${profile.name}: ${profile.role.en}.\n${profile.tagline.en}\nTry asking about the stack, projects, experience or how to get in touch.`,
      ),
    }),
  },
  {
    id: 'stack',
    keywords: ['stack', 'tecnologias', 'technologies', 'tech', 'lenguajes', 'languages', 'principal', 'main', 'herramientas', 'tools', 'sabes', 'know', 'dominas', 'skills', 'habilidades'],
    strong: ['stack', 'tecnologias', 'technologies', 'skills', 'habilidades'],
    answer: (lang) => ({
      text: tr(lang, 'STACK PRINCIPAL >>', 'MAIN STACK >>') +
        `\n[BACKEND]\n${list(top('backend', 4))}\n[FRONTEND]\n${list(top('frontend', 3))}\n[CLOUD / DATA]\n${list(top('cloud', 2))}\n[AI]\n${list(top('ai', 2))}`,
      actions: [{ type: 'section', section: 'skills', label: tr(lang, 'Abrir SKILLS_RACK', 'Open SKILLS_RACK') }],
    }),
  },
  {
    id: 'dotnet',
    keywords: ['net', '.net', 'dotnet', 'c#', 'csharp', 'backend', 'asp', 'aspnet', 'blazor', 'api', 'apis', 'arquitectura', 'architecture', 'hexagonal', 'cqrs', 'ddd', 'clean', 'microservicios', 'microservices', 'ef'],
    strong: ['net', '.net', 'dotnet', 'c#', 'backend', 'blazor', 'cqrs', 'hexagonal'],
    answer: (lang) => {
      const p = projects.filter((x) => x.category === 'dotnet').map((x) => `${x.code} ${x.name} — ${x.summary[lang]}`)
      return {
        text: tr(
          lang,
          `.NET es su base: C#, ASP.NET Core, Blazor y EF Core, con arquitecturas Hexagonal / Clean y CQRS, desplegando en Azure sobre SQL Server.\nProyectos .NET:\n${list(p)}`,
          `.NET is the core: C#, ASP.NET Core, Blazor and EF Core, with Hexagonal / Clean architecture and CQRS, shipped on Azure over SQL Server.\n.NET projects:\n${list(p)}`,
        ),
        actions: [{ type: 'section', section: 'projects', label: tr(lang, 'Ver PROJECTS_97', 'View PROJECTS_97') }],
      }
    },
  },
  {
    id: 'react',
    keywords: ['react', 'frontend', 'front', 'typescript', 'ts', 'javascript', 'js', 'tailwind', 'ui', 'ux', 'three', 'threejs', 'r3f', '3d', 'web', 'interfaz', 'interface'],
    strong: ['react', 'frontend', 'typescript', 'three'],
    answer: (lang) => {
      const p = projects.filter((x) => x.category === 'react' || x.category === 'lab').map((x) => `${x.code} ${x.name} — ${x.summary[lang]}`)
      return {
        text: tr(
          lang,
          `En frontend trabaja con React + TypeScript, Tailwind y Framer Motion, y experimenta con Three.js / React Three Fiber (como el casco 3D de esta web).\n${list(p)}`,
          `On the frontend: React + TypeScript, Tailwind and Framer Motion, plus Three.js / React Three Fiber experiments (like the 3D helmet on this site).\n${list(p)}`,
        ),
        actions: [{ type: 'section', section: 'projects', label: tr(lang, 'Ver PROJECTS_97', 'View PROJECTS_97') }],
      }
    },
  },
  {
    id: 'ai',
    keywords: ['ia', 'ai', 'inteligencia', 'artificial', 'intelligence', 'rag', 'llm', 'llms', 'mcp', 'agentes', 'agents', 'agent', 'openai', 'gpt', 'claude', 'machine', 'learning', 'ml', 'semantic', 'kernel', 'embeddings', 'chatbot'],
    strong: ['ia', 'ai', 'rag', 'mcp', 'llm', 'agentes', 'agents'],
    answer: (lang) => {
      const p = projects.filter((x) => x.category === 'ai').map((x) => `${x.code} ${x.name} [${x.status.toUpperCase()}] — ${x.summary[lang]}`)
      return {
        text: tr(
          lang,
          `PROYECTOS DE IA >>\n${list(p)}\nTrabaja con RAG, Azure OpenAI, Semantic Kernel, agentes y servidores MCP. (Yo mismo soy un motor local sin LLM: 0 backend 😉)`,
          `AI PROJECTS >>\n${list(p)}\nHands-on with RAG, Azure OpenAI, Semantic Kernel, agents and MCP servers. (I'm a local engine with no LLM myself: zero backend 😉)`,
        ),
        actions: [{ type: 'section', section: 'projects', label: tr(lang, 'Ver PROJECTS_97', 'View PROJECTS_97') }],
      }
    },
  },
  {
    id: 'projects',
    keywords: ['proyectos', 'projects', 'project', 'proyecto', 'portfolio', 'trabajos', 'works', 'demo', 'repos', 'repositorio', 'github'],
    strong: ['proyectos', 'projects', 'proyecto', 'project'],
    answer: (lang) => ({
      text:
        tr(lang, `${projects.length} PROYECTOS EN DISCO >>`, `${projects.length} PROJECTS ON DISK >>`) +
        '\n' +
        list(projects.map((p) => `${p.code} ${p.name} · ${p.stack.slice(0, 3).join(', ')}`)),
      actions: [{ type: 'section', section: 'projects', label: tr(lang, 'Cargar PROJECTS_97', 'Load PROJECTS_97') }],
    }),
  },
  {
    id: 'experience',
    keywords: ['experiencia', 'experience', 'trabajo', 'work', 'empresa', 'empresas', 'company', 'companies', 'empleo', 'job', 'jobs', 'carrera', 'career', 'anos', 'years', 'senior', 'trayectoria'],
    strong: ['experiencia', 'experience', 'empresa', 'company', 'trayectoria'],
    answer: (lang) => ({
      text:
        tr(lang, `~${profile.yearsExperience} años de experiencia. LOG >>`, `~${profile.yearsExperience} years of experience. LOG >>`) +
        '\n' +
        list(experience.map((e) => `${e.period[lang]} · ${e.role[lang]} @ ${e.company}`)),
      actions: [{ type: 'section', section: 'experience', label: tr(lang, 'Abrir EXPERIENCE_LOG', 'Open EXPERIENCE_LOG') }],
    }),
  },
  {
    id: 'recruiter',
    keywords: ['resumen', 'summary', 'recruiter', 'recruiters', 'reclutador', 'reclutadores', 'rrhh', 'hr', 'perfil', 'profile', 'contratar', 'hire', 'hiring', 'tldr', 'breve', 'brief', 'pitch'],
    strong: ['recruiter', 'recruiters', 'reclutador', 'resumen', 'summary', 'contratar', 'hire'],
    answer: (lang) => ({
      text: `>> ${tr(lang, 'RESUMEN PARA RECRUITERS', 'RECRUITER SUMMARY')}\n${profile.recruiterSummary[lang]}\n\n${tr(lang, 'Estado', 'Status')}: ${profile.status[lang]} · ${profile.location[lang]}`,
      actions: [
        { type: 'section', section: 'contact', label: tr(lang, 'Contactar', 'Contact') },
        ...(contact.cvUrl ? [{ type: 'link' as const, href: contact.cvUrl, label: tr(lang, 'Descargar CV', 'Download CV') }] : []),
      ],
    }),
  },
  {
    id: 'contact',
    keywords: ['contacto', 'contact', 'email', 'correo', 'mail', 'linkedin', 'escribir', 'write', 'hablar', 'talk', 'reach', 'llamar', 'call', 'entrevista', 'interview'],
    strong: ['contacto', 'contact', 'email', 'correo', 'linkedin'],
    answer: (lang) => ({
      text: tr(
        lang,
        `CANAL ABIERTO >>\n  • Email: ${contact.email}\n  • LinkedIn: ${contact.linkedin}\n  • GitHub: ${contact.github}`,
        `CHANNEL OPEN >>\n  • Email: ${contact.email}\n  • LinkedIn: ${contact.linkedin}\n  • GitHub: ${contact.github}`,
      ),
      actions: [
        { type: 'link', href: `mailto:${contact.email}`, label: 'EMAIL' },
        { type: 'link', href: contact.linkedin, label: 'LINKEDIN' },
        { type: 'link', href: contact.github, label: 'GITHUB' },
      ],
    }),
  },
  {
    id: 'cv',
    keywords: ['cv', 'curriculum', 'resume', 'descargar', 'download', 'pdf'],
    strong: ['cv', 'curriculum', 'resume'],
    answer: (lang) =>
      contact.cvUrl
        ? {
            text: tr(lang, 'Insertando disquete... CV listo para descargar.', 'Inserting floppy... CV ready to download.'),
            actions: [{ type: 'link', href: contact.cvUrl, label: tr(lang, 'Descargar CV', 'Download CV') }],
          }
        : {
            text: tr(
              lang,
              'El CV en PDF aún no está en el disco. Mientras tanto, su perfil completo está en LinkedIn o puedes pedírselo por email.',
              "The PDF CV isn't on disk yet. Meanwhile, the full profile is on LinkedIn, or you can request it by email.",
            ),
            actions: [
              { type: 'link', href: contact.linkedin, label: 'LINKEDIN' },
              { type: 'link', href: `mailto:${contact.email}?subject=CV`, label: 'EMAIL' },
            ],
          },
  },
  {
    id: 'education',
    keywords: ['formacion', 'education', 'estudios', 'studies', 'titulo', 'degree', 'certificaciones', 'certifications', 'certificados', 'cursos', 'courses', 'dam', 'hackathon', 'hackathons', 'universidad', 'university'],
    strong: ['formacion', 'education', 'estudios', 'certificaciones', 'dam'],
    answer: (lang) => ({
      text: tr(lang, 'FORMACIÓN >>', 'EDUCATION >>') + '\n' + list(certifications.map((c) => `${c.year} · ${c.title[lang]}`)),
      actions: [{ type: 'section', section: 'certifications', label: tr(lang, 'Abrir CERTIFICATIONS_CD', 'Open CERTIFICATIONS_CD') }],
    }),
  },
  {
    id: 'music',
    keywords: ['musica', 'music', 'daft', 'punk', 'winamp', 'sonido', 'sound', 'audio', 'synth', 'sintetizador', 'hobbies', 'hobby', 'aficiones', 'robot', 'casco', 'helmet'],
    strong: ['musica', 'music', 'winamp', 'hobbies', 'aficiones'],
    answer: (lang) => ({
      text: tr(
        lang,
        'Fan de la música electrónica y los sintes de los 90. Pulsa PLAY en el WINAMP v97 (abajo a la izquierda): el loop French House se sintetiza en directo con Web Audio API, sin un solo MP3.',
        'Big fan of electronic music and 90s synths. Hit PLAY on WINAMP v97 (bottom left): the French House loop is synthesized live with the Web Audio API, not a single MP3.',
      ),
    }),
  },
  {
    id: 'location',
    keywords: ['donde', 'where', 'ubicacion', 'location', 'remoto', 'remote', 'hibrido', 'hybrid', 'presencial', 'onsite', 'reubicacion', 'relocation', 'disponible', 'available', 'disponibilidad', 'availability'],
    strong: ['remoto', 'remote', 'disponible', 'available', 'ubicacion', 'location'],
    answer: (lang) => ({ text: `${profile.location[lang]}\n${profile.status[lang]}.` }),
  },
]

export function ask(query: string, lang: Lang): KbAnswer {
  const tokens = tokenize(query)
  let best: { intent: Intent; score: number } | null = null
  for (const intent of intents) {
    let score = 0
    for (const tok of tokens) {
      // cada palabra puntúa una sola vez por intención (su mejor coincidencia)
      let best = 0
      for (const kw of intent.keywords) {
        const k = normalize(kw).trim()
        if (tok === k) best = Math.max(best, intent.strong?.includes(kw) ? 3 : 2)
        else if (k.length >= 4 && tok.length >= 4 && (tok.startsWith(k) || k.startsWith(tok))) best = Math.max(best, 1)
      }
      score += best
    }
    if (score > 0 && (!best || score > best.score)) best = { intent, score }
  }
  if (!best) {
    return {
      intent: 'fallback',
      text: tr(
        lang,
        'ERROR 404: PREGUNTA NO ENCONTRADA EN LA BASE DE DATOS.\nPrueba con: stack, .NET, React, IA, proyectos, experiencia, formación, CV o contacto.',
        'ERROR 404: QUERY NOT FOUND IN DATABASE.\nTry: stack, .NET, React, AI, projects, experience, education, CV or contact.',
      ),
    }
  }
  return { intent: best.intent.id, ...best.intent.answer(lang) }
}

export const suggestions: Record<Lang, string[]> = {
  es: ['¿Cuál es tu stack principal?', 'Muéstrame proyectos de IA', 'Resumen para recruiters', '¿Experiencia con .NET?', '¿Cómo te contacto?'],
  en: ["What's your main stack?", 'Show me AI projects', 'Recruiter summary', 'Experience with .NET?', 'How can I contact you?'],
}
