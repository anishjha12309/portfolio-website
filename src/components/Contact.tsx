import Image from "next/image";
import { contact, journey, person } from "@/content/site";
import flowers from "../../public/plates/flowers.webp";
import styles from "./Contact.module.css";

export default function Contact() {
  return (
    <section aria-labelledby="contact-title" data-ground="red" className={styles.contact}>
      <p data-stop="6.03" data-quiet="ink" data-bar="red" className={styles.found}>
        {journey.found}
      </p>
      <div id="contact" tabIndex={-1} data-stop="7" className={styles.shore}>
        <div data-quiet="ink" data-bar="red" className={styles.text}>
          <h2 id="contact-title">{contact.title}</h2>
          <p>
            <a className={styles.email} href={`mailto:${person.email}`}>
              {person.email}
            </a>
          </p>
          <p>{person.status}</p>
          <ul className={styles.links}>
            <li>
              <a href={person.linkedin}>LinkedIn</a>
            </li>
            <li>
              <a href={person.github}>GitHub</a>
            </li>
            <li>
              <a href={person.resume}>Résumé</a>
            </li>
          </ul>
        </div>
        <figure data-quiet="ink" className={styles.flowers}>
          <Image src={flowers} alt="Two white flowers, a little withered" sizes="(max-width: 1000px) 36vw, 14vw" />
          <figcaption>
            <blockquote>“{contact.quote}”</blockquote>
            {contact.source}
          </figcaption>
        </figure>
      </div>
      <footer className={styles.footer}>
        <p>
          © {new Date().getFullYear()} {person.name}, {person.place}
        </p>
        <a href="#top" data-ride="7">
          {contact.again}
        </a>
      </footer>
    </section>
  );
}
