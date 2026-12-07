"use client";

import { ArrowUpLeft, GraduationCap, Search, SearchX, X } from "lucide-react";
import { useId, useMemo, useState, type KeyboardEvent, type ReactNode } from "react";
import { getSuggestions, type Suggestion } from "@/lib/catalog";
import { LEVEL_LABEL } from "@/lib/constants";
import type { Offering } from "@/lib/types";
import { cn, whatsappLink } from "@/lib/utils";

function highlight(text: string, query: string): ReactNode {
  const q = query.trim();
  const index = q ? text.toLowerCase().indexOf(q.toLowerCase()) : -1;
  if (index < 0) return text;
  return (
    <>
      {text.slice(0, index)}
      <mark className="bg-transparent font-bold text-brand-700">{text.slice(index, index + q.length)}</mark>
      {text.slice(index + q.length)}
    </>
  );
}

export function CourseStep({ offerings, onSelect }: { offerings: Offering[]; onSelect: (programme: string, specialization: string | null) => void }) {
  const listId = useId();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const suggestions = useMemo(() => getSuggestions(offerings, query), [offerings, query]);
  const showList = open && query.trim().length > 0;

  const choose = (s: Suggestion) => {
    setOpen(false);
    onSelect(s.programme, s.specialization);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActive((i) => (suggestions.length ? (i + step + suggestions.length) % suggestions.length : 0));
    } else if (event.key === "Enter" && suggestions[active]) {
      event.preventDefault();
      choose(suggestions[active]);
    } else if (event.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <section className="mx-auto max-w-2xl pt-4 sm:pt-10">
      <div className="text-center">
        <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-navy-800 text-white shadow-lift">
          <GraduationCap className="size-7" />
        </div>
        <h1 className="mt-4 text-2xl font-bold text-navy-900 sm:text-3xl">Which course are you looking for?</h1>
        <p className="mt-1 text-slate-500">Start typing a course or specialization.</p>
      </div>

      <div className="relative mt-6">
        <div
          className={cn(
            "relative bg-white shadow-card ring-1 ring-slate-200 transition",
            showList ? "rounded-t-3xl ring-brand-300" : "rounded-3xl focus-within:ring-2 focus-within:ring-brand-400",
          )}
        >
          <Search className="pointer-events-none absolute top-1/2 left-5 size-5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            role="combobox"
            aria-expanded={showList}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={showList && suggestions[active] ? `${listId}-${active}` : undefined}
            aria-label="Search courses"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            onBlur={() => setOpen(false)}
            onKeyDown={onKeyDown}
            placeholder="e.g. MBA, BCA, Finance"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            autoFocus
            className="h-14 w-full rounded-3xl bg-transparent pr-12 pl-13 text-base text-navy-900 outline-none placeholder:text-slate-400 sm:h-16 sm:text-lg"
          />
          {query && (
            <button
              type="button"
              aria-label="Clear search"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                setQuery("");
                setActive(0);
              }}
              className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="size-5" />
            </button>
          )}
        </div>

        {showList && (
          <div className="absolute inset-x-0 top-full z-20 overflow-hidden rounded-b-3xl bg-white shadow-2xl ring-1 ring-brand-300">
            <div className="mx-5 border-t border-slate-100" />
            {suggestions.length ? (
              <ul id={listId} role="listbox" aria-label="Course suggestions" className="max-h-[60dvh] overflow-y-auto py-2">
                {suggestions.map((s, index) => (
                  <li
                    key={`${s.programme}|${s.specialization}`}
                    id={`${listId}-${index}`}
                    role="option"
                    aria-selected={index === active}
                    onMouseDown={(e) => e.preventDefault()}
                    onMouseEnter={() => setActive(index)}
                    onClick={() => choose(s)}
                    className={cn("flex cursor-pointer items-center gap-4 px-5 py-2.5", index === active && "bg-brand-50")}
                  >
                    <Search className="size-4 shrink-0 text-slate-400" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[15px] text-navy-900">
                        {highlight(s.programme, query)}
                        {s.specialization && (
                          <span className="text-slate-500">
                            {" "}
                            in {highlight(s.specialization, query)}
                          </span>
                        )}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {LEVEL_LABEL[s.level]} · {s.universities} {s.universities === 1 ? "university" : "universities"}
                      </p>
                    </div>
                    <ArrowUpLeft className={cn("size-4 shrink-0 text-slate-300", index === active && "text-brand-500")} />
                  </li>
                ))}
              </ul>
            ) : (
              <div className="flex flex-col items-center px-6 py-8 text-center">
                <SearchX className="size-8 text-slate-300" />
                <p className="mt-2 text-sm text-slate-600">No course matches “{query.trim()}”</p>
                <a
                  href={whatsappLink(`Hi SIA College, I am looking for the course: ${query.trim()}`)}
                  target="_blank"
                  rel="noopener"
                  onMouseDown={(e) => e.preventDefault()}
                  className="mt-3 text-sm font-semibold text-brand-600 hover:underline"
                >
                  Ask us on WhatsApp
                </a>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
