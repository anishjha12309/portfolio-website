import Link from "next/link";
import { nav, person } from "@/content/site";
import styles from "./TopBar.module.css";

export default function TopBar() {
  return (
    <header className={styles.bar}>
      <a className={styles.name} href="#top">
        {person.name}
      </a>
      <nav aria-label="Main">
        <ul className={styles.links}>
          {nav.map(({ label, href }) => (
            <li key={href}>
              <a href={href.replace("/", "")}>{label}</a>
            </li>
          ))}
          <li className={styles.extra}>
            <Link href="/facts">Plain facts</Link>
          </li>
          <li>
            <a href={person.resume}>Résumé</a>
          </li>
        </ul>
      </nav>
    </header>
  );
}
