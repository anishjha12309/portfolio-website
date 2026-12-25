import Image from "next/image";
import { skills, skillsIntro } from "@/content/site";
import styles from "./Skills.module.css";

const ARCH = "C100 34 78 9 50 9S0 34 0 72";
const ARCH_RULES = [
  { drop: 7, width: 6 },
  { drop: 13, width: 3.5 },
  { drop: 18, width: 2 },
  { drop: 22.5, width: 1 },
];

// Ruled lines that swell until they close into solid ink.
const FLOOR_RULES = Array.from({ length: 13 }, (_, i) => {
  const pitch = 9;
  const height = 0.8 + (pitch - 0.8) * (i / 12) ** 1.6;
  return { y: i * pitch + (pitch - height) / 2, height };
});

// Half-lengths of horizontal strokes that together read as an elliptical pool of shade.
const SHADE = [-3, -2, -1, 0, 1, 2, 3].map((row) => ({
  y: 10 + row * 2.6,
  half: 49 * Math.sqrt(1 - (row / 3.3) ** 2),
}));

export default function Skills() {
  return (
    <section id="skills" tabIndex={-1} data-cover data-bar="celadon" className={styles.section} aria-labelledby="skills-title">
      <div className={styles.hall}>
        <div className={styles.intro}>
          <h2 id="skills-title">{skillsIntro.title}</h2>
          <p>{skillsIntro.body}</p>
        </div>
        <div className={styles.view}>
          <div className={styles.plate}>
            <Image src="/plates/palace.webp" alt="" fill sizes="(max-aspect-ratio: 1/1) 125svh, max(100vw, 178svh)" />
          </div>
        </div>
        <svg className={styles.arch} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path className={styles.archSolid} d={`M0 0H100V72${ARCH}Z`} />
          {ARCH_RULES.map(({ drop, width }) => (
            <path key={drop} d={`M100 72${ARCH}`} transform={`translate(0 ${drop})`} strokeWidth={width} />
          ))}
        </svg>
      </div>

      <ul className={styles.cases}>
        {skills.map((group) => (
          <li key={group.id} className={styles.case}>
            <div className={styles.exhibit}>
              <svg className={styles.shade} viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true">
                {SHADE.map(({ y, half }) => (
                  <line key={y} x1={50 - half} x2={50 + half} y1={y} y2={y} />
                ))}
              </svg>
              <Image
                className={styles.jar}
                src={`/plates/${group.id}.webp`}
                alt={group.art}
                width={520}
                height={759}
                sizes="(max-width: 40rem) 34vw, 16rem"
              />
            </div>
            <div className={styles.label}>
              <h3>{group.title}</h3>
              <ul>
                {group.items.map((item) => (
                  <li key={item}>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ul>

      <svg className={styles.descent} aria-hidden="true">
        {FLOOR_RULES.map(({ y, height }) => (
          <rect key={y} x="0" y={y} width="100%" height={height} />
        ))}
      </svg>
    </section>
  );
}
