"use client";
import Image from "next/image";
import Link from "next/link";
import { useState, useRef, type TouchEvent } from "react";
import {
  BedDouble,
  Bath,
  Maximize,
  Heart,
  ChevronLeft,
  ChevronRight,
  MapPin,
  ArrowUpRight,
  Scale,
} from "lucide-react";
import {
  photo,
  displayPrice,
  byIds,
  detail,
  label,
  sampleNotice,
  type Property,
} from "@/lib/data";
import { useSite } from "./site";

export function useSwipe(move: (dir: number) => void) {
  const start = useRef([0, 0]);
  return {
    onTouchStart(e: TouchEvent) {
      start.current = [e.touches[0].clientX, e.touches[0].clientY];
    },
    onTouchEnd(e: TouchEvent) {
      const dx = e.changedTouches[0].clientX - start.current[0],
        dy = e.changedTouches[0].clientY - start.current[1];
      if (Math.abs(dx) > 45 && Math.abs(dy) < Math.abs(dx))
        move(dx < 0 ? 1 : -1);
    },
  };
}
export function CompareButton({ p }: { p: Property }) {
  const { compared, compare } = useSite();
  const active = compared.includes(p.id);
  return (
    <button
      className="compare"
      aria-pressed={active}
      onClick={() => compare(p)}
    >
      <Scale size={16} />
      {active ? "Added" : "Compare"}
    </button>
  );
}
export function PropertyCard({ p }: { p: Property }) {
  const [current, set] = useState(0);
  const { saved, save } = useSite();
  const active = saved.includes(p.id);
  const move = (dir: number) =>
    set((current + dir + p.photos.length) % p.photos.length);
  const swipe = useSwipe(move);
  return (
    <article className="property-card">
      <div className="card-photo" {...swipe}>
        <Link href={detail(p)} aria-label={"View " + p.name}>
          <Image
            fill
            src={photo(p.photos[current])}
            alt={
              p.type +
              " illustration for " +
              p.name +
              ", photo " +
              (current + 1)
            }
          />
        </Link>
        <span className="tag">{label(p)}</span>
        <button
          className="round heart"
          aria-label={(active ? "Remove from wishlist, " : "Save ") + p.name}
          aria-pressed={active}
          onClick={() => save(p)}
        >
          <Heart fill={active ? "currentColor" : "none"} size={19} />
        </button>
        <button
          className="round slide prev"
          aria-label="Previous photo"
          onClick={() => move(-1)}
        >
          <ChevronLeft />
        </button>
        <button
          className="round slide next"
          aria-label="Next photo"
          onClick={() => move(1)}
        >
          <ChevronRight />
        </button>
        <div className="dots">
          {p.photos.map((s, i) => (
            <i key={s} className={i === current ? "current" : ""} />
          ))}
        </div>
      </div>
      <div className="card-info">
        <div className="between gap-2 flex-wrap">
          <h3>
            <Link href={detail(p)}>{p.name}</Link>
          </h3>
          <strong>{displayPrice(p)}</strong>
        </div>
        <p>
          <MapPin size={15} />
          {p.location}, Kolkata
        </p>
        <div className="specs">
          {p.beds && (
            <span>
              <BedDouble />
              {p.beds} BHK
            </span>
          )}
          {p.baths && (
            <span>
              <Bath />
              {p.baths} Bath{p.baths > 1 ? "s" : ""}
            </span>
          )}
          <span>
            <Maximize />
            {p.area.toLocaleString("en-IN")} sq ft
          </span>
        </div>
        <div className="hint">
          {p.type}
          {p.furnishing && " · " + p.furnishing}
        </div>
        <div className="between card-foot">
          <CompareButton p={p} />
          <Link className="text-link" href={detail(p)}>
            View details <ArrowUpRight size={17} />
          </Link>
        </div>
      </div>
    </article>
  );
}
export function Grid({
  items,
  list = false,
}: {
  items: Property[];
  list?: boolean;
}) {
  return (
    <div className={"cards " + (list ? "as-list" : "")}>
      {items.map((p) => (
        <PropertyCard key={p.id} p={p} />
      ))}
    </div>
  );
}
export function Saved() {
  const { saved, recent } = useSite();
  return (
    <div className="wrap subpage">
      <h1>Your wishlist</h1>
      <p className="hint">{sampleNotice}</p>
      {saved.length ? (
        <Grid items={byIds(saved)} />
      ) : (
        <div className="empty">
          <Heart />
          <h2>No saved properties yet</h2>
          <p>Tap the heart on any property to keep it here.</p>
          <Link className="btn" href="/properties">
            Explore properties
          </Link>
        </div>
      )}
      {!!recent.length && (
        <>
          <h2>Recently viewed</h2>
          <Grid items={byIds(recent)} />
        </>
      )}
    </div>
  );
}
