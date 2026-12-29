"use client";
import { useState, type FormEvent } from "react";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import { brand, places, types, displayPrice, type Property } from "@/lib/data";
import { visitDates } from "@/lib/finance";

export type RequestInfo = {
  property?: Property;
  visit?: boolean;
  agent?: boolean;
};
const times = ["10:00 AM", "12:00 PM", "2:00 PM", "4:00 PM", "5:30 PM"];
export function Enquiry({ property: p, visit, agent }: RequestInfo) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [phase, setPhase] = useState<"editing" | "checking" | "complete">(
    "editing",
  );
  const [slot, setSlot] = useState("");
  const dates = visitDates();
  function preview(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const value = (k: string) => String(data.get(k) || "").trim();
    const issues: Record<string, string> = {};
    if (value("name").length < 2) issues.name = "Enter your full name.";
    if (!/^(?:\+?91)?[6-9]\d{9}$/.test(value("phone").replace(/[\s()-]/g, "")))
      issues.phone = "Enter a 10-digit Indian mobile number.";
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value("email")))
      issues.email = "Enter a valid email address.";
    if (visit) {
      const { first, last } = visitDates();
      if (value("date") < first || value("date") > last)
        issues.date =
          "Choose a date within the next 30 days, starting tomorrow.";
      if (!slot) issues.slot = "Select a visit time.";
    }
    setErrors(issues);
    if (Object.keys(issues).length) {
      form
        .querySelector<HTMLElement>('[name="' + Object.keys(issues)[0] + '"]')
        ?.focus();
      return;
    }
    setPhase("checking");
    setTimeout(() => setPhase("complete"), 450);
  }
  const error = (name: string) =>
    errors[name] && (
      <small id={"err" + name} role="alert">
        {errors[name]}
      </small>
    );
  const field = (name: string) => ({
    name,
    "aria-invalid": !!errors[name],
    "aria-describedby": errors[name] ? "err" + name : undefined,
  });
  if (phase === "complete")
    return (
      <div className="success" role="status">
        <CheckCircle2 size={40} />
        <h3>Preview complete.</h3>
        <p>
          {visit
            ? "No visit was booked or message sent."
            : "No enquiry was sent."}
        </p>
        <button
          className="text-link"
          onClick={() => {
            setPhase("editing");
            setSlot("");
          }}
        >
          Start again
        </button>
      </div>
    );
  return (
    <form className="enquiry" noValidate onSubmit={preview}>
      {p && (
        <p className="selected-property">
          <strong>{p.name}</strong> · {p.location} · {displayPrice(p)}
        </p>
      )}
      {agent && (
        <p>Preview a question for a {brand.name} agent about this property.</p>
      )}
      <p className="hint">
        Demo only. Use sample details. Nothing will be sent or booked.
      </p>
      {visit && (
        <>
          <label>
            Date of visit (Kolkata time) *
            <input
              type="date"
              {...field("date")}
              min={dates.first}
              max={dates.last}
              required
            />
            {error("date")}
          </label>
          <fieldset>
            <legend>Sample time slots *</legend>
            <div className="choices">
              {times.map((t) => (
                <button
                  name="slot"
                  type="button"
                  key={t}
                  aria-pressed={slot === t}
                  onClick={() => setSlot(t)}
                >
                  {t}
                </button>
              ))}
            </div>
            {error("slot")}
          </fieldset>
        </>
      )}
      <div className="form-grid">
        <label>
          Full name *
          <input
            autoComplete="name"
            {...field("name")}
            required
            placeholder="Your name"
          />
          {error("name")}
        </label>
        <label>
          Phone *
          <input
            type="tel"
            autoComplete="tel"
            {...field("phone")}
            required
            placeholder="+91"
          />
          {error("phone")}
        </label>
        <label>
          Email *
          <input
            type="email"
            autoComplete="email"
            {...field("email")}
            required
            placeholder="you@example.com"
          />
          {error("email")}
        </label>
        <label>
          Preferred locality
          <select defaultValue={p?.location}>
            <option value="">Any locality</option>
            {places.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
        <label>
          Budget
          <input
            defaultValue={p && displayPrice(p)}
            placeholder="Your budget"
          />
        </label>
        <label>
          Property preference
          <select defaultValue={p?.type}>
            <option value="">All types</option>
            {types.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
      </div>
      <label>
        Message
        <textarea rows={3} placeholder="What would you like to know?" />
      </label>
      <button className="btn" disabled={phase === "checking"}>
        {phase === "checking"
          ? "Checking…"
          : visit
            ? "Preview visit request"
            : "Preview enquiry"}{" "}
        <ArrowUpRight />
      </button>
    </form>
  );
}
