"use client";
import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  MapPin,
  Building2,
  IndianRupee,
  BedDouble,
  ChevronDown,
  Search,
} from "lucide-react";
import { places, types, residential, modes, type Mode } from "@/lib/data";
import {
  change,
  defaultFilters,
  budgetLabel,
  budgetLimit,
  decode,
  encode,
  resultsUrl,
  type Filters,
} from "@/lib/search";

type Props = { f: Filters; update: (patch: Partial<Filters>) => void };
export function Tabs({ f, update }: Props) {
  return (
    <div className="tabs">
      {modes.map((mode) => (
        <button
          type="button"
          key={mode}
          onClick={() => update({ mode })}
          aria-pressed={f.mode === mode}
        >
          {mode}
        </button>
      ))}
    </div>
  );
}
export function Budget({ f, update }: Props) {
  const limit = budgetLimit(f.mode);
  const max = Math.max(f.min, f.max, limit);
  const invalid = !!f.max && f.min > f.max;
  return (
    <fieldset className="budget">
      <legend>Budget {f.mode === "Rent" ? "per month" : ""} (₹)</legend>
      <div className="form-grid">
        {(["min", "max"] as const).map((k) => (
          <label key={k}>
            {k === "min" ? "Minimum" : "Maximum"}
            <input
              type="number"
              min={0}
              inputMode="numeric"
              placeholder={k === "min" ? "0" : "Any"}
              value={f[k] || ""}
              onChange={(e) =>
                update({ [k]: Math.max(0, Math.floor(+e.target.value)) })
              }
            />
          </label>
        ))}
      </div>
      <div className="range-wrap">
        <input
          type="range"
          aria-label="Minimum budget"
          min={0}
          max={max}
          step={f.mode === "Rent" ? 500 : 50000}
          value={f.min}
          onChange={(e) =>
            update({ min: Math.min(+e.target.value, f.max || max) })
          }
        />
        <input
          type="range"
          aria-label="Maximum budget"
          min={0}
          max={max}
          step={f.mode === "Rent" ? 500 : 50000}
          value={f.max || max}
          onChange={(e) => update({ max: Math.max(f.min, +e.target.value) })}
        />
      </div>
      <span className="hint" role="status">
        {invalid ? "Minimum exceeds maximum." : budgetLabel(f)}
      </span>
    </fieldset>
  );
}
const fields = [
  ["Location", MapPin],
  ["Property Type", Building2],
  ["Budget", IndianRupee],
  ["Bedrooms", BedDouble],
] as const;
export function HomeSearch() {
  const router = useRouter();
  const [f, set] = useState(defaultFilters);
  const [open, setOpen] = useState(-1);
  const [query, write] = useState("");
  const [index, highlight] = useState(-1);
  const box = useRef<HTMLDivElement>(null);
  const available = places.filter((v) =>
    v.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const update = (patch: Partial<Filters>) =>
    set((current) => change(current, patch));
  useEffect(() => {
    const sync = () => set(decode(new URLSearchParams(window.location.search)));
    sync();
    const outside = (e: Event) => {
      if (!box.current?.contains(e.target as Node)) {
        setOpen(-1);
        write("");
      }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    window.addEventListener("popstate", sync);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      window.removeEventListener("popstate", sync);
    };
  }, []);
  function close(focus = false) {
    if (focus)
      document
        .querySelector<HTMLButtonElement>('[data-field="' + open + '"]')
        ?.focus();
    setOpen(-1);
    write("");
    highlight(-1);
  }
  function selectLocation(location: string) {
    update({ location });
    close(true);
  }
  function submit() {
    if (open === 0 && query.trim() && !available.length) {
      document.getElementById("location-query")?.focus();
      return;
    }
    const final =
      open === 0 && query.trim()
        ? change(f, { location: available[Math.max(index, 0)] })
        : f;
    set(final);
    close();
    history.replaceState(null, "", window.location.pathname + encode(final));
    router.push(resultsUrl(final));
  }
  const labels = [
    f.location || "Search locality",
    f.type || "All types",
    budgetLabel(f),
    f.beds ? f.beds + " BHK" : "Any BHK",
  ];
  return (
    <div
      className="wrap search-wrap"
      ref={box}
      onKeyDown={(e) => {
        if (e.key === "Escape") close(true);
      }}
    >
      <div className="search-panel">
        <Tabs
          f={f}
          update={({ mode }) => {
            close();
            update({ mode: mode as Mode });
          }}
        />
        <div className="search-row">
          {fields.map(([title, Icon], i) =>
            i === 3 && !residential(f.type) ? null : (
              <div className="search-field" key={title}>
                <button
                  className="field-button"
                  data-field={i}
                  aria-expanded={open === i}
                  onClick={() => {
                    write("");
                    highlight(-1);
                    setOpen(open === i ? -1 : i);
                  }}
                >
                  <Icon className="field-icon" size={22} />
                  <span>
                    <strong>{title}</strong>
                    <span>{labels[i]}</span>
                  </span>
                  <ChevronDown size={16} />
                </button>
                {open === i && (
                  <div className="popover search-drop">
                    {i === 0 ? (
                      <>
                        <input
                          autoFocus
                          id="location-query"
                          aria-label="Search locality"
                          role="combobox"
                          aria-expanded="true"
                          aria-controls="places"
                          aria-autocomplete="list"
                          aria-activedescendant={
                            index >= 0 ? "place" + index : undefined
                          }
                          placeholder="Type a locality"
                          value={query}
                          onChange={(e) => {
                            write(e.target.value);
                            highlight(-1);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              if (available.length)
                                selectLocation(available[Math.max(index, 0)]);
                            }
                            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                              e.preventDefault();
                              const n = available.length;
                              if (!n) return;
                              const next =
                                e.key === "ArrowDown"
                                  ? (index + 1) % n
                                  : index < 1
                                    ? n - 1
                                    : index - 1;
                              highlight(next);
                              document
                                .getElementById("place" + next)
                                ?.scrollIntoView({ block: "nearest" });
                            }
                          }}
                        />
                        {!query && (
                          <button onClick={() => selectLocation("")}>
                            All localities
                          </button>
                        )}
                        <div role="listbox" id="places" aria-label="Localities">
                          {available.map((v, j) => (
                            <button
                              role="option"
                              aria-selected={j === index}
                              id={"place" + j}
                              key={v}
                              onClick={() => selectLocation(v)}
                            >
                              {v}
                            </button>
                          ))}
                        </div>
                        {!available.length && (
                          <p>No matching locality. Try New Town.</p>
                        )}
                      </>
                    ) : i === 2 ? (
                      <>
                        <Budget f={f} update={update} />
                        <div className="between">
                          <button onClick={() => update({ min: 0, max: 0 })}>
                            Reset
                          </button>
                          <button className="btn" onClick={() => close(true)}>
                            Done
                          </button>
                        </div>
                      </>
                    ) : (
                      (i === 1
                        ? ["All types", ...types]
                        : [
                            "Any BHK",
                            "1 BHK",
                            "2 BHK",
                            "3 BHK",
                            "4 BHK",
                            "5 BHK",
                          ]
                      ).map((v, j) => (
                        <button
                          key={v}
                          onClick={() => {
                            update(
                              i === 1 ? { type: j ? v : "" } : { beds: j },
                            );
                            close(true);
                          }}
                        >
                          {v}
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>
            ),
          )}
          <button className="btn search-btn" onClick={submit}>
            <Search size={21} />
            Search
          </button>
        </div>
      </div>
    </div>
  );
}
