export const profile = {
  name: "Anish Kumar Jha",
  role: "Full-Stack Engineer",
  tagline:
    "I design and ship end-to-end web products — from pgvector RAG pipelines and real-time microservices to sub-1.2s, animation-rich interfaces.",
  location: "Faridabad, Haryana · India",
  availability: "Available for work",
  email: "anish77jha@gmail.com",
  phone: "+91 78271 00871",
  resumeUrl: "/AnishResume.pdf",
  githubUser: "anishjha12309",
  socials: {
    github: "https://github.com/anishjha12309",
    linkedin: "https://www.linkedin.com/in/anishkjha/",
  },
} as const;

export const stats = [
  { value: "10k+", label: "lines migrated to TypeScript" },
  { value: "24%", label: "JS bundle reduction" },
  { value: "95+", label: "Lighthouse score" },
  { value: "2026", label: "B.Tech CSE · CGPA 8.5" },
] as const;

export type Experience = {
  company: string;
  role: string;
  period: string;
  mode: string;
  stack: string[];
  points: string[];
};

export const experience: Experience[] = [
  {
    company: "WiredLeap Technology",
    role: "Full Stack Intern",
    period: "Jan 2026 — Apr 2026",
    mode: "Remote",
    stack: [
      "Next.js",
      "Node.js",
      "Socket.IO",
      "Gemini Flash",
      "Microservices",
      "OSINT",
    ],
    points: [
      "Contributed to Project IRIS, an AI-powered real-time intelligence platform integrating Gemini Flash with event-driven worker microservices over Socket.IO — enabling live OSINT aggregation, entity-level sentiment analysis, and real-time internet-presence profiling on named entities.",
      "Optimized vehicular number-plate detection and crowd-gathering dashboards across the surveillance platform, cutting client-side JavaScript bundle size by 24% and improving Time to Interactive by 1.1s.",
    ],
  },
  {
    company: "TBP Labs Technologies",
    role: "Software Developer Intern",
    period: "Jun 2024 — Nov 2025",
    mode: "Remote",
    stack: [
      "Next.js",
      "React Native",
      "TypeScript",
      "React Flow",
      "Redux Toolkit",
      "Framer Motion",
      "Firebase",
    ],
    points: [
      "Engineered the 20+ page Phloz marketing platform with Next.js, GSAP and Framer Motion on Radix UI primitives — achieving sub-1.2s LCP and 95+ Lighthouse scores, alongside a React Native communication layer with a custom WebSocket protocol holding sub-100ms UI latency.",
      "Spearheaded a TypeScript migration of 10,000+ lines and built complex drag-and-drop conversational workflows via React Flow and Firebase, driving automation that lifted recurring revenue by 10%.",
    ],
  },
];

export type Project = {
  name: string;
  date: string;
  blurb: string;
  stack: string[];
  points: string[];
  highlight: string;
  url: string;
};

export const projects: Project[] = [
  {
    name: "CodeContext",
    date: "Dec 2025",
    blurb: "RAG-based code intelligence engine for talking to repositories.",
    highlight: "RAG · pgvector · multi-provider",
    url: "https://code-context.vercel.app/",
    stack: [
      "Next.js",
      "TypeScript",
      "tRPC",
      "PostgreSQL",
      "Supabase",
      "Clerk",
      "Cerebras",
      "Groq",
      "Gemini",
      "Vercel AI SDK",
      "Razorpay",
    ],
    points: [
      "Architected a RAG code-intelligence engine on Next.js + Supabase (pgvector), generating file-level summaries via Cerebras and embeddings via Gemini for semantic natural-language repo querying.",
      "Engineered a fault-tolerant GitHub indexing pipeline in TypeScript with exponential backoff across three AI providers, plus a credit-based monetization system with Razorpay for billing and access control.",
      "Built real-time streaming server actions with the Vercel AI SDK and tRPC, using Groq's 70B LLM for context-aware Q&A and Whisper for meeting transcription and chapter generation.",
    ],
  },
  {
    name: "Vibe Analyzer",
    date: "Nov 2025",
    blurb: "Mood-classifies YouTube videos and matches them to Spotify tracks.",
    highlight: "FastAPI · sentiment · audio features",
    url: "https://vibe-analyzer-vert.vercel.app/",
    stack: [
      "Python",
      "FastAPI",
      "React",
      "TypeScript",
      "YouTube API",
      "Spotify API",
      "Recharts",
      "Vite",
    ],
    points: [
      "Built a mood-classification system that reads YouTube video metadata and returns matched Spotify tracks by scoring keywords and tags across 5 vibe categories.",
      "Developed a React dashboard running in-browser sentiment analysis on YouTube comments, visualized alongside Spotify audio features with Recharts.",
      "Implemented per-IP rate limiting and an in-memory LRU cache with TTL to stay within API quotas, falling back to mock data when limits are hit.",
    ],
  },
];

export type SkillGroup = { label: string; items: string[] };

export const skills: SkillGroup[] = [
  {
    label: "Languages",
    items: ["JavaScript", "TypeScript", "Java", "Python"],
  },
  {
    label: "Frontend & Mobile",
    items: [
      "React.js",
      "Next.js",
      "React Native",
      "Redux Toolkit",
      "Zustand",
      "TanStack Query",
      "Tailwind CSS",
      "Framer Motion",
    ],
  },
  {
    label: "Backend",
    items: ["Node.js", "Express.js", "tRPC", "Socket.IO"],
  },
  {
    label: "Database & ORM",
    items: [
      "PostgreSQL",
      "MongoDB",
      "Supabase",
      "Firebase",
      "Prisma",
      "Mongoose",
    ],
  },
  {
    label: "AI Engineering",
    items: ["LangChain", "Gemini", "Claude", "AssemblyAI", "Vercel AI SDK"],
  },
  {
    label: "Tooling & Auth",
    items: [
      "Git",
      "Docker",
      "Redis",
      "Vercel",
      "Clerk",
      "NextAuth",
      "JWT",
      "Zod",
      "Jest",
    ],
  },
];

/* flat marquee list */
export const marqueeSkills = [
  "TypeScript",
  "Next.js",
  "React",
  "Node.js",
  "tRPC",
  "PostgreSQL",
  "pgvector",
  "Supabase",
  "Socket.IO",
  "Tailwind CSS",
  "Framer Motion",
  "Vercel AI SDK",
  "Prisma",
  "Docker",
  "Redis",
  "Gemini",
  "Python",
  "FastAPI",
];

export const navLinks = [
  { label: "About", href: "#about", index: "01" },
  { label: "Experience", href: "#experience", index: "02" },
  { label: "Work", href: "#work", index: "03" },
  { label: "Stack", href: "#stack", index: "04" },
  { label: "GitHub", href: "#github", index: "05" },
  { label: "Contact", href: "#contact", index: "06" },
] as const;
