import { useEffect, useState } from "react";
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { CheckCircle2, ChevronLeft } from "lucide-react";
import EventChoice, { choiceCard } from "@/components/EventChoice";
import ThemeScene from "@/components/ThemeScenes";
import { Button } from "@/components/ui/button";
import { api, forInvitation, formatApiError } from "@/lib/api";
import { EVENTS, eventOf } from "@/lib/events";
import { sectionsFor } from "@/lib/sections";
import { themeOf, themesFor } from "@/lib/themes";

// Change the event or the design of an invitation. The address holds the step, so the browser's
// back button works. Nothing changes until a design is picked.
export default function Start() {
  const navigate = useNavigate();
  const { state } = useLocation(); // just paid: the editor opens with the good news
  const [params, setParams] = useSearchParams();
  const id = params.get("invitation");
  const [current, setCurrent] = useState(null);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!id) return;
    api.get("/wedding", forInvitation(id)).then(({ data }) => setCurrent(data))
      .catch((err) => (err.response?.status === 404 ? navigate("/invitations", { replace: true }) : setFailed(true)));
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const published = !!current?.plan;
  // A published invitation keeps its event, so only its design is left to choose.
  const event = published ? eventOf(current.content.event_type) : EVENTS.find((e) => e.key === params.get("event"));
  const editor = `/dashboard?invitation=${id}`;

  useEffect(() => { window.scrollTo(0, 0); }, [event?.key]);

  const pickDesign = async (theme) => {
    setBusy(true);
    try {
      if (event.key !== current.content.event_type) {
        const { data } = await api.put("/wedding/content", { section: "event_type", data: event.key }, forInvitation(id));
        if (data.content.story.length) {
          const label = sectionsFor(event).find((s) => s.key === "story").label;
          toast.info(`The moments you wrote are now under “${label}”. Please check they still fit.`, { duration: 9000 });
        }
      }
      await api.put("/wedding/content", { section: "theme", data: theme }, forInvitation(id));
      navigate(editor, { replace: true, state });
    } catch (err) {
      toast.error(formatApiError(err.response?.data?.detail));
      setBusy(false);
    }
  };

  if (failed) {
    return <div className="min-h-screen flex items-center justify-center bg-wed-bg text-wed-muted">We could not load this invitation. Please refresh the page.</div>;
  }
  if (!id) return <Navigate to="/create" replace />; // a new one starts with the free card
  if (!current) {
    return <div className="min-h-screen flex items-center justify-center bg-wed-bg font-display text-2xl text-wed-muted">Loading…</div>;
  }

  const back = event && !published ? () => setParams({ invitation: id }) : () => navigate(editor, { state });
  return (
    <div className="min-h-screen bg-wed-bg font-body">
      <header className="bg-white border-b border-wed-line">
        <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
          <Link to="/" className="font-brand text-xl sm:text-2xl text-wed-accent">ForeverWed</Link>
          <Button asChild variant="outline" size="sm" className="rounded-full border-wed-line"><Link to={editor} state={state} data-testid="keep-as-is">Keep it as it is</Link></Button>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-5 py-8">
          <button data-testid="step-back" onClick={back} className="-ml-2 mb-3 min-h-11 px-2 flex items-center gap-1 text-sm text-wed-accent"><ChevronLeft aria-hidden="true" className="h-5 w-5" /> {event && !published ? "Choose another event" : "Back to editor"}</button>
        {!event ? (
          <>
            <h1 className="font-display text-3xl sm:text-4xl">What are you celebrating?</h1>
            <p className="mt-2 text-wed-muted">What you have written stays.</p>
            <EventChoice current={current.content.event_type} onPick={(key) => setParams({ invitation: id, event: key })} />
          </>
        ) : (
          <>
            <h1 className="font-display text-3xl sm:text-4xl">Pick a design for your {event.one}</h1>
            <p className="mt-2 text-wed-muted">{published ? "Guests see the new design as soon as you pick it." : "You can come back and change it at any time."}</p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {themesFor(event.key).map((t) => {
                const selected = current?.content.event_type === event.key && current.content.theme === t.key;
                return (
                  <button key={t.key} type="button" data-testid={`theme-${t.key}`} aria-pressed={selected} disabled={busy} onClick={() => pickDesign(t.key)} className={choiceCard(selected)}>
                    <div className="relative h-44"><ThemeScene theme={t.key} colors={t.scene} frame /></div>
                    <div className="px-4 py-3 flex items-center justify-between gap-3">
                      <span className="font-display text-xl">{t.name}</span>
                      <span className="flex items-center gap-2 text-sm text-wed-muted">{t.key === event.theme ? "All plans" : "Classic and Premium"}{selected && <CheckCircle2 aria-hidden="true" className="h-5 w-5 text-wed-accent" />}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
