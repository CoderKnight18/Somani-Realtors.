"use client";
import { useState } from "react";
import { money } from "@/lib/data";
import { estimate } from "@/lib/finance";

export function EMI({ price }: { price: number }) {
  const [values, set] = useState([
    String(price),
    String(price * 0.2),
    "8.5",
    "20",
  ]);
  const [cost, down, rate, years] = values.map(Number);
  const total = estimate(cost, down, rate, years);
  const valid =
    total &&
    values.every((v) => v !== "") &&
    years <= 40 &&
    rate <= 30 &&
    cost <= 1000000000;
  const fields = [
    {
      name: "Property price (₹)",
      min: 1,
      max: Math.min(1e9, Math.max(price * 2, cost)),
      step: 1,
    },
    { name: "Down payment (₹)", min: 0, max: Math.max(1, cost), step: 1 },
    { name: "Annual interest (%)", min: 0, max: 30, step: 0.1 },
    { name: "Tenure (years)", min: 1, max: 40, step: 1 },
  ];
  return (
    <section className="emi">
      <h2>EMI calculator</h2>
      <p className="hint">
        Illustrative fixed-rate estimate only. Fees are excluded. This is not a
        loan offer.
      </p>
      <div className="emi-body">
        <div>
          {fields.map(({ name, min, max, step }, i) => {
            const field = {
              min,
              max,
              step,
              value: values[i],
              onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
                set(values.map((v, k) => (i === k ? e.target.value : v))),
            };
            return (
              <div className="emi-field" key={name}>
                <label>
                  {name}
                  <input type="number" {...field} />
                </label>
                <input type="range" aria-label={name + " slider"} {...field} />
              </div>
            );
          })}
        </div>
        <div className="estimate" aria-live="polite">
          {valid ? (
            <>
              <span>Monthly EMI</span>
              <strong>{money(total.emi)}</strong>
              <div
                className="donut"
                role="img"
                aria-label={
                  "Principal " +
                  money(total.loan) +
                  ", interest " +
                  money(total.interest)
                }
                style={{
                  background: total.total
                    ? "conic-gradient(var(--green) " +
                      (total.loan / total.total) * 100 +
                      "%,var(--gold) 0)"
                    : "var(--line)",
                }}
              />
              <p>
                Loan amount <b>{money(total.loan)}</b>
              </p>
              <p>
                Total interest <b>{money(total.interest)}</b>
              </p>
              <p>
                Total repayment <b>{money(total.total)}</b>
              </p>
            </>
          ) : (
            <p role="alert">
              {down > cost
                ? "Down payment cannot exceed the price."
                : years < 1 || years > 40 || !Number.isInteger(years)
                  ? "Choose a whole tenure from 1 to 40 years."
                  : "Enter a positive price up to ₹100 Cr, a non-negative down payment and interest from 0 to 30%."}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
