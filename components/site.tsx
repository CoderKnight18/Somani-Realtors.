"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  createContext,
  useContext,
  useState,
  useRef,
  useEffect,
  useCallback,
} from "react";
import {
  ArrowUpRight,
  ArrowUp,
  Menu,
  ChevronDown,
  Heart,
  X,
  Scale,
} from "lucide-react";
import { motion, useScroll, MotionConfig } from "motion/react";
import {
  brand,
  basePath,
  properties,
  places,
  types,
  byIds,
  displayPrice,
  detail,
  type Property,
} from "@/lib/data";
import { resultsUrl } from "@/lib/search";
import { Dialog } from "./dialog";
import { Advisor, ComparisonInsight } from "./advisor";
import { Enquiry, type RequestInfo } from "./enquiry";

type Store = {
  saved: string[];
  recent: string[];
  compared: string[];
  save: (p: Property) => void;
  compare: (p: Property) => void;
  view: (id: string) => void;
  notify: (msg: string) => void;
  enquire: (req?: RequestInfo) => void;
};
const Context = createContext<Store | null>(null);
export const useSite = () => useContext(Context)!;
function useStored(key: string) {
  const [ids, setIds] = useState<string[]>([]);
  const fallback = useRef<string[]>([]);
  const read = useCallback(() => {
    try {
      const value: unknown = JSON.parse(
        localStorage.getItem("somani-" + key) || "[]",
      );
      if (Array.isArray(value))
        return Array.from(
          new Set<string>(
            value.filter((id) => properties.some((p) => p.id === id)),
          ),
        );
    } catch {}
    return fallback.current;
  }, [key]);
  useEffect(() => {
    const sync = () => setIds(read());
    sync();
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [read]);
  const update = useCallback(
    (fn: (current: string[]) => string[]) => {
      const next = fn(read());
      setIds(next);
      fallback.current = next;
      try {
        localStorage.setItem("somani-" + key, JSON.stringify(next));
      } catch {}
    },
    [key, read],
  );
  return [ids, update] as const;
}
const toggle = (arr: string[], id: string) =>
  arr.includes(id) ? arr.filter((v) => v !== id) : [...arr, id];
function Logo() {
  const [name, sub] = brand.name.split(" ");
  return (
    <Link className="logo" href="/" aria-label={brand.name}>
      <Image src={brand.logo} width={38} height={44} alt="" />
      <span>
        {name}
        <small>{sub}</small>
      </span>
    </Link>
  );
}
const links = [
  ["New Projects", resultsUrl({ mode: "New Projects" })],
  ["Explore Localities", "/#localities"],
  ["About Us", "/#about"],
];
const quick = [
  ["Buy", "/properties"],
  ["Rent", resultsUrl({ mode: "Rent" })],
  ...links,
  ["Wishlist", "/saved"],
];
function NavLink({
  url,
  children,
  close,
}: {
  url: string;
  children: React.ReactNode;
  close?: () => void;
}) {
  return url.startsWith("/#") ? (
    <a href={basePath + url} onClick={close}>
      {children}
    </a>
  ) : (
    <Link href={url} onClick={close}>
      {children}
    </Link>
  );
}
function Header() {
  const { saved, enquire } = useSite();
  const [menu, setMenu] = useState("");
  const [drawer, setDrawer] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const path = usePathname();
  const { scrollYProgress } = useScroll();
  useEffect(() => {
    function outside(e: Event) {
      if (!ref.current?.contains(e.target as Node)) setMenu("");
    }
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        ref.current
          ?.querySelector<HTMLButtonElement>("button[aria-expanded=true]")
          ?.focus();
        setMenu("");
      }
    }
    document.addEventListener("click", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("click", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, []);
  const close = () => {
    setDrawer(false);
    setMenu("");
  };
  return (
    <header className="header">
      <div className="wrap between">
        <Logo />
        <nav className="desktop-nav" ref={ref} aria-label="Main navigation">
          {(["Buy", "Rent"] as const).map((mode) => (
            <div className="relative" key={mode}>
              <button
                onClick={() => setMenu(menu === mode ? "" : mode)}
                aria-expanded={menu === mode}
              >
                {mode}
                <ChevronDown size={15} />
              </button>
              {menu === mode && (
                <div className="menu popover">
                  {[
                    "",
                    ...types.filter((t) => mode === "Buy" || t !== types[4]),
                  ].map((t) => (
                    <Link
                      key={t}
                      onClick={close}
                      href={resultsUrl({ mode, type: t })}
                    >
                      {t || "All properties"}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
          {links.map(([t, url]) => (
            <NavLink key={t} close={close} url={url}>
              {t}
            </NavLink>
          ))}
        </nav>
        <div className="header-actions">
          <Link
            className={"wishlist " + (path === "/saved" ? "selected" : "")}
            aria-label={"Wishlist, " + saved.length + " saved"}
            href="/saved"
          >
            <Heart size={23} />
            <span>{saved.length}</span>
          </Link>
          <button className="btn" onClick={() => enquire()}>
            Contact Us <ArrowUpRight size={18} />
          </button>
          <button
            aria-label="Open navigation"
            className="drawer-toggle"
            onClick={() => setDrawer(true)}
          >
            <Menu />
          </button>
        </div>
      </div>
      <motion.div className="progress" style={{ scaleX: scrollYProgress }} />
      {drawer && (
        <Dialog title={brand.name} style="drawer" close={close}>
          <nav aria-label="Mobile navigation">
            {[["Home", "/"], ...quick].map(([t, url]) => (
              <NavLink key={t} url={url} close={close}>
                {t}
                <ArrowUpRight size={18} />
              </NavLink>
            ))}
            <button
              className="btn"
              onClick={() => {
                close();
                enquire();
              }}
            >
              Contact Us <ArrowUpRight />
            </button>
          </nav>
        </Dialog>
      )}
    </header>
  );
}
function Footer() {
  const { enquire } = useSite();
  const contacts = [
    ["Email", brand.email && "mailto:" + brand.email],
    ["Call", brand.phone && "tel:" + brand.phone],
    ["WhatsApp", brand.whatsapp && "https://wa.me/" + brand.whatsapp],
    ...Object.entries(brand.social),
  ];
  return (
    <footer>
      <div className="wrap">
        <div className="footer-links">
          <div>
            <Logo />
            <p>
              Explore Kolkata homes for sale and rent, compare your favourites
              and plan a visit with {brand.name}.
            </p>
            <button onClick={() => enquire()}>
              Contact Us <ArrowUpRight size={16} />
            </button>
            {contacts.map(
              ([text, url]) =>
                url && (
                  <a key={text} href={url}>
                    {text}
                  </a>
                ),
            )}
          </div>
          <div>
            <h3>Quick links</h3>
            {quick.map(([t, url]) => (
              <NavLink key={t} url={url}>
                {t}
              </NavLink>
            ))}
          </div>
          <div>
            <h3>Properties</h3>
            {types.map((t) => (
              <Link key={t} href={resultsUrl({ type: t })}>
                {t}
              </Link>
            ))}
          </div>
          <div>
            <h3>Localities</h3>
            {places.slice(0, 6).map((l) => (
              <Link key={l} href={resultsUrl({ location: l })}>
                {l}
              </Link>
            ))}
          </div>
        </div>
        <div className="footer-bar between">
          <span>
            © {new Date().getFullYear()} {brand.name}. All rights reserved.
          </span>
          <Link href="/privacy">Privacy Policy</Link>
          <Link href="/terms">Terms and Conditions</Link>
          <Link href="/disclaimer">Disclaimer</Link>
          <Link href="/credits">Image credits</Link>
          <button onClick={() => window.scrollTo({ top: 0 })}>
            Back to top <ArrowUp size={16} />
          </button>
        </div>
      </div>
    </footer>
  );
}
function Comparison({
  clear,
  close,
}: {
  clear: () => void;
  close: () => void;
}) {
  const { compared, compare } = useSite();
  const items = byIds(compared);
  const fields: [string, (p: Property) => React.ReactNode][] = [
    ["Price", (p) => displayPrice(p)],
    ["Locality", (p) => p.location],
    ["Property type", (p) => p.type],
    ["Area", (p) => p.area + " sq ft"],
    ["Bedrooms", (p) => p.beds ?? "—"],
    ["Bathrooms", (p) => p.baths ?? "—"],
    ["Amenities", (p) => p.amenities.join(", ") || "—"],
    ["Furnishing", (p) => p.furnishing ?? "—"],
    ["Possession", (p) => p.possession],
  ];
  return (
    <Dialog close={close} title="Compare properties" style="comparison">
      <ComparisonInsight items={items} />
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>
                <button onClick={clear}>Clear all</button>
              </th>
              {items.map((p) => (
                <th key={p.id}>
                  <button
                    className="flex items-center gap-1"
                    onClick={() => {
                      compare(p);
                      if (items.length === 1) close();
                    }}
                    aria-label={"Remove " + p.name}
                  >
                    <X size={16} /> Remove
                  </button>
                  <Link onClick={close} href={detail(p)}>
                    {p.name}
                  </Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {fields.map(([name, get]) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                {items.map((p) => (
                  <td key={p.id}>{get(p)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Dialog>
  );
}
export function Site({ children }: { children: React.ReactNode }) {
  const [saved, setSaved] = useStored("saved");
  const [recent, setRecent] = useStored("recent");
  const [compared, setCompared] = useState<string[]>([]);
  const [show, setShow] = useState(false);
  const [form, setForm] = useState<RequestInfo | null>(null);
  const [toast, setToast] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const notify = (msg: string) => {
    clearTimeout(timer.current);
    setToast(msg);
    timer.current = setTimeout(() => setToast(""), 2600);
  };
  const view = useCallback(
    (id: string) =>
      setRecent((ids) => [id, ...ids.filter((i) => i !== id)].slice(0, 6)),
    [setRecent],
  );
  function save(p: Property) {
    setSaved((ids) => toggle(ids, p.id));
    notify(
      saved.includes(p.id) ? "Removed from wishlist" : "Saved to wishlist",
    );
  }
  function compare(p: Property) {
    if (compared.length >= 3 && !compared.includes(p.id))
      return notify("Compare up to 3 properties. Remove one to add another.");
    setCompared(toggle(compared, p.id));
  }
  function clear() {
    setShow(false);
    setCompared([]);
  }
  return (
    <MotionConfig reducedMotion="user">
      <Context.Provider
        value={{
          saved,
          recent,
          compared,
          save,
          compare,
          view,
          notify,
          enquire: (req = {}) => setForm(req),
        }}
      >
        <a href="#main" className="skip">
          Skip to content
        </a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <Advisor />
        {compared.length > 0 && (
          <div className="compare-bar">
            <Scale />
            <span>{compared.length} of 3</span>
            <button className="btn" onClick={() => setShow(true)}>
              Compare
            </button>
            <button aria-label="Clear comparison" onClick={clear}>
              <X />
            </button>
          </div>
        )}
        {show && <Comparison clear={clear} close={() => setShow(false)} />}
        {form && (
          <Dialog
            close={() => setForm(null)}
            title={
              form.visit
                ? "Schedule a Visit"
                : form.agent
                  ? "Contact Agent"
                  : "Let’s find your next home."
            }
          >
            <Enquiry {...form} />
          </Dialog>
        )}
        {toast && (
          <div className="toast" role="status">
            {toast}
          </div>
        )}
      </Context.Provider>
    </MotionConfig>
  );
}
