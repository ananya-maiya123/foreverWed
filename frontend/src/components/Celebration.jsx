import { toast } from "sonner";
import { Copy } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { eventOf, namesOf } from "@/lib/events";
import { shareText, whatsappLink } from "@/lib/share";

export const WhatsApp = ({ className }) => (
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className={className}><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.150l-.3-.18-2.97.780.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.200Zm4.5-6.140c-.25-.12-1.46-.72-1.68-.8-.23-.08-.39-.12-.56.12-.16.25-.64.8-.78.97-.14.16-.29.18-.53.060a6.7 6.7 0 0 1-3.35-2.930c-.25-.44.25-.4.72-1.34.08-.17.04-.3-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.4-.42-.56-.42h-.47c-.17 0-.43.06-.66.3-.22.25-.86.85-.86 2.070s.89 2.4 1.01 2.570c.12.16 1.74 2.66 4.22 3.73 1.57.68 2.18.73 2.97.62.48-.07 1.46-.6 1.67-1.18.2-.57.2-1.07.14-1.17-.06-.11-.22-.17-.47-.3Z" /></svg>
);

export async function copyLink(url) {
  try {
    await navigator.clipboard.writeText(url);
    toast.success("Link copied");
  } catch {
    toast.error("We could not copy the link. Press and hold it to copy.");
  }
}

const COLORS = ["#f3a6b4", "#e3bf72", "#fbe3c0", "#d9566d", "#f7c9cf"];
const Petals = () => (
  <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden motion-reduce:hidden">
    {Array.from({ length: 26 }, (_, i) => (
      <span key={i} className="petal" style={{
        left: `${(i * 37 + 5) % 100}%`, width: 10 + (i % 4) * 4, height: 14 + (i % 4) * 5, background: COLORS[i % COLORS.length],
        animationDelay: `${(i % 9) * 0.42}s`, animationDuration: `${4.6 + (i % 5) * 0.7}s`, "--drift": `${(i % 2 ? 1 : -1) * (20 + (i % 5) * 14)}px`,
      }} />
    ))}
  </div>
);

// The moment an invitation goes live.
export default function Celebration({ open, onClose, content, url }) {
  const names = namesOf(eventOf(content.event_type), content.hero);
  const button = "inline-flex h-14 w-full items-center justify-center gap-3 rounded-full px-6 text-lg font-medium transition-colors";
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent data-testid="celebration" className="block max-h-[94dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto overflow-x-hidden rounded-3xl border-[#e3bf72]/60 bg-[#4d0819] px-6 py-10 text-center font-body text-[#fbf1dc] sm:rounded-3xl sm:px-10">
        <Petals />
        <div className="relative">
          <p className="font-brand text-[clamp(1.5rem,7vw,2.4rem)] leading-tight text-[#f0d08a] [overflow-wrap:anywhere]">{names[0]}{names[1] && <> &amp; {names[1]}</>}</p>
          <DialogTitle className="mt-4 font-display text-2xl font-normal leading-snug tracking-normal sm:text-3xl">Your invitation is ready</DialogTitle>
          <DialogDescription className="mt-3 text-lg text-[#fbf1dc]">It's live now. Send it to the people you love, or add your photos and details first.</DialogDescription>
          <a href={whatsappLink(shareText(content, url))} target="_blank" rel="noreferrer" data-testid="celebrate-whatsapp" className={`${button} mt-7 bg-[#25d366] text-[#052e16] hover:bg-[#5be28d]`}><WhatsApp className="h-6 w-6" /> Share on WhatsApp</a>
          <button type="button" data-testid="celebrate-copy" onClick={() => copyLink(url)} className={`${button} mt-3 border border-[#fbf1dc]/50 hover:bg-white/10`}><Copy aria-hidden="true" className="h-5 w-5" /> Copy the link</button>
          <button type="button" data-testid="celebrate-later" onClick={onClose} className="mt-4 min-h-11 px-4 text-lg underline underline-offset-4">Add details first</button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
