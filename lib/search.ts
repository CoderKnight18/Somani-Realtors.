import {
  amenities,
  modes,
  places,
  status,
  furnishing,
  types,
  properties,
  residential,
  price,
  type Mode,
} from "./data";

export const sorts = [
  "Recommended",
  "Price Low to High",
  "Price High to Low",
  "Newly Added",
  "Largest Area",
];
export const budgetLimit = (mode: Mode) =>
  mode === "Rent" ? 200000 : 50000000;
export const defaultFilters = {
  mode: "Buy" as Mode,
  location: "",
  type: "",
  min: 0,
  max: 0,
  beds: 0,
  baths: 0,
  area: 0,
  finish: "",
  status: "",
  amenities: [] as string[],
  luxury: false,
  sort: sorts[0],
  list: false,
  limit: 6,
};
export type Filters = typeof defaultFilters;
export function change(f: Filters, patch: Partial<Filters>): Filters {
  const next = { ...f, ...patch, limit: patch.limit ?? 6 };
  if ((next.mode === "Rent") !== (f.mode === "Rent")) {
    next.min = next.max = 0;
    next.luxury = false;
  }
  if (next.mode !== f.mode) next.status = "";
  if (!residential(next.type)) next.beds = next.baths = 0;
  if (next.type === types[4]) next.finish = "";
  return next;
}
export function encode(f: Partial<Filters>) {
  const params = new URLSearchParams();
  for (const k of Object.keys(defaultFilters) as (keyof Filters)[]) {
    if (f[k] !== undefined && String(f[k]) !== String(defaultFilters[k]))
      params.set(k, String(f[k]));
  }
  return params.size ? "?" + params : "";
}
export const resultsUrl = (f: Partial<Filters> = {}) =>
  "/properties" + encode(f);
export function decode(q: Pick<URLSearchParams, "get">): Filters {
  const pick = <T extends string>(key: string, options: readonly T[]) =>
    options.find((o) => o === q.get(key));
  const num = (key: string, max = 1000000000) =>
    Math.min(max, Math.max(0, Math.floor(Number(q.get(key))) || 0));
  const mode = pick("mode", modes) ?? "Buy";
  const f = {
    mode,
    location: pick("location", places) || "",
    type: pick("type", types) || "",
    min: num("min"),
    max: num("max"),
    beds: num("beds", 5),
    baths: num("baths", 5),
    area: num("area"),
    finish: pick("finish", furnishing) || "",
    status: pick("status", status) || "",
    amenities: amenities.filter((a) =>
      q.get("amenities")?.split(",").includes(a),
    ),
    luxury: mode !== "Rent" && q.get("luxury") === "true",
    sort: pick("sort", sorts) || sorts[0],
    list: q.get("list") === "true",
    limit: Math.max(6, num("limit", properties.length)),
  };
  return change(f, f);
}
export function search(f: Filters) {
  const found = properties.filter(
    (p) =>
      (f.mode === "Rent"
        ? p.rent
        : f.mode === "New Projects"
          ? p.project
          : !p.rent) &&
      (!f.luxury || p.luxury) &&
      (!f.location || p.location === f.location) &&
      (!f.type || p.type === f.type) &&
      p.price >= f.min &&
      (!f.max || p.price <= f.max) &&
      (!f.beds || p.beds === f.beds) &&
      (!f.baths || (p.baths || 0) >= f.baths) &&
      p.area >= f.area &&
      (!f.finish || p.furnishing === f.finish) &&
      (!f.status || p.possession === f.status) &&
      f.amenities.every((a) => p.amenities.includes(a)),
  );
  switch (f.sort) {
    case sorts[1]:
      return found.sort((a, b) => a.price - b.price);
    case sorts[2]:
      return found.sort((a, b) => b.price - a.price);
    case sorts[3]:
      return found.sort((a, b) => b.added.localeCompare(a.added));
    case sorts[4]:
      return found.sort((a, b) => b.area - a.area);
    default:
      return found;
  }
}
export function budgetLabel(f: Filters) {
  const format = (n: number) =>
    price(n, f.mode === "Rent").replace("/month", "");
  return (
    (f.min && f.max
      ? format(f.min) + " – " + format(f.max)
      : f.min
        ? "From " + format(f.min)
        : f.max
          ? "Up to " + format(f.max)
          : "Any budget") + (f.mode === "Rent" && (f.min || f.max) ? "/mo" : "")
  );
}
export function chips(f: Filters): [string, Partial<Filters>][] {
  const rows: [string, Partial<Filters>][] = [
    [f.location, { location: "" }],
    [f.type, { type: "" }],
    [f.luxury ? "Luxury" : "", { luxury: false }],
    [f.min || f.max ? budgetLabel(f) : "", { min: 0, max: 0 }],
    [f.beds ? f.beds + " BHK" : "", { beds: 0 }],
    [f.baths ? f.baths + "+ baths" : "", { baths: 0 }],
    [f.area ? f.area + "+ sq ft" : "", { area: 0 }],
    [f.finish, { finish: "" }],
    [f.status, { status: "" }],
  ];
  for (const a of f.amenities)
    rows.push([a, { amenities: f.amenities.filter((v) => v !== a) }]);
  return rows.filter(([t]) => t);
}
