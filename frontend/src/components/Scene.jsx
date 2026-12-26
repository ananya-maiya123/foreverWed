import { useId } from "react";

// The drawn palace scene used on the home page and on invitations without a photo.
// Colours come from --s-* variables, so one drawing suits every theme (see lib/themes.js).
const V = (name) => `var(--s-${name})`;
const range = (n) => Array.from({ length: n }, (_, i) => i);

function Rose({ x = 0, y = 0, r = 10, tone = "a" }) {
  const light = V(tone), deep = V(`${tone}2`);
  return (
    <g transform={`translate(${x} ${y}) scale(${r / 10})`}>
      {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="0" cy="-5" rx="6" ry="5.5" transform={`rotate(${a})`} fill={deep} />)}
      <circle r="7" fill={light} />
      <path d="M-5 -1A5 5 0 0 1 4 -3.4M5 1A5.4 5.4 0 0 1 -4 4M-2 1.6A2.6 2.6 0 1 1 2.4 0.4" fill="none" stroke={deep} strokeWidth="1.5" strokeLinecap="round" />
    </g>
  );
}

const Leaf = ({ x, y, turn = 0, size = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`}>
    <path d="M0 0C10 -11 27 -11 40 -2C29 9 12 11 0 0Z" fill={V("leaf")} />
    <path d="M0 0C12 -1 26 -3 40 -2C29 9 12 11 0 0Z" fill={V("leaf2")} />
  </g>
);

// A cusped palace arch: small curves climbing each side to a point.
function cusped(left, right, spring, apex, bottom, cusps) {
  const mid = (left + right) / 2, side = [];
  for (let i = 0; i <= cusps; i++) {
    const a = (i / cusps) * (Math.PI / 2);
    side.push([left + (mid - left) * (1 - Math.cos(a)), spring - (spring - apex) * 0.86 * Math.sin(a)]);
  }
  side[cusps] = [mid, apex];
  const all = [...side, ...side.slice(0, -1).reverse().map(([x, y]) => [left + right - x, y])];
  let d = `M${left} ${bottom}V${spring}`;
  for (let i = 1; i < all.length; i++) {
    const [x, y] = all[i];
    // The two middle curves sweep up to the point; the rest are rounded.
    if (i === cusps) { d += `Q${left + (x - left) * 0.97} ${all[i - 1][1]} ${x} ${y}`; continue; }
    if (i === cusps + 1) { d += `Q${right - (right - mid) * 0.97} ${y} ${x} ${y}`; continue; }
    const r = Math.hypot(x - all[i - 1][0], y - all[i - 1][1]) * 0.56;
    d += `A${r} ${r} 0 0 1 ${x} ${y}`;
  }
  return `${d}V${bottom}`;
}

// A lotus crest in gold.
const Lotus = ({ x = 0, y = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-1, 1].map((m) => (
      <g key={m} transform={`scale(${m} 1)`}>
        <path d="M0 0C12 4 30 0 36 -14C22 -16 8 -10 0 0Z" fill={V("gold2")} />
        <path d="M0 0C12 -2 25 -12 26 -28C12 -24 2 -12 0 0Z" fill={V("gold")} />
        <path d="M0 0C8 -8 15 -20 12 -35C2 -27 -3 -12 0 0Z" fill={V("gold2")} />
      </g>
    ))}
    <path d="M0 0C-10 -12 -9 -28 0 -42C9 -28 10 -12 0 0Z" fill={V("gold")} />
    <path d="M0 0C10 -12 9 -28 0 -42Z" fill={V("gold2")} opacity=".6" />
  </g>
);

// The arch fills the whole picture, with patterned corners. Two drawings, for tall and wide screens.
function ArchFrame({ w, h, inset, spring, apex, cusps, className }) {
  const open = cusped(inset, w - inset, spring, apex, h + 20, cusps);
  const inner = cusped(inset + 9, w - inset - 9, spring + 5, apex + 16, h + 20, cusps);
  const id = `lattice-${w}`;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className={`absolute inset-0 h-full w-full ${className}`}>
      <defs>
        <pattern id={id} width="36" height="36" patternUnits="userSpaceOnUse">
          <path d="M18 3L22 14L33 18L22 22L18 33L14 22L3 18L14 14Z" fill="none" stroke={V("gold")} strokeWidth="1" opacity=".42" />
          <path d="M0 -4L4 0L0 4L-4 0ZM36 -4L40 0L36 4L32 0ZM0 32L4 36L0 40L-4 36ZM36 32L40 36L36 40L32 36Z" fill={V("gold")} opacity=".42" />
        </pattern>
      </defs>
      <path d={`M0 0H${w}V${h}H0Z ${open}Z`} fillRule="evenodd" fill={V("frame")} />
      <path d={`M0 0H${w}V${h}H0Z ${open}Z`} fillRule="evenodd" fill={`url(#${id})`} />
      <path d={open} fill="none" stroke={V("gold2")} strokeWidth="7" />
      <path d={open} fill="none" stroke={V("gold")} strokeWidth="3.5" />
      <path d={inner} fill="none" stroke={V("gold")} strokeWidth="1.2" opacity=".75" />
    </svg>
  );
}

// A velvet pelmet with gold edge and tassels, for wide pictures without an arch.
function Pelmet() {
  return (
    <svg viewBox="0 0 1600 150" preserveAspectRatio="xMidYMin slice" className="absolute inset-x-0 top-0 w-full h-[clamp(70px,14%,140px)] overflow-visible">
      {range(17).map((i) => {
        const x = i * 100 - 50;
        return (
          <g key={i}>
            <path d={`M${x} 0H${x + 100}V46C${x + 88} 84 ${x + 12} 84 ${x} 46Z`} fill={V("drape2")} />
            <path d={`M${x + 24} 0H${x + 76}C${x + 74} 46 ${x + 66} 66 ${x + 50} 73C${x + 34} 66 ${x + 26} 46 ${x + 24} 0Z`} fill={V("drape")} />
            <path d={`M${x} 46C${x + 12} 84 ${x + 88} 84 ${x + 100} 46`} fill="none" stroke={V("gold")} strokeWidth="5" />
            <path d={`M${x} 58C${x + 13} 95 ${x + 87} 95 ${x + 100} 58`} fill="none" stroke={V("gold")} strokeWidth="2" strokeDasharray="1 7" strokeLinecap="round" />
            <circle cx={x} cy="50" r="8" fill={V("gold")} />
            <path d={`M${x - 6} 58H${x + 6}L${x + 9} 92H${x - 9}Z`} fill={V("gold2")} /><path d={`M${x - 6} 58H${x + 1}L${x} 92H${x - 9}Z`} fill={V("gold")} />
          </g>
        );
      })}
      <path d="M0 0H1600V9H0Z" fill={V("gold")} />
    </svg>
  );
}

const Dome = ({ x, y, w }) => {
  const d = `M${x - w / 2} ${y}C${x - w * 0.66} ${y - w * 0.36} ${x - w * 0.16} ${y - w * 0.52} ${x} ${y - w * 0.84}C${x + w * 0.16} ${y - w * 0.52} ${x + w * 0.66} ${y - w * 0.36} ${x + w / 2} ${y}Z`;
  return (
    <g>
      <path d={d} fill={V("far")} />
      <path d={`M${x} ${y - w * 0.84}C${x + w * 0.16} ${y - w * 0.52} ${x + w * 0.66} ${y - w * 0.36} ${x + w / 2} ${y}H${x + w * 0.14}C${x + w * 0.3} ${y - w * 0.4} ${x + w * 0.08} ${y - w * 0.56} ${x} ${y - w * 0.84}Z`} fill={V("far2")} />
      <path d={`M${x} ${y - w * 0.8}v${-w * 0.2 - 8}`} stroke={V("gold")} strokeWidth="2.5" />
      <circle cx={x} cy={y - w * 0.88} r={2.5 + w * 0.018} fill={V("gold")} />
      <path d={`M${x - w / 2 - 4} ${y - 2}h${w + 8}v6h${-w - 8}Z`} fill={V("gold2")} />
    </g>
  );
};
const Window = ({ x, y, w, h }) => (
  <g>
    <path d={cusped(x - w / 2, x + w / 2, y - h * 0.62, y - h, y, 3) + "Z"} fill={V("glow")} />
    <path d={cusped(x - w / 2, x + w / 2, y - h * 0.62, y - h, y, 3)} fill="none" stroke={V("gold2")} strokeWidth="1.6" />
    <path d={`M${x} ${y - h * 0.9}V${y}`} stroke={V("gold2")} strokeWidth="1.2" />
  </g>
);
const Tower = ({ x, y, w, h }) => (
  <g>
    <path d={`M${x - w / 2} ${y - h}h${w}v${h}h${-w}Z`} fill={V("far")} /><path d={`M${x + w * 0.16} ${y - h}h${w * 0.34}v${h}h${-w * 0.34}Z`} fill={V("far2")} />
    {[-0.36, 0, 0.36].map((k) => <path key={k} d={`M${x + k * w - 2} ${y - h - w * 0.62}h4v${w * 0.62}h-4Z`} fill={V("far")} />)}
    <Dome x={x} y={y - h - w * 0.6} w={w * 0.96} />
    <path d={`M${x - w * 0.6} ${y - h - 2}h${w * 1.2}v5h${-w * 1.2}Z`} fill={V("gold2")} />
    <Window x={x} y={y - h * 0.5} w={w * 0.4} h={w * 0.8} />
  </g>
);

// The palace, its terrace and a bed of roses. Drawn for 1600 wide and centred.
function Palace() {
  const roses = `roses-${useId().replace(/:/g, "")}`;
  const wing = (m) => {
    const X = (v) => 800 + m * v;
    const box = (a, b, top) => `M${X(a)} ${top}H${X(b)}V338H${X(a)}Z`;
    return (
      <g key={m}>
        <path d={box(330, 640, 236)} fill={V("far")} /><path d={box(120, 330, 196)} fill={V("far")} />
        <path d={`M${X(320)} 232H${X(646)}V238H${X(320)}ZM${X(116)} 192H${X(336)}V198H${X(116)}Z`} fill={V("gold2")} />
        {[366, 414, 462, 510, 558, 606].map((v) => <Window key={v} x={X(v)} y={326} w={28} h={60} />)}
        {[150, 195, 240, 285].map((v) => <g key={v}><Window x={X(v)} y={326} w={26} h={56} /><Window x={X(v)} y={252} w={20} h={38} /></g>)}
        <Dome x={X(222)} y={192} w={92} />
        <Dome x={X(462)} y={232} w={70} /><Dome x={X(562)} y={232} w={46} />
        <Tower x={X(332)} y={338} w={46} h={168} /><Tower x={X(660)} y={338} w={50} h={140} /><Tower x={X(120)} y={338} w={40} h={190} />
      </g>
    );
  };
  return (
    <svg viewBox="0 0 1600 430" preserveAspectRatio="xMidYMax meet" className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[max(100%,56rem)] max-w-none h-[clamp(70px,29%,380px)] overflow-visible">
      {wing(-1)}{wing(1)}
      <path d="M690 150H910V338H690Z" fill={V("far")} /><path d="M682 146H918V153H682Z" fill={V("gold")} />
      <Dome x={800} y={146} w={168} />
      <path d={cusped(738, 862, 252, 178, 338, 5) + "Z"} fill={V("glow")} />
      <path d={cusped(752, 848, 260, 196, 338, 5) + "Z"} fill={V("gold2")} opacity=".45" />
      <path d={cusped(738, 862, 252, 178, 338, 5)} fill="none" stroke={V("gold")} strokeWidth="4" />
      {[712, 888].map((x) => <g key={x}><Window x={x} y={326} w={22} h={56} /><Window x={x} y={236} w={20} h={44} /></g>)}
      {/* The terrace and roses repeat, so they reach the edges of any screen */}
      <defs>
        <g id={roses}>
          <path d="M0 0H145V94H0Z" fill={V("near")} /><path d="M0 0H145V35H0Z" fill={V("mid")} />
          {range(6).map((i) => <path key={i} d={`M${i * 24 + 8} 16h8l-3 7 3 7h-8l3 -7Z`} fill={V("gold2")} />)}
          <path d="M0 9H145V16H0ZM0 30H145V36H0Z" fill={V("gold")} />
          {range(5).map((i) => <Leaf key={i} x={i * 29 + 12} y={74} turn={i % 2 ? -40 : -140} size={0.8} />)}
          {[0, 1, 2, 3, 4, 5].map((i) => <Rose key={i} x={i * 24} y={i ? 74 + ((i * 5) % 7) : 76} r={13} tone={i % 3 === 1 ? "b" : "a"} />)}
          {[0, 1, 2, 3, 4, 5].map((i) => <Rose key={i} x={i * 24 + 12} y={92} r={14} tone={i === 3 ? "b" : "a"} />)}
        </g>
      </defs>
      {range(50).map((i) => <use key={i} href={`#${roses}`} x={(i - 20) * 144 + 8} y="336" />)}
    </svg>
  );
}

// A marble and gold pavilion with a royal seat.
export function Pavilion({ className = "" }) {
  const pillar = (x, w, back) => (
    <g key={x}>
      <path d={`M${x} 214h${w}v400h${-w}Z`} fill={V(back ? "stone2" : "stone")} />
      {!back && <path d={`M${x + w * 0.62} 214h${w * 0.38}v400h${-w * 0.38}Z`} fill={V("stone2")} />}
      {!back && [300, 420, 540].map((y) => <path key={y} d={`M${x - 3} ${y}h${w + 6}v9h${-w - 6}Z`} fill={V("gold")} />)}
      <path d={`M${x - 9} 586l5 -14h${w + 8}l5 14v32h${-w - 18}Z`} fill={V(back ? "stone2" : "stone")} />
      <path d={`M${x - 9} 584h${w + 18}v7h${-w - 18}Z`} fill={V("gold")} />
      <path d={`M${x - 8} 232l-6 -20h${w + 28}l-6 20Z`} fill={V("gold")} />
    </g>
  );
  const arch = cusped(130, 510, 380, 236, 616, 6);
  return (
    <svg aria-hidden="true" viewBox="0 0 640 690" className={className}>
      <path d="M96 200H544V620H96Z" fill={V("inside")} />
      <path d={cusped(214, 426, 390, 296, 616, 5) + "Z"} fill={V("drape2")} opacity=".5" />
      {pillar(168, 18, true)}{pillar(454, 18, true)}
      {/* velvet curtains */}
      {[1, -1].map((m) => (
        <g key={m} transform={m === 1 ? undefined : "translate(640 0) scale(-1 1)"}>
          <path d="M118 210H270C254 350 206 430 126 470Z" fill={V("drape")} />
          <path d="M118 210H156C162 330 150 410 126 470ZM196 210H224C218 330 186 414 142 460C182 380 200 300 196 210Z" fill={V("drape2")} />
          <path d="M270 210C254 350 206 430 126 470" fill="none" stroke={V("gold")} strokeWidth="5" />
          <path d="M124 464C150 514 146 566 132 616H118V464Z" fill={V("drape")} /><path d="M124 464C134 514 132 566 124 616H118V464Z" fill={V("drape2")} />
          <path d="M112 456L152 446L156 462L114 474Z" fill={V("gold")} />
        </g>
      ))}
      {/* chandelier */}
      <path d="M320 236V318" stroke={V("gold")} strokeWidth="3" />
      <circle cx="320" cy="352" r="84" fill={V("drape")} opacity=".4" />
      <path d="M264 346C272 376 368 376 376 346M284 344C290 362 350 362 356 344M320 318V372" fill="none" stroke={V("gold")} strokeWidth="4" />
      {[264, 292, 320, 348, 376].map((x, i) => {
        const y = i % 4 ? (i === 2 ? 338 : 342) : 336;
        return <g key={x}><path d={`M${x - 4} ${y}h8v12h-8Z`} fill={V("stone")} /><path d={`M${x} ${y - 16}c6 8 4 14 0 15c-4 -1 -6 -7 0 -15Z`} fill={V("glow")} /></g>;
      })}
      {range(9).map((i) => <circle key={i} cx={272 + i * 12} cy={376 + Math.sin((i / 8) * Math.PI) * 14} r="3" fill={V("stone")} />)}
      {/* royal seat */}
      <path d={cusped(206, 434, 478, 414, 560, 5) + "Z"} fill={V("gold")} /><path d={cusped(219, 421, 486, 430, 560, 5) + "Z"} fill={V("drape")} />
      
      {[[270, 478], [320, 462], [370, 478], [295, 508], [345, 508]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="4" fill={V("gold")} />)}
      <path d="M212 536H428Q438 536 438 546V572H202V546Q202 536 212 536Z" fill={V("drape")} /><path d="M202 558H438V572H202Z" fill={V("drape2")} />
      <path d="M190 508Q214 500 220 522V582H190ZM450 508Q426 500 420 522V582H450Z" fill={V("gold")} /><path d="M204 520H220V582H204ZM436 520H450V582H436Z" fill={V("gold2")} />
      <path d="M190 572H450V584H190Z" fill={V("gold")} /><path d="M200 584h14l-5 30h-7ZM440 584h-14l5 30h7Z" fill={V("gold2")} />
      <Lotus x={320} y={420} s={0.72} />
      {/* front arch, pillars and steps */}
      <path d={`M100 200H540V616H100Z ${arch}Z`} fillRule="evenodd" fill={V("stone")} />
      <path d={arch} fill="none" stroke={V("gold")} strokeWidth="6" />
      {[[136, 1], [504, -1]].map(([x, m]) => (
        <g key={x} transform={`translate(${x} 256) scale(${m} 1)`} fill="none" stroke={V("gold")} strokeWidth="3" strokeLinecap="round">
          <path d="M0 62C-2 28 16 4 50 0C38 14 24 18 14 34M14 34C30 26 44 30 40 40C36 48 26 42 30 36" />
          <circle cx="66" cy="-4" r="3" fill={V("gold")} />
        </g>
      ))}
      {pillar(84, 36)}{pillar(520, 36)}
      <path d="M58 614H582V638H58Z" fill={V("stone")} /><path d="M58 631H582V638H58Z" fill={V("gold2")} />
      <path d="M26 638H614V668H26Z" fill={V("stone")} /><path d="M26 660H614V668H26Z" fill={V("gold2")} />
      {/* roof */}
      <path d="M196 150C172 82 268 82 320 14C372 82 468 82 444 150Z" fill={V("stone")} />
      <path d="M320 14C372 82 468 82 444 150H360C386 94 340 70 320 14Z" fill={V("stone2")} />
      <path d="M320 14C300 76 262 96 262 150M320 14C340 76 378 96 378 150M320 14V150" fill="none" stroke={V("gold")} strokeWidth="3" />
      <path d="M320 -26V18" stroke={V("gold")} strokeWidth="4" /><circle cx="320" cy="8" r="9" fill={V("gold")} /><circle cx="320" cy="-8" r="6" fill={V("gold")} />
      {[116, 524].map((x) => (
        <g key={x}>
          <path d={`M${x - 24} 124h5v28h-5ZM${x + 19} 124h5v28h-5ZM${x - 3} 124h6v28h-6Z`} fill={V("stone2")} />
          <path d={`M${x - 26} 124C${x - 36} 98 ${x - 8} 92 ${x} 66C${x + 8} 92 ${x + 36} 98 ${x + 26} 124Z`} fill={V("stone")} />
          <path d={`M${x} 66C${x + 8} 92 ${x + 36} 98 ${x + 26} 124H${x + 8}C${x + 16} 100 ${x + 2} 90 ${x} 66Z`} fill={V("stone2")} />
          <path d={`M${x - 30} 122h60v6h-60Z`} fill={V("gold")} /><circle cx={x} cy="62" r="5" fill={V("gold")} />
        </g>
      ))}
      <path d="M190 146H450V156H190Z" fill={V("gold")} />
      <path d="M50 154H590L574 212H66Z" fill={V("stone")} /><path d="M58 186H581L574 212H66Z" fill={V("stone2")} />
      <path d="M50 152H590V161H50ZM64 206H576V214H64Z" fill={V("gold")} />
      {range(17).map((i) => <path key={i} d={`M${88 + i * 29} 165l7 9-7 9-7-9Z`} fill={V("gold")} />)}
      {[70, 570].map((x) => range(9).map((k) => <Rose key={x + "-" + k} x={x + ((k * 57) % 84) - 42} y={644 - ((k * 23) % 44)} r={15 + (k % 3) * 2} tone={k % 3 === 1 ? "b" : "a"} />))}
    </svg>
  );
}

// Fills its parent, which must be positioned. `arch` frames the words in a palace arch.
export default function Scene({ colors, className = "", arch = false, tall = false, children }) {
  return (
    <div aria-hidden="true" data-testid="scene" className={`absolute inset-0 overflow-hidden ${className}`}
      style={{ ...colors, background: "linear-gradient(var(--s-sky), var(--s-sky2) 62%, var(--s-sky3))" }}>
      <Palace />
      {children}
      {arch ? (
        <>
          <ArchFrame w={400} h={820} inset={15} spring={250} apex={40} cusps={6} className={tall ? "" : "md:hidden"} />
          {!tall && <ArchFrame w={1400} h={820} inset={90} spring={330} apex={52} cusps={9} className="hidden md:block" />}
        </>
      ) : <Pelmet />}
    </div>
  );
}

// A gold lotus divider for headings.
export function Crest({ className = "" }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 220 48" className={`h-12 w-[220px] ${className}`}>
      <path d="M6 36H78M142 36H214" stroke={V("gold2")} strokeWidth="1.5" />
      <path d="M80 36l6 -5 6 5 -6 5ZM140 36l-6 -5 -6 5 6 5ZM0 36l4 -3 4 3 -4 3ZM220 36l-4 -3 -4 3 4 3Z" fill={V("gold2")} />
      <Lotus x={110} y={45} />
    </svg>
  );
}
