import type { CreditKind } from "@/gql/graphql";

/** The kinds of credit by their path segment under /credits. */
export const CREDIT_KINDS: Record<string, CreditKind> = {
  performers: "PERFORMER",
  melodies: "MELODY",
  "original-artists": "ORIGINAL_ARTIST",
  "lyrics-authors": "LYRICS_AUTHOR",
  arrangers: "ARRANGER",
};

/**
 * Someone a track credits as a performer, lyrics author or arranger: a spexare in Spexregister by id, shown by the name
 * Spexregister has for them (null when it has none to give), or someone outside FGV by name.
 */
export type CreditPerson = { kind: CreditKind; name?: string | null; spexareId?: string | null };

export function creditSegment(kind: CreditKind): string {
  return Object.entries(CREDIT_KINDS).find(([, value]) => value === kind)![0];
}

/**
 * The page of everything credited with the kind to a name: a melody, an original artist or someone outside FGV. The
 * server matches the name without regard to case.
 */
export function creditHref(kind: CreditKind, name: string): string {
  return `/credits/${creditSegment(kind)}/${encodeURIComponent(name)}`;
}

/** The page of a person's tracks of the kind: a spexare's by their id, anyone else's by name. */
export function personHref(kind: CreditKind, person: { name?: string | null; spexareId?: string | null }): string {
  return person.spexareId
    ? `/credits/${creditSegment(kind)}/spexare/${encodeURIComponent(person.spexareId)}`
    : creditHref(kind, (person.name ?? "").trim());
}

/** The people of a kind that have a name to show, in order. */
export function peopleOf<T extends CreditPerson>(people: readonly T[] | null | undefined, kind: CreditKind): T[] {
  return (people ?? []).filter((person) => person.kind === kind && person.name);
}

/**
 * Names as the server splits them: on commas, semicolons, slashes and ampersands, without duplicates.
 */
export function splitCredits(value: string | null | undefined): string[] {
  if (!value?.trim()) {
    return [];
  }

  const seen = new Set<string>();

  return value
    .trim()
    .split(/\s*[,;/&]\s*/)
    .map((name) => name.trim())
    .filter((name) => {
      const key = name.toLowerCase();

      if (!name || seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    });
}
