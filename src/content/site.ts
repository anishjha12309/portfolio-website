/** Every word and fact on the site. Facts come from the résumé at public/AnishResume.pdf. */

export const person = {
  name: "Anish Kumar Jha",
  role: "Software engineer",
  pitch: "I build whole products, from the screen you touch to the machinery underneath.",
  status: "Working at HSR Utility, open to the right offer.",
  place: "Faridabad, Haryana, India",
  email: "anish77jha@gmail.com",
  github: "https://github.com/anishjha12309",
  linkedin: "https://www.linkedin.com/in/anishkjha/",
  resume: "/AnishResume.pdf",
  url: "https://anishjha-dev.vercel.app",
};

export const nav = [
  { label: "Experience", href: "/#experience" },
  { label: "Projects", href: "/#projects" },
  { label: "Skills", href: "/#skills" },
  { label: "Contact", href: "/#contact" },
];

export type Job = {
  id: string;
  year: number;
  title: string;
  org: string;
  dates: string;
  place: string;
  intro?: string;
  points: string[];
};

export const education: Job = {
  id: "degree",
  year: 2022,
  title: "B.Tech in Computer Science and Engineering",
  org: "Maharaja Agrasen Institute of Technology",
  dates: "2022 to 2026",
  place: "Delhi",
  points: ["Graduated with a CGPA of 8.5."],
};

export const jobs: Job[] = [
  {
    id: "tbp",
    year: 2024,
    title: "Software Developer Intern",
    org: "TBP Labs Technologies",
    dates: "June 2024 to November 2025",
    place: "Remote",
    points: [
      "Built the 20+ page Phloz marketing platform in Next.js, with an LCP under 1.2 seconds and a Lighthouse score of 95+.",
      "Built a React Native layer on a custom WebSocket protocol that keeps UI latency under 100 ms.",
      "Led a TypeScript migration of more than 10,000 lines and built drag-and-drop workflow automation in React Flow. Recurring revenue rose 10% after it shipped.",
    ],
  },
  {
    id: "wiredleap",
    year: 2026,
    title: "Full Stack Intern",
    org: "Wiredleap Technology",
    dates: "January to April 2026",
    place: "Remote",
    points: [
      "Built the Twitter ingestion pipeline for a Bangalore Police monitoring platform with FastAPI, SlowAPI and Redis. Gemini Flash classifies sentiment and summarizes the posts.",
      "Built the operator dashboard of a crowd-safety system from scratch in Next.js and Redux, with real-time infrared heatmaps of crowd density and alerts flagged by AI.",
    ],
  },
  {
    id: "hsr",
    year: 2026,
    title: "Software Engineer",
    org: "HSR Utility",
    dates: "June 2026 to now",
    place: "Remote",
    intro: "I'm the only engineer on two Android apps, a CMS and the website. I also own the Play releases and paid acquisition.",
    points: [
      "Built and shipped Arul, and launched Daily Passbook alone. Both are described under Projects.",
      "Ran Google and Meta ads in 4 Indian languages at ₹85–95 per trial, against a target of ₹100.",
      "Built the CMS behind all of Arul's content with Hono and HTMX, and the company site with Astro.",
      "Review, test and build features for Shubh and Noor, HSR Utility's top-earning apps.",
    ],
  },
];

export const journey = {
  lever: "Pull the lever",
  skip: "Skip to the plain facts",
  remote: "Every one of these jobs was remote. Like the machine, I never left my spot.",
  travel: {
    quote: "I saw huge buildings rise up faint and fair, and pass like dreams.",
    source: "H. G. Wells, The Time Machine",
  },
  arrival: {
    title: "The year 802,701",
    body: "In the book, one people lives in sunlit gardens while another tends the machines below ground. Software is built the same way: a calm surface with a lot of machinery underneath.",
    note: "Someone has taken the machine. From here we walk.",
  },
  found: "The machine was inside the Sphinx all along. One last jump.",
};

export type Figure = { value: string; label: string };

export type Project = {
  id: "arul" | "passbook" | "reflect" | "codecontext";
  name: string;
  kind: string;
  date: string;
  links: { label: string; href: string }[];
  above: string[];
  figures: Figure[];
  below: string[];
  stack: string[];
  /** Describes the engraving of the machine under this project. */
  machine: string;
};

export const projectsIntro = {
  title: "Projects",
  above: "What people see",
  below: "How it works",
};

export const projects: Project[] = [
  {
    id: "arul",
    name: "Arul",
    kind: "Android app at HSR Utility",
    date: "2026",
    links: [{ label: "Arul on Google Play", href: "https://play.google.com/store/apps/details?id=com.hsrutility.arul" }],
    above: [
      "A devotional subscription app with live wallpapers, ringtones, status clips and chants.",
      "84% of new users sign in, 14% of them start a trial, and about 56% of trials convert to paid.",
    ],
    figures: [
      { value: "₹5M", label: "revenue (50 lakh)" },
      { value: "140,000+", label: "signed-in users" },
      { value: "100,000+", label: "downloads" },
    ],
    below: [
      "PhonePe UPI Autopay billing, built end to end: mandates, scheduled debits, a 7-step retry ladder, a renewal ledger and a win-back offer.",
      "I directed Claude Code as a force multiplier: I wrote the specs, reviewed every change and owned the releases, backed by 14 Claude Code skills, MCP access to PostHog, Crashlytics and Neon, and hooks that block unsafe code and builds.",
    ],
    stack: ["Flutter", "Cloudflare Workers", "PostgreSQL", "PhonePe"],
    machine: "Engraving of an underground machine hall: a temple-bell organ, a ladder of seven rungs, a coin press and an open ledger.",
  },
  {
    id: "passbook",
    name: "Daily Passbook",
    kind: "Android app at HSR Utility",
    date: "2026",
    links: [
      { label: "Daily Passbook on Google Play", href: "https://play.google.com/store/apps/details?id=com.hsrutility.alertpassbook" },
    ],
    above: [
      "A bank-alert app I built alone and launched on Google Play in 3 days. It turns bank SMS into a passbook, speaks each alert aloud, and reminds you about autopay and bills.",
    ],
    figures: [
      { value: "3 days", label: "to launch" },
      { value: "99.2%", label: "of transactions caught" },
      { value: "10", label: "spoken languages" },
    ],
    below: [
      "Messages from 450 sender IDs are parsed on the phone itself. I built an eval loop over thousands of real bank SMS, which took the parser to 99.2%, up from 96% for HSR Utility's previous app.",
      "The backend runs on Workers and D1, with PhonePe Autopay, OTP sign-in and an admin console. Production deploys back up the database and run only after staging passes.",
    ],
    stack: ["Kotlin", "Room", "Cloudflare D1", "Hono"],
    machine: "Engraving of an underground letter-sorting engine: slips of paper pour in on the left, pass a lens and pigeon-holes, and a fan of phonograph horns calls out the results.",
  },
  {
    id: "reflect",
    name: "Reflect",
    kind: "Research agent",
    date: "January 2026",
    links: [
      { label: "Open Reflect", href: "https://reflect-rust.vercel.app/" },
      { label: "Reflect source code", href: "https://github.com/anishjha12309/reflect" },
    ],
    above: [
      "Ask it something big. It splits the question, searches in parallel and cites every source.",
      "You watch the agents work live, with source links and contradiction flags, and export the result as a PDF.",
    ],
    figures: [],
    below: [
      "It tracks quotas and fails over across 4 free LLM APIs, so one provider running dry doesn't stop the work. At the limit it returns a partial report.",
    ],
    stack: ["Python", "FastAPI", "LangGraph", "Groq", "Cerebras", "Next.js"],
    machine: "Engraving of four dynamos in an underground hall. Three are running and the fourth stands dark, while a press still prints the report.",
  },
  {
    id: "codecontext",
    name: "CodeContext",
    kind: "Code search for GitHub repos",
    date: "December 2025",
    links: [
      { label: "Open CodeContext", href: "https://code-context.vercel.app/" },
      { label: "CodeContext source code", href: "https://github.com/anishjha12309/CodeContext" },
    ],
    above: [
      "Ask a GitHub repository a question in plain English and get an answer drawn from its code.",
      "It also turns meeting recordings into transcripts with chapters.",
    ],
    figures: [],
    below: [
      "This is RAG over GitHub repos: Cerebras summarizes each file, and Gemini embeddings in pgvector find the right ones.",
      "Repo indexing is fault-tolerant, with retries that respect rate limits across 2 AI providers. Answers stream from Groq's 70B model through the Vercel AI SDK, and Whisper handles the transcripts.",
    ],
    stack: ["Next.js", "tRPC", "Supabase pgvector", "Gemini", "Groq", "Razorpay"],
    machine: "Engraving of an underground archive: a mechanical arm on rails pulls one glowing drawer from a wall of thousands.",
  },
];

export const skillsIntro = {
  title: "Skills",
  body: "In the book, the Palace of Green Porcelain is a museum in ruins, and only a few sealed cases have kept their contents. These four have.",
};

export const skills = [
  { id: "jar-books", title: "Languages", items: ["TypeScript", "JavaScript", "Dart", "Kotlin", "Python", "Java"], art: "Four old books under a bell jar" },
  {
    id: "jar-quartz",
    title: "Mobile and web",
    items: ["Flutter", "Android (Kotlin, Room)", "React", "Next.js", "React Native", "Astro", "Tailwind CSS"],
    art: "Quartz crystals under a bell jar",
  },
  {
    id: "jar-engine",
    title: "Backend and data",
    items: ["Cloudflare Workers", "Hono", "Node.js", "FastAPI", "PostgreSQL", "D1", "Supabase", "MongoDB", "Firebase"],
    art: "A small beam engine under a bell jar",
  },
  {
    id: "jar-matches",
    title: "AI and tooling",
    items: ["Claude Code", "MCP", "RAG", "LangGraph", "pgvector", "Gemini", "PostHog", "Vitest", "Playwright", "Docker"],
    art: "A lit match, a matchbox and a lever under a bell jar",
  },
];

export const contact = {
  title: "The Time Traveller never came back. I do reply to email.",
  quote: "Even when mind and strength had gone, gratitude and a mutual tenderness still lived on in the heart of man.",
  source: "The last line of The Time Machine, 1895",
  again: "Return to the dinner party",
};
