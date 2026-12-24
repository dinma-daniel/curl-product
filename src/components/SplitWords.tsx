import { Fragment, type CSSProperties } from "react";

interface SplitWordsProps {
  /** The heading text. A "\n" becomes a line break. */
  text: string;
  /** Delay before the first word, in ms — line it up with the group's --pu-delay. */
  delay?: number;
  /** Gap between consecutive words, in ms. */
  step?: number;
}

/**
 * A heading that arrives word by word: each word rises out of a soft blur, a
 * beat after the one before. The hidden and shown states live in the theme
 * (`.pu-word` in reveal.css) and hang off the same [data-reveal] flag as
 * every other reveal, so this must sit inside a <Reveal>.
 *
 * The words stay real text separated by real spaces, so the heading reads,
 * wraps and copies exactly as it would unsplit. No hooks: works in Server
 * Components.
 */
export function SplitWords({ text, delay = 0, step = 55 }: SplitWordsProps) {
  let n = 0;
  return (
    <>
      {text.split("\n").map((line, li) => (
        <Fragment key={li}>
          {li > 0 && <br />}
          {line.split(" ").map((word, wi) => {
            const i = n++;
            return (
              <Fragment key={wi}>
                {wi > 0 && " "}
                <span className="pu-word" style={{ "--w-delay": `${delay + i * step}ms` } as CSSProperties}>
                  {word}
                </span>
              </Fragment>
            );
          })}
        </Fragment>
      ))}
    </>
  );
}
