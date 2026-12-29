export function estimate(
  price: number,
  down: number,
  annual: number,
  years: number,
) {
  if (
    ![price, down, annual, years].every(Number.isFinite) ||
    price <= 0 ||
    down < 0 ||
    down > price ||
    annual < 0 ||
    years <= 0 ||
    !Number.isInteger(years)
  )
    return null;
  const loan = price - down,
    r = annual / 1200,
    n = years * 12;
  const emi = r === 0 ? loan / n : (loan * r) / -Math.expm1(-n * Math.log1p(r));
  const total = r === 0 ? loan : emi * n;
  return { loan, emi, total, interest: total - loan };
}
export function visitDates(now = new Date()) {
  const day = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
  const after = (days: number) =>
    new Date(Date.parse(day + "T00:00:00Z") + days * 86400000)
      .toISOString()
      .slice(0, 10);
  return { first: after(1), last: after(30) };
}
