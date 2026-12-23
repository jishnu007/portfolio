import type { CSSProperties } from "react";
import { TOOLBOX } from "../utils/toolbox";
import useLitOnTouch from "../utils/useLitOnTouch";
import useReveal from "../utils/useReveal";
import styles from "../styles/Toolbox.module.scss";

/** Grouped list of tools; each one lights up in its brand colour on hover */
const Toolbox = () => {
  // Brings the tools in one after another when they scroll into view
  const [groupsRef, reveal] = useReveal<HTMLDivElement>();
  useLitOnTouch(groupsRef, "li > span", 40);

  let toolIndex = 0;

  return (
    <div className={styles.toolbox}>
      <div className={styles.header}>
        <h3>My toolbox</h3>
        <span className={styles.hint} aria-hidden="true">
          <span className={styles.hint__hover}>hover around, they light up</span>
          <span className={styles.hint__tap}>scroll by, they light up</span>
        </span>
      </div>

      <div className={styles.groups} ref={groupsRef} data-reveal={reveal}>
        {TOOLBOX.map(({ title, tools }) => (
          <div key={title} className={styles.group}>
            <h4>{title}</h4>
            <ul>
              {tools.map(({ name, color, path, viewBox = "0 0 24 24" }) => (
                <li
                  key={name}
                  style={
                    {
                      "--tool-color": color,
                      "--reveal-delay": `${toolIndex++ * 25}ms`,
                    } as CSSProperties
                  }
                >
                  {/* The empty handler lets iPhones show the hover style on tap */}
                  <span className={styles.tool} onClick={() => {}}>
                    <svg viewBox={viewBox} aria-hidden="true">
                      <path d={path} fillRule="evenodd" />
                    </svg>
                    {name}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Toolbox;
