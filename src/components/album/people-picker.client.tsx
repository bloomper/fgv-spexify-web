"use client";

import { useId, useRef, useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Plus, UserRound, X } from "lucide-react";
import { Button } from "@bloomper/fgv-web-ui/ui/button";
import { Input } from "@bloomper/fgv-web-ui/ui/input";
import { searchSpexareAction } from "@/app/(app)/manage/actions.server";
import { CreditName } from "@/components/credit-name";
import type { PersonInput } from "@/gql/graphql";

/**
 * Someone credited as the editor holds them: a spexare in Spexregister by id, shown by the name Spexregister has for
 * them (`label`, null when it has none to give), or someone outside FGV by `name`.
 */
export type PersonValue = { spexareId?: string | null; name?: string | null; label?: string | null };

export function toPersonValue(person: { name?: string | null; spexareId?: string | null }): PersonValue {
  return person.spexareId ? { spexareId: person.spexareId, label: person.name ?? null } : { name: person.name ?? "" };
}

export const toPersonInput = (person: PersonValue): PersonInput =>
  person.spexareId ? { spexareId: person.spexareId } : { name: person.name?.trim() || null };

type Hit = { id: string; name: string };

/**
 * People credited as performers, lyrics authors or arrangers, in order: typing searches Spexregister, and picking a
 * spexare credits them by id, so that they are shown by the one name Spexregister has for them; _Add as written_,
 * Enter, or leaving the field adds what is typed as someone outside FGV, so that nothing typed is lost on saving. Like
 * Spexipedia's credit picker.
 */
export function PeoplePicker({
  label,
  value,
  onChange,
}: {
  label: string;
  value: PersonValue[];
  onChange: (value: PersonValue[]) => void;
}) {
  const t = useTranslations("Manage");
  const inputId = useId();
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<Hit[]>([]);
  const [searching, startTransition] = useTransition();
  const latest = useRef(0);

  const search = (text: string) => {
    const asked = ++latest.current;

    if (text.trim().length < 2) {
      setHits([]);
      return;
    }
    startTransition(async () => {
      const result = await searchSpexareAction(text);

      if (asked === latest.current) {
        setHits(result.ok ? result.data : []);
      }
    });
  };
  const add = (person: PersonValue) => {
    latest.current++;
    onChange([...value, person]);
    setQ("");
    setHits([]);
  };

  return (
    <div className="space-y-1.5">
      <label
        htmlFor={inputId}
        className="text-sm font-medium"
      >
        {label}
      </label>
      {value.length > 0 && (
        <ul className="flex flex-wrap gap-1.5">
          {value.map((person, index) => {
            const shown = person.spexareId ? (person.label ?? t("unnamedSpexare")) : (person.name ?? "");

            return (
              <li
                key={index}
                title={person.spexareId ? (person.label ? t("fromSpexregister") : t("unnamedSpexareHelp")) : undefined}
                className="bg-secondary inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs"
              >
                {person.spexareId && (
                  <UserRound
                    className="size-3"
                    aria-label={t("fromSpexregister")}
                  />
                )}
                {person.spexareId && person.label ? <CreditName name={person.label} /> : shown}
                <button
                  type="button"
                  aria-label={t("removePerson", { name: shown })}
                  onClick={() => onChange(value.filter((_, i) => i !== index))}
                >
                  <X className="size-3" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <div className="relative">
        <div className="flex gap-2">
          <Input
            id={inputId}
            value={q}
            autoComplete="off"
            maxLength={255}
            placeholder={t("personSearch")}
            onChange={(event) => {
              setQ(event.target.value);
              search(event.target.value);
            }}
            onBlur={() => {
              if (q.trim()) {
                add({ name: q.trim() });
              }
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                latest.current++;
                setHits([]);
              } else if (event.key === "Enter") {
                // Enter adds what is typed rather than submitting the form
                event.preventDefault();
                if (q.trim()) {
                  add({ name: q.trim() });
                }
              }
            }}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={!q.trim()}
            title={t("addAsWrittenHelp")}
            // Leaving the field would add the name already
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => q.trim() && add({ name: q.trim() })}
          >
            <Plus aria-hidden /> {t("addAsWritten")}
          </Button>
        </div>
        {(hits.length > 0 || searching) && (
          <ul className="border-border bg-popover absolute z-20 mt-1 max-h-60 w-full overflow-auto rounded-md border shadow-lg">
            {hits.map((hit) => (
              <li key={hit.id}>
                <button
                  type="button"
                  className="hover:bg-accent flex w-full items-center gap-1.5 px-3 py-1.5 text-left text-sm"
                  // The field keeps focus, so that picking is not taken for leaving it with a name typed
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => add({ spexareId: hit.id, label: hit.name })}
                >
                  <UserRound
                    className="text-muted-foreground size-3.5 shrink-0"
                    aria-hidden
                  />
                  <CreditName name={hit.name} />
                </button>
              </li>
            ))}
            {searching && <li className="text-muted-foreground px-3 py-1.5 text-xs">{t("searchingSpexregister")}</li>}
          </ul>
        )}
      </div>
    </div>
  );
}
