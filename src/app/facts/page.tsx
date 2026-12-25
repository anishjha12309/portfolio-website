import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { education, jobs, nav, person, projects, projectsIntro, skills, skillsIntro, type Job } from "@/content/site";
import { eras } from "@/journey/palette";
import styles from "./facts.module.css";

export const metadata: Metadata = {
  title: "The plain facts",
  description: `${person.name}, ${person.role.toLowerCase()}. Experience, projects, skills and education on one page.`,
  alternates: { canonical: "/facts" },
};

export const viewport: Viewport = { themeColor: eras.day.paper };

const bare = (url: string) => url.replace(/^https:\/\/(www\.)?/, "").replace(/\/$/, "");

const personLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: person.name,
  jobTitle: person.role,
  email: person.email,
  url: person.url,
  sameAs: [person.github, person.linkedin],
  alumniOf: { "@type": "CollegeOrUniversity", name: education.org },
  worksFor: { "@type": "Organization", name: jobs[jobs.length - 1].org },
};

function Position({ job }: { job: Job }) {
  return (
    <li className={styles.row}>
      <p className={styles.when}>
        <span>{job.dates}</span>
        <span>{job.place}</span>
      </p>
      <div className={styles.entry}>
        <h3>{job.title}</h3>
        <p className={styles.org}>{job.org}</p>
        {job.intro && <p>{job.intro}</p>}
        <ul className={styles.points}>
          {job.points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      </div>
    </li>
  );
}

export default function Facts() {
  return (
    <div className={styles.page}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personLd).replace(/</g, "\\u003c") }}
      />

      <nav className={styles.back}>
        <Link href="/">Take the illustrated journey</Link>
      </nav>

      <main>
        <header className={styles.title}>
          <h1>{person.name}</h1>
          <p className={styles.role}>{person.role}</p>
          <p className={styles.pitch}>{person.pitch}</p>
          <p>
            {person.status} {person.place}.
          </p>
          <ul className={styles.contacts}>
            <li>
              <a href={`mailto:${person.email}`}>{person.email}</a>
            </li>
            <li>
              <a href={person.github}>{bare(person.github)}</a>
            </li>
            <li>
              <a href={person.linkedin}>{bare(person.linkedin)}</a>
            </li>
            <li className={styles.screenOnly}>
              <a href={person.resume}>Résumé (PDF)</a>
            </li>
          </ul>
        </header>

        <section className={styles.section} aria-labelledby="experience">
          <h2 id="experience">{nav[0].label}</h2>
          <ol>
            {[...jobs].reverse().map((job) => (
              <Position key={job.id} job={job} />
            ))}
          </ol>
        </section>

        <section className={styles.section} aria-labelledby="projects">
          <h2 id="projects">{projectsIntro.title}</h2>
          <ol>
            {projects.map((project) => (
              <li key={project.id} className={styles.row}>
                <p className={styles.when}>
                  <span>{project.date}</span>
                </p>
                <div className={styles.entry}>
                  <h3>{project.name}</h3>
                  <p className={styles.org}>{project.kind}</p>
                  <p>{project.above.join(" ")}</p>
                  {project.figures.length > 0 && (
                    <ul className={styles.figures}>
                      {project.figures.map((figure) => (
                        <li key={figure.label}>
                          <span className={styles.value}>{figure.value}</span> {figure.label}
                        </li>
                      ))}
                    </ul>
                  )}
                  {project.below.map((text) => (
                    <p key={text}>{text}</p>
                  ))}
                  <p className={styles.stack}>Built with {project.stack.join(", ")}.</p>
                  <ul className={styles.links}>
                    {project.links.map((link) => (
                      <li key={link.href}>
                        <a href={link.href}>{link.label}</a>
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className={styles.section} aria-labelledby="skills">
          <h2 id="skills">{skillsIntro.title}</h2>
          <dl>
            {skills.map((group) => (
              <div key={group.id} className={styles.row}>
                <dt className={styles.when}>{group.title}</dt>
                <dd className={styles.entry}>{group.items.join(", ")}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className={styles.section} aria-labelledby="education">
          <h2 id="education">Education</h2>
          <ol>
            <Position job={education} />
          </ol>
        </section>
      </main>
    </div>
  );
}
