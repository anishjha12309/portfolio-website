import Image, { type StaticImageData } from "next/image";
import type { CSSProperties } from "react";
import { projects, projectsIntro, type Project } from "@/content/site";
import arulRingtones from "../../public/products/arul-ringtones.webp";
import arulWallpapers from "../../public/products/arul-wallpapers.webp";
import codecontextScreen from "../../public/products/codecontext.webp";
import passbookList from "../../public/products/passbook-list.webp";
import passbookVoice from "../../public/products/passbook-voice.webp";
import reflectScreen from "../../public/products/reflect.webp";
import ProjectsWalk from "./ProjectsWalk";
import styles from "./Projects.module.css";

type Shot = { src: StaticImageData; alt: string };

/** `depth` is how far down its cavern plate the rock ceiling sits under the well. */
const art: Record<Project["id"], { shots: Shot[]; depth: number }> = {
  arul: {
    shots: [
      { src: arulWallpapers, alt: "Arul wallpapers screen" },
      { src: arulRingtones, alt: "Arul ringtones screen" },
    ],
    depth: 0.12,
  },
  passbook: {
    shots: [
      { src: passbookList, alt: "Daily Passbook transactions screen" },
      { src: passbookVoice, alt: "Daily Passbook language picker with ten languages" },
    ],
    depth: 0.18,
  },
  reflect: { shots: [{ src: reflectScreen, alt: "Reflect screen" }], depth: 0.24 },
  codecontext: { shots: [{ src: codecontextScreen, alt: "CodeContext screen" }], depth: 0.14 },
};

function Panel({ project, first }: { project: Project; first: boolean }) {
  const { shots, depth } = art[project.id];
  const vars = {
    "--shots": shots.reduce((sum, shot) => sum + shot.src.width / shot.src.height, 0),
    "--gaps": shots.length,
    "--depth": depth,
  } as CSSProperties;

  return (
    <article className={styles.panel} style={vars} data-panel aria-labelledby={`project-${project.id}`}>
      <div className={styles.above} data-bar="golden">
        {first && <p className={`${styles.sign} ${styles.signAbove}`}>{projectsIntro.above}</p>}
        <div className={styles.words}>
          <h3 id={`project-${project.id}`} className={styles.name}>
            {project.name}
          </h3>
          <p className={styles.meta}>
            {project.kind}, {project.date}
          </p>
          {project.above.map((text) => (
            <p key={text}>{text}</p>
          ))}
          {project.figures.length > 0 && (
            <ul className={styles.figures}>
              {project.figures.map((figure) => (
                <li key={figure.label}>
                  <span className={styles.value}>{figure.value}</span> <span>{figure.label}</span>
                </li>
              ))}
            </ul>
          )}
          <ul className={styles.links}>
            {project.links.map((link) => (
              <li key={link.href}>
                <a href={link.href}>{link.label}</a>
              </li>
            ))}
          </ul>
        </div>
        <div className={styles.scene}>
          {shots.map((shot) => (
            <Image
              key={shot.alt}
              className={styles.shot}
              src={shot.src}
              alt={shot.alt}
              sizes={shot.src.width > shot.src.height ? "(min-width: 1024px) 640px, 75vw" : "(min-width: 1024px) 220px, 30vw"}
            />
          ))}
          <Image className={styles.well} src="/plates/well.webp" alt="" width={720} height={870} sizes="(min-width: 1024px) 320px, 40vw" />
        </div>
      </div>

      <div className={styles.turf} aria-hidden="true" />

      <div className={styles.below} data-bar="under">
        {first && <p className={`${styles.sign} ${styles.signBelow}`}>{projectsIntro.below}</p>}
        <div className={styles.words}>
          {project.below.map((text) => (
            <p key={text}>{text}</p>
          ))}
          <p className={styles.stack}>{project.stack.join(", ")}.</p>
        </div>
        <div className={styles.hall}>
          <div className={styles.shaft} aria-hidden="true" />
          <Image
            className={styles.cavern}
            src={`/plates/cavern-${project.id}.webp`}
            alt={project.machine}
            width={1800}
            height={1200}
            sizes="(min-width: 1024px) 800px, 100vw"
          />
        </div>
      </div>
    </article>
  );
}

export default function Projects() {
  return (
    <section id="projects" tabIndex={-1} className={styles.section} data-cover aria-labelledby="projects-title">
      <ProjectsWalk>
        <header className={styles.intro}>
          <h2 id="projects-title">{projectsIntro.title}</h2>
        </header>
        <div className={styles.ground} aria-hidden="true" />
        {projects.map((project, i) => (
          <Panel key={project.id} project={project} first={i === 0} />
        ))}
      </ProjectsWalk>
    </section>
  );
}
