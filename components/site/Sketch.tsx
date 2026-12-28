import type { CSSProperties, ReactNode } from "react";
import type { Job } from "@/content/site";

/*
 * Pen drawings that stand on the page's line, so none of them has a ground of its own.
 * Strokes are listed in drawing order. "solid" shapes are filled with paper to hide what is behind them.
 */

type Stroke = { d: string; fine?: boolean; solid?: boolean };

const range = (count: number) => Array.from({ length: count }, (_, i) => i);
const box = (x: number, top: number, width: number, base: number) => `M${x} ${base}V${top}H${x + width}V${base}`;

/** A Gothic arch: straight sides up to the spring line, then two arcs meeting at a point. */
const arch = (x: number, half: number, spring: number, base: number) =>
  `M${x - half} ${base}V${spring}A${2 * half} ${2 * half} 0 0 1 ${x} ${spring - 1.732 * half}A${2 * half} ${2 * half} 0 0 1 ${x + half} ${spring}V${base}`;

const oval = (x: number, y: number, rx: number, ry = rx) =>
  `M${x - rx} ${y}a${rx} ${ry} 0 1 1 ${2 * rx} 0a${rx} ${ry} 0 1 1 ${-2 * rx} 0Z`;

/** Small windows as rows of short ticks. */
const windows = (x: number, y: number, columns: number, rows: number, dx = 7, dy = 11) =>
  range(rows)
    .flatMap((row) => range(columns).map((column) => `M${x + column * dx} ${y + row * dy}v4`))
    .join("");

function Strokes({ strokes, transform }: { strokes: Stroke[]; transform?: string }) {
  return (
    <g transform={transform}>
      {strokes.map(({ d, fine, solid }, index) => (
        <path
          key={index}
          d={d}
          pathLength={1}
          className={`ink ${fine ? "fine" : ""} ${solid ? "solid" : ""}`}
          style={{ transitionDelay: `${((index / strokes.length) * 1.5).toFixed(2)}s` }}
        />
      ))}
    </g>
  );
}

/* Duke Chapel: the left half, measured from the center line, then mirrored. */

const pinnacle = (x: number, half: number, base: number, shaft: number, tip: number) =>
  `M${x - half} ${base}V${shaft}H${x + half}V${base}M${x - half} ${shaft}L${x} ${tip}L${x + half} ${shaft}M${x} ${tip}V${tip - 8}`;

const chapelHalf: Stroke[] = [
  { d: "M-374 680V590H-214" },
  ...range(4).map((i) => ({ d: arch(-355 + i * 38, 12, 636, 680), fine: true })),
  { d: pinnacle(-374, 5, 590, 580, 554) },
  { d: "M-214 680V486H-198V680" },
  { d: pinnacle(-206, 8, 486, 474, 434) },
  { d: "M-198 508H-92M-198 496-92 444" },
  { d: arch(-145, 24, 590, 654) },
  { d: "M-145 654V552", fine: true },
  { d: "M-92 680V432L-84 420V300L-78 290V112" },
  { d: "M-62 680V432L-58 420V112" },
  { d: "M-92 432H-62M-84 300H-58" },
  { d: pinnacle(-68, 10, 112, 88, 32) },
  { d: arch(-28, 18, 184, 290) },
  { d: `M-28 290V153${range(6).map((i) => `M-46 ${190 + i * 17}h36`).join("")}`, fine: true },
  { d: arch(-38, 10, 366, 404), fine: true },
  { d: pinnacle(-26, 5, 104, 92, 60) },
];

const chapelCenter: Stroke[] = [
  { d: arch(0, 44, 640, 680) },
  { d: arch(0, 30, 642, 680) },
  { d: "M0 680V590", fine: true },
  { d: "M-62 556H62M-62 432H62" },
  { d: arch(0, 42, 516, 548) + "Z" },
  { d: "M0 548V443M-21 548V474M21 548V474", fine: true },
  { d: arch(0, 10, 366, 404), fine: true },
  { d: "M-58 300H58M-58 128H58M-58 104H58" },
];

function Chapel() {
  return (
    <g transform="translate(380 0)">
      <path d={`${arch(0, 42, 516, 548)}Z`} className="glass" />
      <Strokes strokes={chapelHalf} />
      <Strokes strokes={chapelHalf} transform="scale(-1 1)" />
      <Strokes strokes={chapelCenter} />
    </g>
  );
}

/* New York: skyline from back to front, then the bridge and its train. */

const skyline: Stroke[] = [
  // One World Trade Center
  { d: "M262 280V96L272 52H292L302 96V280", solid: true },
  { d: "M272 52 282 280 292 52M282 52V8", fine: true },
  { d: box(236, 176, 26, 280), solid: true },
  { d: box(302, 150, 26, 280), solid: true },
  { d: windows(309, 162, 3, 8), fine: true },
  // Empire State Building
  { d: "M364 280V186H371V122H378V88H385V74H391V62H401V74H407V88H414V122H421V186H428V280", solid: true },
  { d: "M396 62V24" },
  { d: "M385 280V96M396 280V84M407 280V96", fine: true },
  { d: box(328, 196, 36, 280), solid: true },
  { d: windows(336, 208, 4, 5), fine: true },
  // Chrysler Building
  { d: "M452 280V134C452 112 462 92 469 82 476 92 486 112 486 134V280", solid: true },
  { d: "M469 82V42" },
  { d: "M457 134c0-14 6-26 12-33 6 7 12 19 12 33M462 134c0-9 3-15 7-20 4 5 7 11 7 20M452 134h34M463 280V148M475 280V148", fine: true },
  { d: box(428, 206, 24, 280), solid: true },
  { d: "M500 280V150L526 126V280", solid: true },
  { d: `M506 160h20${range(9).map((i) => `M500 ${172 + i * 11}h26`).join("")}`, fine: true },
  { d: box(486, 214, 14, 280), solid: true },
  { d: box(526, 192, 32, 280), solid: true },
  { d: windows(534, 204, 3, 6, 8), fine: true },
  { d: "M536 192v-7h12v7M534 185l8-7 8 7Z" },
];

const cable = "M0 208Q34 196 58 142Q124 236 190 142Q208 190 262 224";
const bridge: Stroke[] = [
  { d: "M46 280V140H70V280M43 140H73M178 280V140H202V280M175 140H205", solid: true },
  { d: [58, 190].flatMap((x) => [arch(x - 5, 3, 168, 222), arch(x + 5, 3, 168, 222)]).join(""), fine: true },
  { d: "M0 226H262M0 233H262" },
  { d: cable },
  { d: "M12 226V203M24 226V195M36 226V182M82 226V171M94 226V181M106 226V187M118 226V189M130 226V189M142 226V187M154 226V181M166 226V171M214 226V188M226 226V203M238 226V213", fine: true },
];

function NewYork() {
  return (
    <>
      <Strokes strokes={skyline} />
      <Strokes strokes={bridge} />
      <clipPath id="bridge-deck">
        <path d="M0 200H262V232H0Z" />
      </clipPath>
      <g clipPath="url(#bridge-deck)">
        <path d="M0 217h21v8H0ZM24 217h21v8H24ZM48 217h21v8H48Z" className="train" />
      </g>
    </>
  );
}

/* San Jose: a sun behind the hills, City Hall with its glass rotunda, and palms. */

const hills: Stroke[] = [
  { d: "M0 280C22 226 74 168 116 160 150 154 168 176 206 172 262 166 300 132 356 136 440 142 524 196 560 280", solid: true },
  { d: "M116 160v-7M108 153h16M109 153a7 7 0 0 1 14 0" },
  { d: "M44 232C66 212 84 196 98 188M150 176c18 8 32 10 48 8M464 196c14 8 26 18 38 32", fine: true },
];

const cityHall: Stroke[] = [
  { d: "M352 280V44Q392 34 430 50V280", solid: true },
  { d: range(17).map((i) => `M352 ${58 + i * 13}q40-9 78 5`).join(""), fine: true },
  { d: "M345 280V40H352V280", solid: true },
  { d: "M430 280V214H486V280M430 222H486", solid: true },
  { d: windows(440, 234, 6, 3, 8, 14), fine: true },
  { d: "M150 280V226H226V280", solid: true },
  { d: "M150 236H226M165 280V236M180 280V236M195 280V236M210 280V236", fine: true },
  { d: "M222 280V180A56 56 0 0 1 334 180V280", solid: true },
  { d: "M222 180H334M222 212H334M222 246H334M229 152H327M246 132H310" },
  { d: "M278 280V124M250 280V180Q252 142 278 124M306 280V180Q304 142 278 124M236 280V180M320 280V180", fine: true },
];

function Palm({ x, height, lean }: { x: number; height: number; lean: number }) {
  const top = 280 - height;
  return (
    <>
      <Strokes
        strokes={[{ d: `M${x - 2} 280Q${x - 2} ${top + height / 2} ${x + lean - 1.5} ${top}M${x + 2.5} 280Q${x + 2.5} ${top + height / 2} ${x + lean + 1.5} ${top}` }]}
      />
      <g className="palm" style={{ transformOrigin: `${x + lean}px ${top}px`, animationDelay: `${x * -0.011}s` }}>
        <Strokes
          transform={`translate(${x + lean} ${top})`}
          strokes={[
            { d: "M0 0Q-13-13-28-1M0 0Q13-13 28-1M0 0Q-17-4-25 15M0 0Q17-4 25 15M0 0Q-7-18-19-19M0 0Q7-18 19-19M0 0Q-9 5-12 20M0 0Q9 5 12 20M0 0Q1-12-3-22" },
          ]}
        />
      </g>
    </>
  );
}

function SanJose() {
  return (
    <>
      <circle cx="206" cy="150" r="30" className="sun" />
      <Strokes strokes={hills} />
      <Strokes strokes={cityHall} />
      <Palm x={62} height={122} lean={7} />
      <Palm x={106} height={88} lean={-5} />
      <Palm x={518} height={112} lean={-6} />
    </>
  );
}

/* The desk: Brandon's own MacBook from behind, with a lamp on two books and a mug. */

const lamp: Stroke[] = [
  { d: "M306 262V250H370V262ZM312 250V239H364V250Z", solid: true },
  { d: "M314 250V262M319 250V262M356 239V250M352 239V250", fine: true },
  { d: "M322 239V236Q322 232 328 232H348Q354 232 354 236V239Z", solid: true },
  { d: "M336 232 352 146M340 232 356 146M351 143 308 62M355 141 312 60" },
  { d: oval(354, 143, 5), solid: true },
];

const lid = "M20 82H252Q262 82 262 92V252H10V92Q10 82 20 82Z";
const base = "M4 252H268V255Q268 260 260 260H12Q4 260 4 255Z";
/** The lid seen edge on, once it is shut. */
const shut = "M8 252V249Q8 246 11 246H261Q264 246 264 249V252Z";
const body: Stroke[] = [
  { d: base },
  { d: "M20 260v2h16v-2M236 260v2h16v-2M108 252q2 3 6 3h44q4 0 6-3", fine: true },
];
const cover: Stroke[] = [
  { d: lid },
  // The apple
  {
    d: "M137 146C133 143 124 143 122 153 120 164 128 174 133 173 136 172 138 172 141 173 146 174 151 166 152 162 146 159 146 151 151 148 147 142 141 143 137 146ZM137 142C137 137 140 134 144 133 144 138 141 142 137 142Z",
  },
];

const bear: Stroke[] = [
  { d: oval(-13, -58, 6.5) + oval(13, -58, 6.5), solid: true },
  { d: oval(-13, -58, 3) + oval(13, -58, 3), fine: true },
  { d: oval(-29, -11, 4.5) + oval(29, -11, 4.5), solid: true },
  { d: "M-11-34C-19-31-28-24-33-15L-25-7Q-21-12-17-15V-3H17V-15Q21-12 25-7L33-15C28-24 19-31 11-34Z", solid: true },
  { d: oval(0, -46, 18, 15.5), solid: true },
  { d: oval(0, -39, 7.5, 5.5) + "M0-40v3M-3-36q3 3 6 0M-4-61Q-8-56-7-50M4-61Q8-56 7-50", fine: true },
  { d: oval(-22, -6, 8.5, 7.5) + oval(22, -6, 8.5, 7.5), solid: true },
];

const sweater = "M-11-34C-19-31-28-24-33-15L-25-7Q-21-12-17-15V-3H17V-15Q21-12 25-7L33-15C28-24 19-31 11-34Z";

/** A seated teddy in a college sweater. */
function Bear({ x, school }: { x: number; school: string }) {
  return (
    <g transform={`translate(${x} 247)`}>
      <Strokes strokes={bear.slice(0, 4)} />
      <path d={sweater} className="dark" />
      <text y={-11.5} className="sticker-text" fontSize={10} fontWeight={700}>
        {school}
      </text>
      <Strokes strokes={bear.slice(4)} />
      <path
        d={[
          oval(-7, -46, 1.6),
          oval(7, -46, 1.6),
          oval(0, -41.5, 2.6, 1.7),
          ...[-22, 22].flatMap((foot) => [
            oval(foot, -4, 3, 2.3),
            oval(foot - 4, -8, 1.2),
            oval(foot, -9.5, 1.2),
            oval(foot + 4, -8, 1.2),
          ]),
        ].join("")}
        className="dark"
      />
    </g>
  );
}

/** The confetti on the class sticker. */
const confetti = [[-12, -36], [-7, -36], [-12, -31], [0, -38], [5, -33], [-10, 25], [-1, 30], [4, 25], [9, 25], [15, 29]]
  .map(([x, y]) => `M${x} ${y}h3.4v3.4h-3.4Z`)
  .join("");

function Desk() {
  return (
    <>
      <Strokes strokes={lamp} />
      <path d={base} className="silver" />
      <g className="lid">
        <path d={lid} className="silver" />
      </g>
      {/* Lamplight falls on the lid, under the stickers and the ink. */}
      <linearGradient id="lamplight" gradientUnits="userSpaceOnUse" x1="294" y1="62" x2="92" y2="222">
        <stop offset="0" stopColor="#ffd98a" stopOpacity="0.95" />
        <stop offset="0.55" stopColor="#ffe7b3" stopOpacity="0.7" />
        <stop offset="1" stopColor="#fff3d6" stopOpacity="0" />
      </linearGradient>
      <g className="lamplight">
        <path d="M278 46 10 150V252H262L310 78Z" fill="url(#lamplight)" className="beam" />
      </g>
      <g transform="translate(304 52) rotate(45)">
        <path d="M-8-14H8L23 14H-23Z" className="glass" />
        <Strokes strokes={[{ d: "M-8-14H8L23 14H-23ZM-5-14V-19H5V-14M-7 14A7 6 0 0 0 7 14" }]} />
      </g>
      <Strokes strokes={body} />
      <g className="lid-shut">
        <path d={shut} className="silver" />
        <Strokes strokes={[{ d: shut }]} />
      </g>
      <g className="lid">
        <Strokes strokes={cover} />
        <g transform="translate(71 135) rotate(-26)">
          <Strokes strokes={[{ d: oval(0, 0, 55, 43), solid: true }]} />
          <path d={oval(0, 0, 55, 43)} className="dark" />
          <path d={confetti} className="light" />
          <text y={6} className="sticker-text duke" fontSize={41} fontWeight={500}>
            Duke
          </text>
          <text y={18} className="sticker-text" fontSize={9.6} fontWeight={700}>
            CLASS OF 2028
          </text>
        </g>
        <Bear x={117} school="DUKE" />
        <Bear x={190} school="NYU" />
      </g>
      <Strokes
        strokes={[
          { d: "M298 241h3q6 0 6 6t-6 6h-3" },
          { d: "M276 236H298V257Q298 262 293 262H281Q276 262 276 257Z", solid: true },
        ]}
      />
      <g className="steam">
        <Strokes strokes={[{ d: "M283 229q-4-5 0-10t0-10M291 229q-4-5 0-10t0-10", fine: true }]} />
      </g>
    </>
  );
}

type Subject = Job["id"] | "desk";

const sketches: Record<Subject, { width: number; height: number; tall: number; art: ReactNode }> = {
  duke: { width: 760, height: 680, tall: 430, art: <Chapel /> },
  kalshi: { width: 562, height: 280, tall: 310, art: <NewYork /> },
  paypal: { width: 560, height: 280, tall: 310, art: <SanJose /> },
  desk: { width: 374, height: 262, tall: 262, art: <Desk /> },
};

/** The line draws itself in when the pen arrives (see InkLine). */
export function Sketch({ of, label }: { of: Subject; label: string }) {
  const { width, height, tall, art } = sketches[of];
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="sketch"
      role="img"
      aria-label={label}
      style={{ "--tall": tall, "--ratio": width / height, "--unit": height / tall } as CSSProperties}
    >
      {art}
    </svg>
  );
}
