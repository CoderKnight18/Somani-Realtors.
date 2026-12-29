"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import {
  Grid2X2,
  List,
  SlidersHorizontal,
  X,
  SearchX,
  ChevronRight,
} from "lucide-react";
import {
  amenities,
  places,
  types,
  furnishing,
  status,
  sampleNotice,
  residential,
} from "@/lib/data";
import {
  change,
  decode,
  defaultFilters,
  search,
  resultsUrl,
  sorts,
  chips,
  type Filters,
} from "@/lib/search";
import { Dialog } from "./dialog";
import { Grid } from "./cards";
import { Tabs, Budget } from "./search";

type PanelProps = {
  f: Filters;
  update: (patch: Partial<Filters>) => void;
  clear: () => void;
};
function FilterPanel({ f, update, clear }: PanelProps) {
  const select = (
    title: string,
    key: "type" | "location" | "finish" | "status",
    items: readonly string[],
  ) => (
    <label>
      {title}
      <select
        value={f[key]}
        onChange={(e) => update({ [key]: e.target.value })}
      >
        <option value="">Any</option>
        {items.map((v) => (
          <option key={v}>{v}</option>
        ))}
      </select>
    </label>
  );
  const choices = (title: string, k: "beds" | "baths") => (
    <fieldset>
      <legend>{title}</legend>
      <div className="choices">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            aria-pressed={f[k] === n}
            onClick={() => update({ [k]: f[k] === n ? 0 : n })}
          >
            {n}
            {k === "baths" ? "+" : ""}
          </button>
        ))}
      </div>
    </fieldset>
  );
  return (
    <div className="filters">
      <div className="between">
        <strong>Filters</strong>
        <button className="reset" onClick={clear}>
          Clear all
        </button>
      </div>
      {select("Locality", "location", places)}
      {select("Property type", "type", types)}
      <Budget f={f} update={update} />
      {residential(f.type) && (
        <>
          {choices("Bedrooms (BHK)", "beds")}
          {choices("Bathrooms", "baths")}
        </>
      )}
      <label>
        {f.type === types[4] ? "Minimum plot area" : "Minimum carpet area"} (sq
        ft)
        <input
          min={0}
          type="number"
          value={f.area || ""}
          placeholder="Any size"
          onChange={(e) => update({ area: Math.max(0, +e.target.value) })}
        />
      </label>
      {f.type !== types[4] && select("Furnishing", "finish", furnishing)}
      {f.mode === "Buy" && select("Possession", "status", status)}
      <fieldset>
        <legend>Amenities</legend>
        <div className="amenities">
          {amenities.map((a) => {
            const checked = f.amenities.includes(a);
            return (
              <label key={a}>
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() =>
                    update({
                      amenities: checked
                        ? f.amenities.filter((v) => v !== a)
                        : [...f.amenities, a],
                    })
                  }
                />
                {a}
              </label>
            );
          })}
        </div>
      </fieldset>
    </div>
  );
}
export default function Results() {
  const params = useSearchParams();
  const f = decode(params);
  const [sheet, setSheet] = useState(false);
  const items = search(f);
  const tags = chips(f);
  const replace = (next: Filters) =>
    window.history.replaceState(
      null,
      "",
      window.location.pathname + resultsUrl(next).slice("/properties".length),
    );
  const update = (patch: Partial<Filters>) => replace(change(f, patch));
  const clear = () =>
    replace({ ...defaultFilters, mode: f.mode, list: f.list });
  const panel = { f, update, clear };
  const count =
    items.length + (items.length === 1 ? " property" : " properties");
  const selected =
    f.mode === "Rent"
      ? "Properties for rent"
      : f.mode === "New Projects"
        ? "New projects"
        : f.luxury
          ? "Luxury collection"
          : "Properties for sale";
  return (
    <div className="wrap results subpage">
      <nav className="crumbs">
        <Link href="/">Home</Link>
        <ChevronRight /> Properties
      </nav>
      <h1>
        {selected} <em>in {f.location || "Kolkata"}</em>
      </h1>
      <Tabs f={f} update={update} />
      <div className="results-layout">
        <aside>
          <FilterPanel {...panel} />
        </aside>
        <section>
          <div className="between results-head">
            <strong aria-live="polite">{count}</strong>
            <button className="open-filters" onClick={() => setSheet(true)}>
              <SlidersHorizontal size={17} /> Filters
              {tags.length ? " (" + tags.length + ")" : ""}
            </button>
            <select
              aria-label="Sort by"
              value={f.sort}
              onChange={(e) => update({ sort: e.target.value })}
            >
              {sorts.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            <div className="choices">
              <button
                aria-label="Grid view"
                aria-pressed={!f.list}
                onClick={() => update({ list: false })}
              >
                <Grid2X2 size={18} />
              </button>
              <button
                aria-label="List view"
                aria-pressed={f.list}
                onClick={() => update({ list: true })}
              >
                <List size={19} />
              </button>
            </div>
          </div>
          {!!tags.length && (
            <div className="chips">
              {tags.map(([v, patch]) => (
                <button key={v} onClick={() => update(patch)}>
                  {v}
                  <X size={14} />
                </button>
              ))}
              <button className="reset" onClick={clear}>
                Clear all
              </button>
            </div>
          )}
          <p className="hint">{sampleNotice}</p>
          {items.length ? (
            <Grid items={items.slice(0, f.limit)} list={f.list} />
          ) : (
            <div className="empty">
              <SearchX />
              <h2>No properties found</h2>
              <p>Try a wider budget or a different locality.</p>
              <button className="btn" onClick={clear}>
                Reset filters
              </button>
            </div>
          )}
          {items.length > f.limit && (
            <button
              className="btn load"
              onClick={() => update({ limit: f.limit + 6 })}
            >
              Load more
            </button>
          )}
        </section>
      </div>
      {sheet && (
        <Dialog
          title="Refine results"
          style="sheet"
          close={() => setSheet(false)}
        >
          <FilterPanel {...panel} />
          <div className="apply">
            <button className="btn" onClick={() => setSheet(false)}>
              Show {count}
            </button>
          </div>
        </Dialog>
      )}
    </div>
  );
}
