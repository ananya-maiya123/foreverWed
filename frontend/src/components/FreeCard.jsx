import { forwardRef, useEffect, useLayoutEffect, useRef, useState } from "react";
import ThemeScene from "@/components/ThemeScenes";
import { whenOf } from "@/lib/card";
import { CARD_FONTS } from "@/lib/cardFonts";
import { eventOf, namesOf } from "@/lib/events";
import { themeOf } from "@/lib/themes";

export const CARD = { width: 540, height: 960 };

// The downloadable card. `theme` replaces the event's own design. It is always laid out at full size, then scaled to fit the page,
// so the picture matches what is on the screen. The name starts large and gives way first; then all the text shrinks until it fits.
const FreeCard = forwardRef(function FreeCard({ eventType, card, theme: themeKey }, ref) {
  const event = eventOf(eventType), theme = themeOf(themeKey || event.theme), words = event.invite;
  const typed = namesOf(event, card);
  const names = typed.length ? typed : event.sample.filter(Boolean);
  const [day, time] = whenOf(card);
  const font = CARD_FONTS[theme.key] || CARD_FONTS.mandap, [nameFont, nameWeight, nameSize, nameLine] = font.name, [textFont, textWeight, boldWeight] = font.text;
  const box = useRef(null), text = useRef(null), title = useRef(null);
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
    const el = text.current, name = title.current;
    let size = 1, big = 1;
    const set = () => { el.style.setProperty("--fit", size); el.style.setProperty("--big", big); };
    const fits = () => el.scrollHeight <= el.clientHeight && el.scrollWidth <= el.clientWidth && name.scrollWidth <= name.clientWidth;
    name.style.overflowWrap = "normal"; // a smaller name is better than one broken in the middle
    set();
    while (!fits() && big > 0.62) { big -= 0.04; set(); }
    while (!fits() && size > 0.4) { size -= 0.03; set(); }
    if (!fits()) name.style.overflowWrap = "anywhere";
  }, [content, fonts, theme.key]);

  const px = (n) => ({ fontSize: `calc(${n * (font.bigger || 1)}px * var(--fit))` });
  const bold = (n) => ({ ...px(n), fontWeight: boldWeight });
  const em = (n) => `calc(${n}px * var(--fit))`;
  const rule = <span aria-hidden="true" className="h-px w-14 bg-current opacity-60" />;
  return (
    <div ref={box} className="relative w-full overflow-hidden rounded-2xl shadow-xl" style={{ aspectRatio: `${CARD.width} / ${CARD.height}` }}>
      <div ref={ref} data-testid="free-card" className="absolute left-0 top-0 origin-top-left isolate overflow-hidden font-body"
        style={{ ...theme.vars, width: CARD.width, height: CARD.height, transform: `scale(${scale})`, color: theme.scene["--s-text"] }}>
        <ThemeScene theme={theme.key} colors={theme.scene} frame />
        <div ref={text} className={`absolute inset-x-[72px] top-[118px] ${{ romance: "bottom-[170px]", mandap: "bottom-[330px]" }[theme.key] || "bottom-[318px]"} flex flex-col items-center justify-center text-center leading-[1.4] [overflow-wrap:anywhere]`} style={{ fontFamily: `'${textFont}', Georgia, sans-serif`, fontWeight: textWeight, top: font.top, fontFeatureSettings: "'lnum'" }}>
          <p className="text-balance" style={px(25)}>{words.intro}</p>
          <div ref={title} className="w-full text-balance" style={{ fontFamily: `'${nameFont}', Georgia, serif`, fontWeight: nameWeight, lineHeight: nameLine, color: font.accent, fontSize: `calc(${nameSize}px * var(--fit) * var(--big))`, margin: `${em(12)} 0 ${em(16)}`, padding: font.narrow ? "0 38px" : undefined, WebkitTextStroke: font.stroke ? `${font.stroke}px ${font.accent}` : undefined }}>
            <p>{names[0]}</p>
            {names[1] && <><p className="flex items-center justify-center gap-4" style={{ fontSize: "0.5em", lineHeight: 1.15 }}>{rule}&amp;{rule}</p><p>{names[1]}</p></>}
          </div>
          {number && <p style={{ ...bold(29), marginBottom: em(8) }}>{words.number(number)}</p>}
          {card.message.trim() && <p className="max-w-[380px] whitespace-pre-line text-balance leading-[1.35]" style={{ ...px(22), marginBottom: em(6) }}>{card.message.trim()}</p>}
          {day ? (
            <p className="grid grid-cols-[1fr_auto_1fr] items-center gap-x-4 leading-none" style={{ margin: `${em(10)} 0` }}>
              <span className="border-y border-current py-[0.45em]" style={bold(23)}>{day.weekday} </span>
              <span style={{ ...px(74), fontFamily: `'${font.day ? textFont : nameFont}', Georgia, serif`, fontWeight: font.day ? boldWeight : nameWeight, color: font.accent, fontFeatureSettings: "'lnum'" }}>{day.day} </span>
              <span className="border-y border-current py-[0.45em]" style={bold(23)}>{day.month} </span>
              <span className="col-start-2 mt-3" style={bold(23)}>{day.year}</span>
            </p>
          ) : <p style={bold(28)}>Your date</p>}
          {time && <p style={px(25)}>{time}</p>}
          {(card.venue.trim() || card.address.trim()) && (
            <div className="leading-[1.3]" style={{ marginTop: em(10) }}>
              {card.venue.trim() && <p style={bold(30)}>{card.venue.trim()}</p>}
              {card.address.trim() && <p className="whitespace-pre-line" style={px(21)}>{card.address.trim()}</p>}
            </div>
          )}
          {card.contact.trim() && <p style={{ ...bold(21), marginTop: em(10) }}>RSVP: {card.contact.trim()}</p>}
        </div>
        <p className="absolute bottom-[7px] right-[14px] rounded-full bg-black/45 px-3 py-0.5 text-[12px] text-white">Made with ForeverWed</p>
      </div>
    </div>
  );
});

export default FreeCard;
