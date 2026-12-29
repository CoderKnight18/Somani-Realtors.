import {
  amenities,
  places,
  types,
  properties,
  displayPrice,
  type Property,
} from "./data";
import { defaultFilters, change, search, type Filters } from "./search";

export const examples = [
  "Rent a 2 BHK in New Town under ₹30,000",
  "3 BHK with a pool below 1 Cr",
  "Villas in Alipore",
];
export function interpret(input: string, base = defaultFilters) {
  const text = input
    .toLowerCase()
    .replaceAll(",", "")
    .replace(/(\d)-(?=bhk|bed)/g, "$1 ")
    .replace(/\b(one|two|three|four|five)\b/g, (v) =>
      String(["one", "two", "three", "four", "five"].indexOf(v) + 1),
    );
  const mode = /\b(rent\w*|lease|monthly|month|pm)\b/.test(text)
    ? "Rent"
    : /new projects?/.test(text)
      ? "New Projects"
      : /\b(buy|purchase|sale)\b/.test(text)
        ? "Buy"
        : undefined;
  const location = places.find((l) =>
    text.replaceAll(" ", "").includes(l.toLowerCase().replaceAll(" ", "")),
  );
  const beds = text.match(/(\d+)\s*(?:bhk|bed)/);
  const kind = [
    /\b(apartment|flat)s?\b/,
    /\bvillas?\b/,
    /\b(?:independent )?houses?\b/,
    /penthouse/,
    /plot/,
    /commercial|office/,
  ].findIndex((r) => r.test(text));
  const extras = amenities.filter(
    (a) =>
      text.includes(a.toLowerCase()) ||
      (a === "Lift" && text.includes("elevator")),
  );
  const money = text
    .replace(/\d+\s*(?:bhk|bed\w*|bath\w*|sq\s*ft)/g, "")
    .match(/(\d+(?:\.\d+)?)\s*(crores?|cr|lakhs?|lacs?|l|k|thousand)?\b/);
  const unit = money?.[2] || "";
  const amount = money
    ? Math.round(
        +money[1] *
          (unit.startsWith("c")
            ? 1e7
            : unit.startsWith("l")
              ? 1e5
              : unit
                ? 1000
                : 1),
      )
    : 0;
  const finish = /unfurnished/.test(text)
    ? "Unfurnished"
    : /semi[ -]?furnished/.test(text)
      ? "Semi-furnished"
      : /furnished/.test(text)
        ? "Furnished"
        : "";
  const luxury = /luxury|premium/.test(text);
  if (
    !mode &&
    !location &&
    !beds &&
    kind < 0 &&
    !extras.length &&
    !amount &&
    !finish &&
    !luxury
  )
    return null;
  const f = change(base, {
    mode:
      mode ??
      (amount && amount < 300000
        ? "Rent"
        : amount >= 500000
          ? "Buy"
          : base.mode),
  });
  return change(f, {
    location: location || f.location,
    beds: beds ? Number(beds[1]) : f.beds,
    type: types[kind] || f.type,
    finish: finish || f.finish,
    luxury: f.mode !== "Rent" && (luxury || f.luxury),
    amenities: [...new Set([...f.amenities, ...extras])],
    ...(amount
      ? /above|at least|over\b|minimum/.test(text)
        ? { min: amount }
        : { max: amount }
      : {}),
  });
}
export function matches(f: Filters) {
  return search({ ...defaultFilters, mode: f.mode, max: f.max })
    .map((p) => {
      const yes: string[] = [],
        miss: string[] = [];
      function check(test: boolean, label: string) {
        (test ? yes : miss).push(label);
      }
      if (f.max) yes.push("Within budget");
      if (f.location) check(p.location === f.location, f.location);
      if (f.beds) check(p.beds === f.beds, f.beds + " BHK");
      if (f.type) check(p.type === f.type, f.type);
      f.amenities.forEach((a) => check(p.amenities.includes(a), a));
      return {
        p,
        yes,
        miss,
        score: Math.round((100 * yes.length) / (yes.length + miss.length || 1)),
      };
    })
    .sort((a, b) => b.score - a.score || a.p.price - b.p.price)
    .slice(0, 3);
}
export function analysis(items: Property[], priority: string) {
  if (items.length < 2) return "Add another property to compare the options.";
  const mixed = items.some((p) => p.rent !== items[0].rent);
  if (mixed && priority === "Price")
    return "Monthly rent and purchase prices have different time periods. Choose space or amenities, or compare homes with the same payment period.";
  const value = (p: Property) =>
    priority === "Price"
      ? -p.price
      : priority === "Space"
        ? p.area
        : p.amenities.length;
  const ranked = [...items].sort((a, b) => value(b) - value(a));
  const best = ranked[0],
    next = ranked[1];
  const tied = ranked.filter((p) => value(p) === value(best));
  const metric =
    priority === "Price"
      ? "lowest price at " + displayPrice(best)
      : priority === "Space"
        ? "most space at " + best.area + " sq ft"
        : "most amenities (" + best.amenities.length + ")";
  const lead =
    tied.length > 1
      ? tied.map((p) => p.name).join(" and ") + " tie for the " + metric + "."
      : best.name + " has the " + metric + ".";
  const trade = ranked
    .slice(1)
    .map((p) =>
      !mixed && p.price < best.price
        ? p.name + " costs less at " + displayPrice(p) + "."
        : p.area > best.area
          ? p.name + " offers " + (p.area - best.area) + " more sq ft."
          : p.amenities.length > best.amenities.length
            ? p.name + " has more amenities."
            : "",
    )
    .find(Boolean);
  return (
    lead +
    " " +
    (trade ||
      next.name +
        " offers " +
        next.area +
        " sq ft in " +
        next.location +
        " for " +
        displayPrice(next) +
        ".")
  );
}
export const namedProperty = (text: string) =>
  properties.find((p) => text.toLowerCase().includes(p.name.toLowerCase()));
