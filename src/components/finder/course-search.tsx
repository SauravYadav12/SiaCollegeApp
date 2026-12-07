"use client";

import { Search, SearchX, X } from "lucide-react";
import { useId, useMemo, useState, type KeyboardEvent, type ReactNode } from "react";
import { getSuggestions } from "@/lib/catalog";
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

export function CourseSearch({ names, value, onChange }: { names: string[]; value: string; onChange: (programme: string) => void }) {
  const listId = useId();
  const [query, setQuery] = useState(value);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const suggestions = useMemo(() => getSuggestions(names, query), [names, query]);
  const showList = open && query.trim().length > 0 && query !== value;

  const choose = (name: string) => {
    setQuery(name);
    setOpen(false);
    onChange(name);
  };

  const type = (text: string) => {
    setQuery(text);
    setActive(0);
    setOpen(true);
    if (value) onChange("");
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActive((i) => (suggestions.length ? (i + step + suggestions.length) % suggestions.length : 0));
    } else if (event.key === "Enter" && showList && suggestions[active]) {
      event.preventDefault();
      choose(suggestions[active]);
    } else if (event.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div className="relative">
      <div
        className={cn(
          "relative border bg-white transition",
          showList ? "rounded-t-2xl border-brand-400" : "rounded-2xl border-slate-200 focus-within:border-brand-500 focus-within:ring-4 focus-within:ring-brand-100",
        )}
      >
        <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-brand-600" />
        <input
          type="text"
          role="combobox"
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={showList && suggestions[active] ? `${listId}-${active}` : undefined}
          aria-label="Search courses"
          value={query}
          onChange={(e) => type(e.target.value)}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onKeyDown={onKeyDown}
          placeholder="Enter course name"
          autoComplete="off"
          spellCheck={false}
          className="h-13 w-full rounded-2xl bg-transparent pr-11 pl-12 text-base text-navy-900 outline-none placeholder:text-slate-400"
        />
        {query && (
          <button
            type="button"
            aria-label="Clear course"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => type("")}
            className="absolute top-1/2 right-2 -translate-y-1/2 rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="size-4" />
          </button>
        )}
      </div>

      {showList && (
        <div className="absolute inset-x-0 top-full z-20 overflow-hidden rounded-b-2xl border border-t-0 border-brand-400 bg-white shadow-2xl">
          {suggestions.length ? (
            <ul id={listId} role="listbox" aria-label="Course suggestions" className="max-h-72 overflow-y-auto py-1.5">
              {suggestions.map((name, index) => (
                <li
                  key={name}
                  id={`${listId}-${index}`}
                  role="option"
                  aria-selected={index === active}
                  onMouseDown={(e) => e.preventDefault()}
                  onMouseEnter={() => setActive(index)}
                  onClick={() => choose(name)}
                  className={cn("flex cursor-pointer items-center gap-3 px-4 py-2.5 text-[15px] text-navy-900", index === active && "bg-brand-50")}
                >
                  <Search className="size-4 shrink-0 text-slate-400" />
                  <span className="truncate">{highlight(name, query)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex flex-col items-center px-6 py-6 text-center">
              <SearchX className="size-7 text-slate-300" />
              <p className="mt-2 text-sm text-slate-600">No course matches “{query.trim()}”</p>
              <a
                href={whatsappLink(`Hi SIA College, I am looking for the course: ${query.trim()}`)}
                target="_blank"
                rel="noopener"
                onMouseDown={(e) => e.preventDefault()}
                className="mt-2 text-sm font-semibold text-brand-600 hover:underline"
              >
                Ask us on WhatsApp
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
