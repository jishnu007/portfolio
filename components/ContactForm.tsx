import { useState } from "react";
import { useForm } from "react-hook-form";
import { EMAIL } from "../utils/contactInfo";
import { track } from "../utils/track";
import styles from "../styles/contactme.module.scss";

const TOPICS = [
  "a full-stack role",
  "a frontend role",
  "a freelance project",
  "just saying hi",
];

interface NoteValues {
  name: string;
  company: string;
  topic: string;
  email: string;
  postscript: string;
}

type SendState =
  | { status: "idle" | "sending" | "failed" }
  | { status: "sent"; firstName: string };

/** Turns the filled-in blanks back into the note the visitor saw */
const writeNote = ({ name, company, topic, email, postscript }: NoteValues) => {
  const from = company.trim() ? ` from ${company.trim()}` : "";
  const note = `Hi Jishnu, I'm ${name.trim()}${from}. I'd love to talk about ${topic}. You can reach me at ${email.trim()}.`;
  return postscript.trim() ? `${note}\n\nP.S. ${postscript.trim()}` : note;
};

/** Fill-in-the-blanks contact note */
const ContactForm = () => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<NoteValues>({ defaultValues: { topic: TOPICS[0] } });
  const [sendState, setSendState] = useState<SendState>({ status: "idle" });
  const isSending = sendState.status === "sending";

  const sendNote = async (values: NoteValues) => {
    setSendState({ status: "sending" });
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL ?? ""}/api/contact`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: values.name.trim(),
            email: values.email.trim(),
            message: writeNote(values),
          }),
        }
      );
      if (!response.ok) throw new Error(`Contact API: ${response.status}`);
      track("message_sent", { topic: values.topic });
      setSendState({
        status: "sent",
        firstName: values.name.trim().split(/\s+/)[0],
      });
      reset();
    } catch {
      track("message_failed");
      setSendState({ status: "failed" });
    }
  };

  const fieldError = errors.name?.message ?? errors.email?.message;

  return (
    <form
      className={styles.form}
      onSubmit={handleSubmit(sendNote)}
      noValidate
    >
      <p className={styles.note}>
        Hi Jishnu, I’m{" "}
        <input
          {...register("name", {
            validate: (value) =>
              value.trim() !== "" || "Your name is missing up there.",
          })}
          placeholder="your name"
          aria-label="Your name"
          aria-invalid={!!errors.name}
          autoComplete="name"
        />{" "}
        from{" "}
        <input
          {...register("company")}
          placeholder="company"
          aria-label="Your company or team (optional)"
          autoComplete="organization"
        />
        . I’d love to talk about{" "}
        <span className={styles.note__topic}>
          <select
            {...register("topic")}
            aria-label="What you would like to talk about"
          >
            {TOPICS.map((topic) => (
              <option key={topic}>{topic}</option>
            ))}
          </select>
        </span>
        . You can reach me at{" "}
        <input
          {...register("email", {
            validate: (value) =>
              /^\S+@\S+\.\S+$/.test(value.trim()) ||
              "I need a valid email to write back to.",
          })}
          type="email"
          placeholder="you@email.com"
          aria-label="Your email"
          aria-invalid={!!errors.email}
          autoComplete="email"
        />
        .
      </p>
      <label className={styles.postscript}>
        <span>P.S.</span>
        <textarea
          {...register("postscript")}
          rows={1}
          placeholder="anything else to add"
          aria-label="Anything else you would like to add (optional)"
        />
      </label>

      <div className={styles.send}>
        <button type="submit" disabled={isSending}>
          {isSending ? "Sending…" : "Send it my way"}
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M5 12h14m-6-6 6 6-6 6" />
          </svg>
        </button>
        <p className={styles.send__direct}>
          Prefer plain email? Write to <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
        </p>
        <p className={styles.send__status} role="status">
          {fieldError}
          {!fieldError &&
            sendState.status === "sent" &&
            `Got it, ${sendState.firstName}. Talk soon!`}
          {!fieldError && sendState.status === "failed" && (
            <>
              That didn’t send. Could you{" "}
              <a href={`mailto:${EMAIL}`}>email me</a> instead?
            </>
          )}
        </p>
      </div>
    </form>
  );
};

export default ContactForm;
