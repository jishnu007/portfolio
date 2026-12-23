import type { CSSProperties } from "react";
import {
  FaFacebookF,
  FaGithub,
  FaInstagram,
  FaLinkedinIn,
} from "react-icons/fa";
import styles from "../styles/contactme.module.scss";

// Hover colours are the brand colours, lightened where they would be too dark
const LINKS = [
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/in/jishnu-pavithran/",
    color: "#5aa9f0",
    Icon: FaLinkedinIn,
  },
  {
    name: "GitHub",
    href: "https://github.com/jishnu007",
    color: "#efefe9",
    Icon: FaGithub,
  },
  {
    name: "Instagram",
    href: "https://www.instagram.com/jishnu__pavithran/",
    color: "#f56f8e",
    Icon: FaInstagram,
  },
  {
    name: "Facebook",
    href: "https://www.facebook.com/jishnu.pavithran.3",
    color: "#5b9bf8",
    Icon: FaFacebookF,
  },
];

const SocialLinks = () => (
  <ul className={styles.social}>
    {LINKS.map(({ name, href, color, Icon }) => (
      <li key={name}>
        <a
          href={href}
          target="_blank"
          rel="noreferrer"
          title={name}
          aria-label={name}
          style={{ "--link-color": color } as CSSProperties}
        >
          <Icon aria-hidden="true" />
        </a>
      </li>
    ))}
  </ul>
);

export default SocialLinks;
