import type { StoryGift } from "@/lib/storyConfig";

const gold = "#ffdb87";
const many = (n: number) => Array.from({ length: n }, (_, i) => i);

function Person({
  x,
  y,
  s = 1,
  robe = "#b94d42",
  veil = "#ffdb87",
}: {
  x: number;
  y: number;
  s?: number;
  robe?: string;
  veil?: string;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-9 0 Q-8 -40 0 -42 Q10 -40 13 0Z" fill={robe} />
      <path d="M-9 -1L-2 -37L-2 -4L12 -8L13 0Z" fill="#251e42" opacity=".26" />
      <path
        d="M-10 -32 Q-15 -54 1 -55 Q13 -54 10 -34 L16 -16 L4 -26 L2 -41Z"
        fill={veil}
      />
      <circle cy="-43" r="8" fill="#b86745" />
      <path d="M-9 -43Q-8 -59 7 -50L10 -42L3 -46L-9 -42" fill={veil} />
      <circle cx="-4" cy="-43" r="1" fill="#241a34" />
      <path d="M-8 -40Q-2 -33 6 -40Q5 -31 -3 -32Z" fill="#422537" />
      <path
        d="M4 -29L-4 -21L-10 -24"
        fill="none"
        stroke={veil}
        strokeWidth="4"
        strokeLinecap="round"
      />
    </g>
  );
}

function Caravan() {
  return (
    <g>
      {["#994436", "#1b6c75", "#643458"].map((robe, i) => (
        <g
          key={robe}
          transform={`translate(${13 + i * 126} ${505 - i * 13}) scale(${1 - i * 0.06})`}
        >
          <g data-rider={i}>
            <ellipse
              cx="65"
              cy="76"
              rx="47"
              ry="4"
              fill="#09162f"
              opacity=".5"
            />
            <path
              fill="#88412e"
              d="M42 29L30 71L36 73L55 40L85 35L106 68L110 64L97 26Z"
            />
            <path
              fill="#d4884c"
              d="M4 -8L14 -12L18 -20L21 -13Q25 -12 26 -4Q30 16 42 13Q52 -10 67 2Q77 8 91 7Q107 6 104 24L98 71L90 71L89 34Q73 42 53 34L54 74H46L42 33Q20 30 17 -2Q0 3 4 -8"
            />
            <circle cx="16" cy="-8" r="1.6" fill="#361c36" />
            <path
              d="M46 9L87 7L90 26L68 36L47 27Z"
              fill={robe}
              stroke={gold}
              strokeWidth="2"
            />
            <path
              d="M51 14L61 22L69 13L77 21L85 12M4 -4Q23 28 59 -12"
              stroke={gold}
              strokeWidth="1.6"
              fill="none"
            />
            <Person
              x={66}
              y={14}
              s={1.24}
              robe={robe}
              veil={i === 1 ? "#fff2bf" : "#f6b94f"}
            />
          </g>
        </g>
      ))}
    </g>
  );
}

function Town() {
  return (
    <g>
      {many(24).map((i) => {
        const y = 410 + (i % 3) * 24,
          x = 48 + ((i * 67) % 328),
          h = 32 + ((i * 27) % 62);
        return (
          <g key={i} transform={`translate(${x} ${y - h})`}>
            {i % 3 === 0 && <path d="M0 1Q16 -36 32 1Z" fill="#a86451" />}
            <path
              d={`M0 0h33v${h + 90}H0Z`}
              fill={["#71485a", "#a96554", "#563e59"][i % 3]}
            />
            <path d={`M33 0l12 6v${h + 90}l-12 -6Z`} fill="#41365a" />
            <path d="M0 0H34" stroke="#ffbd6d" strokeWidth="2" />
            <path d="M6 18V11q3 -6 6 0v7M21 18V11q3 -6 6 0v7" fill="#ffdf8c" />
          </g>
        );
      })}
    </g>
  );
}

function Manger() {
  return (
    <g>
      <path
        d="M105 527V375L210 310L315 375V527"
        fill="#482e49"
        stroke="#925137"
        strokeWidth="11"
      />
      <path
        d="M80 386L210 300L340 386"
        fill="none"
        stroke="#da9354"
        strokeWidth="14"
      />
      <g data-layer="newborn">
        <circle cx="210" cy="460" r="155" fill="url(#glow)" />
        <Person x={156} y={522} s={1.95} robe="#40819a" veil="#ffe6bb" />
        <Person x={266} y={522} s={2.3} robe="#904034" />
        <path
          d="M177 502L241 545M241 502L177 545"
          stroke="#b47640"
          strokeWidth="8"
        />
        <rect x="179" y="481" width="62" height="24" rx="12" fill="#fff1ca" />
        <circle cx="193" cy="489" r="10" fill="#d6915f" />
        <path d="M166 498H254L238 518H182Z" fill="#d99141" />
      </g>
    </g>
  );
}

export function Stage({
  gift,
  light,
}: {
  gift?: StoryGift | null;
  light: boolean;
}) {
  return (
    <svg
      aria-hidden="true"
      className="absolute inset-0 h-full w-full"
      viewBox="0 0 420 840"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id="sky" x2="0" y2="1">
          {[
            "#07152e",
            "#17406a",
            "#5582a0",
            "#ffba79",
            "#392e58",
            "#0b1120",
          ].map((color, i) => (
            <stop
              key={color}
              offset={[0, 0.23, 0.39, 0.52, 0.74, 1][i]}
              stopColor={color}
            />
          ))}
        </linearGradient>
        <linearGradient id="sand" x2="0" y2="1">
          <stop stopColor="#b26150" />
          <stop offset="1" stopColor="#281f43" />
        </linearGradient>
        <radialGradient id="glow">
          <stop stopColor="#fffbd4" />
          <stop offset=".26" stopColor="#ffd572" stopOpacity=".68" />
          <stop offset="1" stopColor="#ffac3a" stopOpacity="0" />
        </radialGradient>
        <pattern
          id="stars"
          width="420"
          height="520"
          patternUnits="userSpaceOnUse"
        >
          {many(light ? 36 : 119).map((i) => (
            <circle
              key={i}
              cx={(i * 293) % 420}
              cy={(i * i * 29 + 43 * i) % 519}
              r={i % 7 === 0 ? 1.5 : 0.75}
              opacity={0.3 + (i % 5) * 0.15}
              fill="#fff5c6"
            />
          ))}
        </pattern>
      </defs>
      <rect width="420" height="840" fill="url(#sky)" />
      <g data-layer="sky">
        <rect x="-120" y="-320" width="730" height="1200" fill="url(#stars)" />
      </g>
      <g data-layer="dawn">
        <circle cx="210" cy="362" r="440" fill="url(#glow)" />
      </g>
      <g data-layer="clouds" fill="#ffdfac" opacity=".35">
        {many(7).map((i) => (
          <path
            key={i}
            transform={`translate(${i % 2 ? -143 : 265} ${85 + i * 47}) scale(${1 + (i % 3) * 0.35})`}
            d="M0 0Q15 -11 68 -10Q104 -45 144 -13Q202 -16 242 0Z"
          />
        ))}
      </g>
      <g data-layer="star">
        <circle cx="210" cy="171" r="104" fill="url(#glow)" />
        <path
          d="M210 89L215 158L237 144L222 166L268 171L222 176L237 198L215 184L210 274L205 184L183 198L198 176L152 171L198 166L183 144L205 158Z"
          fill="#fff7cd"
        />
      </g>
      <g data-layer="mountains">
        <path
          fill="#675272"
          d="M-300 430L-40 299L96 416L182 362L264 417L393 282L585 413L780 318V880H-300Z"
        />
        <path
          fill="#9c6974"
          d="M-280 441L-40 299L-5 370L-109 442M393 282L361 369L386 357L318 417L260 420Z"
        />
        <path
          fill="#453c60"
          d="M-340 440Q-40 323 166 460Q346 359 760 446V900H-340Z"
        />
      </g>
      <g data-layer="town">
        <Town />
      </g>
      <g data-layer="ground">
        <path
          d="M-500 491Q-149 385 117 476T770 419V920H-500Z"
          fill="url(#sand)"
        />
        <path
          d="M-450 543Q-14 418 183 524Q382 626 790 436V920H-450Z"
          fill="#522f49"
        />
        <path d="M-480 523Q-172 661 144 565T790 534V920H-480Z" fill="#a85743" />
        <path d="M-480 535Q-172 666 144 570T790 545V920H-480Z" fill="#382844" />
      </g>
      <g data-layer="family">
        <Manger />
      </g>
      <g data-layer="road">
        <path
          d="M143 489h91v23h-91l-7 37h-7l4 -60l-20 -25l-20 3l11 -14l8 -21l4 20Z"
          fill="#987357"
        />
        <path
          d="M208 505L227 550M179 507L163 549"
          stroke="#987357"
          strokeWidth="8"
        />
        <Person x={179} y={490} s={1.8} robe="#397ba3" veil="#fff0cf" />
        <Person x={273} y={552} s={2.15} />
        <circle cx="249" cy="505" r="54" fill="url(#glow)" />
        <rect x="244" y="494" width="10" height="18" fill={gold} />
      </g>
      <g data-layer="sheep">
        <Person x={78} y={560} s={2} />
        <Person x={135} y={554} s={1.82} robe="#306c74" />
        {many(5).map((i) => (
          <g
            key={i}
            transform={`translate(${163 + i * 46} ${560 - (i % 2) * 24})`}
          >
            <path d="M-11 16V0H11V16" stroke="#221b32" strokeWidth="5" />
            <ellipse rx="22" ry="14" fill="#fff1cf" />
            <circle cx="16" cy="-6" r="9" fill="#392841" />
          </g>
        ))}
      </g>
      <g data-layer="caravan">
        <Caravan />
      </g>
      <g data-layer="choir">
        {(light ? [32, 282] : [32, 282, 69, 245]).map((x, i) => (
          <image
            key={x}
            href="/scenes/nativity/11b-angel-trumpet.svg"
            width="106"
            height="106"
            x={x}
            y={i < 2 ? 224 : 342}
            transform={
              i % 2 ? `translate(${2 * x + 106} 0) scale(-1 1)` : undefined
            }
          />
        ))}
        <text x="90" y="215" fill={gold} fontSize="26">
          ♫　♪　　　♫
        </text>
      </g>
      <g data-layer="angel">
        <circle cx="210" cy="275" r="176" fill="url(#glow)" />
        <image
          href="/scenes/nativity/11c-angel-praise.svg"
          x="117"
          y="176"
          width="186"
          height="186"
        />
      </g>
      <g data-layer="gifts">
        {[118, 206, 294].map((x, i) => (
          <g key={x}>
            <Person
              x={x}
              y={560}
              s={1.7}
              robe={["#914136", "#275d66", "#6e3657"][i]}
            />
            <rect
              x={x - 32}
              y="525"
              width="30"
              height="22"
              rx="4"
              fill={gold}
            />
            <path d={`M${x - 17} 525v22`} stroke="#af5435" strokeWidth="4" />
          </g>
        ))}
      </g>
      <g data-layer="people">
        {[80, 152, 277, 351].map((x) => (
          <Person key={x} x={x} y={530} s={1.75} robe="#376375" />
        ))}
        <Person x={212} y={549} s={2.7} robe="#fff2ce" veil="#934737" />
      </g>
      <g data-layer="shadow">
        <rect width="420" height="840" fill="#190f28" opacity=".76" />
        <path
          d="M228 0L168 338L251 445L142 840H0V0Z"
          fill="#571c35"
          opacity=".58"
        />
      </g>
      <g data-layer="cross">
        <circle cx="210" cy="369" r="210" fill="url(#glow)" />
        <path d="M210 248V566M118 336H302" stroke="#331727" strokeWidth="26" />
      </g>
      <g data-layer="tomb">
        <path
          d="M60 555L83 389L149 329L272 317L349 400L378 556Z"
          fill="#83615e"
        />
        <path d="M132 554V453a65 65 0 0 1 130 0V554Z" fill="#fff4c2" />
        <circle cx="196" cy="472" r="165" fill="url(#glow)" />
      </g>
      <g data-layer="stone">
        <circle
          cx="196"
          cy="475"
          r="92"
          fill="#47364a"
          stroke="#a77e69"
          strokeWidth="9"
        />
        <path
          d="M125 451L151 421L188 404L215 408M168 544L212 552L254 519M260 445L237 430L218 443"
          fill="none"
          stroke="#82606a"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <path
          d="M126 501L155 469L173 481L204 462L181 495L158 488Z"
          fill="#302339"
        />
      </g>
      <g data-layer="hands">
        <path
          d="M74 550Q33 417 81 398L114 468Q147 429 205 526L159 578ZM346 550Q387 417 339 398L306 468Q273 429 215 526L261 578Z"
          fill="#d58859"
        />
        <circle cx="210" cy="425" r="144" fill="url(#glow)" />
        <path
          d="M210 468C77 370 206 359 210 398C222 354 337 376 210 468"
          fill="#ba4240"
        />
      </g>
      <g data-layer="front">
        <path
          d="M-520 599Q-103 478 158 626Q403 523 930 580V1000H-520Z"
          fill="#111e39"
        />
        <path d="M-520 664Q-75 542 232 656T900 605V1000H-520Z" fill="#09152b" />
      </g>
      <g data-layer="letter" transform="rotate(-5 210 439)">
        <rect x="59" y="321" width="302" height="218" rx="9" fill="#fff1cc" />
        <path
          d="M59 535L210 397L361 535M59 328L210 464L361 328"
          fill="#f7d99e"
          stroke="#c39659"
          strokeWidth="2"
        />
        <circle
          cx="210"
          cy="454"
          r="28"
          fill="#a63433"
          stroke="#772434"
          strokeWidth="4"
        />
        <text x="210" y="464" textAnchor="middle" fill={gold} fontSize="32">
          ✦
        </text>
        <text
          x="210"
          y="368"
          textAnchor="middle"
          fill="#732d2e"
          fontFamily="Georgia"
          fontSize="21"
        >
          {gift?.senderName ? "With love" : "Merry Christmas"}
        </text>
      </g>
    </svg>
  );
}
