// Drawings for the events other than weddings. Used by ThemeScenes.jsx.
import { V, range } from "@/components/Scene";

const size = (width, min) => ({ width: `max(${min}px, ${width}cqmin)` });
const around = (n) => range(n).map((i) => (i * 360) / n);
export const spark = (x, y, r) => `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`;

// The picture along the bottom. A phone sees x from about 450 to 1150; wide screens see much more.
const Ground = ({ children, height = "h-[clamp(75px,31%,390px)]" }) => (
  <svg viewBox="0 0 1600 430" preserveAspectRatio="xMidYMax meet" className={`absolute bottom-0 left-1/2 -translate-x-1/2 w-[max(100%,56rem)] max-w-none overflow-visible ${height}`}>{children}</svg>
);
// A strip along the top that repeats to fill any width.
const Top = ({ children, className = "h-[clamp(34px,13cqmin,120px)]" }) => (
  <svg viewBox="0 0 1600 200" preserveAspectRatio="xMidYMin meet" className={`absolute top-0 left-1/2 -translate-x-1/2 w-[200%] max-w-none overflow-visible ${className}`}>{children}</svg>
);
// Small shapes around the edges, never behind the words.
const Scatter = ({ n = 60, draw }) => (
  <svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
    {range(n).map((i) => [i, (i * 397) % 1000, (i * 239 + ((i * i) % 83)) % 780]).filter(([, x, y]) => x < 235 || x > 765 || y < 130).map(([i, x, y]) => <g key={i} transform={`translate(${x} ${y})`}>{draw(i)}</g>)}
  </svg>
);

export const Marigold = ({ x, y, r, tone = "a" }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill={V(`${tone}2`)} /><circle r={r * 0.94} fill="none" stroke={V(tone)} strokeWidth={r * 0.3} strokeDasharray={`${r * 0.36} ${r * 0.13}`} />
    <circle r={r * 0.62} fill={V(tone)} /><circle r={r * 0.46} fill="none" stroke={V(`${tone}2`)} strokeWidth={r * 0.14} strokeDasharray={`${r * 0.26} ${r * 0.14}`} />
  </g>
);

const Diya = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cy="-34" r="42" fill={V("glow")} opacity=".22" /><circle cy="-32" r="25" fill={V("glow")} opacity=".35" />
    <path d="M0 -62C13 -42 14 -30 8 -22Q0 -16 -8 -22C-14 -30 -11 -44 0 -62Z" fill={V("flame")} /><path d="M0 -46C6 -36 7 -30 4 -25Q0 -22 -4 -25C-7 -30 -5 -37 0 -46Z" fill="#fff6d0" />
    <path d="M-48 -22Q0 -8 48 -22C46 12 24 24 0 24S-46 12 -48 -22Z" fill={V("clay")} /><path d="M-48 -22Q0 -8 48 -22L44 -10Q0 4 -44 -10Z" fill={V("gold")} />
    {[-24, 0, 24].map((a) => <circle key={a} cx={a} cy={a ? 5 : 9} r="3.6" fill={V("gold")} />)}
  </g>
);

export const Lotus = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[[-62, "b2"], [62, "b2"], [-34, "b"], [34, "b"], [-14, "b2"], [14, "b2"], [0, "b"]].map(([a, t]) => <path key={a} transform={`rotate(${a})`} d="M0 6C-19 -10 -14 -38 0 -54C14 -38 19 -10 0 6Z" fill={V(t)} />)}
    <path d="M-46 6Q0 26 46 6Q0 -6 -46 6Z" fill={V("leaf")} />
  </g>
);

/* Engagement: two linked rings among eucalyptus */

export function Sprig({ x, y, turn = 0, s = 1, n = 8 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${s})`}>
      <path d={`M0 0Q${n * 12} -16 ${n * 25} 8`} fill="none" stroke={V("leaf2")} strokeWidth="4" strokeLinecap="round" />
      {range(n).map((i) => {
        const t = (i + 1) / n, px = n * 25 * t, py = -32 * t * (1 - t) + 8 * t * t, r = 21 - i * 1.4;
        return <g key={i} transform={`translate(${px} ${py})`}><ellipse cx="2" cy={-r} rx={r * 0.72} ry={r} transform="rotate(24)" fill={V(i % 2 ? "leaf" : "leaf3")} /><ellipse cx="2" cy={r} rx={r * 0.72} ry={r} transform="rotate(-24)" fill={V(i % 2 ? "leaf2" : "leaf")} /></g>;
      })}
    </g>
  );
}

const LeafCorner = ({ className }) => (
  <svg viewBox="0 0 340 300" className={`absolute top-0 h-auto overflow-visible ${className}`} style={size(46, 66)}>
    <Sprig x={-20} y={12} turn={6} s={1.35} n={10} /><Sprig x={-14} y={-6} turn={72} s={1.2} n={9} /><Sprig x={-20} y={0} turn={38} s={1.1} n={8} />
    {[[52, 40, 15], [96, 62, 11], [40, 96, 12], [16, 22, 17]].map(([x, y, r]) => <g key={x} transform={`translate(${x} ${y})`}>{around(5).map((a) => <circle key={a} cy={-r * 0.6} r={r * 0.62} transform={`rotate(${a})`} fill={V("b")} />)}<circle r={r * 0.38} fill={V("gold")} /></g>)}
  </svg>
);

const Promise_ = ({ frame }) => {
  const band = (cx, d) => (<g fill="none"><path d={d} stroke={V("gold2")} strokeWidth="25" /><path d={d} stroke={V("gold")} strokeWidth="17" /><path d={d} stroke="#fff3cd" strokeWidth="4" opacity=".85" /></g>);
  const ring = (cx) => `M${cx - 104} 262A104 104 0 1 1 ${cx + 104} 262A104 104 0 1 1 ${cx - 104} 262Z`;
  const at = (cx, a) => `${cx + 104 * Math.cos((a * Math.PI) / 180)} ${262 - 104 * Math.sin((a * Math.PI) / 180)}`;
  return (
    <>
      {frame && <div className="absolute inset-3 @wide:inset-7 border border-[color:var(--s-gold2)] outline outline-1 -outline-offset-8 outline-[color:var(--s-gold)]" />}
      <Ground>
        <circle cx="800" cy="250" r="235" fill={V("glow")} opacity=".5" /><circle cx="800" cy="250" r="178" fill="#fff" opacity=".45" />
        <path d="M-3200 330C-1200 250 -200 300 400 330S1100 300 1500 322S3600 250 4800 330V480H-3200Z" fill={V("silk")} />
        {[-1, 1].map((m) => (
          <g key={m} transform={`translate(800 0) scale(${m} 1)`}>
            {range(9).map((i) => <Sprig key={i} x={150 + i * 210} y={388 - (i % 2) * 18} turn={-26 + (i % 3) * 9} s={1.35} n={9} />)}
            <Sprig x={96} y={384} turn={-52} s={1.05} n={7} />
          </g>
        ))}
        {band(734, ring(734))}{band(866, ring(866))}
        {band(734, `M${at(734, 72)}A104 104 0 0 1 ${at(734, 26)}`)}
        <g transform="translate(716 156) rotate(-10)">
          <path d="M-20 6L0 -4L20 6L12 14H-12Z" fill={V("gold2")} /><path d="M-40 -40L-22 -62H22L40 -40L0 8Z" fill="#eaf6fb" /><path d="M-40 -40H40L0 8Z" fill="#bfdfea" /><path d="M-15 -40H15L0 8Z" fill="#fff" /><path d="M-22 -62L-15 -40L0 -62L15 -40L22 -62Z" fill="#cfe8f0" />
        </g>
        {[[640, 74, 22], [806, 60, 15], [958, 118, 20], [600, 160, 12]].map(([x, y, r]) => <path key={x} d={spark(x, y, r)} fill={V("gold2")} />)}
        <path d="M-3200 366C-1000 330 0 380 560 372S1100 384 1700 366S3800 330 4800 372V480H-3200Z" fill={V("silk2")} /><path d="M-3200 398C-1000 372 200 412 800 396S2400 372 4800 402V480H-3200Z" fill={V("silk")} />
      </Ground>
      <LeafCorner className="left-0" /><LeafCorner className="right-0 -scale-x-100" />
    </>
  );
};

/* Birthday: balloons, bunting and a cake */

const PARTY = ["p1", "p2", "p3", "p4"];
export const Balloon = ({ x, y, r, tone, end = 430 }) => (
  <g>
    <path d={`M${x} ${y + r * 1.2}C${x - 16} ${y + r * 2} ${x + 18} ${(y + end) / 2 + r} ${x} ${end}`} fill="none" stroke={V("stone")} strokeWidth="2" opacity=".7" />
    <path d={`M${x} ${y - r * 1.12}C${x + r * 1.28} ${y - r * 1.12} ${x + r * 1.1} ${y + r * 0.5} ${x} ${y + r * 1.2}C${x - r * 1.1} ${y + r * 0.5} ${x - r * 1.28} ${y - r * 1.12} ${x} ${y - r * 1.12}Z`} fill={V(tone)} />
    <path d={`M${x + r * 0.42} ${y - r * 0.96}C${x + r * 1.24} ${y - r * 0.6} ${x + r * 0.92} ${y + r * 0.56} ${x} ${y + r * 1.2}C${x + r * 0.6} ${y + r * 0.4} ${x + r * 0.84} ${y - r * 0.4} ${x + r * 0.42} ${y - r * 0.96}Z`} fill="#000" opacity=".12" />
    <ellipse cx={x - r * 0.42} cy={y - r * 0.48} rx={r * 0.15} ry={r * 0.27} transform={`rotate(28 ${x - r * 0.42} ${y - r * 0.48})`} fill="#fff" opacity=".7" /><path d={`M${x - 6} ${y + r * 1.2 + 7}L${x} ${y + r * 1.17}L${x + 6} ${y + r * 1.2 + 7}Z`} fill={V(tone)} />
  </g>
);

const Balloons = () => {
  const tier = (y, w, h, tone, drip) => (
    <g key={y}>
      <path d={`M${800 - w / 2} ${y + h}V${y + 12}Q${800 - w / 2} ${y} ${800 - w / 2 + 12} ${y}H${800 + w / 2 - 12}Q${800 + w / 2} ${y} ${800 + w / 2} ${y + 12}V${y + h}Z`} fill={V(tone)} />
      <path d={`M${800 - w / 2} ${y + 22}V${y + 10}Q${800 - w / 2} ${y - 4} ${800 - w / 2 + 14} ${y - 4}H${800 + w / 2 - 14}Q${800 + w / 2} ${y - 4} ${800 + w / 2} ${y + 10}V${y + 22}${range(Math.round(w / 24)).map((i) => `q-4 ${i % 2 ? 12 : 22} -12 ${i % 2 ? 10 : 14}t-12 ${i % 2 ? -10 : -14}`).join("")}Z`} fill={V(drip)} />
      {range(Math.floor(w / 26)).map((i) => <circle key={i} cx={800 - w / 2 + 14 + i * 26} cy={y + h - 5} r="7" fill={V("stone")} />)}
    </g>
  );
  const left = [[646, 108, 38, "p2"], [562, 72, 44, "p1"], [600, 176, 34, "p4"], [506, 150, 42, "p3"]];
  const far = range(12).map((i) => [330 - i * 116 + (i % 2) * 24, [-60, 60, -170, -20, 90, -120][i % 6], 56 + (i % 3) * 9, PARTY[(i * 3) % 4]]);
  return (
    <>
      <Scatter n={150} draw={(i) => (i % 3 ? <rect width={i % 2 ? 11 : 7} height={i % 2 ? 6 : 14} rx="1.5" transform={`rotate(${i * 47})`} fill={V(PARTY[i % 4])} /> : <circle r="4.5" fill={V(PARTY[i % 4])} />)} />
      <Ground height="h-[clamp(80px,33%,400px)]">
        <circle cx="800" cy="245" r="225" fill={V("glow")} opacity=".2" />
        {[...far, ...left].map(([x, y, r, t]) => <Balloon key={x} x={x} y={y} r={r} tone={t} />)}
        {[...far, ...left].map(([x, y, r, t], i) => <Balloon key={x} x={1600 - x + (i % 2) * 10} y={y + (i % 2 ? 22 : -14)} r={r} tone={PARTY[(PARTY.indexOf(t) + 1) % 4]} />)}
        {range(5).map((i) => <g key={i} transform={`translate(${756 + i * 22} 128)`}><path d="M-4 0H4V38H-4Z" fill={V(PARTY[i % 4])} /><path d="M-4 10L4 4M-4 22L4 16M-4 34L4 28" stroke="#fff" strokeWidth="2.5" /><circle cy="-13" r="15" fill={V("glow")} opacity=".4" /><path d="M0 -28C8 -15 7 -5 0 -4C-7 -5 -8 -15 0 -28Z" fill={V("glow")} /></g>)}
        {tier(166, 124, 60, "p1", "stone")}{tier(226, 192, 66, "stone", "p2")}{tier(292, 264, 72, "p3", "stone")}
        <path d="M640 362H960L944 376H656Z" fill={V("gold")} />
        <path d="M-3200 376H4800V480H-3200Z" fill={V("near")} />
        <path d={`M-3200 376H4800V396${range(100).map(() => "q-20 34 -40 0t-40 0").join("")}Z`} fill={V("stone")} />{range(84).map((i) => <circle key={i} cx={-2560 + i * 80} cy="424" r="7" fill={V(PARTY[i % 4])} opacity=".8" />)}
      </Ground>
      <Top>
        {range(12).map((k) => (
          <g key={k} transform={`translate(${-1600 + k * 400} 0)`}>
            {range(7).map((i) => { const y = (u) => 12 + 74 * Math.sin((u / 400) * Math.PI), x = 14 + i * 54; return <path key={i} d={`M${x} ${y(x)}L${x + 46} ${y(x + 46)}L${x + 23} ${y(x + 23) + 62}Z`} fill={V(PARTY[(i + k) % 4])} />; })}
            <path d="M0 12Q200 160 400 12" fill="none" stroke={V("stone")} strokeWidth="5" />
          </g>
        ))}
      </Top>
    </>
  );
};

/* Baby shower: a sleepy bear on the moon */

const cloud = (x, y, s, fill, key) => <path key={key ?? x} transform={`translate(${x} ${y}) scale(${s})`} d="M-92 26C-124 26 -124 -14 -90 -14C-92 -48 -44 -58 -30 -34C-16 -72 44 -66 46 -28C76 -44 104 -18 92 4C116 8 112 26 92 26Z" fill={fill} />;

function HotAirBalloon({ x, y, s, tones }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-32 78L-14 122M32 78L14 122M-10 88L-6 122M10 88L6 122" stroke={V("gold2")} strokeWidth="2.5" />
      <path d="M0 -90C62 -90 92 -44 84 0C78 38 46 66 32 84H-32C-46 66 -78 38 -84 0C-92 -44 -62 -90 0 -90Z" fill={V(tones[0])} />
      <path d="M0 -90C30 -90 50 -44 46 0C44 38 26 66 18 84H-18C-26 66 -44 38 -46 0C-50 -44 -30 -90 0 -90Z" fill={V(tones[1])} /><path d="M0 -90C12 -90 20 -44 18 0C17 38 10 66 7 84H-7C-10 66 -17 38 -18 0C-20 -44 -12 -90 0 -90Z" fill={V(tones[0])} />
      <path d="M-34 80H34L30 92H-30Z" fill={V("gold")} /><path d="M-19 120H19L15 148H-15Z" fill={V("bear2")} /><path d="M-21 118H21V126H-21Z" fill={V("gold")} />
    </g>
  );
}

const Clouds = () => (
  <>
    <Scatter n={90} draw={(i) => <path d={spark(0, 0, 7 + (i % 3) * 4)} fill={V(i % 2 ? "gold" : "stone")} />} />
    {["left-[5%]", "right-[5%] -scale-x-100"].map((side) => (
      <svg key={side} viewBox="0 0 240 280" className={`absolute top-0 h-auto overflow-visible ${side}`} style={size(29, 42)}>
        {[[24, 170, "star"], [84, 92, "cloud"], [150, 62, "star"], [206, 122, "heart"]].map(([x, y, kind]) => (
          <g key={x}><path d={`M${x} 0V${y}`} stroke={V("gold2")} strokeWidth="1.6" />
            {kind === "star" && <path transform={`translate(${x} ${y + 16})`} d="M0 -22L6.5 -7L22 -6L10 5L14 21L0 12L-14 21L-10 5L-22 -6L-6.5 -7Z" fill={V("gold")} stroke={V("gold")} strokeWidth="5" strokeLinejoin="round" />}
            {kind === "cloud" && cloud(x, y + 18, 0.36, "#fff")}
            {kind === "heart" && <path transform={`translate(${x} ${y + 14})`} d="M0 20C-30 0 -20 -20 -8 -16Q-2 -14 0 -7Q2 -14 8 -16C20 -20 30 0 0 20Z" fill={V("a")} />}
          </g>
        ))}
      </svg>
    ))}
    <Ground>
      <HotAirBalloon x={130} y={-90} s={1.25} tones={["a", "stone"]} /><HotAirBalloon x={1500} y={-20} s={0.95} tones={["b", "stone"]} /><HotAirBalloon x={-330} y={30} s={0.8} tones={["b", "stone"]} /><HotAirBalloon x={1880} y={-150} s={1.1} tones={["a", "stone"]} />
      <circle cx="800" cy="200" r="250" fill={V("glow")} opacity=".45" />
      {range(30).map((i) => cloud(-1700 + i * 170, 300 + (i % 3) * 14, 1.5 + (i % 2) * 0.35, V("c2"), i))}
      {/* the moon, the bear and its blanket */}
      <path d="M632 96C590 260 690 372 812 372C920 372 1000 296 1006 176C960 254 890 286 812 272C716 256 650 196 632 96Z" fill={V("gold")} /><path d="M632 96C590 260 690 372 812 372C920 372 1000 296 1006 176C996 280 910 340 812 338C704 336 622 246 632 96Z" fill={V("gold2")} opacity=".45" />
      <g>
        <ellipse cx="850" cy="252" rx="92" ry="56" fill={V("bear")} /><circle cx="742" cy="152" r="21" fill={V("bear")} /><circle cx="742" cy="152" r="11" fill={V("bear3")} /><circle cx="826" cy="136" r="21" fill={V("bear")} /><circle cx="826" cy="136" r="11" fill={V("bear3")} />
        <circle cx="790" cy="192" r="60" fill={V("bear")} /><ellipse cx="786" cy="212" rx="29" ry="22" fill={V("bear3")} /><ellipse cx="785" cy="202" rx="9" ry="6.5" fill={V("bear2")} /><path d="M785 208V217M776 220Q785 227 794 219M748 190Q758 199 768 189M808 185Q818 194 828 182" fill="none" stroke={V("bear2")} strokeWidth="4" strokeLinecap="round" />
        <circle cx="752" cy="210" r="8" fill={V("a")} opacity=".7" /><circle cx="828" cy="203" r="8" fill={V("a")} opacity=".7" />
        <path d="M806 250C846 212 936 210 968 252C950 300 880 320 812 304C792 292 792 268 806 250Z" fill={V("a")} /><path d="M806 250C846 212 936 210 968 252L960 266C924 228 850 232 806 268C800 262 802 256 806 250Z" fill="#fff" />
        {[[850, 278], [886, 262], [922, 276], [880, 298]].map(([x, y]) => <path key={x} d={spark(x, y, 9)} fill="#fff" />)}
        <path d="M900 150h26l-26 30h26M944 104h19l-19 22h19" fill="none" stroke={V("mid")} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      {range(34).map((i) => cloud(-2000 + i * 165, 388 + (i % 2) * 14, 1.45 + (i % 3) * 0.2, i % 2 ? "#fff" : V("c1"), i))}
      <path d="M-3200 410H4800V480H-3200Z" fill="#fff" />
    </Ground>
  </>
);

/* Naming ceremony: a golden cradle with lotuses */

const FlowerStrings = ({ className }) => (
  <svg viewBox="0 0 220 420" className={`absolute top-0 h-auto overflow-visible ${className}`} style={size(26, 38)}>
    {[[16, 15], [58, 11], [100, 8], [142, 5], [184, 3]].map(([x, n], k) => (
      <g key={x}><path d={`M${x} 0V${n * 25}`} stroke={V("leaf2")} strokeWidth="2" />
        {range(n).map((i) => (i % 4 === 3 ? <path key={i} d={`M${x} ${i * 25}l-13 12l13 5l13 -5Z`} fill={V("leaf")} /> : <Marigold key={i} x={x} y={8 + i * 25} r={13} tone={(i + k) % 2 ? "a" : "c"} />))}
        <Lotus x={x} y={n * 25 + 18} s={0.42} />
      </g>
    ))}
  </svg>
);

const Cradle = ({ frame }) => (
  <>
    {frame && <div className="absolute inset-2.5 @wide:inset-6 rounded-t-[8rem] @wide:rounded-t-[16rem] border-2 border-[color:var(--s-gold)] outline outline-1 -outline-offset-[9px] outline-[color:var(--s-gold2)]" />}
    <Ground height="h-[clamp(80px,33%,400px)]">
      <circle cx="800" cy="220" r="270" fill={V("glow")} opacity=".55" />
      {around(32).map((a) => <path key={a} transform={`rotate(${a} 800 220)`} d="M800 -44L806 -10H794Z" fill={V("gold")} />)}
      <path d="M-3200 372H4800V480H-3200Z" fill={V("floor")} /><path d="M-3200 372H4800V380H-3200Z" fill={V("gold")} />
      {/* stand */}
      <path d="M640 380L668 74H684L664 380ZM960 380L932 74H916L936 380Z" fill={V("gold2")} /><path d="M640 380L668 74H674L648 380ZM960 380L932 74H926L952 380Z" fill={V("gold")} />
      <path d="M646 82C700 30 900 30 954 82L948 96C890 56 710 56 652 96Z" fill={V("gold")} /><path d="M652 96C710 56 890 56 948 96L944 102C890 66 710 66 656 102Z" fill={V("gold2")} />
      <Lotus x={800} y={42} s={0.95} />{[668, 932].map((x) => <circle key={x} cx={x + (x < 800 ? 0 : 0)} cy="68" r="13" fill={V("gold")} />)}
      {[[704, 72, 690], [896, 72, 910]].map(([x1, y1, x2]) => <path key={x1} d={`M${x1} ${y1}L${x2} 214`} stroke={V("gold2")} strokeWidth="7" strokeDasharray="9 5" />)}
      {/* cradle */}
      <path d="M700 214C716 168 762 166 780 214Z" fill="#fff" /><circle cx="746" cy="196" r="21" fill={V("skin")} /><path d="M726 190C732 170 760 170 766 190C754 182 738 182 726 190Z" fill={V("hair")} /><path d="M737 199q4 4 8 0M750 199q4 4 8 0M743 207q4 3 8 0" fill="none" stroke={V("hair")} strokeWidth="2" strokeLinecap="round" />
      <path d="M764 214C800 172 880 178 904 214Z" fill={V("b")} /><path d="M676 212H924C916 292 872 322 800 322S684 292 676 212Z" fill={V("gold")} /><path d="M676 212H924L921 230H679Z" fill={V("gold2")} />
      <path d="M690 250C730 272 870 272 910 250L906 266C864 286 736 286 694 266Z" fill={V("ruby")} />{range(9).map((i) => <circle key={i} cx={704 + i * 24} cy={248 - 0 + Math.sin((i / 8) * Math.PI) * 14} r="5" fill="#fff" />)}
      <Lotus x={800} y={312} s={0.6} />
      {/* brass lamps */}
      {[-1, 1].map((m) => range(6).map((k) => (
        <g key={`${m} ${k}`} transform={`translate(${800 + m * (246 + k * 270)} 0)`}>
          <path d="M-7 190H7V340H-7Z" fill={V("gold2")} /><path d="M-7 190H0V340H-7Z" fill={V("gold")} /><path d="M-40 372C-36 344 -14 340 0 338C14 340 36 344 40 372Z" fill={V("gold")} />{[218, 262, 306].map((y) => <ellipse key={y} cy={y} rx="15" ry="7" fill={V("gold")} />)}
          <path d="M-44 176Q0 194 44 176C38 204 18 208 0 208S-38 204 -44 176Z" fill={V("gold")} />
          {[-34, 0, 34].map((x) => <g key={x} transform={`translate(${x} ${x ? 176 : 180})`}><circle cy="-14" r="19" fill={V("glow")} opacity=".7" /><path d="M0 -34C9 -20 8 -8 0 -4C-8 -8 -9 -20 0 -34Z" fill={V("flame")} /></g>)}
        </g>
      )))}
      {range(25).filter((i) => Math.abs(i - 12) > 0).map((i) => <Lotus key={i} x={800 + (i - 12) * 135} y={398} s={i % 2 ? 0.95 : 0.7} />)}<Lotus x={800} y={404} s={1.05} />
    </Ground>
    <FlowerStrings className="left-0" /><FlowerStrings className="right-0 -scale-x-100" />
  </>
);

/* Housewarming: a doorway hung with marigolds and mango leaves */

const Pillar = ({ side }) => (
  <svg viewBox="0 0 70 900" preserveAspectRatio="none" className={`absolute inset-y-0 h-full w-[5%] @wide:w-[7%] ${side}`}>
    <path d="M0 0H56V900H0Z" fill={V("wood")} /><path d="M56 0H70V900H56Z" fill={V("wood2")} /><path d="M10 0H16V900H10ZM42 0H46V900H42Z" fill={V("gold")} opacity=".75" />
    {range(18).map((i) => <g key={i} transform={`translate(29 ${25 + i * 50})`}><path d="M0 -20L11 0L0 20L-11 0Z" fill={V("gold")} /><path d="M0 -9L5 0L0 9L-5 0Z" fill={V("ruby")} /></g>)}
  </svg>
);

const Doorway = () => {
  const petal = (r, n, len, w, fill) => range(n).map((i) => <path key={`${r} ${i}`} transform={`translate(800 404) rotate(${-90 + (i + 0.5) * (180 / n)})`} d={`M0 ${-r}C${w} ${-r - len * 0.4} ${w * 0.7} ${-r - len * 0.8} 0 ${-r - len}C${-w * 0.7} ${-r - len * 0.8} ${-w} ${-r - len * 0.4} 0 ${-r}Z`} fill={V(fill)} />);
  return (
    <>
      <Ground height="h-[clamp(75px,30%,380px)]">
        <circle cx="800" cy="235" r="225" fill={V("glow")} opacity=".14" /><circle cx="800" cy="235" r="160" fill={V("glow")} opacity=".2" />
        <path d="M-3200 336H4800V480H-3200Z" fill={V("floor")} /><path d="M-3200 336H4800V346H-3200Z" fill={V("gold")} />
        {/* rangoli, flattened as if on the floor */}
        <g transform="translate(0 246) scale(1 .4)">
          <path d="M360 404A440 440 0 0 1 1240 404Z" fill={V("ruby")} />{petal(330, 18, 92, 34, "a")}<path d="M470 404A330 330 0 0 1 1130 404Z" fill={V("stone")} />{petal(210, 14, 108, 40, "leaf")}<path d="M590 404A210 210 0 0 1 1010 404Z" fill={V("a2")} />
        </g>
        {/* kalash */}
        <path d="M728 392C728 414 872 414 872 392L858 378H742Z" fill={V("gold2")} /><path d="M752 244H848C840 262 846 268 866 284C900 316 884 388 800 388S700 316 734 284C754 268 760 262 752 244Z" fill={V("gold")} /><path d="M848 244C840 262 846 268 866 284C900 316 884 388 800 388C864 372 868 316 838 284C826 270 822 258 826 244Z" fill={V("gold2")} />
        <path d="M722 316Q800 344 878 316L880 332Q800 360 720 332Z" fill={V("ruby")} /><path d="M800 340v22M778 338l-8 20M822 338l8 20" stroke={V("stone")} strokeWidth="5" strokeLinecap="round" />
        {[-74, -48, -24, 0, 24, 48, 74].map((a) => <path key={a} transform={`translate(800 244) rotate(${a})`} d="M0 6C-20 -20 -16 -62 0 -92C16 -62 20 -20 0 6Z" fill={V(a % 48 ? "leaf2" : "leaf")} stroke={V("leaf3")} strokeWidth="1.5" />)}
        <path d="M758 226C756 186 780 158 800 140C820 158 844 186 842 226C830 246 770 246 758 226Z" fill={V("coco")} /><path d="M784 174L800 122L816 174Z" fill={V("coco")} /><path d="M784 226C776 200 784 178 797 156M816 226C824 200 816 178 803 156" fill="none" stroke={V("wood2")} strokeWidth="3" opacity=".6" /><circle cx="800" cy="204" r="8" fill={V("ruby")} />
        {range(9).map((i) => <Marigold key={i} x={748 + i * 13} y={246 + Math.sin((i / 8) * Math.PI) * 8} r={10} tone={i % 2 ? "a" : "c"} />)}
        {[-1, 1].map((m) => range(9).map((k) => <Diya key={`${m} ${k}`} x={800 + m * (176 + k * 168)} y={k % 2 ? 352 : 384} s={k % 2 ? 0.75 : 1} />))}
      </Ground>
      <Pillar side="left-0" /><Pillar side="right-0 -scale-x-100" />
      <Top className="h-[clamp(40px,14cqmin,125px)]">
        <path d="M-1600 0H3200V26H-1600Z" fill={V("wood")} /><path d="M-1600 24H3200V34H-1600Z" fill={V("gold")} />
        {range(60).map((i) => <path key={i} transform={`translate(${-1590 + i * 80} 34)`} d="M0 0C-20 24 -16 62 0 92C16 62 20 24 0 0Z" fill={V(i % 2 ? "leaf" : "leaf2")} stroke={V("leaf3")} strokeWidth="1.5" />)}
        {range(121).map((i) => <Marigold key={i} x={-1600 + i * 40} y={40 + (i % 4 === 2 ? 10 : i % 2 ? 6 : 0)} r={19} tone={i % 2 ? "a" : "c"} />)}
        {range(31).map((k) => range(4).map((i) => <Marigold key={`${k} ${i}`} x={-1550 + k * 160} y={74 + i * 27} r={14} tone={i % 2 ? "c" : "a"} />))}
      </Top>
    </>
  );
};

/* Anniversary: champagne and candlelight */

function Flute({ turn, x }) {
  return (
    <g transform={`translate(${x} 372) rotate(${turn}) scale(.86)`}>
      <path d="M-44 0Q0 -16 44 0Q0 12 -44 0Z" fill={V("glass")} opacity=".75" /><path d="M-4 -4V-116H4V-4Z" fill={V("glass")} opacity=".8" />
      <path d="M-40 -330C-46 -220 -34 -140 0 -114C34 -140 46 -220 40 -330Z" fill={V("glass")} opacity=".3" /><path d="M-42 -270C-42 -200 -30 -140 0 -119C30 -140 42 -200 42 -270Q0 -258 -42 -270Z" fill={V("wine")} /><path d="M-42 -270Q0 -258 42 -270Q0 -284 -42 -270Z" fill={V("glow")} />
      <path d="M-30 -318C-34 -230 -26 -170 -12 -146" fill="none" stroke="#fff" strokeWidth="5" opacity=".6" strokeLinecap="round" /><ellipse cy="-330" rx="40" ry="8" fill="none" stroke={V("glass")} strokeWidth="3" />
      {range(9).map((i) => <circle key={i} cx={((i * 37) % 44) - 22} cy={-150 - i * 13} r={2.5 + (i % 3)} fill="#fff8df" />)}
    </g>
  );
}

const Champagne = ({ frame }) => (
  <>
    <Scatter n={110} draw={(i) => <circle r={i % 5 ? 3 + (i % 4) * 2 : 15 + (i % 3) * 6} fill={V(i % 2 ? "gold" : "glow")} opacity={i % 5 ? 0.6 : 0.14} />} />
    {frame && <div className="absolute inset-3 @wide:inset-6 rounded-[2.5rem] border border-[color:var(--s-gold)] outline outline-1 -outline-offset-8 outline-[color:var(--s-gold2)]" />}
    {["left-[6%]", "right-[6%] -scale-x-100"].map((side) => (
      <svg key={side} viewBox="0 0 220 300" className={`absolute top-0 h-auto overflow-visible ${side}`} style={size(27, 40)}>
        {[[14, 11], [52, 9], [90, 7], [128, 5], [166, 4], [204, 2]].map(([x, n]) => (
          <g key={x}><path d={`M${x} 0V${n * 22}`} stroke={V("gold2")} strokeWidth="1.5" />{range(n).map((i) => <circle key={i} cx={x} cy={8 + i * 22} r={i % 3 ? 4.5 : 7.5} fill={V(i % 3 ? "gold" : "glass")} />)}<path d={`M${x} ${n * 22 - 4}l9 17l-9 19l-9 -19Z`} fill={V("glass")} /><path d={`M${x} ${n * 22 - 4}l9 17l-9 19Z`} fill={V("gold")} /></g>
        ))}
      </svg>
    ))}
    <Ground height="h-[clamp(85px,34%,410px)]">
      <circle cx="800" cy="230" r="222" fill={V("glow")} opacity=".12" /><circle cx="800" cy="205" r="150" fill={V("glow")} opacity=".18" />
      {around(18).map((a) => <path key={a} transform={`rotate(${a} 800 72)`} d={`M800 ${a % 40 ? 44 : 28}L803 16H797Z`} fill={V("glow")} opacity=".8" />)}
      <path d="M-3200 368H4800V480H-3200Z" fill={V("near")} /><path d="M-3200 368H4800V374H-3200Z" fill={V("gold2")} />
      {[-1, 1].map((m) => range(10).map((k) => {
        const h = [92, 150, 116, 180, 84][k % 5];
        return <g key={`${m} ${k}`} transform={`translate(${800 + m * (224 + k * 104)} 0)`}><circle cy={344 - h} r="62" fill={V("glow")} opacity=".16" /><path d={`M-19 ${372 - h}Q0 ${364 - h} 19 ${372 - h}V376H-19Z`} fill={V("candle")} /><path d={`M7 ${368 - h}L19 ${372 - h}V376H7Z`} fill={V("candle2")} /><path d={`M0 ${368 - h}v-10`} stroke={V("near")} strokeWidth="3" /><path d={`M0 ${320 - h}C12 ${338 - h} 11 ${354 - h} 0 ${358 - h}C-11 ${354 - h} -12 ${338 - h} 0 ${320 - h}Z`} fill={V("glow")} /><path d="M-32 374H32L24 384H-24Z" fill={V("gold")} /></g>;
      }))}
      <Flute x={726} turn={9} /><Flute x={874} turn={-9} />
      {[[800, 60, 24], [752, 34, 13], [852, 30, 15]].map(([x, y, r]) => <path key={x} d={spark(x, y, r)} fill="#fff3cd" />)}
      {range(26).map((i) => { const x = -900 + i * 136; return <g key={i} opacity=".95">{around(5).map((a) => <ellipse key={a} cx={x} cy={404} rx="17" ry="20" transform={`rotate(${a} ${x} 418)`} fill={V(i % 2 ? "a" : "b")} />)}<circle cx={x} cy="418" r="10" fill={V(i % 2 ? "a2" : "b2")} /></g>; })}
    </Ground>
  </>
);

/* Parties and festivals: lamps, fireworks and lights */

export const Firework = ({ x, y, r, tone, tone2 }) => (
  <g transform={`translate(${x} ${y})`}>
    {around(16).map((a, i) => <g key={a} transform={`rotate(${a})`}><path d={`M0 ${-r * 0.24}V${-r * (i % 2 ? 0.66 : 0.9)}`} stroke={V(i % 2 ? tone2 : tone)} strokeWidth={r * 0.035} strokeLinecap="round" /><circle cy={-r * (i % 2 ? 0.76 : 1)} r={r * 0.04} fill={V(i % 2 ? tone2 : tone)} /></g>)}
    <circle r={r * 0.09} fill={V("glow")} />
  </g>
);

const Festive = () => {
  const roof = (x, w, h, dome) => <g key={x}><path d={`M${x} ${360 - h}h${w}V380h${-w}Z`} fill={V("far")} />{dome && <path d={`M${x + w * 0.12} ${360 - h}C${x} ${320 - h} ${x + w * 0.4} ${316 - h} ${x + w / 2} ${290 - h}C${x + w * 0.6} ${316 - h} ${x + w} ${320 - h} ${x + w * 0.88} ${360 - h}Z`} fill={V("far")} />}{range(Math.floor(w / 34)).map((i) => <path key={i} d={`M${x + 12 + i * 34} ${392 - h}v-12a7 8 0 0 1 14 0v12Z`} fill={V("glow")} opacity={i % 3 ? 0.9 : 0.35} />)}</g>;
  return (
    <>
      <Scatter n={120} draw={(i) => <circle r={1 + (i % 3) * 0.7} fill={V("stone")} opacity=".7" />} />
      <svg viewBox="0 0 400 700" className="absolute left-0 top-[10%] @wide:top-[21%] h-auto w-36 overflow-visible" style={size(40, 50)}><Firework x={60} y={190} r={120} tone="gold" tone2="p1" /><Firework x={250} y={70} r={70} tone="p2" tone2="gold" /></svg>
      <svg viewBox="0 0 400 700" className="absolute right-0 top-[10%] @wide:top-[21%] h-auto w-36 overflow-visible" style={size(40, 50)}><Firework x={330} y={150} r={130} tone="p2" tone2="gold" /><Firework x={150} y={60} r={64} tone="p1" tone2="glow" /></svg>
      <Ground height="h-[clamp(75px,31%,390px)]">
        <circle cx="800" cy="300" r="255" fill={V("glow")} opacity=".16" />
        {range(22).map((i) => roof(-1500 + i * 210, 150 + (i % 3) * 22, 60 + ((i * 47) % 90), i % 2 === 0))}
        <path d="M-3200 322H4800V480H-3200Z" fill={V("mid")} /><path d="M-3200 322H4800V329H-3200Z" fill={V("gold")} /><path d="M-3200 372H4800V480H-3200Z" fill={V("near")} /><path d="M-3200 372H4800V378H-3200Z" fill={V("gold2")} />
        {range(31).filter((i) => Math.abs(i - 15) > 1).map((i) => <Diya key={i} x={800 + (i - 15) * 106} y={306} s={0.7} />)}
        {range(29).map((i) => <Diya key={i} x={800 + (i - 14) * 128 + 64} y={404} s={0.95} />)}
        <Diya x={800} y={312} s={2.5} />
      </Ground>
      <Top className="h-[clamp(44px,15cqmin,130px)]">
        {range(12).map((k) => (
          <g key={k} transform={`translate(${-1600 + k * 400} 0)`}>
            <path d="M0 0Q200 130 400 0" fill="none" stroke={V("gold2")} strokeWidth="4" />
            {range(7).map((i) => { const t = (i + 1) / 8, x = 400 * t, y = 260 * t * (1 - t); return i === 3 ? (
              <g key={i} transform={`translate(${x} ${y})`}><circle cy="44" r="52" fill={V("glow")} opacity=".22" /><path d="M-18 10H18L36 42L18 76H-18L-36 42Z" fill={V(k % 2 ? "p1" : "p2")} /><path d="M-8 10H8L15 42L8 76H-8L-15 42Z" fill={V("glow")} /><path d="M-20 6H20V13H-20ZM-20 74H20V81H-20Z" fill={V("gold")} />{[-14, 0, 14].map((q) => <path key={q} d={`M${q} 81v${q ? 26 : 36}`} stroke={V("gold")} strokeWidth="4" />)}</g>
            ) : <g key={i} transform={`translate(${x} ${y})`}><circle cy="12" r="19" fill={V("glow")} opacity=".25" /><path d="M0 2C11 12 9 24 0 26C-9 24 -11 12 0 2Z" fill={V(i % 2 ? "glow" : "p2")} /></g>; })}
          </g>
        ))}
      </Top>
    </>
  );
};

export const EVENT_SCENES = { promise: Promise_, balloons: Balloons, clouds: Clouds, cradle: Cradle, doorway: Doorway, champagne: Champagne, festive: Festive };

export const EVENT_ORNAMENTS = {
  promise: <g fill="none" stroke={V("gold2")} strokeWidth="4.5"><circle cx="101" cy="28" r="14" /><circle cx="119" cy="28" r="14" /><path d="M95 8L101 14L107 8L104 4H98Z" fill="#d6eef6" strokeWidth="1.5" /></g>,
  balloons: <>{[[88, 18, "p1"], [132, 18, "p3"], [110, 14, "p2"]].map(([x, y, t]) => <g key={x}><path d={`M${x} ${y + 14}Q${(x + 110) / 2} 36 110 46`} fill="none" stroke={V("gold2")} strokeWidth="1.5" /><ellipse cx={x} cy={y} rx="11" ry="13" fill={V(t)} /></g>)}</>,
  clouds: <><path d="M104 6A19 19 0 1 0 126 34A17 17 0 0 1 104 6Z" fill={V("gold2")} /><path d={spark(124, 14, 9)} fill={V("gold2")} /></>,
  cradle: <Lotus x={110} y={37} s={0.6} />,
  doorway: <>{[[86, 26, 9, "a"], [134, 26, 9, "a"], [110, 24, 15, "c"]].map(([x, y, r, t]) => <Marigold key={x} x={x} y={y} r={r} tone={t} />)}</>,
  champagne: <>{[[98, 12], [122, -12]].map(([x, a]) => <g key={x} transform={`translate(${x} 44) rotate(${a})`}><path d="M-7 -38C-8 -26 -6 -18 0 -15C6 -18 8 -26 7 -38Z" fill={V("wine")} /><path d="M0 -15V0M-7 0H7" stroke={V("gold2")} strokeWidth="2" /></g>)}</>,
  festive: <Diya x={110} y={36} s={0.5} />,
};
