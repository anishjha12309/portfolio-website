import { journey } from "@/content/site";
import styles from "./Arrival.module.css";

export default function Arrival() {
  const { travel, arrival } = journey;
  return (
    <section aria-labelledby="arrival" data-ground="golden" className={styles.arrival}>
      <blockquote data-quiet="ink" data-bar="twilight" className={styles.quote}>
        <p>“{travel.quote}”</p>
        <footer>{travel.source}</footer>
      </blockquote>
      <div data-stop="5" data-quiet data-bar="golden" className={styles.text}>
        <h2 id="arrival">{arrival.title}</h2>
        <p>{arrival.body}</p>
      </div>
      <p data-stop="5.5" data-quiet data-bar="golden" className={styles.text}>
        {arrival.note}
      </p>
    </section>
  );
}
