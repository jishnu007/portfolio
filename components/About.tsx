import CurrentMission from "./CurrentMission";
import useLitOnTouch from "../utils/useLitOnTouch";
import useReveal from "../utils/useReveal";
import styles from "../styles/About.module.scss";

const HOBBIES = [
  { name: "travel", icon: "M3 13l18-8-6 15-4-6zM11 14l10-9" },
  {
    name: "football",
    icon: "M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M12 8l4 3-1.5 4.5h-5L8 11zM12 3v5M16 11l5-1M14.5 15.5l3 4M9.5 15.5l-3 4M8 11l-5-1",
  },
  { name: "staying fit", icon: "M7 7v10M4 9v6M17 7v10M20 9v6M7 12h10" },
  {
    name: "movies",
    icon: "M5 10h14l-2 11H7zM5 10c-2-4 3-5 4-4 1-4 6-3 6 0 3-1 5 1 4 4M10 10l.5 11M14 10l-.5 11",
  },
  {
    name: "and still video games",
    icon: "M7 7h10c5 0 6 11 3 11-2 0-3-4-5-4H9c-2 0-3 4-5 4C1 18 2 7 7 7zM8 9v4M6 11h4M16 10v.1M17.5 12v.1",
  },
];

/** Who I am on the left, what I do now on the right, hobbies below */
const About = () => {
  const [ref, reveal] = useReveal<HTMLDivElement>(0.2);
  useLitOnTouch(ref, "li:has(> svg)");

  return (
    <div className={styles.about} ref={ref} data-reveal={reveal}>
      <div className={styles.intro}>
        <div className={styles.text}>
          <h2 className={styles.title}>A little about me</h2>
          <p className={styles.hook}>
            I build for the web with a creative eye and an engineer’s mind.
          </p>
          <p>
            I love taking an idea from a rough sketch to something people can
            actually use. Over the last 6+ years I’ve done that across the
            stack, as a frontend-leaning full-stack engineer working with{" "}
            <strong>JavaScript, React, Vue and Node.js</strong>. I care about
            how it looks, how it feels and how fast it runs.
          </p>
          <p>
            Lately, building with <strong>AI and agentic workflows</strong> has
            become a big part of my work. It’s a whole new set of materials to
            create with, and I’m enjoying finding out what’s possible.
          </p>
        </div>
        <CurrentMission />
      </div>

      <div className={styles.hobbies}>
        <h3>When I’m not at the desk:</h3>
        <ul>
          {HOBBIES.map(({ name, icon }) => (
            <li key={name}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={icon} />
              </svg>
              {name}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default About;
