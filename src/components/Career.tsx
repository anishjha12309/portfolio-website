import { education, jobs, journey, type Job } from "@/content/site";
import styles from "./Career.module.css";

function Entry({ job, stop, closing, children }: { job: Job; stop: number; closing?: string; children?: React.ReactNode }) {
  return (
    <article data-stop={stop} data-quiet data-bar="day" className={styles.stop}>
      <p className={styles.year} aria-hidden="true">
        {job.year}
      </p>
      {children}
      <h3>{job.title}</h3>
      <p className={styles.where}>
        {job.org}, {job.place === "Remote" ? "remote" : job.place}
        <br />
        {job.dates}
      </p>
      {job.intro && <p>{job.intro}</p>}
      <ul className={styles.points}>
        {job.points.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>
      {closing && <p className={styles.closing}>{closing}</p>}
    </article>
  );
}

export default function Career() {
  return (
    <section aria-labelledby="career" data-ground="day" className={styles.career}>
      <Entry job={education} stop={1}>
        <h2 id="experience" tabIndex={-1}>
          <span id="career">Education and experience</span>
        </h2>
      </Entry>
      {jobs.map((job, i) => (
        <Entry key={job.id} job={job} stop={i + 2} closing={i === jobs.length - 1 ? journey.remote : undefined} />
      ))}
    </section>
  );
}
