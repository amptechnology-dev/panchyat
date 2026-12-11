

/* ---------- Shown when the API has no data ---------- */
const defaults = {
  titleStart: "Message from the",
  titleHighlight: "Pradhan",
  quote:
    "Write the Pradhan's message here. A few honest sentences about the Gram Panchayat's goals and what the work means for every family in the village.",
  attribution: "Name of Pradhan, Pradhan",
  paragraphs: [
    "Dear villagers, over the past few years our Gram Panchayat has worked hand in hand with every household to bring real change. Concrete roads now connect our paras, tube wells and piped water reach more homes than ever, and solar street lights keep our lanes safe after dark. Under MGNREGA, hundreds of families have found work close to home, and our self-help groups have helped many women start their own small businesses.",
    "In the coming year we will focus on better drainage before the monsoon, a new Anganwadi centre, and faster delivery of pensions, Lakshmir Bhandar and housing benefits through our Panchayat office. Development succeeds only when everyone takes part, so I request all of you to attend the Gram Sabha meetings, share your problems openly, keep our village clean, and help your neighbours get the schemes they deserve. Together, let us build a village we are all proud of.",
  ],
  accordions: [
    { title: "Our vision", text: "Describe the vision for the village and its people." },
    { title: "Our commitment", text: "Describe the commitment made to the community." },
    { title: "Development works", text: "Describe the major works completed and in progress." },
    { title: "Appeal to villagers", text: "Describe how villagers can take part and help." },
  ],
};
// Full URL is used as-is, otherwise it is joined to the backend public URL
const resolveSrc = (value) => {
  if (typeof value !== "string" || !value.trim()) return "";
  const v = value.trim();
  if (/^https?:\/\//i.test(v)) return v;
  const back = (process.env.NEXT_PUBLIC_BACKPUBLIC || process.env.BACKLINK || "").replace(/\/+$/, "");
  return `${back}/${v.replace(/^public\//, "").replace(/^\/+/, "")}`;
};
/* West Bengal districts: traced polygons, colours match the reference map */
const WB_DISTRICTS = [
  { name: ["DARJEELING"], color: "#8ee5f2", at: [300, 42], points: "260,16 282,22 296,20 312,26 328,24 350,30 348,42 340,50 326,54 312,62 300,70 295,80 288,72 280,66 270,60 262,50 258,40 262,28" },
  { name: ["JALPAIGURI"], color: "#ffff00", at: [390, 72], points: "348,42 360,48 380,46 400,50 420,54 440,60 452,64 456,78 436,86 410,84 390,88 370,92 350,96 340,104 334,106 328,98 318,92 312,88 306,74 312,62 326,54 340,50" },
  { name: ["COOCH", "BEHAR"], color: "#f47b20", at: [416, 104], points: "456,78 462,96 456,110 448,120 436,124 420,130 406,136 392,132 380,126 370,120 356,112 344,108 334,106 340,104 350,96 370,92 390,88 410,84 436,86" },
  { name: ["UTTAR", "DINAJPUR"], color: "#7b88e2", at: [270, 138], points: "290,88 312,88 310,104 302,118 300,135 296,150 294,165 290,178 278,184 266,180 270,170 266,158 270,148 262,138 248,132 240,128 244,118 256,110 270,104 282,96" },
  { name: ["DAKSHIN", "DINAJPUR"], color: "#f47b20", at: [322, 197], points: "290,178 300,176 316,180 330,186 340,196 352,200 362,206 356,212 342,212 328,210 316,214 304,212 296,204 286,196 278,184" },
  { name: ["MALDA"], color: "#f7a7c9", at: [268, 222], points: "240,192 248,184 258,178 266,180 278,184 286,196 296,204 304,212 304,224 298,238 292,248 280,250 262,246 246,242 238,232 236,215 244,205" },
  { name: ["MURSHIDABAD"], color: "#ffff00", at: [294, 318], points: "246,242 262,246 280,250 292,248 290,262 305,276 322,288 332,300 334,318 332,330 310,328 296,334 282,346 268,352 256,356 256,330 252,300 256,280 250,262 244,255" },
  { name: ["BIRBHUM"], color: "#7b88e2", at: [214, 330], points: "244,255 250,262 256,280 252,300 256,330 256,356 240,352 222,348 200,346 180,344 178,338 176,325 182,312 200,305 220,298 236,288 245,275 240,262" },
  { name: ["BARDHAMAN"], color: "#f47b20", at: [250, 392], points: "136,350 160,342 178,338 180,344 200,346 222,348 240,352 256,356 268,352 282,346 290,350 295,370 292,390 300,405 292,418 278,420 262,412 244,414 228,410 228,398 222,384 208,376 190,370 166,366 142,362" },
  { name: ["NADIA"], color: "#22e522", at: [322, 380], points: "282,346 296,334 310,328 332,330 342,340 350,360 352,380 348,400 350,418 336,412 318,408 300,405 292,390 295,370 290,350" },
  { name: ["PURULIA"], color: "#f7a7c9", at: [76, 404], points: "28,382 45,375 65,372 85,370 100,364 118,360 136,350 142,362 138,372 132,388 128,404 130,420 126,438 110,442 100,440 80,436 60,432 40,430 28,420 24,400" },
  { name: ["BANKURA"], color: "#22e522", at: [180, 410], points: "142,362 166,366 190,370 208,376 222,384 228,398 228,410 232,425 226,440 210,446 190,444 170,448 150,446 132,442 126,438 130,420 128,404 132,388 138,372" },
  { name: ["HOOGHLY"], color: "#8ee5f2", at: [262, 436], points: "228,410 244,414 262,412 278,420 292,418 298,432 294,446 284,456 268,458 254,456 240,460 230,452 226,440 232,425" },
  { name: ["NORTH", "24 PARGANAS"], color: "#f7a7c9", at: [332, 440], points: "292,418 300,405 318,408 336,412 350,418 356,430 360,450 362,470 370,480 356,484 342,478 330,470 320,466 312,456 302,446 298,432" },
  { name: ["KOLKATA"], color: "#f28cb8", at: [318, 473], small: true, points: "312,456 320,466 330,470 326,480 314,478 306,468" },
  { name: ["HOWRAH"], color: "#22e522", at: [268, 474], points: "240,460 254,456 268,458 284,456 294,446 302,446 312,456 306,468 296,476 284,484 270,490 256,486 246,476" },
  { name: ["SOUTH", "24 PARGANAS"], color: "#ffff00", at: [322, 512], points: "306,468 314,478 326,480 342,478 356,484 370,480 372,500 374,520 366,528 372,540 360,548 362,560 345,565 338,556 330,570 318,560 310,566 300,558 295,570 280,568 284,556 268,562 262,550 270,540 264,526 270,510 272,496 284,484 296,476" },
  { name: ["PASCHIM", "MEDINIPUR"], color: "#7b88e2", at: [160, 490], points: "126,438 132,442 150,446 170,448 190,444 210,446 226,440 230,452 240,460 246,476 230,480 216,488 206,500 202,516 204,532 198,548 190,545 175,535 160,528 145,520 130,510 118,495 110,475 108,458 118,446" },
  { name: ["PURVA", "MEDINIPUR"], color: "#f47b20", at: [232, 522], points: "246,476 256,486 270,490 272,496 270,510 262,520 256,534 244,548 228,558 212,564 200,560 198,548 204,532 202,516 206,500 216,488 230,480" },
];

async function getPradhanSpeech() {
  try {
    // NOTE: change this endpoint if your backend uses a different one for the Pradhan's message
    const res = await fetch(`${process.env.BACKLINK}/public/founder`, {
      headers: {
        "x-api-key": process.env.API_KEY,
        "office-id": process.env.OFFICE,
      },
      next: { revalidate: 60 },
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json?.data || null;
  } catch (error) {
    console.error("[pradhan-speech] error:", error.message);
    return null;
  }
}

const css = `
.pm { background: #fff6ec; padding: 12px 20px 64px; }
.pm__inner { max-width: 1240px; margin: 0 auto; }
.pm__title {
  margin: 0 0 28px;
  font-family: "Anton", "Impact", sans-serif;
  font-weight: 400;
  font-size: clamp(2rem, 4.4vw, 3.2rem);
  line-height: 1.05;
  text-transform: uppercase;
  color: #1d1d1b;
}
.pm__title span { color: #e65100; }

.pm__quote {
  position: relative;
  display: grid;
  grid-template-columns: 240px minmax(0, 1fr);
  gap: 40px;
  align-items: center;
  margin: 0 0 28px;
  padding: 32px 44px;
  background: url("/civic-ribbons.svg") right center / cover no-repeat, radial-gradient(ellipse at 100% 0%, #b65b23 0%, transparent 58%), linear-gradient(115deg, #70291c, #94350f 60%, #793019);
  border-radius: 20px;
  color: #fff;
  box-shadow: 0 10px 28px rgba(128, 0, 32, 0.18);
}
.pm__photo {
  width: 240px;
  aspect-ratio: 4 / 5;
  overflow: hidden;
  border: 4px solid #fff;
  border-radius: 16px;
  background: #fff0cc;
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.3);
}
.pm__photo img, .pm__photo svg { display: block; width: 100%; height: 100%; object-fit: cover; }
.pm__body { position: relative; padding-top: 38px; }
.pm__mark {
  position: absolute;
  top: -6px;
  left: 0;
  font-family: "Anton", "Impact", sans-serif;
  font-size: 5rem;
  line-height: 1;
  color: #ff9a3c;
}
.pm__quote blockquote {
  margin: 0;
  padding-left: 8px;
  font-size: clamp(1.05rem, 2vw, 1.4rem);
  line-height: 1.7;
}
.pm__quote figcaption {
  margin-top: 18px;
  padding-left: 8px;
  color: #ffc27d;
  font-size: 0.9rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.pm__bottom { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 28px; align-items: stretch; }
.pm__text { position: relative; }
.pm__text p { position: relative; z-index: 1; margin: 0 0 14px; color: #5c5c55; line-height: 1.8; }

/* West Bengal map art behind the left column */
.pm__map {
  position: absolute;
  left: 50%;
  bottom: 0;
  z-index: 0;
  height: min(100%, 460px);
  aspect-ratio: 450 / 565;
  transform: translateX(-50%);
  opacity: 0.55;
  pointer-events: none;
}

.pm__acc { display: grid; gap: 12px; }
.pm__acc details {
  background: #fff;
  border-left: 4px solid #e65100;
  border-radius: 14px;
  box-shadow: 0 6px 18px rgba(128, 0, 32, 0.08);
}
.pm__acc details:nth-child(3n + 2) { border-left-color: #c65d12; }
.pm__acc details:nth-child(3n) { border-left-color: #800020; }
.pm__acc summary {
  cursor: pointer;
  list-style: none;
  padding: 16px 20px;
  font-weight: 700;
  color: #1d1d1b;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.pm__acc summary::-webkit-details-marker { display: none; }
.pm__acc summary::after { content: "+"; font-size: 1.3rem; color: #e65100; transition: transform 0.2s ease; }
.pm__acc details[open] summary::after { transform: rotate(45deg); }
.pm__acc details p { margin: 0; padding: 0 20px 18px; color: #5c5c55; line-height: 1.7; }

@media (max-width: 900px) {
  .pm__quote { grid-template-columns: 1fr; justify-items: center; gap: 24px; }
  .pm__photo { width: 200px; }
  .pm__body { width: 100%; }
  .pm__bottom { grid-template-columns: 1fr; }
  .pm__text { min-height: 440px; }
}
@media (max-width: 520px) {
  .pm { padding: 12px 16px 44px; }
  .pm__quote { padding: 28px 22px; }
}
`;

export default async function PradhanSpeech() {
  const api = await getPradhanSpeech();

  const speech = api
    ? {
        ...defaults,
        quote: api.quote || defaults.quote,
        photo: resolveSrc(api.image || api.photo || api.profile_image || api.picture || ""),
        attribution:
          [api.name, api.designation].filter(Boolean).join(", ") || defaults.attribution,
        paragraphs: api.paragraphs?.length ? api.paragraphs : [],
        accordions: api.accordions?.length ? api.accordions : [],
      }
    : defaults;

  return (
    <>
    <section className="pm" aria-labelledby="pradhan-title">
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="pm__inner">
        <h2 id="pradhan-title" className="pm__title">
          {speech.titleStart} <span>{speech.titleHighlight}</span>
        </h2>

        <figure className="pm__quote">
          <div className="pm__photo">
            {speech.photo ? (
              <img src={speech.photo} alt={speech.attribution} />
            ) : (
              <svg viewBox="0 0 200 250" aria-hidden="true" focusable="false">
                <rect width="200" height="250" fill="#fff0cc" />
                <circle cx="100" cy="95" r="42" fill="#f5d49c" />
                <path d="M20 250 C20 180 60 152 100 152 C140 152 180 180 180 250 Z" fill="#f5d49c" />
              </svg>
            )}
          </div>

          <div className="pm__body">
            <span className="pm__mark" aria-hidden="true">
              &rdquo;
            </span>
            <blockquote>{speech.quote}</blockquote>
            <figcaption>&mdash; {speech.attribution}</figcaption>
          </div>
        </figure>

        {(speech.paragraphs.length > 0 || speech.accordions.length > 0) && (
          <div className="pm__bottom">
            <div className="pm__text">
                            <svg className="pm__map" viewBox="20 10 450 565" aria-hidden="true" focusable="false">
                {WB_DISTRICTS.map((d) => (
                  <polygon
                    key={d.name.join(" ")}
                    points={d.points}
                    fill={d.color}
                    stroke="#3a3a3a"
                    strokeWidth="1.2"
                    strokeLinejoin="round"
                  />
                ))}
                {WB_DISTRICTS.map((d) => (
                  <text
                    key={`${d.name.join(" ")}-label`}
                    x={d.at[0]}
                    y={d.at[1]}
                    textAnchor="middle"
                    fontFamily="Arial, Helvetica, sans-serif"
                    fontSize={d.small ? 7 : 8.5}
                    fontWeight="700"
                    fill="#1d1d1b"
                  >
                    {d.name.map((line, i) => (
                      <tspan key={i} x={d.at[0]} dy={i === 0 ? 0 : 10}>
                        {line}
                      </tspan>
                    ))}
                  </text>
                ))}
              </svg>

              {speech.paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>

            <div className="pm__acc">
              {speech.accordions.map((item, i) => (
                <details key={item._id || i} open={i === 0}>
                  <summary>{item.title}</summary>
                  <p>{item.text}</p>
                </details>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
    
    </>
  );
}