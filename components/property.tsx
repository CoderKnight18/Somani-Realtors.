"use client";
import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ChevronRight,
  ArrowLeft,
  ArrowRight,
  Heart,
  Share2,
  MapPin,
  Images,
  CalendarDays,
  ArrowUpRight,
  Check,
  MessagesSquare,
} from "lucide-react";
import {
  properties,
  brand,
  label,
  displayPrice,
  sampleNotice,
  photo,
  type Property,
} from "@/lib/data";
import { resultsUrl } from "@/lib/search";
import { useSite } from "./site";
import { Dialog } from "./dialog";
import { CompareButton, Grid, useSwipe } from "./cards";
import { EMI } from "./emi";

function Gallery({ p }: { p: Property }) {
  const [active, set] = useState<number | null>(null);
  const move = (d: number) =>
    set((i) =>
      i === null ? null : (i + d + p.photos.length) % p.photos.length,
    );
  const swipe = useSwipe(move);
  useEffect(() => {
    if (active === null) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        const dir = e.key === "ArrowLeft" ? -1 : 1;
        set((active + dir + p.photos.length) % p.photos.length);
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [active, p.photos.length]);
  return (
    <>
      <div className="masonry">
        {p.photos.map((s, i) => (
          <button
            key={s}
            onClick={() => set(i)}
            aria-label={"Open photo " + (i + 1)}
          >
            <Image
              fill
              loading={i === 0 ? "eager" : "lazy"}
              src={photo(s)}
              alt={
                p.type + " illustration for " + p.name + ", photo " + (i + 1)
              }
            />
            {i === 0 && (
              <span>
                <Images size={17} /> All photos
              </span>
            )}
          </button>
        ))}
      </div>
      {active !== null && (
        <Dialog
          style="lightbox"
          title={p.name + " · " + (active + 1) + " / " + p.photos.length}
          close={() => set(null)}
        >
          <div className="light-frame" {...swipe}>
            <Image
              fill
              alt={p.name + " illustrative photo " + (active + 1)}
              src={photo(p.photos[active])}
            />
            <button
              className="round prev"
              aria-label="Previous photo"
              onClick={() => move(-1)}
            >
              <ArrowLeft />
            </button>
            <button
              className="round next"
              aria-label="Next photo"
              onClick={() => move(1)}
            >
              <ArrowRight />
            </button>
          </div>
          <div className="thumbs">
            {p.photos.map((s, i) => (
              <button
                aria-label={"Photo " + (i + 1)}
                key={s}
                onClick={() => set(i)}
                aria-pressed={i === active}
              >
                <Image fill src={photo(s)} alt="" />
              </button>
            ))}
          </div>
        </Dialog>
      )}
    </>
  );
}
function Plan({ p }: { p: Property }) {
  const count = p.beds || 1;
  const width = Math.max(300, count * 105);
  const room = width / count;
  const kitchen = width * 0.3;
  const bath = (width * 0.46) / (p.baths || 1);
  return (
    <figure className="plan">
      <svg
        role="img"
        viewBox={"-12 -12 " + (width + 24) + " 322"}
        aria-label={"Illustrative " + count + " bedroom layout, not to scale"}
        className="floor-drawing"
      >
        <rect width={width} height={270} fill="#f7f5ed" strokeWidth="5" />
        {Array.from({ length: count }, (_, i) => (
          <g key={i} transform={"translate(" + i * room + " 0)"}>
            <path
              d={"M0 0V104H" + (room - 28) + "m22 0h6"}
              fill="none"
              strokeWidth="3"
            />
            <path
              d={"M" + (room - 28) + " 104v-22q22 0 22 22"}
              fill="white"
              strokeWidth="0.7"
            />
            <path
              d={"M" + room * 0.26 + " 0h" + room * 0.48}
              stroke="white"
              strokeWidth="3"
            />
            <rect x="12" y="10" width="43" height="52" rx="2" fill="white" />
            <rect x="15" y="13" width="17" height="10" fill="#d8e2dc" />
            <rect x="35" y="13" width="17" height="10" fill="#d8e2dc" />
            <text x={room / 2} y="78">
              Bedroom {i + 1}
            </text>
          </g>
        ))}
        <path
          d={"M0 137H" + kitchen + "v45m0 24v64"}
          fill="none"
          strokeWidth="3"
        />
        <path
          d="M10 148v111h46"
          stroke="#ccd7ce"
          fill="none"
          strokeWidth="12"
        />
        <text x={kitchen * 0.56} y="207">
          Kitchen
        </text>
        {Array.from({ length: p.baths || 0 }, (_, i) => (
          <g
            transform={"translate(" + (width - (i + 1) * bath) + " 137)"}
            key={i}
          >
            <rect width={bath} height="42" fill="#e2edeb" />
            <path d="M7 0h16" stroke="white" strokeWidth="3" />
            <text x={bath / 2} y="25" fontSize="8">
              Bath
            </text>
          </g>
        ))}
        <text x={width * 0.63} y="214">
          Living &amp; dining
        </text>
        <rect
          x={width * 0.5}
          y="239"
          width="78"
          height="21"
          rx="4"
          fill="white"
        />
        <path
          d={"M" + width * 0.5 + " 246h78m-52 -7v21m26 0v-21"}
          strokeWidth=".8"
        />
        <path
          d={"M" + (width - 20) + " 270h-22"}
          stroke="white"
          strokeWidth="5"
        />
        <text x={width - 32} y="292">
          Entry
        </text>
      </svg>
      <figcaption>Sample floor plan · Schematic only, not to scale.</figcaption>
    </figure>
  );
}
export default function PropertyPage({ p }: { p: Property }) {
  const { saved, save, view, enquire, notify } = useSite();
  const [manual, setManual] = useState("");
  const active = saved.includes(p.id);
  useEffect(() => {
    view(p.id);
  }, [p.id, view]);
  async function share() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: p.name + " | " + brand.name,
          text:
            p.name +
            " in " +
            p.location +
            " · " +
            displayPrice(p) +
            " | " +
            brand.name,
          url,
        });
        return;
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      notify("Property link copied");
    } catch {
      setManual(url);
    }
  }
  const similar = properties
    .filter((q) => q.id !== p.id && q.rent === p.rent)
    .sort((a, b) => similarity(b) - similarity(a))
    .slice(0, 3);
  function similarity(q: Property) {
    return (
      Number(q.type === p.type) * 4 +
      Number(q.location === p.location) * 2 +
      Number(q.beds === p.beds)
    );
  }
  const facts = [
    ["Property type", p.type],
    [
      p.built ? "Carpet area" : "Plot area",
      p.area.toLocaleString("en-IN") + " sq ft",
    ],
    ["Built-up area", p.built && p.built.toLocaleString("en-IN") + " sq ft"],
    ["Bedrooms", p.beds],
    ["Bathrooms", p.baths],
    ["Floor", p.floor],
    ["Furnishing", p.furnishing],
    ["Possession", p.possession],
  ];
  const actions = (
    <>
      <button className="btn" onClick={() => enquire({ property: p })}>
        Enquire Now <ArrowUpRight size={18} />
      </button>
      <button
        className="btn outline-btn"
        onClick={() => enquire({ property: p, visit: true })}
      >
        <CalendarDays size={17} /> Schedule a Visit
      </button>
    </>
  );
  return (
    <div className="wrap subpage property">
      <nav className="crumbs">
        <Link href="/">Home</Link>
        <ChevronRight />
        <Link
          href={resultsUrl({
            mode: p.rent ? "Rent" : "Buy",
            location: p.location,
          })}
        >
          {p.location}
        </Link>
        <ChevronRight />
        {p.name}
      </nav>
      <div className="between detail-head">
        <div>
          <h1>{p.name}</h1>
          <p>
            <MapPin size={18} />
            {p.location}, Kolkata · {label(p)}
          </p>
        </div>
        <strong>{displayPrice(p)}</strong>
      </div>
      <Gallery p={p} />
      <p className="hint">{sampleNotice}</p>
      <div className="detail-columns">
        <div>
          <div className="actions">
            <button onClick={() => save(p)} aria-pressed={active}>
              <Heart size={18} fill={active ? "currentColor" : "none"} />
              {active ? "Saved" : "Save Property"}
            </button>
            <button onClick={share}>
              <Share2 size={17} /> Share Property
            </button>
            <CompareButton p={p} />
          </div>
          <section>
            <h2>Overview</h2>
            <p>{p.description}</p>
            <dl>
              {facts
                .filter(([, value]) => value)
                .map(([key, value]) => (
                  <div key={key}>
                    <dt>{key}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
            </dl>
          </section>
          <section>
            <h2>Amenities</h2>
            <ul>
              {p.amenities.map((a) => (
                <li key={a}>
                  <Check size={17} />
                  {a}
                </li>
              ))}
            </ul>
          </section>
          {p.beds && (
            <section>
              <h2>Floor plan</h2>
              <Plan p={p} />
            </section>
          )}
          <section>
            <h2>Nearby facilities</h2>
            <p className="hint">
              Sample area information. Confirm local access when planning a
              visit.
            </p>
            <ul>
              {(p.beds
                ? ["Local market", "School", "Health clinic", "Bus stop"]
                : ["Bus stop", "Local market", "Pharmacy"]
              ).map((s) => (
                <li key={s}>
                  <MapPin size={16} />
                  {s}
                </li>
              ))}
            </ul>
          </section>
          {!p.rent && <EMI price={p.price} />}
        </div>
        <aside className="enquire-panel">
          <h3>Interested in this property?</h3>
          <p>
            {p.name} · {displayPrice(p)}
          </p>
          {actions}
          <button
            className="text-link"
            onClick={() => enquire({ property: p, agent: true })}
          >
            <MessagesSquare size={18} /> Contact Agent
          </button>
          <span className="hint">Preview only. No messages will be sent.</span>
        </aside>
      </div>
      <div className="related">
        <h2>Similar properties</h2>
        <Grid items={similar} />
      </div>
      <div className="mobile-actions">{actions}</div>
      {manual && (
        <Dialog title="Copy property link" close={() => setManual("")}>
          <label>
            Copy this link
            <input
              readOnly
              value={manual}
              onFocus={(e) => e.currentTarget.select()}
            />
          </label>
        </Dialog>
      )}
    </div>
  );
}
