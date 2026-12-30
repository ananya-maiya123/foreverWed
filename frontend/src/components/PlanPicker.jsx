import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import PlanPrice from "@/components/PlanPrice";
import { plansFor, rupees } from "@/lib/plans";

// `offers` comes from the server: what this owner can choose, what it costs them now,
// and anything in the invitation that does not fit.
export default function PlanPicker({ eventType, open, onOpenChange, offers, upgrading, onChoose }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl max-h-[92dvh] overflow-y-auto bg-wed-bg text-wed-ink">
        <DialogHeader>
          <DialogTitle className="font-display text-3xl font-normal">{upgrading ? "Upgrade your invitation" : "Choose how to publish"}</DialogTitle>
          <DialogDescription className="text-wed-muted">
            {upgrading ? "Your link and replies stay the same. You only pay the difference." : "One payment, no subscription. You can upgrade later and pay only the difference."}
          </DialogDescription>
        </DialogHeader>
        <div className={`mt-2 grid gap-4 ${offers.length === 3 ? "lg:grid-cols-3" : offers.length === 2 ? "sm:grid-cols-2" : ""}`}>
          {offers.map((offer) => {
            const info = plansFor(eventType).find((p) => p.key === offer.plan);
            const blocked = offer.problems.length > 0;
            return (
              <section key={offer.plan} data-testid={`plan-${offer.plan}`} aria-label={offer.name} className="flex flex-col rounded-2xl border border-wed-line bg-white p-6">
                <h3 className="font-display text-2xl">{offer.name}</h3>
                <p className="text-sm text-wed-muted">{info.blurb}</p>
                <div className="mt-4">{offer.due === info.price ? <PlanPrice plan={info} size="text-4xl" /> : <p className="font-display text-4xl">{rupees(offer.due)}</p>}</div>
                {offer.due > 0 && offer.due < offer.price && <p className="text-xs text-wed-muted">{rupees(offer.price)} less what you already paid</p>}
                <ul className="mt-5 mb-6 space-y-2 text-sm">
                  {info.features.map((f) => (
                    <li key={f} className="flex gap-2"><Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-wed-accent" /> {f}</li>
                  ))}
                </ul>
                <div className="mt-auto">
                  {blocked && (
                    <div data-testid={`problems-${offer.plan}`} className="mb-3 rounded-xl bg-wed-surface p-3 text-sm">
                      <p className="font-medium">To use {offer.name}, change this first:</p>
                      {offer.problems.map((p) => <p key={p} className="mt-1 text-wed-muted">{p}</p>)}
                    </div>
                  )}
                  <Button data-testid={`choose-${offer.plan}`} disabled={blocked} onClick={() => onChoose(offer.plan)}
                    variant={offer.plan === "free" ? "outline" : "default"}
                    className={`w-full rounded-full ${offer.plan === "free" ? "border-wed-line bg-white" : "bg-wed-accent hover:bg-wed-ink text-white"}`}>
                    {offer.plan === "free" ? "Publish for free" : upgrading ? `Upgrade for ${rupees(offer.due)}` : `Publish for ${rupees(offer.due)}`}
                  </Button>
                  {offer.plan !== "free" && <p className="mt-3 text-center text-sm text-wed-muted">Pay once. Change your details any time.</p>}
                </div>
              </section>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}
