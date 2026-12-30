import { rupees } from "@/lib/plans";

// The price, with the regular one crossed out while the launch offer runs. `size` holds the text size classes.
export default function PlanPrice({ plan, size, dark = false, center = false }) {
  const { price, regular, off, offer } = plan;
  if (!regular) return <span className={`block font-display ${size}`}>{rupees(price)}</span>;
  return (
    <span className="block">
      <span className={`flex flex-wrap items-center gap-x-2.5 gap-y-1 ${center ? "justify-center" : ""}`}>
        <span className="sr-only">Regular price from {offer.after}: </span>
        <s data-testid={`regular-${plan.key}`} className="text-base sm:text-lg opacity-80">{rupees(regular)}</s>
        <span className={`rounded-full px-2.5 py-0.5 text-sm font-bold whitespace-nowrap ${dark ? "bg-[#e3bf72] text-[#2f0410]" : "bg-[#14603a] text-white"}`}>{off}% off</span>
      </span>
      <span className="sr-only">Launch price: </span>
      <span className={`mt-1 block font-display ${size}`}>{rupees(price)}</span>
    </span>
  );
}

// Says plainly why a price is crossed out.
export const OfferNote = ({ offer, className = "" }) => offer && (
  <p data-testid="offer-note" className={className}><strong>Launch offer until {offer.until}.</strong> Prices go up to {rupees(offer.classic)} and {rupees(offer.premium)} on {offer.after}.</p>
);
