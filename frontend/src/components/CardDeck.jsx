import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import FreeCard from "@/components/FreeCard";
import { EMPTY } from "@/lib/card";
import { themeOf } from "@/lib/themes";
import { eventOf } from "@/lib/events";

const EXAMPLE = { ...EMPTY, wedding_date: "2027-02-14T18:30", venue: "Lakeside Palace" };
const SEEN = 4; // how many cards show on each side, the last one faded out
const ARROW = "h-12 w-12 shrink-0 grid place-items-center rounded-full border border-[#e3bf72]/70 text-[#fbf1dc] transition-colors hover:bg-[#e3bf72] hover:text-[#2f0410] disabled:opacity-30 disabled:pointer-events-none";

// How far a card is from the middle. With enough cards the deck goes round and round.
const offsetOf = (i, at, n) => {
  let d = i - at;
  if (n > SEEN * 2) { d = ((d % n) + n) % n; if (d > n / 2) d -= n; }
  return d;
};
const place = (d, spread) => {
  const far = Math.abs(d), side = Math.sign(d);
  const x = side * (Math.min(far, 1) * 84 + Math.max(far - 1, 0) * 60) * spread;
  return {
    transform: `translateX(${x}%) translateZ(${-Math.min(far, SEEN) * 130}px) rotateY(${-side * Math.min(far, 1) * 38 * spread}deg)`,
    zIndex: 20 - Math.round(far * 2), opacity: far > SEEN - 0.6 ? 0 : 1,
  };
};

// The cards as a fan: one in front, the rest turned away behind it. Swipe, drag, scroll sideways, use the arrows or press a card.
export default function CardDeck({ cards, at, onMove }) {
  const navigate = useNavigate();
  const stage = useRef(null), start = useRef(null), moved = useRef(false);
  const [drag, setDrag] = useState(0);
  const [spread, setSpread] = useState(0);
  const n = cards.length, round = n > SEEN * 2, current = cards[at];

  const step = useCallback((by) => onMove(round ? (((at + by) % n) + n) % n : Math.max(0, Math.min(n - 1, at + by))), [at, n, round, onMove]);
  const latest = useRef(step);
  latest.current = step;

  // The cards open out from one pile when the page loads.
  useEffect(() => { const t = setTimeout(() => setSpread(1), 150); return () => clearTimeout(t); }, []);

  // Sideways scrolling on a trackpad moves the cards instead of leaving the page.
  useEffect(() => {
    const el = stage.current;
    let sum = 0, quiet = 0;
    const wheel = (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      if (Date.now() < quiet) return;
      sum += e.deltaX;
      if (Math.abs(sum) > 50) { latest.current(Math.sign(sum)); sum = 0; quiet = Date.now() + 320; }
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, []);

  const width = () => stage.current.firstChild.offsetWidth * 0.84;
  const down = (e) => { if (e.button) return; start.current = e.clientX; moved.current = false; };
  const move = (e) => {
    if (start.current === null) return;
    const by = e.clientX - start.current;
    if (Math.abs(by) > 6 && !moved.current) { moved.current = true; stage.current.setPointerCapture?.(e.pointerId); }
    if (moved.current) setDrag(Math.max(-2.4, Math.min(2.4, by / width())));
  };
  const up = () => {
    if (start.current === null) return;
    start.current = null;
    if (moved.current) { const by = -Math.round(drag + Math.sign(drag) * 0.3); if (by) step(by); setDrag(0); }
  };
  const press = (i) => { if (moved.current) return; if (i === at) navigate(current.to); else onMove(i); };

  return (
    <div role="group" aria-roledescription="carousel" aria-label="Invitation cards" onKeyDown={(e) => {
      const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (by) { e.preventDefault(); step(by); }
    }}>
      <div ref={stage} data-testid="deck" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onDragStart={(e) => e.preventDefault()}
        className="relative touch-pan-y select-none cursor-grab active:cursor-grabbing pt-1 pb-3 [perspective:1500px]">
        <div className="relative mx-auto w-[min(58vw,17rem,26svh)] min-w-[11rem] aspect-[9/16] [transform-style:preserve-3d]">
          <div aria-hidden="true" className="absolute -inset-x-[70%] -inset-y-[8%] transition-[background] duration-500" style={{ background: `radial-gradient(closest-side, ${themeOf(current.theme || eventOf(current.eventType).theme).scene["--s-sky2"]}4d, transparent)`, transform: "translateZ(-600px) scale(1.4)" }} />
          {cards.map((c, i) => {
            const d = offsetOf(i, at, n) + drag;
            if (Math.abs(d) > SEEN + 0.5) return null;
            return (
              <div key={c.key} aria-hidden="true" data-card={c.key} data-front={i === at || undefined} onClick={() => press(i)}
                className={`absolute inset-0 cursor-pointer ${start.current !== null && moved.current ? "" : "transition-[transform,opacity] duration-500 ease-out motion-reduce:transition-none"}`} style={place(d, spread)}>
                <FreeCard eventType={c.eventType} card={{ ...EXAMPLE, ...c.card }} theme={c.theme} />
                <div className="absolute inset-0 rounded-2xl bg-[#1c0208] pointer-events-none transition-opacity duration-500" style={{ opacity: Math.min(Math.abs(d), 3) * 0.17 }} />
              </div>
            );
          })}
        </div>
      </div>
      <h2 data-testid="deck-name" aria-live="polite" className="mt-1 px-5 font-display text-2xl sm:text-3xl leading-tight">{current.name}</h2>
      <div className="mt-3 px-5 flex items-center justify-center gap-5">
        <button type="button" data-testid="deck-back" aria-label="Previous card" disabled={!round && at === 0} onClick={() => step(-1)} className={ARROW}><ChevronLeft aria-hidden="true" className="h-6 w-6" /></button>
        <Link to={current.to} data-testid="make-card" className="inline-flex min-h-12 items-center rounded-full bg-[#e3bf72] px-8 text-lg font-medium text-[#2f0410] transition-colors hover:bg-[#f0d08a]">Make this card</Link>
        <button type="button" data-testid="deck-next" aria-label="Next card" disabled={!round && at === n - 1} onClick={() => step(1)} className={ARROW}><ChevronRight aria-hidden="true" className="h-6 w-6" /></button>
      </div>
    </div>
  );
}
