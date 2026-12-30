import { forwardRef, useEffect, useLayoutEffect, useRef, useState } from "react";
import ThemeScene from "@/components/ThemeScenes";
import { whenOf } from "@/lib/card";
import { eventOf, namesOf } from "@/lib/events";
import { themeOf } from "@/lib/themes";

export const CARD = { width: 540, height: 960 };

// The downloadable card. `theme` replaces the event's own design. It is always laid out at full size, then scaled to fit the page,
// so the picture matches what is on the screen. Long text shrinks until it fits.
const FreeCard = forwardRef(function FreeCard({ eventType, card, theme: themeKey }, ref) {
  const event = eventOf(eventType), theme = themeOf(themeKey || event.theme), words = event.invite;
  const typed = namesOf(event, card);
  const names = typed.length ? typed : event.sample.filter(Boolean);
  const [day, time] = whenOf(card);
  const box = useRef(null), text = useRef(null);
  const [scale, setScale] = useState(0.6);
  const [fonts, setFonts] = useState(0);
  const number = words.number && card.number.trim();
  const content = JSON.stringify([eventType, card]);

  useLayoutEffect(() => {
    const watch = new ResizeObserver(([e]) => setScale(e.contentRect.width / CARD.width));
    watch.observe(box.current);
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    const again = () => setFonts((n) => n + 1);
    document.fonts.addEventListener?.("loadingdone", again);
    return () => document.fonts.removeEventListener?.("loadingdone", again);
  }, []);

  useLayoutEffect(() => {
    const el = text.current;
    let size = 1;
    const fits = () => el.scrollHeight <= el.clientHeight && el.scrollWidth <= el.clientWidth;
    el.style.setProperty("--fit", size);
    while (!fits() && size > 0.4) { size -= 0.04; el.style.setProperty("--fit", size); }
  }, [content, fonts]);

  const px = (n) => ({ fontSize: `calc(${n}px * var(--fit))` });
  return (
    <div ref={box} className="relative w-full overflow-hidden rounded-2xl shadow-xl" style={{ aspectRatio: `${CARD.width} / ${CARD.height}` }}>
      <div ref={ref} data-testid="free-card" className="absolute left-0 top-0 origin-top-left isolate overflow-hidden font-body"
        style={{ ...theme.vars, width: CARD.width, height: CARD.height, transform: `scale(${scale})`, color: theme.scene["--s-text"] }}>
        <ThemeScene theme={theme.key} colors={theme.scene} frame />
        <div ref={text} className={`absolute inset-x-[72px] top-[118px] ${{ romance: "bottom-[170px]", mandap: "bottom-[330px]" }[theme.key] || "bottom-[318px]"} flex flex-col items-center justify-center text-center [overflow-wrap:anywhere]`}>
          <p style={px(23)}>{words.intro}</p>
          <p className="my-3 font-brand leading-[1.12] text-balance" style={{ fontSize: `calc(${names.length > 1 ? 40 : 44}px * var(--name-scale) * var(--fit))` }}>
            {names[0]}{names[1] && <><br /><span style={px(30)}>&amp;</span><br />{names[1]}</>}
          </p>
          {number && <p className="mb-2 font-display" style={px(26)}>{words.number(number)}</p>}
          {card.message.trim() && <p className="mb-3 max-w-[360px] whitespace-pre-line" style={px(20)}>{card.message.trim()}</p>}
          <p className="font-display" style={px(28)}>{day || "Your date"}</p>
          {time && <p style={px(22)}>{time}</p>}
          {(card.venue.trim() || card.address.trim()) && (
            <div className="mt-3">
              {card.venue.trim() && <p className="font-display" style={px(26)}>{card.venue.trim()}</p>}
              {card.address.trim() && <p className="whitespace-pre-line" style={px(19)}>{card.address.trim()}</p>}
            </div>
          )}
          {card.contact.trim() && <p className="mt-3" style={px(19)}>RSVP: {card.contact.trim()}</p>}
        </div>
        <p className="absolute bottom-[7px] right-[14px] rounded-full bg-black/45 px-3 py-0.5 text-[12px] text-white">Made with ForeverWed</p>
      </div>
    </div>
  );
});

export default FreeCard;
