import { useMemo, useState, useEffect } from "react";
import ContactForm from "./ContactForm";
import Footer from "./Footer";
import SocialLinks from "./SocialLinks";
import { TextLoop } from "./TextLoop";
import shuffle from "../utils/shuffle";
import useReveal from "../utils/useReveal";
import weekday from "../utils/weekday";
import styles from "../styles/contactme.module.scss";

// Memoize synonyms array outside component to prevent re-creation on each render
const SYNONYMS = [
  "ace",
  "amazing",
  "astonishing",
  "astounding",
  "awe-inspiring",
  "awesome",
  "beautiful",
  "bedazzling",
  "best",
  "breathtaking",
  "brilliant",
  "classy",
  "cool",
  "dandy",
  "dazzling",
  "delightful",
  "divine",
  "doozie",
  "epic",
  "excellent",
  "exceptional",
  "exquisite",
  "extraordinary",
  "fabulous",
  "fantastic",
  "fantabulous",
  "fine",
  "finest",
  "first-class",
  "first-rate",
  "flawless",
  "funkadelic",
  "geometric",
  "glorious",
  "gnarly",
  "good",
  "grand",
  "great",
  "groovy",
  "groundbreaking",
  "hunky-dory",
  "impeccable",
  "impressive",
  "incredible",
  "kickass",
  "laudable",
  "legendary",
  "lovely",
  "luminous",
  "magnificent",
  "majestic",
  "marvelous",
  "mathematical",
  "mind-blowing",
  "neat",
  "outstanding",
  "peachy",
  "perfect",
  "phenomenal",
  "pioneering",
  "polished",
  "posh",
  "praiseworthy",
  "premium",
  "priceless",
  "prime",
  "primo",
  "rad",
  "remarkable",
  "riveting",
  "sensational",
  "shining",
  "slick",
  "smashing",
  "solid",
  "spectacular",
  "splendid",
  "stellar",
  "striking",
  "stunning",
  "stupendous",
  "stylish",
  "sublime",
  "super",
  "super-duper",
  "super-excellent",
  "superb",
  "superior",
  "supreme",
  "sweet",
  "swell",
  "terrific",
  "tiptop",
  "top-notch",
  "transcendent",
  "tremendous",
  "ultimate",
  "unreal",
  "well-made",
  "wicked",
  "wonderful",
  "wondrous",
  "world-class",
];

function ContactMe() {
  const [ref, reveal] = useReveal<HTMLDivElement>();
  const [hasMounted, setHasMounted] = useState(false);
  
  // Only shuffle on client to avoid hydration mismatch
  const shuffledSynonyms = useMemo(() => {
    if (!hasMounted) return SYNONYMS; // Use original order on server
    return shuffle(SYNONYMS);
  }, [hasMounted]);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  return (
    <div className={styles.contact} ref={ref} data-reveal={reveal}>
      <p className={styles.greeting}>Hope your {weekday()} is going well.</p>
      <h2 className={styles.title}>
        Let’s create something{" "}
        <span className={styles.title__word}>
          <TextLoop>
            {shuffledSynonyms.map((synonym: string, index: number) => {
              return <span key={index}>{synonym}</span>;
            })}
          </TextLoop>
        </span>
      </h2>
      <ContactForm />
      <SocialLinks />
      <Footer />
    </div>
  );
}

export default ContactMe;
