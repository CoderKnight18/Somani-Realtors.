import test from "node:test";
import { strict as assert } from "node:assert";
import { existsSync } from "node:fs";
import { properties, places, types, price, photo, byIds } from "../lib/data";
import {
  encode,
  decode,
  change,
  defaultFilters,
  search,
  sorts,
} from "../lib/search";
import { estimate, visitDates } from "../lib/finance";

test("catalogue IDs, media and locality coverage", () => {
  assert.ok(properties.length >= 24);
  for (const key of ["id", "slug"] as const)
    assert.equal(
      new Set(properties.map((p) => p[key])).size,
      properties.length,
    );
  for (const place of places)
    assert.ok(properties.some((p) => p.location === place));
  for (const type of types) assert.ok(properties.some((p) => p.type === type));
  const photos = properties.flatMap((p) => p.photos);
  assert.equal(photos.length, new Set(photos).size);
  for (const image of photos)
    assert.ok(existsSync("public" + photo(image)), image);
  assert.equal(byIds(["101", "oops"]).length, 1);
});
test("Indian unit prices and monthly periods", () => {
  assert.deepEqual(
    [4500000, 8500000, 12500000, 28000000].map((n) => price(n)),
    ["₹45 Lakh", "₹85 Lakh", "₹1.25 Cr", "₹2.80 Cr"],
  );
  assert.equal(price(25000, true), "₹25,000/month");
});
test("rental round trip and incompatible budget reset", () => {
  const f = change(change(defaultFilters, { mode: "Rent" }), {
    location: "New Town",
    beds: 2,
    min: 10000,
    max: 30000,
    amenities: ["Gym", "Lift"],
  });
  assert.deepEqual(decode(new URLSearchParams(encode(f))), f);
  assert.deepEqual(
    search(f).map((p) => p.id),
    ["104"],
  );
  assert.equal(change(f, { mode: "Buy" }).max, 0);
  assert.equal(change(f, { mode: "New Projects" }).min, 0);
  assert.equal(change(f, { type: "Residential Plot" }).beds, 0);
  assert.equal(
    change({ ...f, baths: 2 }, { type: "Commercial Property" }).baths,
    0,
  );
});
test("every filter constrains results and sort order is numeric", () => {
  const f = change(defaultFilters, {
    location: "New Town",
    type: "Apartment",
    beds: 3,
    baths: 3,
    area: 1400,
    finish: "Semi-furnished",
    status: "Ready to move",
    amenities: ["Gym", "Pool", "Parking"],
  });
  assert.deepEqual(
    search(f).map((p) => p.id),
    ["101"],
  );
  assert.equal(search({ ...f, area: 1600 }).length, 0);
  assert.equal(search({ ...f, baths: 4 }).length, 0);
  assert.equal(search({ ...f, finish: "Furnished" }).length, 0);
  assert.equal(search({ ...f, max: 1 }).length, 0);
  assert.ok(
    search({ ...defaultFilters, mode: "New Projects" }).every((p) => p.project),
  );
  assert.ok(search({ ...defaultFilters, luxury: true }).every((p) => p.luxury));
  for (const [i, sort] of sorts.entries()) {
    const rows = search({ ...defaultFilters, sort });
    for (let j = 1; j < rows.length; j++) {
      const a = rows[j - 1],
        b = rows[j];
      assert.ok(
        [
          true,
          a.price <= b.price,
          a.price >= b.price,
          a.added >= b.added,
          a.area >= b.area,
        ][i],
      );
    }
  }
});
test("fixed rate, zero interest, full payment and invalid inputs", () => {
  const calc = estimate(1500000, 500000, 8.5, 20)!;
  assert.equal(Math.round(calc.emi), 8678);
  assert.equal(calc.interest + calc.loan, calc.total);
  assert.deepEqual(estimate(1200000, 0, 0, 10), {
    loan: 1200000,
    emi: 10000,
    total: 1200000,
    interest: 0,
  });
  assert.equal(estimate(100, 100, 10, 1)?.emi, 0);
  for (const v of [0, -1, 1.1, NaN]) assert.equal(estimate(100, 0, 1, v), null);
  assert.equal(estimate(100, 101, 1, 2), null);
  assert.equal(estimate(100, 0, -1, 2), null);
});
test("Kolkata visit window starts tomorrow even at the UTC day boundary", () => {
  assert.deepEqual(visitDates(new Date("2026-12-31T19:00:00Z")), {
    first: "2027-01-02",
    last: "2027-01-31",
  });
});
