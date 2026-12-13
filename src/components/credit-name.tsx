import { Fragment } from "react";

/** A nickname as the server writes it in a spexare's name: between ”, as Spexipedia shows names. */
const NICKNAME = /”([^”]+)”/g;

/**
 * A credited name with its nicknames set off as on Spexipedia: in italics, between quotes that step back a little
 * ("Bertil ”Basen” Basson"). The server writes the nicknames between ” (`SpexareName`); other names show as they are.
 */
export function CreditName({ name }: { name: string }) {
  const parts: React.ReactNode[] = [];
  let last = 0;

  for (const match of name.matchAll(NICKNAME)) {
    parts.push(name.slice(last, match.index));
    parts.push(
      <span
        key={match.index}
        className="italic"
        data-nickname=""
      >
        <span className="opacity-60">”</span>
        {match[1]}
        <span className="opacity-60">”</span>
      </span>
    );
    last = match.index + match[0].length;
  }
  parts.push(name.slice(last));

  return (
    <>
      {parts.map((part, i) => (
        <Fragment key={i}>{part}</Fragment>
      ))}
    </>
  );
}
