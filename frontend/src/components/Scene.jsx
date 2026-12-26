// The drawn wedding scene used on the home page and on invitations without a photo.
// Colours come from --s-* variables, so one drawing suits every theme (see lib/themes.js).
const V = (name) => `var(--s-${name})`;

export function Flower({ x = 0, y = 0, r = 10, tone = "a" }) {
  const light = V(tone), deep = V(`${tone}2`);
  const ring = (radius, width) => ({ r: radius, fill: "none", strokeWidth: width, strokeLinecap: "round" });
  return (
    <g transform={`translate(${x} ${y}) scale(${r / 10})`}>
      <circle r="7" fill={deep} />
      <circle {...ring(6.6, 5.6)} stroke={deep} strokeDasharray="0 5.18" />
      <circle {...ring(4.2, 4.2)} stroke={light} strokeDasharray="0 4.4" />
      <circle r="2.6" fill={light} />
      <circle r="1.3" fill={deep} />
    </g>
  );
}

const Leaf = ({ x, y, turn = 0, size = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`}>
    <path d="M0 0C10 -13 27 -15 40 -4C29 9 12 11 0 0Z" fill={V("leaf")} />
    <path d="M0 0C12 -3 26 -5 40 -4C29 9 12 11 0 0Z" fill={V("leaf2")} />
  </g>
);

// Flowers strung along a curve between two points.
function swag(x1, y1, x2, y2, drop, gap = 15) {
  const n = Math.round(Math.hypot(x2 - x1, y2 - y1 + drop) / gap);
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    return [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t + drop * 4 * t * (1 - t)];
  });
}
const Strand = ({ points, r = 10, every = 5 }) => points.map(([x, y], i) => (
  <Flower key={i} x={x} y={y} r={r} tone={i % every === Math.floor(every / 2) ? "b" : "a"} />
));

const range = (n) => Array.from({ length: n }, (_, i) => i);

// Garlands along the top edge. Drawn for 1600 wide and centred, so phones see the middle.
function Garlands() {
  return (
    <svg aria-hidden="true" viewBox="0 0 1600 330" preserveAspectRatio="xMidYMin slice" className="absolute inset-x-0 top-0 w-full h-[clamp(100px,22%,240px)] overflow-visible">
      {range(9).map((i) => <Strand key={i} points={swag(i * 200 - 100, -8, i * 200 + 100, -8, 74)} r={10} />)}
      {range(10).map((i) => {
        const x = i * 200 - 100, long = i % 2 ? 6 : 10;
        return (
          <g key={i}>
            <Strand points={range(long).map((k) => [x, k * 15])} r={8.5} every={4} />
            <path d={`M${x} ${long * 15 - 8}v14`} stroke={V("a2")} strokeWidth="2" />
            <path d={`M${x - 8} ${long * 15 + 17}C${x - 8} ${long * 15 + 2} ${x + 8} ${long * 15 + 2} ${x + 8} ${long * 15 + 17}Z`} fill={V("gold")} />
            <circle cx={x} cy={long * 15 + 19} r="3" fill={V("gold2")} />
          </g>
        );
      })}
    </svg>
  );
}

const Dome = ({ x, y, w, fill }) => (
  <path fill={fill} d={`M${x - w / 2} ${y}v${-w * 0.35}c${-w * 0.16} ${-w * 0.36} ${w * 0.3} ${-w * 0.52} ${w / 2} ${-w * 0.86}c${w * 0.2} ${w * 0.34} ${w * 0.66} ${w * 0.5} ${w / 2} ${w * 0.86}v${w * 0.35}Z`} />
);

const Diya = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cy="-26" r="34" fill={V("glow")} opacity=".22" />
    <circle cy="-24" r="19" fill={V("glow")} opacity=".35" />
    <path d="M0 -46C11 -31 10 -18 0 -14C-10 -18 -11 -31 0 -46Z" fill={V("glow")} />
    <path d="M0 -33C5 -26 5 -19 0 -16C-5 -19 -5 -26 0 -33Z" fill="#fff" />
    <path d="M-32 -15Q0 -7 32 -15C29 9 12 15 0 15S-29 9 -32 -15Z" fill={V("gold")} />
    <path d="M4 -10Q19 -11 32 -15C29 9 12 15 0 15Q12 6 4 -10Z" fill={V("gold2")} />
  </g>
);

// Distant palace, then two banks of flowers and lamps along the bottom edge.
function Ground() {
  const bank = range(58).map((i) => [i * 28 + 4, 372 - Math.abs(i - 28.5) * 3.6 + ((i * 37) % 17), 15 + ((i * 7) % 5) * 1.8]);
  return (
    <svg aria-hidden="true" viewBox="0 0 1600 430" preserveAspectRatio="xMidYMax slice" className="absolute inset-x-0 bottom-0 w-full h-[clamp(90px,42%,430px)] overflow-visible">
      <g fill={V("far")}>
        <path d="M0 270H1600V430H0Z" />
        {[[120, 90], [330, 150], [560, 84], [800, 190], [1040, 84], [1270, 150], [1480, 90]].map(([x, w]) => (
          <g key={x}><Dome x={x} y={236} w={w} fill={V("far")} /><path d={`M${x - w / 2 - 8} 232h${w + 16}v50h${-w - 16}Z`} /></g>
        ))}
        {[225, 445, 680, 920, 1155, 1375].map((x) => <g key={x}><Dome x={x} y={166} w={24} fill={V("far")} /><path d={`M${x - 9} 160h18v120h-18Z`} /></g>)}
      </g>
      <path d="M0 316C250 270 480 344 800 326S1370 262 1600 312V430H0Z" fill={V("mid")} />
      <path d="M0 330C240 330 460 388 800 384S1360 330 1600 326V430H0Z" fill={V("near")} />
      {range(30).map((i) => <Leaf key={i} x={i * 56} y={362 - Math.abs(i - 14.5) * 6.6} turn={i % 2 ? -48 : -128} size={1.15} />)}
      {[[250, 366], [520, 394], [1080, 394], [1350, 366]].map(([x, y]) => <Diya key={x} x={x} y={y - 50} s={1} />)}
      {bank.map(([x, y, r], i) => <Flower key={i} x={x} y={y + 12} r={r} tone={i % 3 === 1 ? "b" : "a"} />)}
      {bank.map(([x, y, r], i) => <Flower key={i} x={x + 14} y={y + 42} r={r * 1.12} tone={i % 4 === 2 ? "a" : "b"} />)}
    </svg>
  );
}

// A flower-covered wedding canopy with a swing.
export function Mandap({ className = "" }) {
  const pillar = (x, w, back) => (
    <g key={x}>
      <path d={`M${x} 190h${w}v430h${-w}Z`} fill={V(back ? "stone2" : "stone")} />
      {!back && <path d={`M${x + w * 0.62} 190h${w * 0.38}v430h${-w * 0.38}Z`} fill={V("stone2")} />}
      <path d={`M${x - 8} 604h${w + 16}v22h${-w - 16}Z`} fill={V(back ? "stone2" : "stone")} />
      <path d={`M${x - 7} 196h${w + 14}v14h${-w - 14}Z`} fill={V("gold")} />
    </g>
  );
  return (
    <svg aria-hidden="true" viewBox="0 0 640 690" className={className}>
      <ellipse cx="320" cy="668" rx="312" ry="18" fill={V("near")} opacity=".55" />
      {/* inside, with curtains */}
      <path d="M96 180H544V620H96Z" fill={V("inside")} />
      <circle cx="320" cy="380" r="170" fill={V("drape2")} opacity=".45" />
      {pillar(150, 20, true)}{pillar(470, 20, true)}
      <path d="M100 190H262C246 330 190 420 104 452Z" fill={V("drape")} /><path d="M100 190H200C190 320 160 410 104 452Z" fill={V("drape2")} />
      <path d="M540 190H378C394 330 450 420 536 452Z" fill={V("drape")} /><path d="M540 190H440C450 320 480 410 536 452Z" fill={V("drape2")} />
      <path d="M104 446C128 500 124 560 112 616H100V446ZM536 446C512 500 516 560 528 616H540V446Z" fill={V("drape")} />
      {/* swing */}
      <path d="M212 190V508M428 190V508" stroke={V("gold")} strokeWidth="4" />
      <Strand points={range(22).map((k) => [212, 206 + k * 13.6])} r={7} every={4} />
      <Strand points={range(22).map((k) => [428, 206 + k * 13.6])} r={7} every={4} />
      <path d="M214 500V452C214 412 262 404 320 404S426 412 426 452V500Z" fill={V("drape")} />
      <path d="M232 500V458C232 428 270 421 320 421S408 428 408 458V500Z" fill={V("drape2")} />
      <path d="M200 494H440V514H200Z" fill={V("gold")} /><path d="M200 508H440V522H200Z" fill={V("gold2")} />
      <path d="M244 494L250 446Q274 438 298 446L304 494Z" fill={V("b")} /><path d="M282 443Q292 443 298 446L304 494H286Z" fill={V("b2")} />
      <path d="M336 494L342 446Q366 438 390 446L396 494Z" fill={V("a")} /><path d="M374 443Q384 443 390 446L396 494H378Z" fill={V("a2")} />
      {/* steps */}
      <path d="M64 616H576V640H64Z" fill={V("stone")} /><path d="M64 632H576V640H64Z" fill={V("stone2")} />
      <path d="M34 640H606V668H34Z" fill={V("stone")} /><path d="M34 658H606V668H34Z" fill={V("stone2")} />
      {pillar(84, 34)}{pillar(522, 34)}
      {/* roof */}
      <path d="M130 152C126 84 236 96 320 14C404 96 514 84 510 152Z" fill={V("drape")} />
      <path d="M320 14C404 96 514 84 510 152H392C404 104 366 66 320 14Z" fill={V("drape2")} />
      <path d="M320 14C300 70 262 96 250 152H282C288 100 312 72 320 14Z" fill={V("gold")} opacity=".7" />
      <path d="M60 148H580L566 194H74Z" fill={V("stone")} /><path d="M66 172H573L566 194H74Z" fill={V("stone2")} />
      <path d="M320 -2l7 16-7 12-7-12Z" fill={V("gold")} />
      <Strand points={swag(70, 156, 570, 156, 0)} r={11} every={3} />
      {range(5).map((i) => <Strand key={i} points={swag(100 + i * 88, 196, 188 + i * 88, 196, 40, 13)} r={8} />)}
      {/* flowers climbing the pillars */}
      {[101, 539].map((x) => (
        <g key={x}>
          {range(13).map((k) => <Leaf key={k} x={x} y={214 + k * 31} turn={k % 2 ? -28 : -152} size={0.72} />)}
          {range(27).map((k) => <Flower key={k} x={x + Math.sin(k * 0.95) * 12} y={204 + k * 15} r={10 + ((k * 5) % 4)} tone={k % 3 ? "a" : "b"} />)}
        </g>
      ))}
      {[[74, 0], [566, 0]].map(([cx]) => range(15).map((k) => (
        <Flower key={cx + "-" + k} x={cx + ((k * 57) % 92) - 46} y={644 - ((k * 23) % 46)} r={13 + (k % 4) * 2} tone={k % 3 ? "b" : "a"} />
      )))}
      <Diya x={196} y={630} s={0.8} /><Diya x={444} y={630} s={0.8} />
    </svg>
  );
}

// Fills its parent, which must be positioned.
export default function Scene({ colors, className = "", children }) {
  return (
    <div aria-hidden="true" data-testid="scene" className={`absolute inset-0 overflow-hidden ${className}`}
      style={{ ...colors, background: "linear-gradient(var(--s-sky), var(--s-sky2) 64%, var(--s-sky3))" }}>
      <Garlands />
      <Ground />
      {children}
    </div>
  );
}

// A small floral divider for headings.
export function Sprig({ className = "" }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 150 36" className={`h-9 w-[150px] ${className}`}>
      <path d="M4 18H52M98 18H146" stroke={V("a2")} strokeWidth="1.5" />
      <Leaf x={62} y={19} turn={184} size={0.72} /><Leaf x={88} y={19} turn={-4} size={0.72} />
      <Flower x={58} y={18} r={8} tone="b" /><Flower x={92} y={18} r={8} tone="b" /><Flower x={75} y={18} r={13} />
    </svg>
  );
}
