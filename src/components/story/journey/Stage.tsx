import type { StoryGift } from "@/lib/storyConfig";

const gold = "#ffdb87";
const many = (n: number) => Array.from({ length: n }, (_, i) => i);

const ASSET = (file: string) => `/scenes/journey-drafts/${file}`;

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
      className="pointer-events-none select-none absolute inset-0 h-full w-full overflow-visible"
      style={{ WebkitTouchCallout: "none", WebkitUserSelect: "none" }}
      viewBox="0 0 420 840"
      preserveAspectRatio="xMidYMid meet"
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

      <rect x="-200" y="-200" width="820" height="1240" fill="url(#sky)" />

      <g data-layer="sky">
        <image
          href={ASSET("nativity-sky-midnight.svg")}
          x="-200"
          y="-200"
          width="820"
          height="1240"
          preserveAspectRatio="xMidYMid slice"
        />
        <rect
          x="-200"
          y="-320"
          width="820"
          height="1240"
          fill="url(#stars)"
          opacity="0.6"
        />
      </g>

      <g data-layer="constellations">
        <image
          href={ASSET("nativity-constellations-overlay.svg")}
          x="0"
          y="0"
          width="420"
          height="467"
        />
      </g>

      <g data-layer="twilight">
        <image
          href={ASSET("visit-sky-twilight.svg")}
          x="-200"
          y="-200"
          width="820"
          height="1240"
          preserveAspectRatio="xMidYMid slice"
        />
      </g>

      <g data-layer="dawn">
        <circle cx="210" cy="362" r="440" fill="url(#glow)" />
      </g>

      <g data-layer="sunrise">
        <image
          href={ASSET("gospel-sunrise-glow.svg")}
          x="-200"
          y="-200"
          width="820"
          height="1240"
          preserveAspectRatio="xMidYMid slice"
        />
      </g>

      <g data-layer="heavenly">
        <image
          href={ASSET("nativity-glow-heavenly.svg")}
          x="0"
          y="36"
          width="420"
          height="467"
        />
      </g>

      <g data-layer="clouds" opacity="0.35">
        <image
          href={ASSET("nativity-clouds-drift.svg")}
          x="-510"
          y="38"
          width="1440"
          height="400"
        />
      </g>

      <g data-layer="star">
        <g data-ambient="true" data-ambient-kind="star">
          <image
            href={ASSET("nativity-star-bethlehem.svg")}
            x="117"
            y="72"
            width="186"
            height="217"
          />
        </g>
      </g>

      <g data-layer="mountains">
        <image
          href={ASSET("nativity-hills-panoramic.svg")}
          x="-510"
          y="0"
          width="1440"
          height="853"
        />
      </g>

      <g data-layer="town">
        <image
          href={ASSET("nativity-village-bethlehem.svg")}
          x="0"
          y="340"
          width="420"
          height="202"
          data-ambient="true"
          data-ambient-kind="town"
        />
      </g>

      <g data-layer="ground">
        <path
          d="M-500 500Q-149 415 117 492T770 442V960H-500Z"
          fill="url(#sand)"
          opacity="0.72"
        />
      </g>

      <g data-layer="starlight">
        <image
          href={ASSET("nativity-glow-starlight.svg")}
          x="-40"
          y="-60"
          width="500"
          height="960"
        />
      </g>

      <g data-layer="water">
        <image
          href={ASSET("gospel-water-reflections.svg")}
          x="-80"
          y="446"
          width="580"
          height="301"
          preserveAspectRatio="xMidYMid slice"
        />
      </g>

      <g data-layer="villagers">
        <image
          href={ASSET("nativity-villagers-group.svg")}
          x="67"
          y="388"
          width="286"
          height="170"
          data-ambient="true"
        />
      </g>

      <g data-layer="fire">
        <image
          href={ASSET("nativity-campfire-glow.svg")}
          x="168"
          y="438"
          width="118"
          height="111"
          data-ambient="true"
        />
      </g>

      <g data-layer="family">
        <image
          href={ASSET("nativity-stable-arch.svg")}
          x="25"
          y="255"
          width="370"
          height="320"
        />
        <g data-layer="shepherds-manger">
          <image
            href={ASSET("nativity-shepherd-praise.svg")}
            x="4"
            y="406"
            width="112"
            height="136"
          />
          <image
            href={ASSET("nativity-lamb-standing.svg")}
            x="-8"
            y="504"
            width="64"
            height="58"
            data-ambient="true"
          />
          <image
            href={ASSET("nativity-lamb-standing.svg")}
            x="358"
            y="504"
            width="62"
            height="56"
            data-ambient="true"
          />
        </g>
        <g data-layer="newborn">
          <image
            href={ASSET("nativity-glow-manger.svg")}
            x="67"
            y="310"
            width="286"
            height="286"
          />
          <image
            href={ASSET("nativity-mary-kneel.svg")}
            x="58"
            y="395"
            width="143"
            height="173"
          />
          <image
            href={ASSET("nativity-joseph-stand.svg")}
            x="222"
            y="355"
            width="151"
            height="215"
          />
          <image
            href={ASSET("nativity-manger-baby-jesus.svg")}
            x="138.5"
            y="452"
            width="143"
            height="116"
            data-ambient="true"
          />
        </g>
      </g>

      <g data-layer="travel-arrival">
        <image
          href={ASSET("nativity-donkey-travel.svg")}
          x="150"
          y="396"
          width="176"
          height="160"
          data-ambient="true"
        />
        <image
          href={ASSET("nativity-mary-journey.svg")}
          x="166"
          y="358"
          width="142"
          height="174"
          data-ambient="true"
        />
      </g>

      <g data-layer="road">
        <image
          href={ASSET("nativity-mary-donkey-travel.svg")}
          x="46"
          y="370"
          width="210"
          height="202"
          data-ambient="true"
        />
        <image
          href={ASSET("nativity-joseph-walk.svg")}
          x="206"
          y="365"
          width="151"
          height="207"
          data-ambient="true"
        />
        <image
          href={ASSET("nativity-lantern-glow.svg")}
          x="193"
          y="405"
          width="118"
          height="118"
          data-ambient="true"
        />
      </g>

      <g data-layer="sheep">
        <image
          href={ASSET("nativity-shepherd-watch.svg")}
          x="26"
          y="364"
          width="142"
          height="194"
        />
        <image
          href={ASSET("nativity-shepherd-praise.svg")}
          x="105"
          y="388"
          width="142"
          height="172"
        />
        <image
          href={ASSET("nativity-sheep-flock.svg")}
          x="176"
          y="468"
          width="218"
          height="105"
          data-ambient="true"
        />
        <image
          href={ASSET("nativity-lamb-standing.svg")}
          x="60"
          y="485"
          width="84"
          height="77"
          data-ambient="true"
        />
      </g>

      <g data-layer="magi-walk">
        <image
          href={ASSET("visit-magi-walk.svg")}
          x="92"
          y="412"
          width="236"
          height="174"
          data-ambient="true"
        />
      </g>

      <g data-layer="caravan">
        <g transform="translate(234 370)">
          <g data-rider={2}>
            <image
              href={ASSET("nativity-wiseman3-camel-travel.svg")}
              x="0"
              y="0"
              width="160"
              height="160"
              data-ambient="true"
            />
          </g>
        </g>
        <g transform="translate(134 378)">
          <g data-rider={1}>
            <image
              href={ASSET("nativity-wiseman2-camel-travel.svg")}
              x="0"
              y="0"
              width="176"
              height="176"
              data-ambient="true"
            />
          </g>
        </g>
        <g transform="translate(12 386)">
          <g data-rider={0}>
            <image
              href={ASSET("nativity-wiseman1-camel-travel.svg")}
              x="0"
              y="0"
              width="194"
              height="194"
              data-ambient="true"
            />
          </g>
        </g>
      </g>

      <g data-layer="house">
        <image
          href={ASSET("visit-house-bethlehem.svg")}
          x="-12"
          y="302"
          width="260"
          height="246"
        />
        <image
          href={ASSET("visit-mary-child-jesus.svg")}
          x="28"
          y="378"
          width="152"
          height="165"
        />
        <image
          href={ASSET("visit-camel-kneel.svg")}
          x="230"
          y="422"
          width="176"
          height="127"
          data-ambient="true"
        />
      </g>

      <g data-layer="gifts">
        <image
          href={ASSET("visit-magi-kneel.svg")}
          x="156"
          y="394"
          width="252"
          height="163"
        />
        <image
          href={ASSET("visit-gift-gold.svg")}
          x="148"
          y="492"
          width="58"
          height="58"
          data-ambient="true"
        />
        <image
          href={ASSET("visit-gift-frankincense.svg")}
          x="198"
          y="495"
          width="58"
          height="58"
          data-ambient="true"
        />
        <image
          href={ASSET("visit-gift-myrrh.svg")}
          x="248"
          y="495"
          width="58"
          height="58"
          data-ambient="true"
        />
      </g>

      <g data-layer="angel">
        <image
          href={ASSET("nativity-angel-announce.svg")}
          x="109"
          y="148"
          width="202"
          height="218"
          data-ambient="true"
        />
      </g>

      <g data-layer="choir">
        <image
          href={ASSET("nativity-music-notes.svg")}
          x="46"
          y="112"
          width="328"
          height="146"
          data-ambient="true"
        />
        <image
          href={ASSET("nativity-angel-trumpet.svg")}
          x="18"
          y="182"
          width="134"
          height="146"
          data-ambient="true"
        />
        <g transform="translate(420 0) scale(-1 1)">
          <image
            href={ASSET("nativity-angel-trumpet.svg")}
            x="18"
            y="182"
            width="134"
            height="146"
            data-ambient="true"
          />
        </g>
      </g>

      <g data-layer="people">
        <image
          href={ASSET("gospel-jesus-adult.svg")}
          x="136"
          y="286"
          width="148"
          height="198"
          data-ambient="true"
        />
        <image
          href={ASSET("gospel-disciples-group.svg")}
          x="26"
          y="392"
          width="368"
          height="264"
        />
      </g>

      <g data-layer="shadow">
        <image
          href={ASSET("gospel-shadows-separation.svg")}
          x="-200"
          y="-200"
          width="820"
          height="1240"
          preserveAspectRatio="xMidYMid slice"
        />
      </g>

      <g data-layer="cross-glow">
        <image
          href={ASSET("gospel-glow-cross.svg")}
          x="0"
          y="75"
          width="420"
          height="467"
        />
      </g>

      <g data-layer="cross">
        <image
          href={ASSET("gospel-cross-symbolic.svg")}
          x="92"
          y="218"
          width="236"
          height="303"
          data-ambient="true"
        />
      </g>

      <g data-layer="tomb">
        <image
          href={ASSET("gospel-tomb-entrance.svg")}
          x="50"
          y="328"
          width="320"
          height="278"
        />
      </g>

      <g data-layer="stone">
        <image
          href={ASSET("gospel-tomb-stone.svg")}
          x="122"
          y="422"
          width="176"
          height="176"
          data-ambient="true"
        />
      </g>

      <g data-layer="guards">
        <image
          href={ASSET("gospel-soldiers-guard.svg")}
          x="25"
          y="354"
          width="370"
          height="272"
        />
      </g>

      <g data-layer="witnesses">
        <image
          href={ASSET("gospel-women-tomb.svg")}
          x="16"
          y="410"
          width="185"
          height="193"
          data-ambient="true"
        />
      </g>

      <g data-layer="recipient">
        <image
          href={ASSET("gospel-recipient-modern.svg")}
          x="46"
          y="370"
          width="143"
          height="196"
        />
      </g>

      <g data-layer="emerald-glow">
        <image
          href={ASSET("closing-emerald-glow.svg")}
          x="-200"
          y="-200"
          width="820"
          height="1240"
          preserveAspectRatio="xMidYMid slice"
        />
      </g>

      <g data-layer="hands">
        <image
          href={ASSET("gospel-hands-receive.svg")}
          x="50"
          y="256"
          width="320"
          height="245"
          data-ambient="true"
        />
      </g>

      <g data-layer="front">
        <image
          href={ASSET("nativity-foreground-ridge.svg")}
          x="-510"
          y="554"
          width="1440"
          height="276"
        />
      </g>

      <g data-layer="letter">
        <image
          href={ASSET("closing-gift-ribbon.svg")}
          x="110"
          y="218"
          width="200"
          height="162"
          data-ambient="true"
        />
        <g transform="rotate(-2 210 439)">
          <rect
            x="59"
            y="321"
            width="302"
            height="218"
            rx="16"
            fill="#131E3A"
            stroke="#F59E0B"
            strokeWidth="2.4"
          />
          <path
            d="M59 535L210 412L361 535"
            fill="#172547"
            stroke="#F59E0B"
            strokeOpacity="0.45"
            strokeWidth="1.5"
          />
          <path
            d="M59 325L210 448L361 325Z"
            fill="#1E2F56"
            stroke="#F59E0B"
            strokeWidth="1.8"
          />
          <circle
            cx="210"
            cy="436"
            r="28"
            fill="#DC2626"
            stroke="#F59E0B"
            strokeWidth="3"
          />
          <text x="210" y="446" textAnchor="middle" fill={gold} fontSize="28">
            ✦
          </text>
          <text
            x="210"
            y="372"
            textAnchor="middle"
            fill="#FEF3C7"
            fontFamily="Georgia, serif"
            fontSize="20"
            fontWeight="600"
          >
            Merry Christmas
          </text>
          {gift?.senderName && (
            <text
              x="210"
              y="514"
              textAnchor="middle"
              fill="#FDE68A"
              fontFamily="Georgia, serif"
              fontSize="18"
            >
              From {gift.senderName}
            </text>
          )}
        </g>
      </g>
    </svg>
  );
}
