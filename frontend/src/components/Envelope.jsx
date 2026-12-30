import { useEffect, useRef, useState } from "react";
import ThemeScene from "@/components/ThemeScenes";
import { namesOf } from "@/lib/events";

const SEEN = "opened:";
const seen = (id) => { try { return !!sessionStorage.getItem(SEEN + id); } catch { return false; } };
const remember = (id) => { try { sessionStorage.setItem(SEEN + id, "1"); } catch { /* private browsing */ } };

// A sealed envelope over the invitation. It shows once in each visit. Gives [is it still closed, the envelope].
export function useEnvelope(id, wanted) {
  const [open, setOpen] = useState(() => seen(id));
  const closed = wanted && !open;
  useEffect(() => {
    if (!closed) return;
    document.documentElement.style.overflow = "hidden";
    return () => { document.documentElement.style.overflow = ""; };
  }, [closed]);
  return [closed, () => { remember(id); setOpen(true); }];
}

export default function Envelope({ event, hero, theme, photo, onOpened }) {
  const [opening, setOpening] = useState(false);
  const timer = useRef(0);
  const names = namesOf(event, hero), letters = names.join(" & ").length;
  const size = letters > 40 ? 0.72 : letters > 20 ? 0.88 : 1.25; // so that long names stay whole
  useEffect(() => () => clearTimeout(timer.current), []);

  const open = () => {
    if (opening) return;
    setOpening(true);
    timer.current = setTimeout(onOpened, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 2300);
  };

  return (
    <div data-testid="envelope" className={`envelope fixed inset-0 z-[45] flex flex-col items-center justify-center overflow-hidden bg-wed-bg px-6 text-center ${photo ? "text-white" : "pb-[20vh] text-[color:var(--s-text)]"} ${opening ? "is-open" : ""}`}>
      {photo ? <><img src={photo} alt="" className="absolute inset-0 h-full w-full object-cover" /><div className="absolute inset-0 hero-overlay" /></> : <ThemeScene theme={theme} />}
      <p className="envelope-words relative mb-8 max-w-[15rem] sm:max-w-none font-display text-[1.65rem] leading-tight sm:text-4xl">You have an invitation</p>
      <button type="button" data-testid="open-envelope" aria-label={`Open the invitation from ${names.join(" and ") || "your hosts"}`} onClick={open}
        className="envelope-body relative block aspect-[3/2] w-[min(78vw,23rem)] rounded-lg focus:outline-none focus-visible:ring-4 focus-visible:ring-wed-gold focus-visible:ring-offset-4">
        <span className="absolute inset-0 rounded-lg bg-[#dcc7a0] shadow-2xl" />
        <span className="envelope-letter absolute inset-x-[5%] top-[5%] bottom-[5%] flex flex-col items-center justify-start rounded-md border border-[#dcc49a] bg-[#fffdf7] px-3 pt-[7%] text-[#4a1220]">
          <span className="font-body text-sm sm:text-base">{event.invite.intro}</span>
          <span className="mt-2 font-brand leading-tight text-balance [overflow-wrap:anywhere] line-clamp-3" style={{ fontSize: `calc(${size}rem * var(--name-scale, 1))` }}>{names.join(" & ")}</span>
        </span>
        <svg aria-hidden="true" viewBox="0 0 300 200" preserveAspectRatio="none" className="envelope-pocket absolute inset-0 h-full w-full rounded-lg">
          <path d="M0 0L158 112L0 200Z" fill="#f4e6c8" /><path d="M300 0L142 112L300 200Z" fill="#f4e6c8" />
          <path d="M0 200L138 94Q150 86 162 94L300 200Z" fill="#fbf0d8" stroke="#dfc99f" strokeWidth="1" />
        </svg>
        <span className="envelope-flap absolute inset-x-0 top-0 h-[62%]">
          <svg aria-hidden="true" viewBox="0 0 300 124" preserveAspectRatio="none" className="h-full w-full overflow-visible"><path d="M4 0H296Q302 2 297 7L162 118Q150 127 138 118L3 7Q-2 2 4 0Z" fill="#f8ead0" stroke="#d8bf90" strokeWidth="1.2" /></svg>
        </span>
        <span className="envelope-seal absolute left-1/2 top-[60%] grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[#8f1230] text-[#fbe6bd] shadow-lg ring-4 ring-inset ring-[#6f0b23]">
          <span aria-hidden="true" className="font-display text-lg leading-none">{names.map((n) => [...n.replace(/^(the|baby)\s+/i, "")][0]?.toUpperCase()).join("&")}</span>
        </span>
      </button>
      <p aria-hidden="true" className="envelope-words relative mt-7 text-lg">Tap to open</p>
    </div>
  );
}
