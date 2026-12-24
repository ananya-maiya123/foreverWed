import { useEffect, useRef, useState } from "react";
import { Music, Pause } from "lucide-react";

export default function MusicPlayer({ src, name }) {
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    return () => { if (audio) audio.pause(); };
  }, []);

  if (!src) return null;

  const toggle = () => {
    const a = audioRef.current;
    if (!a) return;
    if (playing) { a.pause(); setPlaying(false); }
    else { a.play().then(() => setPlaying(true)).catch(() => {}); }
  };

  return (
    <div className="fixed bottom-6 left-6 z-50">
      <audio ref={audioRef} src={src} loop onPause={() => setPlaying(false)} onPlay={() => setPlaying(true)} />
      <button
        data-testid="music-toggle-btn"
        onClick={toggle}
        title={name || "Background music"}
        className="h-14 w-14 rounded-full bg-white/70 backdrop-blur-xl border border-white/50 shadow-lg flex items-center justify-center text-wed-accent transition-transform hover:-translate-y-1"
      >
        {playing ? <Pause className="h-5 w-5" /> : <Music className={`h-5 w-5 ${playing ? "animate-spin-slow" : ""}`} />}
      </button>
    </div>
  );
}
