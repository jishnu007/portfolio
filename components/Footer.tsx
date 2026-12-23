import useReveal from "../utils/useReveal";
import styles from "../styles/Footer.module.scss";

/** Signs off the contact note; the signature writes itself in when it's in view */
const Footer = () => {
  const [ref, reveal] = useReveal<HTMLElement>(0.35);

  return (
    <footer className={styles.footer} ref={ref} data-reveal={reveal}>
      <div className={styles.footer__signature} aria-hidden="true">
        Jishnu Pavithran
      </div>
      <p className={styles.footer__credit}>
        Designed and built by me, one commit at a time. ©{" "}
        {new Date().getFullYear()}
      </p>
    </footer>
  );
};

export default Footer;
