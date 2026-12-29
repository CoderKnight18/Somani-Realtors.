"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Send,
  Sparkles,
  ArrowRight,
  Heart,
  SlidersHorizontal,
} from "lucide-react";
import {
  places,
  types,
  amenities,
  photo,
  displayPrice,
  detail,
  residential,
  type Property,
} from "@/lib/data";
import {
  defaultFilters,
  search,
  change,
  resultsUrl,
  chips,
  type Filters,
} from "@/lib/search";
import {
  examples,
  interpret,
  matches,
  analysis,
  namedProperty,
} from "@/lib/advisor";
import { Dialog } from "./dialog";
import { useSite } from "./site";
import { Tabs } from "./search";

const note = "AI demo · Uses local rules and sample listings.";
const summary = (f: Filters) =>
  [f.mode, ...chips(f).map(([v]) => v)].join(" · ");
export function SmartTools() {
  const [tool, set] = useState("");
  const [query, write] = useState("");
  const filter = interpret(query);
  const close = () => set("");
  return (
    <div className="wrap smart-tools">
      <button onClick={() => set("Smart search")}>
        <Sparkles size={17} /> AI Smart Search
      </button>
      <button onClick={() => set("Find my match")}>
        <SlidersHorizontal size={16} /> AI Property Match
      </button>
      {tool && (
        <Dialog title={tool} close={close} style="advisor">
          <p className="hint">{note}</p>
          {tool === "Smart search" ? (
            <>
              <label className="ask-label">
                Describe your ideal property
                <input
                  placeholder="2 BHK for rent in New Town under ₹30k"
                  value={query}
                  maxLength={200}
                  onChange={(e) => write(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && filter)
                      document.getElementById("smart-go")?.click();
                  }}
                />
              </label>
              {query.trim() && (
                <p role="status">
                  {filter
                    ? summary(filter)
                    : "Try a Kolkata locality, budget, property type or bedroom count."}
                </p>
              )}
              {filter && (
                <Link
                  id="smart-go"
                  className="btn"
                  onClick={close}
                  href={resultsUrl(filter)}
                >
                  View results ({search(filter).length}){" "}
                  <ArrowRight size={17} />
                </Link>
              )}
              <p className="hint">Try a sample search</p>
              <Suggestions pick={write} />
            </>
          ) : (
            <Matcher close={close} />
          )}
        </Dialog>
      )}
    </div>
  );
}
function Suggestions({ pick }: { pick: (s: string) => void }) {
  return (
    <div className="suggestions">
      {examples.map((s) => (
        <button key={s} onClick={() => pick(s)}>
          {s}
        </button>
      ))}
    </div>
  );
}
function Mini({ p, close }: { p: Property; close: () => void }) {
  const { save, saved, enquire } = useSite();
  const active = saved.includes(p.id);
  return (
    <div className="mini">
      <Link href={detail(p)} onClick={close}>
        <Image src={photo(p.photos[0])} width={84} height={76} alt="" />
        <span>
          <b>{p.name}</b>
          <small>
            {p.location}
            {p.beds ? " · " + p.beds + " BHK" : ""}
          </small>
          {displayPrice(p)}
        </span>
      </Link>
      <div>
        <button
          aria-label={"Save " + p.name}
          aria-pressed={active}
          onClick={() => save(p)}
        >
          <Heart size={18} fill={active ? "currentColor" : "none"} />
        </button>
        <button
          onClick={() => {
            close();
            enquire({ property: p, visit: true });
          }}
        >
          Visit
        </button>
      </div>
    </div>
  );
}
function Matcher({ close }: { close: () => void }) {
  const [f, set] = useState(defaultFilters);
  const [done, show] = useState(false);
  const update = (patch: Partial<Filters>) => set(change(f, patch));
  const ranked = matches(f);
  if (done)
    return (
      <>
        <div className="between">
          <b>Your closest matches</b>
          <button className="reset" onClick={() => show(false)}>
            Edit preferences
          </button>
        </div>
        <p className="hint">
          {summary(f)}. Scores show the percentage of your selected preferences
          met. Budget and transaction type are required.
        </p>
        {!ranked.length && (
          <p>No listings in this budget. Try a higher maximum.</p>
        )}
        {ranked.map(({ p, yes, miss, score }) => (
          <div className="rank" key={p.id}>
            <b>{score}% match</b>
            <Mini p={p} close={close} />
            <p>{yes.join(" · ")}</p>
            {!!miss.length && (
              <p className="hint">Doesn’t meet · {miss.join(", ")}</p>
            )}
          </div>
        ))}
      </>
    );
  return (
    <>
      <Tabs f={f} update={update} />
      <div className="form-grid">
        <label>
          Preferred locality
          <select
            value={f.location}
            onChange={(e) => update({ location: e.target.value })}
          >
            <option value="">Anywhere</option>
            {places.map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
        </label>
        <label>
          Property type
          <select
            value={f.type}
            onChange={(e) => update({ type: e.target.value })}
          >
            <option value="">Any type</option>
            {types.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
      </div>
      <label>
        Maximum {f.mode === "Rent" ? "monthly rent" : "price"} (₹)
        <input
          type="number"
          min="1"
          value={f.max || ""}
          onChange={(e) => update({ max: Math.max(0, +e.target.value) })}
          placeholder={f.mode === "Rent" ? "30000" : "10000000"}
        />
      </label>
      {residential(f.type) && (
        <fieldset>
          <legend>Bedrooms</legend>
          <div className="choices">
            {[0, 1, 2, 3, 4, 5].map((v) => (
              <button
                key={v}
                aria-pressed={v === f.beds}
                onClick={() => update({ beds: v })}
              >
                {v || "Any"}
              </button>
            ))}
          </div>
        </fieldset>
      )}
      <fieldset>
        <legend>Preferred amenities</legend>
        <div className="choices">
          {amenities.map((a) => (
            <button
              key={a}
              aria-pressed={f.amenities.includes(a)}
              onClick={() =>
                update({
                  amenities: f.amenities.includes(a)
                    ? f.amenities.filter((v) => v !== a)
                    : [...f.amenities, a],
                })
              }
            >
              {a}
            </button>
          ))}
        </div>
      </fieldset>
      <button
        className="btn"
        disabled={!chips(f).length}
        onClick={() => show(true)}
      >
        Find my matches <Sparkles size={17} />
      </button>
    </>
  );
}
type Message = {
  question: string;
  answer: string;
  items: Property[];
  filter?: Filters;
};
export function Advisor() {
  const [open, set] = useState(false);
  const [messages, log] = useState<Message[]>([]);
  const [input, write] = useState("");
  const [context, remember] = useState(defaultFilters);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (open) end.current?.scrollIntoView({ block: "nearest" });
  }, [messages, open]);
  const close = () => set(false);
  function ask(question: string) {
    if (!question.trim()) return;
    const previous = messages.at(-1)?.items[0];
    const named = namedProperty(question);
    const fresh = /^new search|^start over|^reset/i.test(question);
    const filter = interpret(question, fresh ? defaultFilters : context);
    const reply: Message = {
      question,
      answer:
        "I can search by locality, BHK, budget, furnishing and amenities. Try a sample below.",
      items: [],
    };
    if (fresh && !filter) {
      remember(defaultFilters);
      reply.answer = "Let’s start again. What are you looking for?";
    } else if (
      named ||
      (previous &&
        /visit|amenities|details|tell me more|price|how much/i.test(question) &&
        !filter)
    ) {
      const p = named || previous!;
      reply.items = [p];
      reply.answer =
        p.name +
        " is " +
        displayPrice(p) +
        ". " +
        p.description +
        " Amenities include " +
        p.amenities.join(", ") +
        ". Select Visit to preview a time.";
    } else if (filter) {
      const results = search(filter);
      remember(filter);
      reply.answer =
        summary(filter) +
        ". " +
        (results.length
          ? "I found " +
            results.length +
            (results.length === 1 ? " property." : " properties.")
          : "No exact match. Try a different budget or start over.");
      reply.items = results.slice(0, 2);
      reply.filter = filter;
    }
    log((arr) => [...arr, reply]);
    write("");
  }
  return (
    <>
      <button
        className="ask-fab"
        onClick={() => set(true)}
        aria-label="Ask Somani"
      >
        <Sparkles size={19} />
        Ask Somani
      </button>
      {open && (
        <Dialog title="Ask Somani" close={close} style="advisor chat">
          <p className="hint">{note}</p>
          <div className="conversation" role="log">
            <p>
              Hi! Tell me where you’d like to live, how many bedrooms you need
              and your budget.
            </p>
            {!messages.length && <Suggestions pick={ask} />}
            {messages.map((m, i) => (
              <div key={i}>
                <p className="question">{m.question}</p>
                <p>{m.answer}</p>
                {m.items.map((p) => (
                  <Mini key={p.id} p={p} close={close} />
                ))}
                {m.filter && (
                  <Link
                    className="text-link"
                    onClick={close}
                    href={resultsUrl(m.filter)}
                  >
                    View filtered results <ArrowRight size={16} />
                  </Link>
                )}
              </div>
            ))}
            <div ref={end} />
          </div>
          {!!messages.length && (
            <button
              className="reset"
              onClick={() => {
                log([]);
                remember(defaultFilters);
                write("");
              }}
            >
              Start over
            </button>
          )}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              ask(input);
            }}
          >
            <input
              value={input}
              onChange={(e) => write(e.target.value)}
              maxLength={200}
              aria-label="Ask about a home"
              placeholder="Ask about a home…"
            />
            <button
              className="btn"
              aria-label="Send question"
              disabled={!input.trim()}
            >
              <Send size={18} />
            </button>
          </form>
        </Dialog>
      )}
    </>
  );
}
export function ComparisonInsight({ items }: { items: Property[] }) {
  const [priority, set] = useState("Price");
  return (
    <details className="insights">
      <summary>
        <Sparkles size={17} />
        Analyse with AI
      </summary>
      <p className="hint">{note} Choose your priority.</p>
      <div className="choices">
        {["Price", "Space", "Amenities"].map((s) => (
          <button key={s} aria-pressed={priority === s} onClick={() => set(s)}>
            {s}
          </button>
        ))}
      </div>
      <p aria-live="polite">{analysis(items, priority)}</p>
    </details>
  );
}
