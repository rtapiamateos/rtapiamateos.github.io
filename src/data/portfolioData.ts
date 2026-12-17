/**
 * ============================================================================
 *  DAFT-LAB // portfolioData.ts
 *  Único archivo que necesitas editar para actualizar el portfolio.
 *  Todos los textos visibles son bilingües: { es: '...', en: '...' }.
 *
 *  ⚠️ MOCKUP: empresas, proyectos, fechas y formación son datos de ejemplo.
 *     Busca "MOCK" para localizar lo que hay que sustituir por datos reales.
 * ============================================================================
 */
import type { L } from '../i18n/LanguageContext'

const asset = (p: string) => `${import.meta.env.BASE_URL}assets/${p}`

// ---------------------------------------------------------------------------
// PERFIL
// ---------------------------------------------------------------------------
export const profile = {
  name: 'Rubén Tapia Mateos',
  handle: 'rtapiamateos',
  role: { es: 'Desarrollador Fullstack .NET · React · IA', en: 'Fullstack Developer .NET · React · AI' } as L,
  location: { es: 'España · Remoto / Híbrido', en: 'Spain · Remote / Hybrid' } as L,
  status: { es: 'Abierto a nuevas oportunidades', en: 'Open to new opportunities' } as L,
  // MOCK: ajusta tus años reales
  yearsExperience: 4,
  tagline: {
    es: 'Construyo backends .NET robustos y frontends React rápidos, y conecto ambos con IA aplicada.',
    en: 'I build robust .NET backends and fast React frontends, and connect them with applied AI.',
  } as L,
  bio: {
    es: 'Desarrollador Fullstack centrado en el ecosistema .NET (C#, ASP.NET Core, Blazor) y en React + TypeScript. Me gusta diseñar arquitecturas limpias (Hexagonal, CQRS), desplegar en Azure y experimentar con IA generativa (RAG, agentes, MCP) para resolver problemas reales. Fuera del código: música electrónica, sintetizadores y cultura retro de los 90.',
    en: 'Fullstack developer focused on the .NET ecosystem (C#, ASP.NET Core, Blazor) and React + TypeScript. I enjoy designing clean architectures (Hexagonal, CQRS), shipping on Azure and experimenting with generative AI (RAG, agents, MCP) to solve real problems. Away from the keyboard: electronic music, synthesizers and 90s retro culture.',
  } as L,
  recruiterSummary: {
    es: 'Fullstack .NET + React con ~4 años de experiencia (MOCK). Fuerte en C#, ASP.NET Core, SQL Server, Azure, arquitectura limpia y React/TypeScript. Experiencia integrando IA (RAG, Azure OpenAI). Inglés profesional. Disponible para remoto o híbrido.',
    en: 'Fullstack .NET + React developer with ~4 years of experience (MOCK). Strong in C#, ASP.NET Core, SQL Server, Azure, clean architecture and React/TypeScript. Hands-on AI integration (RAG, Azure OpenAI). Professional English. Available for remote or hybrid roles.',
  } as L,
  photos: {
    studio: asset('avatar-studio-97.jpg'),
    pro: asset('avatar-pro-suit.jpg'),
    banner: asset('banner-paris-dj.jpg'),
  },
}

export const contact = {
  email: 'rtapiamateos@gmail.com',
  github: 'https://github.com/rtapiamateos',
  linkedin: 'https://www.linkedin.com/in/rubentapiamateos/',
  /** Pon aquí la ruta a tu CV (p. ej. `${import.meta.env.BASE_URL}cv/Ruben_Tapia_CV.pdf`) cuando lo subas a public/cv/ */
  cvUrl: null as string | null,
}

// ---------------------------------------------------------------------------
// PROYECTOS (MOCK)
// ---------------------------------------------------------------------------
export type ProjectCategory = 'dotnet' | 'react' | 'ai' | 'lab'

export type Project = {
  code: string
  name: string
  category: ProjectCategory
  status: 'online' | 'wip' | 'archived'
  year: number
  summary: L
  stack: string[]
  architecture: L
  impact: L
  repoUrl?: string
  demoUrl?: string
  progress?: number
  /** Proyecto destacado: ocupa todo el ancho y muestra su animación. */
  showcase?: 'tempus'
}

export const projects: Project[] = [
  {
    code: 'PRJ_00',
    name: 'TEMPUS.EXE',
    category: 'react',
    status: 'online',
    year: 2026,
    showcase: 'tempus',
    summary: {
      es: 'Comparador de pronósticos para la montaña: cruza 5 modelos meteorológicos (hasta 7 con AEMET y OpenWeather) y te dice en qué coinciden y en qué no. Incluye a Nivi, un chat que entiende «¿va a nevar en Cerler el finde?».',
      en: 'Mountain forecast comparator: it crosses 5 weather models (up to 7 with AEMET and OpenWeather) and tells you where they agree and where they do not. Includes Nivi, a chat that understands "will it snow in Cerler this weekend?".',
    },
    stack: ['React 19', 'TypeScript', 'Vite', 'MapLibre GL', 'TanStack Query', 'Zustand', 'PWA', 'Vitest'],
    architecture: {
      es: 'Sin backend: un adaptador por API (Open-Meteo multimodelo, MET Norway, AEMET, OpenWeather), consenso por mediana con indicador de acuerdo, ajuste a la altitud de la cima, caché offline y claves opcionales guardadas sólo en el navegador.',
      en: 'No backend: one adapter per API (Open-Meteo multi-model, MET Norway, AEMET, OpenWeather), median consensus with an agreement score, summit-altitude adjustment, offline cache and optional keys stored only in the browser.',
    },
    impact: {
      es: 'Una sola pantalla para decidir una salida: cota de nieve, rachas, aludes, mapa topográfico y comparación por fuente. ES/EN, modo oscuro y móvil.',
      en: 'One screen to decide a trip: snow line, gusts, avalanche risk, topo map and per-source comparison. ES/EN, dark mode and mobile.',
    },
    repoUrl: 'https://github.com/rtapiamateos/Tempus',
    demoUrl: 'https://rtapiamateos.github.io/Tempus/',
  },
  {
    code: 'PRJ_01',
    name: 'CORE_API.NET',
    category: 'dotnet',
    status: 'online',
    year: 2025,
    summary: {
      es: 'API de gestión de pedidos para un e-commerce B2B con alta concurrencia.',
      en: 'Order management API for a high-concurrency B2B e-commerce.',
    },
    stack: ['.NET 8', 'C#', 'ASP.NET Core', 'EF Core', 'SQL Server', 'Azure Service Bus'],
    architecture: {
      es: 'Arquitectura Hexagonal + CQRS con MediatR, eventos de dominio y outbox pattern.',
      en: 'Hexagonal architecture + CQRS with MediatR, domain events and outbox pattern.',
    },
    impact: {
      es: 'Latencia p95 de 480ms a 120ms y 0 pedidos duplicados tras la migración.',
      en: 'p95 latency from 480ms to 120ms and zero duplicated orders after migration.',
    },
    repoUrl: 'https://github.com/rtapiamateos',
  },
  {
    code: 'PRJ_02',
    name: 'NEURAL_SCAN',
    category: 'ai',
    status: 'online',
    year: 2025,
    summary: {
      es: 'Asistente RAG que responde preguntas sobre documentación interna con citas a la fuente.',
      en: 'RAG assistant that answers questions over internal docs with source citations.',
    },
    stack: ['Azure OpenAI', 'Semantic Kernel', 'C#', 'Azure AI Search', 'React', 'MCP'],
    architecture: {
      es: 'Ingesta por lotes, embeddings, búsqueda híbrida y servidor MCP para herramientas.',
      en: 'Batch ingestion, embeddings, hybrid search and an MCP server for tools.',
    },
    impact: {
      es: 'Reduce un 60% el tiempo de búsqueda de información del equipo de soporte.',
      en: 'Cuts support team information lookup time by 60%.',
    },
    repoUrl: 'https://github.com/rtapiamateos',
  },
  {
    code: 'PRJ_03',
    name: 'SYNTH_UI.JSX',
    category: 'react',
    status: 'online',
    year: 2024,
    summary: {
      es: 'Librería de componentes React con estética hardware retro y visor 3D en tiempo real.',
      en: 'React component library with retro hardware aesthetics and a real-time 3D viewer.',
    },
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'Framer Motion', 'React Three Fiber'],
    architecture: {
      es: 'Componentes accesibles, tokens de diseño y renderizado 3D procedural sin modelos externos.',
      en: 'Accessible components, design tokens and procedural 3D rendering without external models.',
    },
    impact: {
      es: '60 FPS estables en móvil y bundle inicial < 150 KB gzip.',
      en: 'Stable 60 FPS on mobile and initial bundle < 150 KB gzip.',
    },
    repoUrl: 'https://github.com/rtapiamateos',
    demoUrl: 'https://rtapiamateos.github.io',
  },
  {
    code: 'PRJ_04',
    name: 'BLAZOR_OPS',
    category: 'dotnet',
    status: 'online',
    year: 2024,
    summary: {
      es: 'Panel de operaciones en Blazor Server con métricas en tiempo real vía SignalR.',
      en: 'Blazor Server operations dashboard with real-time metrics over SignalR.',
    },
    stack: ['Blazor', 'SignalR', '.NET 8', 'SQL Server', 'Azure App Service'],
    architecture: {
      es: 'Clean Architecture, background services y caché distribuida con Redis.',
      en: 'Clean Architecture, background services and Redis distributed cache.',
    },
    impact: {
      es: 'Sustituye 3 hojas de cálculo manuales y ahorra ~10 h/semana al equipo.',
      en: 'Replaces 3 manual spreadsheets and saves the team ~10 h/week.',
    },
    repoUrl: 'https://github.com/rtapiamateos',
  },
  {
    code: 'PRJ_05',
    name: 'AGENT_MIXER',
    category: 'ai',
    status: 'wip',
    year: 2026,
    progress: 65,
    summary: {
      es: 'Orquestador de agentes IA que automatiza tareas de desarrollo (tickets → PR).',
      en: 'AI agent orchestrator that automates dev tasks (tickets → PR).',
    },
    stack: ['TypeScript', 'Node.js', 'Claude API', 'MCP', 'GitHub Actions'],
    architecture: {
      es: 'Agentes con herramientas MCP, colas de trabajo y revisión humana en el bucle.',
      en: 'Agents with MCP tools, job queues and human-in-the-loop review.',
    },
    impact: {
      es: 'En desarrollo: prototipo resolviendo el 40% de tickets simples.',
      en: 'In progress: prototype solving 40% of simple tickets.',
    },
  },
  {
    code: 'PRJ_06',
    name: 'DISCOVERY_LAB',
    category: 'lab',
    status: 'wip',
    year: 2026,
    progress: 80,
    summary: {
      es: 'Este portfolio: un sistema operativo de 1997 hecho con React, Three.js y Web Audio.',
      en: 'This portfolio: a 1997 operating system built with React, Three.js and Web Audio.',
    },
    stack: ['React', 'TypeScript', 'R3F', 'Web Audio API', 'Vite', 'GitHub Pages'],
    architecture: {
      es: 'SPA 100% estática, motor de conocimiento local y síntesis de audio en código.',
      en: '100% static SPA, local knowledge engine and in-code audio synthesis.',
    },
    impact: {
      es: '0 KB de audio, 0 backend y carga instantánea.',
      en: '0 KB of audio files, zero backend and instant load.',
    },
    repoUrl: 'https://github.com/rtapiamateos',
  },
]

// ---------------------------------------------------------------------------
// EXPERIENCIA (MOCK)
// ---------------------------------------------------------------------------
export type Experience = {
  id: string
  company: string
  role: L
  period: L
  start: number // año, para la línea de tiempo
  end: number | null
  location: L
  color: 'electric' | 'studio' | 'phosphor' | 'gold'
  summary: L
  achievements: L[]
  stack: string[]
}

export const experience: Experience[] = [
  {
    id: 'TRK_01',
    company: 'Kairos Fintech (MOCK)',
    role: { es: 'Desarrollador Fullstack .NET', en: 'Fullstack .NET Developer' },
    period: { es: '2024 — Actualidad', en: '2024 — Present' },
    start: 2024,
    end: null,
    location: { es: 'Madrid · Híbrido', en: 'Madrid · Hybrid' },
    color: 'electric',
    summary: {
      es: 'Desarrollo de la plataforma de pagos y conciliación bancaria.',
      en: 'Building the payments and bank reconciliation platform.',
    },
    achievements: [
      {
        es: 'Migración de monolito a módulos con Arquitectura Hexagonal y CQRS.',
        en: 'Migrated a monolith into modules using Hexagonal Architecture and CQRS.',
      },
      {
        es: 'APIs en ASP.NET Core desplegadas en Azure (App Service, Functions, Service Bus).',
        en: 'ASP.NET Core APIs deployed on Azure (App Service, Functions, Service Bus).',
      },
      {
        es: 'Optimización de consultas SQL Server: -70% en tiempos de los informes críticos.',
        en: 'SQL Server query tuning: -70% on critical report times.',
      },
      {
        es: 'Integración de Azure OpenAI para clasificar incidencias automáticamente.',
        en: 'Integrated Azure OpenAI to auto-classify support incidents.',
      },
    ],
    stack: ['.NET 8', 'C#', 'CQRS', 'Azure', 'SQL Server', 'React'],
  },
  {
    id: 'TRK_02',
    company: 'Lumen Digital Solutions (MOCK)',
    role: { es: 'Desarrollador .NET / Blazor', en: '.NET / Blazor Developer' },
    period: { es: '2022 — 2024', en: '2022 — 2024' },
    start: 2022,
    end: 2024,
    location: { es: 'Remoto', en: 'Remote' },
    color: 'studio',
    summary: {
      es: 'Aplicaciones internas y portales de cliente para el sector logístico.',
      en: 'Internal apps and customer portals for the logistics sector.',
    },
    achievements: [
      {
        es: 'Portal de clientes en Blazor WebAssembly con autenticación Entra ID.',
        en: 'Customer portal in Blazor WebAssembly with Entra ID authentication.',
      },
      {
        es: 'Pipelines CI/CD en Azure DevOps y tests de integración con xUnit + Testcontainers.',
        en: 'CI/CD pipelines in Azure DevOps and integration tests with xUnit + Testcontainers.',
      },
      {
        es: 'Front de seguimiento de envíos en React + TypeScript con mapas en tiempo real.',
        en: 'Shipment tracking frontend in React + TypeScript with real-time maps.',
      },
    ],
    stack: ['Blazor', 'ASP.NET Core', 'Azure DevOps', 'xUnit', 'React', 'TypeScript'],
  },
  {
    id: 'TRK_03',
    company: 'Orbital Labs (MOCK)',
    role: { es: 'Desarrollador Junior (prácticas DAM)', en: 'Junior Developer (DAM internship)' },
    period: { es: '2021 — 2022', en: '2021 — 2022' },
    start: 2021,
    end: 2022,
    location: { es: 'España', en: 'Spain' },
    color: 'phosphor',
    summary: {
      es: 'Primeros pasos profesionales en desarrollo web y bases de datos.',
      en: 'First professional steps in web development and databases.',
    },
    achievements: [
      {
        es: 'Mantenimiento de APIs REST en C# y procedimientos almacenados en SQL Server.',
        en: 'Maintained C# REST APIs and SQL Server stored procedures.',
      },
      {
        es: 'Desarrollo de componentes React reutilizables para el backoffice.',
        en: 'Built reusable React components for the back office.',
      },
    ],
    stack: ['C#', 'SQL Server', 'React', 'Git'],
  },
]

// ---------------------------------------------------------------------------
// SKILLS — level de 0 a 100
// ---------------------------------------------------------------------------
export type SkillCategory = 'backend' | 'frontend' | 'cloud' | 'ai' | 'tools'

export type Skill = { name: string; level: number; category: SkillCategory }

export const skillCategories: { id: SkillCategory | 'all'; label: L; color: string }[] = [
  { id: 'all', label: { es: 'Todo', en: 'All' }, color: '#E2E8F0' },
  { id: 'backend', label: { es: 'Backend', en: 'Backend' }, color: '#00D2FF' },
  { id: 'frontend', label: { es: 'Frontend', en: 'Frontend' }, color: '#FF2A2A' },
  { id: 'cloud', label: { es: 'Cloud / Datos', en: 'Cloud / Data' }, color: '#F5C542' },
  { id: 'ai', label: { es: 'IA', en: 'AI' }, color: '#00FF66' },
  { id: 'tools', label: { es: 'Herramientas', en: 'Tools' }, color: '#8A93A6' },
]

export const skills: Skill[] = [
  { name: 'C# / .NET', level: 92, category: 'backend' },
  { name: 'ASP.NET Core', level: 90, category: 'backend' },
  { name: 'Blazor', level: 80, category: 'backend' },
  { name: 'EF Core', level: 85, category: 'backend' },
  { name: 'CQRS / DDD', level: 78, category: 'backend' },
  { name: 'React', level: 85, category: 'frontend' },
  { name: 'TypeScript', level: 84, category: 'frontend' },
  { name: 'Tailwind', level: 82, category: 'frontend' },
  { name: 'Three.js / R3F', level: 62, category: 'frontend' },
  { name: 'SQL Server', level: 86, category: 'cloud' },
  { name: 'Azure', level: 76, category: 'cloud' },
  { name: 'Docker', level: 70, category: 'cloud' },
  { name: 'RAG', level: 74, category: 'ai' },
  { name: 'MCP / Agents', level: 70, category: 'ai' },
  { name: 'Azure OpenAI', level: 72, category: 'ai' },
  { name: 'Git / CI-CD', level: 85, category: 'tools' },
  { name: 'Testing', level: 78, category: 'tools' },
]

// ---------------------------------------------------------------------------
// FORMACIÓN Y CERTIFICACIONES (MOCK)
// ---------------------------------------------------------------------------
export type Certification = {
  id: string
  title: L
  issuer: string
  year: string
  kind: 'degree' | 'cert' | 'course' | 'hackathon'
  color: string
  description: L
  url?: string
}

export const certifications: Certification[] = [
  {
    id: 'CD_01',
    title: { es: 'Grado Superior en Desarrollo de Aplicaciones Multiplataforma (DAM)', en: 'Higher Diploma in Multiplatform App Development (DAM)' },
    issuer: 'MOCK — Centro de FP',
    year: '2020 — 2022',
    kind: 'degree',
    color: '#00D2FF',
    description: {
      es: 'Programación, bases de datos, desarrollo de interfaces y móvil.',
      en: 'Programming, databases, UI and mobile development.',
    },
  },
  {
    id: 'CD_02',
    title: { es: 'IA Experience — IA generativa aplicada', en: 'AI Experience — Applied generative AI' },
    issuer: 'MOCK',
    year: '2025',
    kind: 'course',
    color: '#00FF66',
    description: {
      es: 'LLMs, RAG, prompt engineering y agentes en producción.',
      en: 'LLMs, RAG, prompt engineering and agents in production.',
    },
  },
  {
    id: 'CD_03',
    title: { es: 'Azure Developer Associate (AZ-204)', en: 'Azure Developer Associate (AZ-204)' },
    issuer: 'Microsoft (MOCK)',
    year: '2024',
    kind: 'cert',
    color: '#F5C542',
    description: {
      es: 'Desarrollo de soluciones cloud en Azure: compute, storage, seguridad y monitorización.',
      en: 'Building Azure cloud solutions: compute, storage, security and monitoring.',
    },
  },
  {
    id: 'CD_04',
    title: { es: 'Hackathon — Finalista', en: 'Hackathon — Finalist' },
    issuer: 'MOCK Hack 2025',
    year: '2025',
    kind: 'hackathon',
    color: '#FF2A2A',
    description: {
      es: '48 h construyendo un copiloto IA para accesibilidad web.',
      en: '48 h building an AI copilot for web accessibility.',
    },
  },
]
