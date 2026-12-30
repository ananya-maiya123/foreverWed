import { useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { Check, ChevronLeft, Loader2 } from "lucide-react";
import FreeCard from "@/components/FreeCard";
import PlanPrice, { OfferNote } from "@/components/PlanPrice";
import { usePageTitle } from "@/components/SiteParts";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { api, forInvitation, formatApiError } from "@/lib/api";
import { clearCard, missing, saveCard, savedCard } from "@/lib/card";
import { EVENTS, namesOf } from "@/lib/events";
import { ideaOf } from "@/lib/ideas";
import { payFor } from "@/lib/pay";
import { offerNow, plansFor, rupees } from "@/lib/plans";

// Put the card's details into a new invitation, or into the one made by an earlier try.
async function invitationFor(event, card) {
  let w;
  if (card.invitation) {
    try { w = (await api.get("/wedding", forInvitation(card.invitation))).data; } catch (err) {
      if (err.response?.status !== 404) throw err; // deleted, or another account's: make a new one
    }
    if (w?.plan || (w && w.content.event_type !== event.key)) w = null;
  }
  if (!w) {
    w = (await api.post("/invitations", { event_type: event.key })).data;
    saveCard(event.key, { ...card, invitation: w.id });
  }
  const put = (section, data) => api.put("/wedding/content", { section, data }, forInvitation(w.id));
  const { hero, venue, details } = w.content;
  await put("hero", {
    ...hero, bride_name: card.bride_name.trim(), groom_name: card.groom_name.trim(), wedding_date: card.wedding_date,
    ...(card.message.trim() && { welcome_message: card.message.trim() }), ...(card.number.trim() && { number: card.number.trim() }),
  });
  await put("venue", { ...venue, name: card.venue.trim(), address: card.address.trim() });
  const theme = ideaOf(card.idea)?.theme;
  if (theme && event.key === "party") await put("theme", theme); // keep the design they chose
  if (card.contact.trim()) await put("details", { ...details, contact: card.contact.trim() });
  return w.id;
}

export default function Plans() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [params] = useSearchParams();
  const event = EVENTS.find((e) => e.key === params.get("event"));
  const [busy, setBusy] = useState("");
  usePageTitle("Customise your invitation: ForeverWed", "Choose a plan and turn your card into your own invitation website.");
  if (!event) return <Navigate to="/create" replace />;
  const card = savedCard(event.key);
  // The details come first: they become part of the link.
  if (missing(event.key, card)) return <Navigate to={`/create?event=${event.key}`} replace />;

  const buy = async (plan) => {
    if (!user) return navigate(`/auth?mode=signup&event=${event.key}&buy=1`);
    setBusy(plan);
    try {
      const id = await invitationFor(event, card);
      if (await payFor(plan, id)) {
        clearCard();
        toast.success("Payment successful! Now pick your design.");
        navigate(`/start?invitation=${id}`, { replace: true, state: { celebrate: true } });
        return;
      }
      toast.info("No payment was made. Your details are still here.");
    } catch (err) {
      toast.error(err.response ? formatApiError(err.response.data?.detail) : err.message, err.response?.status === 409
        ? { duration: 15000, action: { label: "My invitations", onClick: () => navigate("/invitations") } } : undefined);
    }
    setBusy("");
  };

  return (
    <div className="min-h-screen bg-wed-bg font-body text-wed-ink">
      <header className="bg-white border-b border-wed-line">
        <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
          <Link to="/" className="font-brand text-xl sm:text-2xl text-wed-accent">ForeverWed</Link>
          {user && <Link to="/invitations" className="text-sm text-wed-accent">My invitations</Link>}
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-5 py-8">
        <Link to={`/create?event=${event.key}${card.idea ? `&idea=${card.idea}` : ""}`} data-testid="back-to-card" className="-ml-2 mb-3 min-h-11 px-2 inline-flex items-center gap-1 text-sm text-wed-accent"><ChevronLeft aria-hidden="true" className="h-5 w-5" /> Back to the free card</Link>
        <h1 className="font-display text-3xl sm:text-4xl [overflow-wrap:anywhere]">Customise the invitation for {namesOf(event, card).join(" & ")}</h1>
        <p className="mt-2 text-wed-muted">Pay once, with no subscription. After paying, you pick a design, set your own background if you like, and add your photos and details. You can change everything whenever you like, except the type of event.</p>
        <OfferNote offer={offerNow()} className="mt-3" />
        <div className="mt-8 grid items-start gap-8 lg:grid-cols-[17rem_1fr]">
        <figure data-testid="your-card" className="mx-auto w-40 lg:sticky lg:top-6 lg:w-full">
          <FreeCard eventType={event.key} card={card} theme={event.key === "party" ? ideaOf(card.idea)?.theme : undefined} />
          <figcaption className="mt-3 text-center text-wed-muted">Your card</figcaption>
        </figure>
        <div className="grid gap-5 md:grid-cols-2">
          {plansFor(event.key).filter((p) => p.price).map((p) => (
            <section key={p.key} aria-label={p.name} data-testid={`plan-${p.key}`} className={`flex flex-col rounded-3xl bg-white p-7 ${p.best ? "border-2 border-wed-accent shadow-lg" : "border border-wed-line"}`}>
              <h2 className="flex flex-wrap items-center justify-between gap-2 font-display text-2xl">{p.name}{p.best && <span className="rounded-full bg-wed-accent px-3 py-1 font-body text-sm text-white">Best value</span>}</h2>
              <p className="text-wed-muted">{p.blurb}</p>
              <div className="mt-4 text-wed-accent"><PlanPrice plan={p} size="text-5xl" /></div>
              <p className="mt-2">{p.note}</p>
              <ul className="mt-6 mb-7 space-y-2.5">
                {p.features.map((f) => <li key={f} className="flex gap-3"><Check aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-wed-accent" /> {f}</li>)}
              </ul>
              <Button data-testid={`buy-${p.key}`} disabled={!!busy || loading} onClick={() => buy(p.key)} className="mt-auto h-12 rounded-full bg-wed-accent hover:bg-wed-ink text-white gap-2">
                {busy === p.key && <Loader2 className="h-4 w-4 animate-spin" />} {user ? `Pay ${rupees(p.price)}` : `Choose ${p.name}`}
              </Button>
              <p className="mt-3 text-center text-sm text-wed-muted">Pay once. Change your details any time.</p>
            </section>
          ))}
        </div>
        </div>
        {!user && <p className="mt-5 text-sm text-wed-muted">Next, you make an account, so you can come back and edit.</p>}
      </main>
    </div>
  );
}
