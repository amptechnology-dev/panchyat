"use client";

import Link from "next/link";
import {
  FaFacebook,
  FaTwitter,
  FaInstagram,
  FaYoutube,
  FaLinkedin,
  FaWhatsapp,
  FaPhoneAlt,
  FaMapMarkerAlt,
  FaEnvelope,
} from "react-icons/fa";

/* Placeholder content, used only when the office data has no value for a field. */
const DEMO = {
  name: "Your Gram Panchayat",
  motive:
    "Serving every household of our villages with honesty and transparency: certificates, schemes, notices and help, all in one place.",
  address: "Village Name, Post Office, District, West Bengal - 700000",
  phones: ["+91 86979 72001"],
  emails: ["amptechnologyoffice@gmail.com"],
};

const NAV_LINKS = [
  { label: "About Us", href: "/About" },
  { label: "Pradhan's Desk", href: "/Desk" },
  { label: "Our Team", href: "/Team" },
  { label: "Projects & Activities", href: "/project" },
  { label: "Services", href: "/service" },
  { label: "Gallery", href: "/gallery" },
  { label: "Videos", href: "/videos" },
  { label: "Tenders", href: "/Tender" },
  { label: "Notifications", href: "/Notificatons" },
  { label: "Contact Us", href: "/contact" },
];

/* ---- West Bengal palette ---- */
const MAROON = "#6b1a1a"; // deep alta / terracotta-brown for drawings and headings
const INK = "#3b1710"; // body text
const RED = "#c8102e"; // lal-paar saree red
const TERRA = "#c8643c"; // terracotta temple clay
const GOLD = "#f2a900";
const SAFFRON = "#ff9933"; // flag only
const GREEN = "#138808"; // flag only
const LEAF = "#2e5f2a"; // trees and palms
const PADDY = "#3a9a3f"; // paddy field
const CREAM = "#fff6e5";
const BODY = "#ffefd2"; // footer body, flows out of the scene
const FLAG_COLORS = [RED, "#ffffff", GOLD];

const toList = (...vals) => [
  ...new Set(
    vals
      .flatMap((v) => (Array.isArray(v) ? v : typeof v === "string" ? v.split(/[,;]/) : []))
      .map((s) => String(s).trim())
      .filter(Boolean)
  ),
];

/* ---------- bunting strung across the top of the scene ---------- */
const SWAGS = 12;
const swagPath = Array.from({ length: SWAGS })
  .map((_, s) => `M${s * 120} 4 Q${s * 120 + 60} 26 ${s * 120 + 120} 4`)
  .join(" ");
const flags = Array.from({ length: SWAGS }).flatMap((_, s) => {
  const x0 = s * 120;
  return [0.2, 0.4, 0.6, 0.8].map((t, i) => {
    const u = 1 - t;
    return {
      key: `${s}-${i}`,
      px: u * u * x0 + 2 * u * t * (x0 + 60) + t * t * (x0 + 120),
      py: u * u * 4 + 2 * u * t * 26 + t * t * 4,
      color: FLAG_COLORS[(s * 4 + i) % 3],
    };
  });
});

/* ---------- Howrah Bridge truss (symbol is 300 x 110) ---------- */
const BRIDGE_PTS = [[0, 78], [62, 14], [78, 14], [150, 40], [222, 14], [238, 14], [300, 78]];
const chordY = (x) => {
  for (let i = 0; i < BRIDGE_PTS.length - 1; i++) {
    const [x1, y1] = BRIDGE_PTS[i];
    const [x2, y2] = BRIDGE_PTS[i + 1];
    if (x >= x1 && x <= x2) return y1 + (y2 - y1) * ((x - x1) / (x2 - x1));
  }
  return 78;
};
const bridgeStruts = Array.from({ length: 30 }).map((_, i) => ({ x: i * 10, y: chordY(i * 10) }));

/* 24-spoke Ashoka Chakra */
const Chakra = ({ className }) => (
  <svg className={className} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
    <g fill="none" stroke="currentColor">
      <circle cx="50" cy="50" r="46" strokeWidth="4" />
      <circle cx="50" cy="50" r="7" strokeWidth="3" fill="currentColor" />
      {Array.from({ length: 24 }).map((_, i) => (
        <line key={i} x1="50" y1="9" x2="50" y2="43" strokeWidth="2.2" strokeLinecap="round" transform={`rotate(${i * 15} 50 50)`} />
      ))}
    </g>
  </svg>
);

/* ---------- the Bengal village scene (original illustration, inline SVG) ---------- */
function VillageScene() {
  return (
    <svg
      className="gf__svg"
      viewBox="0 0 1440 220"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        {/* coconut palm */}
        <symbol id="gf-palm" viewBox="0 0 60 120">
          <g fill="none" stroke={LEAF} strokeLinecap="round">
            <path d="M30 120 C28 90 32 60 36 30" strokeWidth="4.5" stroke="#7a4a2a" />
            <path d="M36 30 C20 22 10 28 4 40" strokeWidth="3" />
            <path d="M36 30 C26 14 14 12 6 18" strokeWidth="3" />
            <path d="M36 30 C40 12 52 8 58 14" strokeWidth="3" />
            <path d="M36 30 C48 24 56 32 58 44" strokeWidth="3" />
            <path d="M36 30 C34 18 30 10 28 4" strokeWidth="3" />
          </g>
        </symbol>

        {/* village hut with curved thatched roof */}
        <symbol id="gf-hut" viewBox="0 0 70 50">
          <rect x="10" y="26" width="50" height="24" fill="#f0b58a" stroke={MAROON} strokeWidth="2.5" />
          <path d="M2 30 Q35 -4 68 30 Z" fill={MAROON} />
          <path d="M14 25 Q35 8 56 25" fill="none" stroke="#f0b58a" strokeWidth="1.2" strokeDasharray="2 3" />
          <rect x="30" y="34" width="10" height="16" fill={MAROON} />
        </symbol>

        {/* banyan tree */}
        <symbol id="gf-tree" viewBox="0 0 140 110">
          <g fill={LEAF}>
            <ellipse cx="70" cy="40" rx="62" ry="32" />
            <ellipse cx="34" cy="52" rx="30" ry="22" />
            <ellipse cx="106" cy="52" rx="30" ry="22" />
          </g>
          <rect x="64" y="60" width="12" height="50" fill="#7a4a2a" />
          <g stroke="#7a4a2a" strokeWidth="2" fill="none">
            <path d="M40 62 L40 110" />
            <path d="M100 62 L100 110" />
            <path d="M52 64 L52 110" />
            <path d="M88 64 L88 110" />
          </g>
          <g fill="#fff6ec" opacity="0.5">
            <circle cx="48" cy="30" r="3" />
            <circle cx="84" cy="24" r="3" />
            <circle cx="104" cy="44" r="3" />
            <circle cx="30" cy="48" r="3" />
          </g>
        </symbol>

        {/* village school */}
        <symbol id="gf-school" viewBox="0 0 90 110">
          <g stroke={MAROON} strokeWidth="2.2" strokeLinejoin="round">
            <rect x="6" y="46" width="78" height="64" fill="#f0b58a" />
            <rect x="2" y="40" width="86" height="8" fill={MAROON} />
            <rect x="34" y="70" width="22" height="40" fill={MAROON} />
          </g>
          <g fill="#fff6ec" stroke={MAROON} strokeWidth="1.5">
            <rect x="12" y="54" width="14" height="14" />
            <rect x="38" y="54" width="14" height="14" />
            <rect x="64" y="54" width="14" height="14" />
            <rect x="12" y="80" width="14" height="14" />
            <rect x="64" y="80" width="14" height="14" />
          </g>
        </symbol>

        {/* Modern Panchayat office: glass tower, low wing, flat roofs, solar panels */}
        <symbol id="gf-ghar" viewBox="0 0 160 120">
          {/* low wing */}
          <rect x="84" y="48" width="66" height="64" fill="#fff6ec" stroke={MAROON} strokeWidth="2.5" />
          <g fill="#bfe3f5" stroke={MAROON} strokeWidth="1.2">
            <rect x="90" y="56" width="54" height="12" />
            <rect x="90" y="76" width="54" height="12" />
          </g>
          <g stroke={MAROON} strokeWidth="1">
            <line x1="103" y1="56" x2="103" y2="68" />
            <line x1="117" y1="56" x2="117" y2="68" />
            <line x1="131" y1="56" x2="131" y2="68" />
            <line x1="103" y1="76" x2="103" y2="88" />
            <line x1="117" y1="76" x2="117" y2="88" />
            <line x1="131" y1="76" x2="131" y2="88" />
          </g>
          <rect x="146" y="48" width="4" height="64" fill={RED} />
          <rect x="80" y="42" width="74" height="6" fill={MAROON} />

          {/* solar panels on the wing roof */}
          <g fill="#1e6fb0" stroke={MAROON} strokeWidth="1">
            <path d="M92 42 L100 34 L112 34 L104 42 Z" />
            <path d="M108 42 L116 34 L128 34 L120 42 Z" />
            <path d="M124 42 L132 34 L144 34 L136 42 Z" />
          </g>

          {/* glass tower */}
          <rect x="14" y="16" width="70" height="96" fill="#fff6ec" stroke={MAROON} strokeWidth="2.5" />
          <g fill="#bfe3f5" stroke={MAROON} strokeWidth="1.2">
            <rect x="19" y="22" width="12" height="14" />
            <rect x="35" y="22" width="12" height="14" />
            <rect x="51" y="22" width="12" height="14" />
            <rect x="67" y="22" width="12" height="14" />
            <rect x="19" y="42" width="12" height="14" />
            <rect x="35" y="42" width="12" height="14" />
            <rect x="51" y="42" width="12" height="14" />
            <rect x="67" y="42" width="12" height="14" />
            <rect x="19" y="62" width="12" height="14" />
            <rect x="35" y="62" width="12" height="14" />
            <rect x="51" y="62" width="12" height="14" />
            <rect x="67" y="62" width="12" height="14" />
          </g>

          {/* ground floor and entrance */}
          <rect x="14" y="80" width="70" height="3" fill={MAROON} />
          <g fill="#bfe3f5" stroke={MAROON} strokeWidth="1.2">
            <rect x="19" y="90" width="15" height="14" />
            <rect x="64" y="90" width="15" height="14" />
            <rect x="40" y="88" width="18" height="24" />
          </g>
          <line x1="49" y1="88" x2="49" y2="112" stroke={MAROON} strokeWidth="1.2" />
          <rect x="36" y="84" width="26" height="4" fill={RED} />

          {/* tower roof slab and rooftop sign */}
          <rect x="10" y="10" width="78" height="6" fill={MAROON} />
          <rect x="34" y="2" width="30" height="8" fill={MAROON} />
          <rect x="37" y="4" width="24" height="4" fill={RED} />

          {/* steps and ground line */}
          <rect x="32" y="112" width="34" height="4" fill={MAROON} />
          <rect x="4" y="116" width="152" height="4" fill={MAROON} />
        </symbol>

        {/* farmer bending to work in the field */}
        <symbol id="gf-farmer" viewBox="0 0 36 50">
          <g fill={MAROON} stroke={MAROON} strokeLinecap="round">
            <circle cx="12" cy="16" r="5" stroke="none" />
            <path d="M3 14 L12 5 L21 14 Z" stroke="none" />
            <path d="M12 21 L26 34" strokeWidth="6" fill="none" />
            <path d="M26 34 L22 49 M26 34 L33 49" strokeWidth="4" fill="none" />
            <path d="M16 26 L8 40" strokeWidth="3.5" fill="none" />
          </g>
        </symbol>

        {/* kash flowers (autumn, Durga Puja season) */}
        <symbol id="gf-kash" viewBox="0 0 40 50">
          <g fill="none" stroke="#7a6a4a" strokeWidth="1.3" strokeLinecap="round">
            <path d="M20 50 Q19 30 11 12" />
            <path d="M20 50 Q21 28 20 6" />
            <path d="M20 50 Q23 30 31 14" />
            <path d="M20 50 Q14 34 4 26" />
            <path d="M20 50 Q27 34 37 28" />
          </g>
          <g fill="#fff" stroke="#b9a88a" strokeWidth="0.8">
            <ellipse cx="11" cy="11" rx="3.4" ry="8" transform="rotate(-18 11 11)" />
            <ellipse cx="20" cy="6" rx="3.4" ry="8" />
            <ellipse cx="31" cy="13" rx="3.4" ry="8" transform="rotate(20 31 13)" />
            <ellipse cx="5" cy="25" rx="3" ry="7" transform="rotate(-55 5 25)" />
            <ellipse cx="36" cy="27" rx="3" ry="7" transform="rotate(55 36 27)" />
          </g>
        </symbol>

        {/* Howrah Bridge */}
        <symbol id="gf-bridge" viewBox="0 0 300 110">
          <g fill="none" stroke={MAROON} strokeLinejoin="round" strokeLinecap="round">
            <path d="M0 78 L62 14 L78 14 L150 40 L222 14 L238 14 L300 78" strokeWidth="3" />
            <path d="M0 78 H300" strokeWidth="3.5" />
            <path d="M0 86 H300" strokeWidth="1.5" />
            <g strokeWidth="1.1">
              {bridgeStruts.map((s) => (
                <g key={s.x}>
                  <line x1={s.x} y1="78" x2={s.x} y2={s.y} />
                  <line x1={s.x} y1="78" x2={s.x + 10} y2={chordY(s.x + 10)} />
                </g>
              ))}
            </g>
            <path d="M66 86 V110 M234 86 V110 M150 86 V110" strokeWidth="5" />
          </g>
        </symbol>

        {/* Royal Bengal tiger (Sundarbans) */}
        <symbol id="gf-tiger" viewBox="0 0 80 44">
          <path d="M16 20 Q2 18 4 6" fill="none" stroke="#e2812b" strokeWidth="4" strokeLinecap="round" />
          <g fill="#e2812b" stroke={MAROON} strokeWidth="1.2">
            <rect x="16" y="28" width="6" height="14" rx="2" />
            <rect x="27" y="29" width="6" height="13" rx="2" />
            <rect x="47" y="29" width="6" height="13" rx="2" />
            <rect x="57" y="28" width="6" height="14" rx="2" />
            <ellipse cx="38" cy="22" rx="25" ry="11" />
            <circle cx="66" cy="16" r="9" />
            <circle cx="61" cy="8" r="3" />
            <circle cx="71" cy="8" r="3" />
          </g>
          <g stroke={MAROON} strokeWidth="2" strokeLinecap="round" fill="none">
            <path d="M24 12 L26 24 M32 11 L34 26 M40 11 L42 27 M48 12 L49 25" />
            <path d="M63 9 L65 13 M69 9 L67 13" />
          </g>
          <ellipse cx="67" cy="21" rx="4" ry="3" fill="#fff6ec" />
          <circle cx="63" cy="15" r="1.3" fill={MAROON} />
          <circle cx="70" cy="15" r="1.3" fill={MAROON} />
          <circle cx="68" cy="20" r="1.2" fill={MAROON} />
        </symbol>

        {/* Kolkata tram */}
        <symbol id="gf-tram" viewBox="0 0 80 50">
          <path d="M40 12 L40 3 M30 3 H50" stroke={MAROON} strokeWidth="1.6" fill="none" strokeLinecap="round" />
          <rect x="4" y="12" width="72" height="26" rx="4" fill="#fff" stroke={MAROON} strokeWidth="2" />
          <rect x="6" y="13" width="68" height="8" fill="#1e6fb0" />
          <rect x="6" y="31" width="68" height="6" fill="#1e6fb0" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect key={i} x={10 + i * 11} y="23" width="8" height="7" fill="#bfe3f5" stroke={MAROON} strokeWidth="1" />
          ))}
          <circle cx="18" cy="42" r="4" fill={MAROON} />
          <circle cx="62" cy="42" r="4" fill={MAROON} />
        </symbol>

        {/* Kolkata yellow taxi */}
        <symbol id="gf-taxi" viewBox="0 0 60 30">
          <path
            d="M3 22 L7 13 Q9 9 15 9 L38 9 Q42 9 45 13 L53 17 Q57 18 57 22 L57 25 L3 25 Z"
            fill="#f2c200"
            stroke={MAROON}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M12 12 L37 12 L41 17 L9 17 Z" fill="#bfe3f5" />
          <rect x="3" y="20" width="54" height="2.5" fill={MAROON} />
          <rect x="22" y="5" width="10" height="4" fill="#fff" stroke={MAROON} strokeWidth="1" />
          <circle cx="16" cy="25" r="4.5" fill="#222" />
          <circle cx="44" cy="25" r="4.5" fill="#222" />
        </symbol>

        {/* country boat (nouka) */}
        <symbol id="gf-boat" viewBox="0 0 60 30">
          <path d="M2 16 Q6 27 30 27 Q54 27 58 12 Q48 19 30 19 Q14 19 2 16 Z" fill={MAROON} />
          <path d="M15 17 Q30 0 45 17 Z" fill="#c9923e" stroke={MAROON} strokeWidth="1.2" />
          <path d="M22 17 Q30 8 38 17" fill="none" stroke={MAROON} strokeWidth="0.8" />
        </symbol>
      </defs>

      {/* clouds */}
      <g fill="#fff" opacity="0.85">
        <ellipse cx="470" cy="74" rx="46" ry="11" />
        <ellipse cx="500" cy="66" rx="30" ry="12" />
        <ellipse cx="1090" cy="62" rx="52" ry="12" />
        <ellipse cx="1124" cy="53" rx="30" ry="12" />
      </g>

      {/* rising sun */}
      <g>
        <g stroke={GOLD} strokeWidth="3" strokeLinecap="round" opacity="0.75">
          {Array.from({ length: 18 }).map((_, i) => (
            <line key={i} x1="245" y1="94" x2="245" y2="80" transform={`rotate(${i * 20} 245 148)`} />
          ))}
        </g>
        <circle cx="245" cy="148" r="40" fill={SAFFRON} />
      </g>

      {/* Kanchenjunga range */}
      <path
        d="M0 176 L0 140 L60 112 L110 132 L190 96 L250 128 L330 104 L420 130 L520 80 L560 100 L600 62 L650 100 L700 88 L760 120 L860 100 L940 128 L1040 108 L1130 130 L1240 100 L1330 122 L1440 104 L1440 176 Z"
        fill="#c9b8c4"
        opacity="0.45"
      />
      <g fill="#fff" opacity="0.85">
        <path d="M600 62 L581 80 L592 76 L600 84 L610 77 L624 80 Z" />
        <path d="M520 80 L507 92 L516 89 L522 95 L530 90 L536 93 Z" />
      </g>

      {/* Darjeeling tea-garden hill */}
      <path d="M1120 178 Q1230 104 1330 128 Q1400 142 1440 116 L1440 178 Z" fill="#9ccc83" opacity="0.75" />
      <g fill="none" stroke="#5f9b4a" strokeWidth="1.4" opacity="0.8">
        <path d="M1150 172 Q1235 122 1320 146" />
        <path d="M1190 174 Q1260 138 1340 156" />
        <path d="M1250 174 Q1310 152 1380 160" />
      </g>

      {/* birds */}
      <g className="gf__birds" fill="none" stroke={MAROON} strokeWidth="2" strokeLinecap="round">
        <path d="M520 46 q6 -7 12 0 q6 -7 12 0" />
        <path d="M560 62 q5 -6 10 0 q5 -6 10 0" />
        <path d="M980 44 q6 -7 12 0 q6 -7 12 0" />
        <path d="M1030 60 q5 -6 10 0 q5 -6 10 0" />
      </g>

      {/* distant Howrah Bridge */}
      <use href="#gf-bridge" x="800" y="58" width="330" height="121" opacity="0.5" />

      {/* village */}
      <use href="#gf-palm" x="30" y="64" width="50" height="110" />
      <use href="#gf-palm" x="78" y="88" width="40" height="86" />
      <use href="#gf-hut" x="130" y="117" width="80" height="57" />
      <use href="#gf-farmer" x="228" y="126" width="34" height="48" />
      <use href="#gf-hut" x="300" y="124" width="70" height="50" />
      <use href="#gf-tree" x="390" y="56" width="150" height="118" />
      <use href="#gf-kash" x="552" y="124" width="34" height="50" />
      <use href="#gf-tiger" x="588" y="140" width="58" height="32" />
      <use href="#gf-ghar" x="648" y="69" width="144" height="108" />
      <use href="#gf-kash" x="1124" y="128" width="30" height="46" />
      <use href="#gf-school" x="1150" y="64" width="90" height="110" />
      <use href="#gf-palm" x="1246" y="82" width="44" height="92" />
      <use href="#gf-tram" x="1290" y="125" width="78" height="49" />
      <use href="#gf-taxi" x="1374" y="148" width="52" height="26" />

      {/* bunting */}
      <path d={swagPath} fill="none" stroke={MAROON} strokeWidth="1.4" />
      {flags.map((f) => (
        <polygon
          key={f.key}
          points={`${f.px - 7},${f.py} ${f.px + 7},${f.py} ${f.px},${f.py + 18}`}
          fill={f.color}
          stroke={MAROON}
          strokeWidth="0.6"
        />
      ))}

      {/* paddy field, then the warm earth that flows into the footer */}
      <path
        d="M0 182 C120 152 240 167 360 160 C520 150 640 174 800 164 C960 152 1100 172 1260 162 C1340 157 1400 164 1440 160 L1440 221 L0 221 Z"
        fill={PADDY}
      />
      <path
        d="M0 192 C120 162 240 177 360 170 C520 160 640 184 800 174 C960 162 1100 182 1260 172 C1340 167 1400 174 1440 170 L1440 221 L0 221 Z"
        fill={BODY}
      />
      <g stroke="#2f8a2f" strokeWidth="1.6" strokeLinecap="round" opacity="0.8">
        {Array.from({ length: 48 }).map((_, i) => (
          <path key={i} d={`M${i * 30 + 8} 186 q4 -7 8 0`} fill="none" />
        ))}
      </g>

      {/* Hooghly river with country boats */}
      <path d="M830 168 Q900 162 970 168 T1110 168 L1110 178 Q1040 184 970 178 T830 178 Z" fill="#7fbfe0" opacity="0.85" />
      <use href="#gf-boat" x="890" y="150" width="56" height="28" />
      <use href="#gf-boat" x="1010" y="157" width="40" height="20" />
    </svg>
  );
}

export default function Footer({ data = {}, links = {}, bg = "" }) {
  const name = data?.name || DEMO.name;
  const motive = data?.motive || data?.mission || data?.tagline || DEMO.motive;
  const address = data?.address || DEMO.address;

  const phoneList = DEMO.phones;
  const mailList = DEMO.emails;

  // WhatsApp number: dedicated field, else first phone. 10-digit numbers get the India code (91).
  const waDigits = "918697972001";
  const waLink = waDigits
    ? `https://wa.me/${waDigits}?text=${encodeURIComponent(`Hello ${name}, I would like to make an enquiry.`)}`
    : "";

  const navLinks = [
    ...NAV_LINKS,
    ...(data?.enabled_services?.includes("faq") ? [{ label: "FAQ", href: "/faq" }] : []),
    ...(data?.enabled_services?.includes("grievance") ? [{ label: "Grievance", href: "/grievance" }] : []),
  ];

  const socials = [
    { key: "facebook", icon: <FaFacebook />, label: "Facebook" },
    { key: "instagram", icon: <FaInstagram />, label: "Instagram" },
    { key: "youtube", icon: <FaYoutube />, label: "YouTube" },
    { key: "twitter", icon: <FaTwitter />, label: "Twitter" },
    { key: "linkedin", icon: <FaLinkedin />, label: "LinkedIn" },
  ].filter((s) => links?.[s.key]);

  const tel = (p) => `tel:${p.replace(/[^\d+]/g, "")}`;

  return (
    <footer id="footer" className="gf">
      {/* ===== village scene ===== */}
      <div className="gf__scene">
        <VillageScene />
      </div>

      {/* ===== footer body ===== */}
      <div className="gf__body">
        <Chakra className="gf__bgchakra" />

        <div className="gf__wrap">
          {/* helpline strip */}
          <div className="gf__help">
            <div className="gf__help-text">
              <strong>Need help from the Panchayat?</strong>
              <span>Call the helpline or write to us. Every message is read by our team.</span>
            </div>
            <div className="gf__help-actions">
              <a className="gf__btn" href={tel(phoneList[0])}>
                <FaPhoneAlt aria-hidden="true" /> {phoneList[0]}
              </a>
              <a className="gf__btn gf__btn--ghost" href={`mailto:${mailList[0]}`}>
                <FaEnvelope aria-hidden="true" /> {mailList[0]}
              </a>
            </div>
          </div>

          <div className="gf__grid">
            {/* 1. brand */}
            <div className="gf__brand">
              <div className="gf__brand-top">
                <Chakra className="gf__emblem" />
                <h3>{name}</h3>
              </div>
              <p>{motive}</p>
              <div className="gf__brand-foot">
                <span className="gf__jai">Jai Hind</span>
                <span className="gf__bn">স্বাগতম &middot; Welcome</span>
                {socials.length > 0 && (
                  <div className="gf__social">
                    {socials.map((s) => (
                      <a key={s.key} href={links[s.key]} target="_blank" rel="noreferrer noopener" aria-label={s.label}>
                        {s.icon}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* 2. explore */}
            <nav className="gf__nav" aria-label="Footer navigation">
              <h4>Explore</h4>
              <ul className="gf__links">
                {navLinks.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href}>{l.label}</Link>
                  </li>
                ))}
              </ul>
            </nav>

            {/* 3. office notice-board card */}
            <div className="gf__notice">
              <h4>Panchayat Office</h4>
              <ul>
                <li>
                  <FaMapMarkerAlt aria-hidden="true" />
                  <span>{address}</span>
                </li>
                {phoneList.map((p) => (
                  <li key={p}>
                    <FaPhoneAlt aria-hidden="true" />
                    <a href={tel(p)}>{p}</a>
                  </li>
                ))}
                {mailList.map((m) => (
                  <li key={m}>
                    <FaEnvelope aria-hidden="true" />
                    <a href={`mailto:${m}`}>{m}</a>
                  </li>
                ))}
              </ul>
              {waLink && (
                <a href={waLink} target="_blank" rel="noreferrer noopener" className="gf__wa">
                  <FaWhatsapp /> WhatsApp Enquiry
                </a>
              )}
            </div>
          </div>

          <div className="gf__bottom">
            <div>
              &copy; Copyright <strong>{name}</strong>. All Rights Reserved
            </div>
            <div>
              Designed by{" "}
              <a href="https://amptechnology.in" target="_blank" rel="noreferrer noopener">
                AmpTechnology
              </a>
            </div>
          </div>
        </div>

        {/* lal-paar saree border */}
        <div className="gf__flagbar" aria-hidden="true" />
      </div>

      <style jsx global>{`
        .gf {
          position: relative;
          z-index: 2;
          font-family: "Noto Sans", "Noto Sans Bengali", "Segoe UI", Arial, sans-serif;
          color: ${INK};
          text-align: left;
          background: ${CREAM};
        }
        .gf *,
        .gf *::before,
        .gf *::after {
          box-sizing: border-box;
        }
        .gf a {
          text-decoration: none;
        }
        /* neutralise global site styles (centered / italic / coloured headings) */
        .gf h3,
        .gf h4,
        .gf p,
        .gf ul,
        .gf li,
        .gf div,
        .gf span {
          text-align: left;
        }
        .gf p {
          font-style: normal;
        }

        /* ----- scene ----- */
        .gf__scene {
          background: linear-gradient(180deg, ${CREAM} 0%, #ffe0b0 100%);
          margin-top: 24px;
          line-height: 0;
        }
        .gf__svg {
          display: block;
          width: 100%;
          height: auto;
          aspect-ratio: 1440 / 220;
          max-height: 190px;
          margin-bottom: -1px;
        }
        .gf__birds {
          animation: gf-fly 14s ease-in-out infinite alternate;
        }
        @keyframes gf-fly {
          from { transform: translateX(-40px); }
          to { transform: translateX(40px); }
        }

        /* ----- body ----- */
        .gf__body {
          position: relative;
          overflow: hidden;
          background-color: ${BODY};
          /* faint alpona dot pattern */
          background-image: radial-gradient(rgba(200, 16, 46, 0.09) 1.5px, transparent 1.5px);
          background-size: 24px 24px;
        }
        .gf__bgchakra {
          position: absolute;
          right: -100px;
          bottom: -120px;
          width: 340px;
          color: ${MAROON};
          opacity: 0.05;
          pointer-events: none;
        }
        /* wide container: uses almost the whole screen width */
        .gf__wrap {
          position: relative;
          width: calc(100% - clamp(32px, 4vw, 80px));
          max-width: 1800px;
          margin: 0 auto;
          padding: 16px 0 10px;
        }

        /* helpline strip */
        .gf__help {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 10px 16px;
          margin-bottom: 20px;
          padding: 12px 22px;
          background: ${RED};
          color: #fff;
          border-radius: 10px;
          border-bottom: 4px solid ${GOLD};
          box-shadow: 0 8px 20px rgba(107, 26, 26, 0.22);
        }
        .gf__help-text {
          flex: 1 1 320px;
          min-width: 0;
        }
        .gf .gf__help strong {
          display: block;
          font-family: "Noto Serif", Georgia, serif;
          font-size: 1.05rem;
          line-height: 1.3;
          text-align: left;
          color: #fff;
        }
        .gf .gf__help-text span {
          display: block;
          margin-top: 1px;
          font-size: 0.8rem;
          color: #fff;
          opacity: 0.92;
        }
        .gf__help-actions {
          display: flex;
          flex-wrap: wrap;
          justify-content: flex-end;
          gap: 10px;
        }
        .gf__btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 8px 16px;
          background: #fff;
          color: ${RED};
          border: 2px solid #fff;
          border-radius: 999px;
          font-size: 0.83rem;
          font-weight: 700;
          transition: background 0.2s ease, color 0.2s ease, border-color 0.2s ease;
        }
        .gf__btn:hover {
          background: ${MAROON};
          border-color: ${MAROON};
          color: #fff;
        }
        .gf__btn--ghost {
          background: transparent;
          color: #fff;
          border-color: #fff;
        }
        .gf__btn--ghost:hover {
          background: #fff;
          border-color: #fff;
          color: ${RED};
        }

        .gf__grid {
          display: grid;
          grid-template-columns: minmax(0, 1.1fr) minmax(0, 1.5fr) minmax(0, 1.1fr);
          gap: 24px clamp(24px, 3.5vw, 64px);
          align-items: start;
        }
        .gf .gf__grid h4 {
          margin: 0 0 12px;
          padding: 0 0 6px;
          border-bottom: 2px solid ${RED};
          display: inline-block;
          font-size: 0.82rem;
          font-weight: 700;
          line-height: 1.3;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          text-align: left;
          color: ${MAROON};
        }

        /* brand */
        .gf__brand {
          min-width: 0;
        }
        .gf__brand-top {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 8px;
        }
        .gf__emblem {
          flex: 0 0 auto;
          width: 46px;
          height: 46px;
          color: ${RED};
        }
        .gf .gf__brand h3 {
          margin: 0;
          padding: 0;
          font-family: "Noto Serif", Georgia, serif;
          font-size: 1.3rem;
          font-weight: 700;
          line-height: 1.2;
          text-align: left;
          text-transform: none;
          letter-spacing: normal;
          color: ${MAROON} !important;
        }
        .gf .gf__brand p {
          margin: 0 0 12px;
          padding: 0;
          max-width: 46ch;
          font-size: 0.84rem;
          line-height: 1.65;
          font-style: normal !important;
          text-align: left;
          color: #5b3a31;
        }
        .gf__brand-foot {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 12px 12px;
        }
        .gf__jai,
        .gf__bn {
          display: inline-block;
          padding: 3px 12px;
          background: rgba(200, 16, 46, 0.08);
          color: ${MAROON};
          font-size: 0.78rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }
        .gf__jai {
          border-left: 4px solid ${GREEN};
          border-right: 4px solid ${SAFFRON};
        }
        .gf__bn {
          border-left: 4px solid ${RED};
          border-right: 4px solid ${GOLD};
          text-transform: none;
          letter-spacing: 0.04em;
        }
        .gf__social {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }
        .gf__social a {
          display: grid;
          place-items: center;
          width: 32px;
          height: 32px;
          border: 1.5px solid rgba(107, 26, 26, 0.45);
          border-radius: 50%;
          color: ${MAROON};
          font-size: 0.85rem;
          transition: background 0.2s ease, color 0.2s ease, border-color 0.2s ease;
        }
        .gf__social a:hover {
          background: ${RED};
          border-color: ${RED};
          color: #fff;
        }

        /* links: 3 columns keeps the list short */
        .gf__nav {
          min-width: 0;
        }
        .gf .gf__links {
          list-style: none;
          margin: 0;
          padding: 0;
          columns: 3;
          column-gap: 24px;
        }
        .gf .gf__links li {
          break-inside: avoid;
          margin: 0 0 8px;
          padding: 0;
          text-align: left;
        }
        .gf .gf__links a {
          position: relative;
          display: inline-block;
          padding-left: 16px;
          color: ${INK};
          font-size: 0.85rem;
          font-weight: 500;
          line-height: 1.4;
          text-align: left;
          transition: color 0.2s ease, transform 0.2s ease;
        }
        .gf .gf__links a::before {
          content: "";
          position: absolute;
          left: 1px;
          top: 50%;
          width: 6px;
          height: 6px;
          background: ${RED};
          transform: translateY(-50%) rotate(45deg);
        }
        .gf .gf__links a:hover {
          color: ${RED};
          transform: translateX(3px);
        }

        /* office notice-board card */
        .gf__notice {
          position: relative;
          min-width: 0;
          padding: 20px 20px 14px;
          background: #fffdf8;
          color: ${INK};
          border: 1px solid #f0d9b8;
          border-top: 5px solid ${TERRA};
          border-radius: 6px;
          border-bottom: 5px solid ${RED};
          box-shadow: 0 10px 22px rgba(107, 26, 26, 0.16);
        }
        .gf__notice::before {
          content: "";
          position: absolute;
          top: -13px;
          left: 50%;
          width: 16px;
          height: 16px;
          margin-left: -8px;
          background: ${GOLD};
          border: 2px solid ${MAROON};
          border-radius: 50%;
          box-shadow: 0 3px 5px rgba(0, 0, 0, 0.25);
        }
        .gf .gf__notice h4 {
          margin-bottom: 10px;
        }
        .gf .gf__notice ul {
          list-style: none;
          margin: 0 0 12px;
          padding: 0;
          display: grid;
          gap: 7px;
        }
        .gf .gf__notice li {
          display: flex;
          align-items: flex-start;
          justify-content: flex-start;
          gap: 10px;
          margin: 0;
          padding: 0;
          font-size: 0.84rem;
          line-height: 1.45;
          text-align: left;
          overflow-wrap: anywhere;
        }
        .gf .gf__notice li span {
          text-align: left;
        }
        .gf .gf__notice li svg {
          flex: 0 0 16px;
          margin-top: 3px;
          color: ${RED};
          font-size: 0.8rem;
        }
        .gf .gf__notice li a {
          color: ${INK};
          font-weight: 600;
        }
        .gf .gf__notice li a:hover {
          color: ${RED};
        }
        .gf .gf__wa {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 7px 16px;
          background: ${GREEN};
          color: #fff;
          border-radius: 999px;
          font-size: 0.8rem;
          font-weight: 700;
          transition: background 0.2s ease;
        }
        .gf .gf__wa:hover {
          background: #0e6a06;
        }

        /* bottom */
        .gf__bottom {
          display: grid;
          grid-template-columns: 1fr auto 1fr;
          align-items: center;
          gap: 6px 16px;
          margin-top: 18px;
          padding-top: 10px;
          border-top: 1px solid rgba(107, 26, 26, 0.22);
          font-size: 0.78rem;
          color: #6b3b32;
        }
        .gf .gf__bottom a {
          color: ${MAROON};
          font-weight: 700;
          border-bottom: 1px solid ${GOLD};
        }
        .gf .gf__bottom a:hover {
          color: ${RED};
        }

        /* lal-paar saree border */
        .gf__flagbar {
          height: 14px;
          background: linear-gradient(
            180deg,
            ${RED} 0 6px,
            #fff 6px 8px,
            ${GOLD} 8px 10px,
            ${RED} 10px 14px
          );
        }

        .gf a:focus-visible {
          outline: 2px solid ${RED};
          outline-offset: 2px;
        }

        /* responsive */
        @media (max-width: 1100px) {
          .gf__grid {
            grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr);
          }
          .gf__notice {
            grid-column: 1 / -1;
          }
          .gf .gf__notice ul {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 8px 20px;
          }
          .gf .gf__links {
            columns: 2;
          }
        }
        @media (max-width: 640px) {
          .gf__svg {
            height: 110px;
            aspect-ratio: auto;
          }
          .gf__grid {
            grid-template-columns: 1fr;
          }
          .gf .gf__notice ul {
            grid-template-columns: 1fr;
          }
          .gf__help {
            padding: 12px 16px;
          }
          .gf__bottom {
            grid-template-columns: 1fr;
          }
          .gf__help-actions {
            justify-content: flex-start;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .gf__birds {
            animation: none;
          }
          .gf * {
            transition: none !important;
          }
        }
      `}</style>
    </footer>
  );
}