import Link from "next/link";
import { journey, person } from "@/content/site";
import styles from "./Hero.module.css";

function Lever() {
  return (
    <svg className={styles.lever} viewBox="0 0 64 64" aria-hidden="true">
      <path className={styles.plate} d="M8 56a24 24 0 0 1 48 0z" />
      <path className={styles.ticks} d="M13.6 45.6l4 2.3M20 38l2.8 3.8M29 33.6l.8 4.6M38 34.4l-1.2 4.5M46 39.6l-3.2 3.4M51 47.6l-4.2 1.9" />
      <g className={styles.arm}>
        <path d="M30.4 54V24h3.2v30z" />
        <path className={styles.handle} d="M28 26c-1.6-6-1.6-14 0-19a4.4 4.4 0 0 1 8 0c1.600 5 1.600 13 0 19z" />
      </g>
      <circle className={styles.pivot} cx="32" cy="54" r="3.6" />
    </svg>
  );
}

export default function Hero() {
  return (
    <section id="top" tabIndex={-1} data-stop="0" className={styles.hero}>
      <h1 className="visually-hidden">{person.name}</h1>
      <div className={styles.about} data-quiet="ink">
        <p className={styles.role}>{person.role}</p>
        <p>{person.pitch}</p>
        <p>{person.status}</p>
      </div>
      <div className={styles.start} data-quiet="ink">
        <a className={styles.pull} href="#experience" data-ride="5.5">
          <Lever />
          {journey.lever}
        </a>
        <Link href="/facts">{journey.skip}</Link>
      </div>
    </section>
  );
}
