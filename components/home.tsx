"use client";
import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  ArrowLeft,
  ArrowUpRight,
  MapPin,
  Pause,
  Play,
} from "lucide-react";
import {
  properties,
  places,
  price,
  photo,
  sampleNotice,
  brand,
} from "@/lib/data";
import { resultsUrl } from "@/lib/search";
import { Grid, useSwipe } from "./cards";
import { HomeSearch } from "./search";
import { SmartTools } from "./advisor";
import { useSite } from "./site";
const slides = [
  [
    "terrace",
    "Sunlit penthouse terrace with a teak canopy and a leafy skyline",
  ],
  ["66", "Open-plan living room and terrace in the morning light"],
  ["0", "Contemporary villa with a private pool"],
];
function Arrows({ move }: { move: (dir: number) => void }) {
  return (
    <>
      <button
        className="round"
        onClick={() => move(-1)}
        aria-label="Previous slide"
      >
        <ArrowLeft size={19} />
      </button>
      <button className="round" onClick={() => move(1)} aria-label="Next slide">
        <ArrowRight size={19} />
      </button>
    </>
  );
}
function Hero() {
  const reduced = useReducedMotion();
  const [paused, pause] = useState(false);
  const [index, set] = useState(0);
  const move = (d: number) => {
    pause(true);
    set((i) => (i + d + slides.length) % slides.length);
  };
  const swipe = useSwipe(move);
  useEffect(() => {
    if (paused || reduced) return;
    const t = setInterval(() => set((i) => (i + 1) % slides.length), 9500);
    return () => clearInterval(t);
  }, [paused, reduced]);
  return (
    <>
      <section className="hero" aria-label="Kolkata homes" {...swipe}>
        {slides.map(([s, alt], i) => (
          <Image
            fill
            key={s}
            src={photo(s)}
            alt={alt}
            aria-hidden={index !== i}
            className={index === i ? "show" : ""}
            loading={i === 0 ? "eager" : "lazy"}
            fetchPriority={i === 0 ? "high" : "low"}
          />
        ))}
        <div className="wrap hero-content">
          <div className="place">
            <MapPin size={17} /> Kolkata, West Bengal
          </div>
          <h1>
            Find a home that
            <br />
            <em>feels like you.</em>
          </h1>
          <p>
            Discover exceptional homes, apartments and investment opportunities
            across Kolkata.
          </p>
          <div className="hero-controls">
            <button
              className="play"
              aria-label={paused ? "Resume slideshow" : "Pause slideshow"}
              onClick={() => pause(!paused)}
            >
              {paused ? (
                <Play size={14} fill="currentColor" />
              ) : (
                <Pause size={14} fill="currentColor" />
              )}
            </button>
            <span>0{index + 1}</span>
            <i />
            03
            <Arrows move={move} />
          </div>
        </div>
      </section>
      <HomeSearch />
      <SmartTools />
    </>
  );
}
function Localities() {
  return (
    <section id="localities" className="section soft">
      <div className="wrap">
        <div className="eyebrow">Explore localities</div>
        <h2>
          Find your corner <em>of Kolkata.</em>
        </h2>
        <div className="neighbourhoods">
          {places.slice(0, 6).map((l, i) => {
            const all = properties.filter((p) => p.location === l);
            const sale = all.filter((p) => !p.rent),
              rent = all.filter((p) => p.rent);
            return (
              <article key={l}>
                <Image
                  fill
                  src={photo("city" + i)}
                  alt={"View of " + l + ", Kolkata"}
                />
                <div>
                  <span>
                    {sale.length} for sale
                    {rent.length > 0 && " · " + rent.length + " for rent"}
                  </span>
                  <h3>
                    <Link href={resultsUrl({ location: l })}>
                      {l}
                      <ArrowUpRight />
                    </Link>
                  </h3>
                  <p>
                    {sale.length > 0 &&
                      "From " + price(Math.min(...sale.map((p) => p.price)))}
                    {rent.length > 0 && (
                      <Link href={resultsUrl({ location: l, mode: "Rent" })}>
                        Rent from{" "}
                        {price(Math.min(...rent.map((p) => p.price)), true)}
                      </Link>
                    )}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
const premium = properties.filter((p) => p.luxury);
function Collection() {
  const [index, set] = useState(2);
  const swipe = useSwipe((d) =>
    set((index + d + premium.length) % premium.length),
  );
  return (
    <section className="wrap split section">
      <div className="editorial" {...swipe}>
        <Image
          fill
          src={photo(premium[index].photos[0])}
          alt={premium[index].name + " architectural illustration"}
        />
      </div>
      <div>
        <div className="eyebrow">Luxury collection</div>
        <h2>
          The art of <em>fine living.</em>
        </h2>
        <p>
          From garden villas to skyline penthouses, explore homes with generous
          spaces, thoughtful details and room to gather.
        </p>
        <div className="filmstrip">
          {premium.map((p, i) => (
            <button
              key={p.id}
              aria-pressed={index === i}
              onClick={() => set(i)}
              aria-label={"Preview " + p.name}
            >
              <Image fill src={photo(p.photos[0])} alt="" />
            </button>
          ))}
        </div>
        <Link href={resultsUrl({ luxury: true })} className="btn">
          Explore Collection <ArrowRight size={18} />
        </Link>
      </div>
    </section>
  );
}
const quotes = [
  [
    "I could see which two-bedroom homes fit my budget, then come back to the shortlist with my family.",
    "Riya Sen",
    "New Town",
  ],
  [
    "Comparing floor areas side by side helped us make a much shorter list of places to visit.",
    "Arjun Bose",
    "Salt Lake",
  ],
  [
    "Seeing the monthly estimate beside each home made it easier to plan our next step.",
    "Mita Das",
    "Ballygunge",
  ],
];
function Testimonial() {
  const [index, set] = useState(0);
  const move = (d: number) => set((index + d + quotes.length) % quotes.length);
  const swipe = useSwipe(move);
  const [quote, name, location] = quotes[index];
  return (
    <section className="wrap section quote" {...swipe}>
      <div className="eyebrow">Sample testimonials · Fictional</div>
      <blockquote>“{quote}”</blockquote>
      <div className="between">
        <div className="flex items-center gap-3">
          <Image
            className="rounded-full"
            width={54}
            height={54}
            src={photo("face" + index)}
            alt=""
          />
          <p>
            <strong>{name}</strong>
            <br />
            {location}
          </p>
        </div>
        <div className="flex gap-2">
          <Arrows move={move} />
        </div>
      </div>
    </section>
  );
}
export default function Home() {
  const { enquire } = useSite();
  return (
    <>
      <Hero />
      <section className="wrap featured">
        <div className="eyebrow">Featured properties</div>
        <div className="between section-title">
          <h2>
            Exceptional homes, <em>handpicked for you.</em>
          </h2>
          <Link href="/properties" className="text-link">
            View all properties <ArrowRight size={19} />
          </Link>
        </div>
        <Grid items={properties.slice(0, 3)} />
        <p className="hint">{sampleNotice}</p>
      </section>
      <Localities />
      <Collection />
      <section className="soft" id="about">
        <div className="wrap section split about">
          <motion.div
            initial={{ y: 16 }}
            whileInView={{ y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.32 }}
          >
            <div className="eyebrow">About {brand.name}</div>
            <h2>
              Local expertise.
              <br />
              <em>Personal guidance.</em>
            </h2>
            <p>
              Start with a neighbourhood you love or a budget you have in mind.{" "}
              {brand.name} helps you explore Kolkata localities, compare homes
              and decide which ones to visit.
            </p>
            <p>
              Ask about a floor plan, share what matters to you or suggest a
              time for a visit.
            </p>
            <button className="btn" onClick={() => enquire()}>
              Contact Us <ArrowUpRight size={18} />
            </button>
          </motion.div>
          <div className="editorial">
            <Image
              fill
              src={photo("49")}
              alt="Warm light on a contemporary architectural façade"
            />
          </div>
        </div>
      </section>
      <Testimonial />
      <section className="cta">
        <div className="wrap between">
          <h2>
            Let’s find your <em>next home.</em>
          </h2>
          <button className="btn" onClick={() => enquire()}>
            Enquire Now <ArrowUpRight size={18} />
          </button>
        </div>
      </section>
    </>
  );
}
