import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { MapPin, Clock, Calendar, X, ExternalLink, Hotel, Shirt, Gift, Phone } from "lucide-react";
import { api, forInvitation, formatApiError } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import Countdown from "@/components/Countdown";
import Envelope, { useEnvelope } from "@/components/Envelope";
import MusicPlayer from "@/components/MusicPlayer";
import ThemePage from "@/components/ThemePage";
import ThemeScene, { ThemeCrest } from "@/components/ThemeScenes";
import { eventOf, namesOf } from "@/lib/events";
import { getPageVars, getThemeVars, ownBackground, themeOf } from "@/lib/themes";

const reveal = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8 } },
};

function Section({ theme, id, eyebrow, title, children }) {
  return (
    <section id={id} className="py-4 md:py-7">
      {/* A framed sheet, so that it is clear where each section starts and ends */}
      <div data-testid="panel" className="relative max-w-5xl mx-auto rounded-[var(--wed-radius)] border-2 border-wed-gold bg-wed-surface px-4 py-10 sm:px-10 md:px-14 md:py-16 shadow-[0_10px_30px_-12px_rgba(0,0,0,0.35)]">
        <div aria-hidden="true" className="pointer-events-none absolute inset-1.5 rounded-[max(0px,calc(var(--wed-radius)-0.5rem))] border border-wed-gold/50" />
        <motion.div initial="hidden" whileInView="show" viewport={{ once: true, margin: "-80px" }} variants={reveal}>
          {title && <ThemeCrest theme={theme} className="mx-auto" />}
          {eyebrow && <p className="mt-4 text-center text-base text-wed-accent">{eyebrow}</p>}
          {title && <h2 className="mt-1 text-center font-brand text-[clamp(1.45rem,7.4vw,2.25rem)] md:text-5xl leading-tight">{title}</h2>}
          <div className="mt-9 md:mt-12">{children}</div>
        </motion.div>
      </div>
    </section>
  );
}

function PreviewFrame({ invitation }) {
  return (
    <>
      <div className="fixed top-0 inset-x-0 z-50 bg-wed-ink text-wed-bg text-sm px-4 py-2 flex items-center justify-between gap-3">
        <span>Preview. Only you can see this.</span>
        <Link to={`/dashboard${invitation ? `?invitation=${invitation}` : ""}`} data-testid="back-to-editor" className="shrink-0 underline underline-offset-4">Back to editor</Link>
      </div>
      <div data-testid="watermark" aria-hidden="true" className="fixed inset-0 z-40 overflow-hidden pointer-events-none select-none grid grid-cols-2 md:grid-cols-3 place-items-center">
        {Array.from({ length: 12 }, (_, i) => (
          <span key={i} className="-rotate-[30deg] font-display text-4xl md:text-5xl tracking-[0.2em] text-white opacity-40 [text-shadow:0_0_4px_rgba(0,0,0,0.55)]">PREVIEW</span>
        ))}
      </div>
    </>
  );
}

function formatDate(d) {
  if (!d) return "";
  try {
    return new Date(d).toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
  } catch { return d; }
}

// With `preview`, the owner sees their own saved draft instead of a public link.
export default function PublicWedding({ preview = false }) {
  const { slug } = useParams();
  const [params] = useSearchParams();
  const invitation = params.get("invitation");
  const [content, setContent] = useState(null);
  const [error, setError] = useState(null); // the HTTP status, or 0 without a connection
  const [branding, setBranding] = useState(false);
  const [lightbox, setLightbox] = useState(null);
  const [rsvp, setRsvp] = useState({ name: "", phone: "", attending: "yes", guests: 1, message: "" });
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [isOver, setIsOver] = useState(false);
  // Once the event is over, the invitation becomes a thank-you page. The owner can look at it before that.
  const over = isOver || (preview && params.get("after") === "1");
  const [sealed, unseal] = useEnvelope(slug || invitation || "preview", !!content && content.hero.envelope !== false && !over);

  useEffect(() => {
    (preview ? api.get("/wedding", invitation ? forInvitation(invitation) : undefined) : api.get(`/public/wedding/${slug}`))
      .then(({ data }) => { setContent(data.content); setIsOver(!!data.is_over && data.content.thanks?.enabled !== false); setBranding(!!data.branding || data.plan === "free"); })
      .catch((err) => setError(err.response?.status || 0));
  }, [slug, preview, invitation]);

  if (error === 410) {
    return (
      <div data-testid="ended" className="min-h-screen flex flex-col items-center justify-center bg-wed-bg text-center px-6">
        <h1 className="font-display text-5xl ">This celebration has ended</h1>
        <p className="mt-4 text-wed-muted">Thank you for being part of it.</p>
      </div>
    );
  }
  if (error !== null) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-wed-bg text-center px-6">
        <h1 className="font-display text-5xl ">{preview ? "We could not load your preview" : "Invitation not found"}</h1>
        <p className="mt-4 text-wed-muted">{preview ? "Check your connection and try again." : "This invitation may not be published yet."}</p>
      </div>
    );
  }
  if (!content) {
    return <div className="min-h-screen flex items-center justify-center bg-wed-bg font-display text-2xl text-wed-muted">Loading…</div>;
  }

  const { hero, thanks = {}, elders = [], story = [], gallery = [], events = [], venue = {}, family = {}, schedule = [], dress_code = [], accommodation = [], gifts = {}, music = {} } = content;
  const mapsLink = venue.map_link || (venue.address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(venue.address)}` : "");

  const submitRsvp = async (e) => {
    e.preventDefault();
    if (preview) {
      toast.info("Guests can reply here once you publish.");
      return;
    }
    setSubmitting(true);
    try {
      await api.post(`/public/wedding/${slug}/rsvp`, {
        name: rsvp.name,
        phone: rsvp.phone,
        attending: rsvp.attending === "yes",
        guests: Number(rsvp.guests) || 1,
        message: rsvp.message,
      });
      setSubmitted(true);
      toast.success("Thank you! Your RSVP has been recorded.");
    } catch (err) {
      toast.error(formatApiError(err.response?.data?.detail));
    } finally {
      setSubmitting(false);
    }
  };

  const background = ownBackground(hero);
  const theme = themeOf(content.theme).key;
  const event = eventOf(content.event_type);
  const words = event.invite;
  const names = namesOf(event, hero);
  const details = event.editor.details[2].filter(([key]) => String(content.details?.[key] ?? "").trim());
  const number = words.number && String(hero.number || "").trim();

  const photos = gallery.length > 0 && (
    <Section theme={theme} id="gallery" eyebrow="Memories" title={over ? "The Photos" : "Photo Gallery"}>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {gallery.map((g, i) => (
          <button
            key={g.id || i}
            data-testid={`gallery-img-${i}`}
            onClick={() => setLightbox(g.image || g.url)}
            className={`overflow-hidden rounded-[var(--wed-radius)] border border-wed-line ${i % 5 === 0 ? "row-span-2 col-span-2 md:col-span-1 md:row-span-2" : ""}`}
          >
            <img src={g.image || g.url} alt="" className="h-full w-full object-cover aspect-square transition-transform duration-500 hover:scale-105" />
          </button>
        ))}
      </div>
    </Section>
  );
  const blessings = elders.filter((p) => [p.name, p.blessing, p.image].some((v) => v?.trim()));

  return (
    <div className="bg-wed-bg text-wed-ink font-body" style={getThemeVars(content.theme)}>
      {preview && <PreviewFrame invitation={invitation} />}
      {sealed && <Envelope event={event} hero={hero} theme={theme} photo={hero.background_type !== "video" && background} onOpened={unseal} />}
      <div inert={sealed}>
      {/* HERO */}
      <section className={`relative min-h-screen flex flex-col items-center justify-center text-center ${background ? "text-white" : "pt-32 pb-[33vh] text-[color:var(--s-text)]"}`}>
        <div className="absolute inset-0">
          {!background ? (
            <ThemeScene theme={theme} frame />
          ) : hero.background_type === "video" ? (
            <video src={background} autoPlay muted loop playsInline className="h-full w-full object-cover" />
          ) : (
            <img src={background} alt="" className="h-full w-full object-cover" />
          )}
          {background && <div className="absolute inset-0 hero-overlay" />}
        </div>
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="relative px-10">
          <p className="text-lg">{over ? "Thank you for celebrating with us" : words.intro}</p>
          <h1 className="mt-6 font-brand text-[calc(clamp(1.7rem,7.2vw,4rem)*var(--name-scale))] max-w-4xl mx-auto leading-[1.15] text-balance [overflow-wrap:anywhere]">
            {names[0]}{names[1] && <> <span>&amp;</span> {names[1]}</>}
          </h1>
          {number && !over && <p data-testid="number" className="mt-3 font-display text-2xl sm:text-3xl">{words.number(number)}</p>}
          <p className="mt-6 text-base sm:text-lg max-w-xl mx-auto font-body">{over ? thanks.message?.trim() || "Having you there made our day complete." : hero.welcome_message}</p>
          {hero.wedding_date && <p className="mt-6 font-display text-xl sm:text-3xl">{formatDate(hero.wedding_date)}</p>}
        </motion.div>
        {hero.wedding_date && !over && (
          <div className="relative mt-8 px-6">
            <Countdown date={hero.wedding_date} light />
          </div>
        )}
      </section>

      {/* The rest of the page keeps the opening picture's colours and borders */}
      <div className="relative isolate px-[calc(clamp(26px,7vw,104px)+0.4rem)] py-8 md:py-14 text-wed-ink" style={getPageVars(content.theme)}>
      <ThemePage theme={theme} />
      {over && photos}

      {/* PARENTS AND GRANDPARENTS */}
      {blessings.length > 0 && (
        <Section theme={theme} id="elders" eyebrow="Our parents and grandparents" title="With Their Blessings">
          <div className="flex flex-wrap justify-center gap-x-10 gap-y-14">
            {blessings.map((p, i) => (
              <figure key={p.id || i} data-testid={`elder-${i}`} className="w-full max-w-[18rem] text-center">
                {p.image && <img src={p.image} alt={p.name || ""} className="mx-auto h-44 w-44 rounded-full border-4 border-wed-card object-cover outline outline-2 outline-wed-gold" />}
                <figcaption className="mt-5">
                  <span className="block font-display text-2xl text-wed-accent [overflow-wrap:anywhere]">{p.name}</span>
                  {p.relation && <span className="mt-1 block text-wed-muted">{p.relation}</span>}
                </figcaption>
                {p.blessing?.trim() && <blockquote className="mt-3 whitespace-pre-line text-lg leading-relaxed text-balance [overflow-wrap:anywhere]">“{p.blessing.trim()}”</blockquote>}
              </figure>
            ))}
          </div>
        </Section>
      )}

      {/* OUR STORY */}
      {story.length > 0 && (
        <Section theme={theme} id="story" eyebrow={words.story[0]} title={words.story[1]}>
          <div className="space-y-16">
            {story.map((s, i) => (
              <div key={s.id || i} className={`flex flex-col md:flex-row gap-8 items-center ${i % 2 ? "md:flex-row-reverse" : ""}`}>
                {s.image && (
                  <div className="w-full md:w-1/2">
                    <div className="overflow-hidden arch h-80 md:h-96 border border-wed-line">
                      <img src={s.image} alt={s.title} className="h-full w-full object-cover transition-transform duration-700 hover:scale-105" />
                    </div>
                  </div>
                )}
                <div className={`w-full ${s.image ? "md:w-1/2" : ""} ${i % 2 ? "md:text-right" : ""}`}>
                  <span className="text-wed-accent font-display text-2xl">{s.date}</span>
                  <h3 className="mt-2 font-display text-3xl">{s.title}</h3>
                  <p className="mt-3 text-wed-muted leading-relaxed">{s.description}</p>
                </div>
              </div>
            ))}
          </div>
        </Section>
      )}

      {!over && photos}

      {/* What guests need before the event */}
      {!over && <>
      {/* EVENTS */}
      {events.length > 0 && (
        <Section theme={theme} id="events" eyebrow="Join the celebration" title={words.events}>
          <div className={events.length > 1 ? "grid sm:grid-cols-2 gap-6" : "max-w-xl mx-auto"}>
            {events.map((ev, i) => (
              <div key={ev.id || i} className="bg-wed-card border border-wed-line rounded-[var(--wed-radius)] overflow-hidden">
                <div aria-hidden="true" className="h-1.5 bg-wed-gold" />
                <div className="p-5 sm:p-7">
                <h3 className="font-display text-4xl text-wed-accent">{ev.name}</h3>
                <div className="mt-4 space-y-2 text-sm text-wed-muted">
                  {ev.date && <div className="flex items-center gap-2"><Calendar className="h-4 w-4" /> {formatDate(ev.date)}</div>}
                  {ev.time && <div className="flex items-center gap-2"><Clock className="h-4 w-4" /> {ev.time}</div>}
                  {ev.venue && <div className="flex items-center gap-2"><MapPin className="h-4 w-4" /> {ev.venue}</div>}
                </div>
                {ev.description && <p className="mt-4 text-sm text-wed-muted leading-relaxed">{ev.description}</p>}
                </div>
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* DETAILS: only the questions this kind of event asks */}
      {details.length > 0 && (
        <Section theme={theme} id="details" eyebrow="Before you come" title="Good to Know">
          <dl className={`grid gap-6 mx-auto ${details.length > 1 ? "sm:grid-cols-2 max-w-4xl" : "max-w-xl"}`}>
            {details.map(([key, , , heading]) => (
              <div key={key} data-testid={`detail-${key}`} className="bg-wed-card border border-wed-line rounded-[var(--wed-radius)] p-6 text-center">
                <dt className="font-display text-2xl text-wed-accent">{heading}</dt>
                <dd className="mt-2 text-wed-muted leading-relaxed whitespace-pre-line [overflow-wrap:anywhere]">{content.details[key]}</dd>
              </div>
            ))}
          </dl>
        </Section>
      )}

      {/* SCHEDULE */}
      {schedule.length > 0 && (
        <Section theme={theme} id="schedule" eyebrow="The big day" title="Schedule">
          <div className="max-w-2xl mx-auto">
            {schedule.map((s, i) => (
              <div key={s.id || i} className="flex gap-4 sm:gap-6 pb-8">
                <div className="hidden sm:block text-right w-28 shrink-0 font-display text-xl text-wed-accent">{s.time}</div>
                <div className="relative min-w-0 flex-1 border-l border-wed-line pl-5 sm:pl-6 [overflow-wrap:anywhere]">
                  <span className="absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full bg-wed-accent" />
                  {/* On a phone the time goes above, because beside it "5:00 PM" breaks in two */}
                  {s.time && <p className="sm:hidden font-display text-lg text-wed-accent">{s.time}</p>}
                  <h3 className="font-display text-2xl">{s.title}</h3>
                  {s.description && <p className="mt-1 text-sm text-wed-muted">{s.description}</p>}
                </div>
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* VENUE */}
      {(venue.name || venue.address) && (
        <Section theme={theme} id="venue" eyebrow="Where" title="The Venue">
          <div className="bg-wed-sage rounded-3xl p-3 border border-wed-line">
            <div className="rounded-[var(--wed-radius)] overflow-hidden bg-white">
              {venue.map_embed_url ? (
                <iframe title="map" src={venue.map_embed_url} className="w-full h-72 md:h-96 border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
              ) : venue.address ? (
                <iframe title="map" className="w-full h-72 md:h-96 border-0" loading="lazy"
                  src={`https://maps.google.com/maps?q=${encodeURIComponent(venue.address)}&output=embed`} />
              ) : null}
            </div>
          </div>
          <div className="mt-8 text-center">
            <h3 className="font-display text-3xl">{venue.name}</h3>
            <p className="mt-2 text-wed-muted">{venue.address}</p>
            {mapsLink && (
              <a href={mapsLink} target="_blank" rel="noreferrer">
                <Button data-testid="open-maps-btn" className="mt-6 rounded-full bg-wed-ink hover:bg-wed-accent text-wed-bg hover:text-wed-on-accent gap-2">
                  <MapPin className="h-4 w-4" /> Open in Google Maps
                </Button>
              </a>
            )}
          </div>
        </Section>
      )}

      </>}

      {/* FAMILY */}
      {(family.bride_description || (words.families[1] && family.groom_description)) && (
        <Section theme={theme} id="family" eyebrow={words.family[0]} title={words.family[1]}>
          <div className={words.families[1] ? "grid md:grid-cols-2 gap-8" : "max-w-xl mx-auto"}>
            {[{ t: family.bride_title || words.families[0], d: family.bride_description }, { t: family.groom_title || words.families[1], d: words.families[1] && family.groom_description }].map((f, i) => (
              f.d ? (
                <div key={i} className="bg-wed-card border border-wed-line rounded-[var(--wed-radius)] p-5 sm:p-8 text-center">
                  {f.t !== words.family[1] && <h3 className="mb-4 font-display text-3xl text-wed-accent">{f.t}</h3>}
                  <p className="text-wed-muted leading-relaxed whitespace-pre-line">{f.d}</p>
                </div>
              ) : null
            ))}
          </div>
        </Section>
      )}

      {!over && <>
      {/* DRESS CODE */}
      {dress_code.length > 0 && (
        <Section theme={theme} id="dresscode" eyebrow="What to wear" title="Dress Code">
          <div className={dress_code.length === 1 ? "max-w-xl mx-auto" : `grid sm:grid-cols-2 gap-6 ${dress_code.length === 2 ? "max-w-3xl mx-auto" : "lg:grid-cols-3"}`}>
            {dress_code.map((d, i) => (
              <div key={d.id || i} className="bg-wed-card border border-wed-line rounded-[var(--wed-radius)] p-6 text-center">
                <Shirt className="h-6 w-6 mx-auto text-wed-accent" />
                <h3 className="mt-3 font-display text-2xl">{d.event_name}</h3>
                <p className="mt-2 text-sm text-wed-muted">{d.description}</p>
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* ACCOMMODATION */}
      {accommodation.length > 0 && (
        <Section theme={theme} id="stay" eyebrow="Where to stay" title="Accommodation">
          <div className={accommodation.length > 1 ? "grid sm:grid-cols-2 gap-6" : "max-w-xl mx-auto"}>
            {accommodation.map((a, i) => (
              <div key={a.id || i} className="bg-wed-card border border-wed-line rounded-[var(--wed-radius)] p-5 sm:p-7">
                <div className="flex items-center gap-2 text-wed-accent"><Hotel className="h-5 w-5" /><h3 className="font-display text-2xl">{a.hotel_name}</h3></div>
                {a.address && <p className="mt-3 text-sm text-wed-muted flex items-start gap-2"><MapPin className="h-4 w-4 mt-0.5" /> {a.address}</p>}
                {a.contact && <p className="mt-1 text-sm text-wed-muted flex items-center gap-2"><Phone className="h-4 w-4" /> {a.contact}</p>}
                {a.description && <p className="mt-3 text-sm text-wed-muted">{a.description}</p>}
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* RSVP */}
      <Section theme={theme} id="rsvp" eyebrow="Will you join us?" title="RSVP">
        <div className="max-w-lg mx-auto">
          {submitted ? (
            <div className="text-center px-2">
              <h3 className="font-display text-3xl">Thank you!</h3>
              <p className="mt-3 text-wed-muted">Your response has been recorded. {rsvp.attending === "yes" ? "We can't wait to celebrate with you." : "We will miss you."}{rsvp.message.trim() && " Your wish is on its way."}</p>
            </div>
          ) : (
            <form onSubmit={submitRsvp} className="px-2 space-y-5">
              <div>
                <Label className="text-base text-wed-ink">Full Name</Label>
                <Input data-testid="rsvp-name-input" required maxLength={100} autoComplete="name" value={rsvp.name} onChange={(e) => setRsvp({ ...rsvp, name: e.target.value })}
                  className="mt-2 bg-transparent border-0 border-b border-wed-line rounded-none px-0 focus-visible:ring-0 focus-visible:border-wed-accent" />
              </div>
              <div>
                <Label className="text-base text-wed-ink">Phone Number</Label>
                <Input data-testid="rsvp-phone-input" required type="tel" autoComplete="tel" pattern="[0-9+\(\)\-\. ]{3,25}" title="Digits, spaces and + only" value={rsvp.phone} onChange={(e) => setRsvp({ ...rsvp, phone: e.target.value })}
                  className="mt-2 bg-transparent border-0 border-b border-wed-line rounded-none px-0 focus-visible:ring-0 focus-visible:border-wed-accent" />
              </div>
              <div>
                <Label className="text-base text-wed-ink">Will you attend?</Label>
                <div className="mt-3 flex gap-3">
                  {[{ v: "yes", l: "Joyfully accept" }, { v: "no", l: "Regretfully decline" }].map((o) => (
                    <button key={o.v} type="button" data-testid={`rsvp-attend-${o.v}`} onClick={() => setRsvp({ ...rsvp, attending: o.v })}
                      className={`flex-1 rounded-full border px-4 py-2.5 text-sm transition-all ${rsvp.attending === o.v ? "bg-wed-accent text-wed-on-accent border-wed-accent" : "border-wed-line text-wed-muted"}`}>
                      {o.l}
                    </button>
                  ))}
                </div>
              </div>
              {rsvp.attending === "yes" && (
                <div>
                  <Label className="text-base text-wed-ink">Number of Guests</Label>
                  <Input data-testid="rsvp-guests-input" type="number" min="1" max="20" value={rsvp.guests} onChange={(e) => setRsvp({ ...rsvp, guests: e.target.value })}
                    className="mt-2 bg-transparent border-0 border-b border-wed-line rounded-none px-0 focus-visible:ring-0 focus-visible:border-wed-accent" />
                </div>
              )}
              <div>
                <Label htmlFor="rsvp-message" className="text-base text-wed-ink">A wish for {names.join(" & ") || "your hosts"} (optional)</Label>
                <Textarea id="rsvp-message" data-testid="rsvp-message-input" rows={3} maxLength={300} value={rsvp.message} onChange={(e) => setRsvp({ ...rsvp, message: e.target.value })}
                  className="mt-3 bg-transparent border-wed-line focus-visible:ring-0 focus-visible:border-wed-accent" />
                <p className="mt-1.5 text-sm text-wed-muted">Only your hosts can read it.</p>
              </div>
              <Button data-testid="rsvp-submit-btn" type="submit" disabled={submitting} className="w-full rounded-full bg-wed-accent hover:bg-wed-ink text-wed-on-accent hover:text-wed-bg h-11">
                {submitting ? "Sending…" : "Send RSVP"}
              </Button>
            </form>
          )}
        </div>
      </Section>

      {/* GIFTS */}
      {(gifts.message || gifts.upi_qr_url || gifts.registry_link) && (
        <Section theme={theme} id="gifts" eyebrow="With love" title="Gifts">
          <div className="max-w-xl mx-auto text-center">
            <Gift className="h-8 w-8 mx-auto text-wed-accent" />
            {gifts.message && <p className="mt-5 text-wed-muted leading-relaxed">{gifts.message}</p>}
            {gifts.upi_qr_url && (
              <div className="mt-8 inline-block bg-white border border-wed-line rounded-[var(--wed-radius)] p-5">
                <img src={gifts.upi_qr_url} alt="UPI QR" className="h-52 w-52 object-contain" />
                <p className="mt-3 text-sm text-black/70">{event.both ? "Scan to bless us" : "Scan to send a gift"}</p>
              </div>
            )}
            {gifts.registry_link && (
              <div className="mt-8">
                <a href={gifts.registry_link} target="_blank" rel="noreferrer">
                  <Button variant="outline" className="rounded-full border-wed-line bg-wed-card gap-2"><ExternalLink className="h-4 w-4" /> {event.editor.registry.startsWith("Wish") ? "View Wish List" : "View Gift Registry"}</Button>
                </a>
              </div>
            )}
          </div>
        </Section>
      )}

      </>}

      </div>

      <footer className="relative isolate min-h-screen flex flex-col items-center justify-center pt-32 pb-[33vh] px-10 text-center text-[color:var(--s-text)]">
        <ThemeScene theme={theme} frame className="-z-10" />
        <p className="font-brand text-[calc(clamp(1.5rem,5vw,2.25rem)*var(--name-scale))] leading-tight">{names[0]}{names[1] && <> <span>&amp;</span> {names[1]}</>}</p>
        {branding && <p className="mt-3 text-base">Made with <Link to="/" data-testid="branding" className="underline underline-offset-4">ForeverWed</Link></p>}
      </footer>

      </div>

      {!sealed && music.enabled && music.track_url && <MusicPlayer src={music.track_url} name={music.track_name} />}

      {/* Lightbox */}
      {lightbox && (
        <div data-testid="lightbox" onClick={() => setLightbox(null)} className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-6">
          <button className="absolute top-6 right-6 text-white" onClick={() => setLightbox(null)}><X className="h-8 w-8" /></button>
          <img src={lightbox} alt="" className="max-h-[90vh] max-w-full rounded-lg object-contain" />
        </div>
      )}
    </div>
  );
}
